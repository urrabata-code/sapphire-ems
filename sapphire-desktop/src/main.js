import './styles.css';
import { get, hasSession, onSessionExpired } from './api.js';
import { state, restoreMode, adminMode, isSuperAdmin, isTeamLead } from './state.js';
import { mountShell, renderChrome, refreshUnread } from './shell.js';
import { route, fallback, resolve, navigate } from './router.js';
import { toast } from './ui.js';
import { loadLookups } from './lookups.js';
import { offerBrowserNotifications, removeNotificationOffer } from './osNotify.js';
import { renderLogin } from './views/login.js';
import { renderCompany } from './views/company.js';
import { renderEventForm } from './views/eventForm.js';
import { renderEmployees } from './views/employees.js';
import { renderEmployeeProfile, renderMyProfile } from './views/profile.js';
import { renderEmployeeForm } from './views/employeeForm.js';
import { renderAttendance } from './views/attendance.js';
import { renderLeave } from './views/leave.js';
import { renderLeaveRequest } from './views/leaveRequest.js';
import { renderSettings } from './views/settings.js';
import { renderTeam } from './views/team.js';
import { renderRegistrations } from './views/registrations.js';

const app = document.getElementById('app');
let shellMounted = false;
let unreadTimer = null;

// Each role only reaches its own screens.
const adminOnly = (fn, fallbackHash = '#/company') => (params) => (adminMode() ? fn(params) : navigate(fallbackHash));

route('company', () => renderCompany());
route('events/new', adminOnly(() => renderEventForm()));
route('events/:id/edit', adminOnly((p) => renderEventForm(p.id)));
route('employees', adminOnly(() => renderEmployees(), '#/profile'));
route('employees/new', adminOnly(() => renderEmployeeForm()));
route('employees/:id', adminOnly((p) => renderEmployeeProfile(p.id), '#/profile'));
route('employees/:id/edit', adminOnly((p) => renderEmployeeForm(p.id)));
route('profile', (p) => (adminMode() ? navigate(`#/employees/${state.user.id}`) : renderMyProfile(p)));
route('registrations', adminOnly((p) => renderRegistrations(p)));
route('attendance', () => renderAttendance());
route('leave', () => renderLeave());
route('leave/request', () => (isSuperAdmin() ? navigate('#/leave') : renderLeaveRequest()));
route('settings', (p) => (isSuperAdmin() ? renderSettings(p) : navigate('#/company')));
route('team', (p) => (isTeamLead() ? renderTeam(p) : navigate('#/company')));
fallback(() => navigate('#/company'));

window.addEventListener('hashchange', () => { if (state.user) resolve(); });

async function startSession(user) {
  state.user = user;
  restoreMode();
  try { await loadLookups(); } catch { state.lookups = null; }
  mountShell(app);
  shellMounted = true;
  refreshUnread();
  clearInterval(unreadTimer);
  unreadTimer = setInterval(refreshUnread, 30000); // new notifications pop up within ~30 s
  offerBrowserNotifications();
  if (!location.hash || location.hash === '#/' || location.hash === '#/login') location.hash = '#/company';
  else resolve();
}

function showLogin(message) {
  removeNotificationOffer();
  state.user = null;
  state.lookups = null;
  shellMounted = false;
  clearInterval(unreadTimer);
  renderLogin(app, { message, onSuccess: (user) => startSession(user) });
}

window.addEventListener('sapphire:logout', () => showLogin());
window.addEventListener('focus', () => { if (state.user) refreshUnread(); });
window.addEventListener('sapphire:user-updated', () => { if (shellMounted) renderChrome(); });

onSessionExpired(() => {
  if (!state.user) return;
  toast('Your session has expired. Please sign in again.', 'error');
  showLogin();
});

// Block accidental file drops from navigating the web view away.
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => { if (!e.target.closest('[data-dropzone]')) e.preventDefault(); });

(async function boot() {
  try {
    if (await hasSession()) {
      const me = await get('/auth/me');
      await startSession(me.user);
      return;
    }
  } catch { /* fall through to login */ }
  showLogin();
})();
