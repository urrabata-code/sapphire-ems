// Persistent app shell: collapsible sidebar, header (role badge, help, notifications). Navigation follows the user's role.
import logoUrl from './assets/logo-wide.png';
import { popNewNotifications, NOTIFICATION_LINKS } from './osNotify.js';
import markUrl from './assets/mark.png';
import { get, post, put, logout } from './api.js';
import { state, adminMode, isSuperAdmin, isTeamLead, roleLabel, role } from './state.js';
import { C, esc, icon, avatar, on, toast, openModal, field, input, formData, showErrors, withBusy, fmtDay } from './ui.js';

const ADMIN_NAV = [
  { href: '#/company', icon: 'apartment', label: 'Company & Events', match: ['company', 'events'] },
  { href: '#/employees', icon: 'badge', label: 'Employees & Profiles', match: ['employees'] },
  { href: '#/registrations', icon: 'how_to_reg', label: 'Registrations', match: ['registrations'], badge: 'registrations' },
  { href: '#/attendance', icon: 'my_location', label: 'Geo-Fence Attendance', match: ['attendance'] },
  { href: '#/leave', icon: 'event_available', label: 'Leave & Policies', match: ['leave'] },
];
const EMPLOYEE_NAV = [
  { href: '#/company', icon: 'apartment', label: 'Company & Events', match: ['company'] },
  { href: '#/profile', icon: 'badge', label: 'My Profile', match: ['profile'] },
  { href: '#/attendance', icon: 'my_location', label: 'Geo-Fence Check-In', match: ['attendance'] },
  { href: '#/leave', icon: 'event_available', label: 'My Leave', match: ['leave'] },
];

let collapsed = false;
let els = {};
let docListenerBound = false;

export function mountShell(root) {
  // Fresh host element per session: listeners from a previous sign-in die with the old element
  // (previously they piled up on #app, so the user menu toggled twice and Sign out never showed).
  const app = document.createElement('div');
  app.className = 'h-full';
  root.replaceChildren(app);
  app.innerHTML = `
  <div class="h-full flex bg-light-surface text-light-on-surface">
    <div id="sidebar-backdrop" class="fixed inset-0 z-40 bg-light-on-surface/40 hidden lg:hidden" aria-hidden="true"></div>
    <aside id="app-sidebar" class="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] -translate-x-full lg:translate-x-0 lg:static lg:z-auto lg:w-64 shrink-0 h-full bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transition-[transform,width] duration-state-change">
      <div class="min-h-0 flex flex-col">
        <div class="h-20 px-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
          <img id="sidebar-logo" src="${logoUrl}" alt="Sapphire Technologies" class="h-10 w-auto object-contain">
          <img id="sidebar-mark" src="${markUrl}" alt="Sapphire" class="hidden w-8 h-8 object-contain">
          <button type="button" data-action="toggle-sidebar" aria-label="Collapse sidebar" class="${C.btnIcon} shrink-0 hidden lg:inline-flex">
            <span id="sidebar-toggle-icon" class="material-symbols-outlined text-[20px]" aria-hidden="true">menu_open</span>
          </button>
          <button type="button" data-action="close-drawer" aria-label="Close menu" class="${C.btnIcon} shrink-0 lg:hidden">${icon('close')}</button>
        </div>
        <nav id="app-nav" class="p-3 flex flex-col gap-1 overflow-y-auto" aria-label="Main navigation"></nav>
      </div>
      <div class="p-3 border-t border-light-outline-variant relative">
        <button type="button" data-action="user-menu" class="sidebar-user-card w-full text-left flex items-center gap-3 px-2 py-2 rounded-DEFAULT bg-light-surface-container-low hover:bg-light-surface-container transition-colors duration-state-change">
          <span id="sidebar-avatar"></span>
          <div class="sidebar-label min-w-0 flex-1">
            <p id="sidebar-user-name" class="font-title text-title-sm text-light-on-surface truncate"></p>
            <p id="sidebar-user-role" class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate"></p>
          </div>
          <span class="sidebar-label text-light-on-surface-variant">${icon('unfold_more', 'text-[18px]')}</span>
        </button>
        <div id="user-menu" class="hidden absolute bottom-full left-3 right-3 mb-2 z-30 ${C.card} shadow-lg p-1.5 flex flex-col"></div>
      </div>
    </aside>

    <div class="flex-1 min-w-0 flex flex-col h-full">
      <header class="h-16 shrink-0 bg-light-surface-container-lowest border-b border-light-outline-variant px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 z-20">
        <div class="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button type="button" data-action="open-drawer" aria-label="Open menu" aria-controls="app-sidebar" aria-expanded="false" class="${C.btnIcon} shrink-0 lg:hidden">${icon('menu')}</button>
          <span id="page-title" class="font-title text-title-md text-light-on-surface truncate"></span>
          <span id="role-badge" class="hidden sm:inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap"></span>
        </div>
        <div class="flex items-center gap-1 sm:gap-3 shrink-0">
          <button type="button" data-action="help" aria-label="Help" class="${C.btnIcon}">${icon('help_outline')}</button>
          <div class="relative">
            <button type="button" data-action="notifications" aria-label="Notifications" class="${C.btnIcon} relative">
              ${icon('notifications')}
              <span id="notif-dot" class="hidden absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-light-error text-light-on-error font-label text-[10px] leading-4 text-center"></span>
            </button>
            <div id="notif-panel" class="hidden absolute right-0 top-full mt-2 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 z-30 ${C.card} shadow-lg"></div>
          </div>
        </div>
      </header>
      <div id="main-scroll" class="flex-1 overflow-y-auto">
        <main id="app-main" class="p-3 sm:p-6 max-w-7xl w-full mx-auto"></main>
      </div>
    </div>
  </div>`;

  els = {
    app,
    sidebar: app.querySelector('#app-sidebar'),
    nav: app.querySelector('#app-nav'),
    main: app.querySelector('#app-main'),
    scroll: app.querySelector('#main-scroll'),
    title: app.querySelector('#page-title'),
    badge: app.querySelector('#role-badge'),
    userMenu: app.querySelector('#user-menu'),
    notifPanel: app.querySelector('#notif-panel'),
  };

  on(app, 'click', '[data-action="toggle-sidebar"]', toggleSidebar);
  on(app, 'click', '[data-action="open-drawer"]', () => setDrawer(true));
  on(app, 'click', '[data-action="close-drawer"]', () => setDrawer(false));
  on(app, 'click', '#sidebar-backdrop', () => setDrawer(false));
  on(app, 'click', '#app-nav a', () => setDrawer(false));
  on(app, 'click', '[data-action="help"]', showHelp);
  on(app, 'click', '[data-action="notifications"]', toggleNotifications);
  on(app, 'click', '[data-action="user-menu"]', () => {
    els.notifPanel.classList.add('hidden');
    els.userMenu.classList.toggle('hidden');
  });
  if (!docListenerBound) docListenerBound = true; else return finishMount();
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#user-menu, [data-action="user-menu"]')) els.userMenu?.classList.add('hidden');
    if (!e.target.closest('#notif-panel, [data-action="notifications"]')) els.notifPanel?.classList.add('hidden');
  });
  return finishMount();

  function finishMount() {
    bindSessionActions(app);
    renderChrome();
    return els;
  }
}

function bindSessionActions(app) {
  on(app, 'click', '[data-action="change-password"]', () => { els.userMenu.classList.add('hidden'); changePasswordModal(); });
  on(app, 'click', '[data-action="logout"]', async () => {
    els.userMenu.classList.add('hidden');
    await logout().catch(() => {});
    window.dispatchEvent(new CustomEvent('sapphire:logout'));
  });
}

export function renderChrome() {
  const u = state.user;
  const admin = adminMode();
  const tone = { superadmin: 'bg-light-primary-container text-light-on-primary-container', hr_manager: 'bg-info-container text-on-info-container', team_lead: 'bg-warning-container text-on-warning-container', employee: 'bg-success-container text-on-success-container' }[role()];
  els.nav.innerHTML = navHtml();
  document.getElementById('sidebar-avatar').innerHTML = avatar(u, 'w-9 h-9');
  document.getElementById('sidebar-user-name').textContent = u.name;
  document.getElementById('sidebar-user-role').textContent = `ID: ${u.employee_code} · ${roleLabel()}`;
  els.badge.textContent = `Role: ${roleLabel()}`;
  els.badge.className = `hidden sm:inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${tone}`;

  els.userMenu.innerHTML = `
    <div class="px-3 py-2 border-b border-light-outline-variant mb-1">
      <p class="font-title text-title-sm text-light-on-surface truncate">${esc(u.name)}</p>
      <p class="font-body text-body-sm text-light-on-surface-variant truncate">${esc(u.email)}</p>
    </div>
    <a href="${admin ? `#/employees/${u.id}` : '#/profile'}" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface">${icon('person', 'text-[18px]')}My profile</a>
    <button type="button" data-action="change-password" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface text-left">${icon('lock_reset', 'text-[18px]')}Change password</button>
    <button type="button" data-action="logout" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-error-container font-label text-label-md text-light-error text-left">${icon('logout', 'text-[18px]')}Sign out</button>`;

  applyCollapsed();
  highlightNav();
  setUnread(state.unread);
  setPendingRegistrations(state.pendingRegistrations);
}

function navHtml() {
  const items = adminMode() ? ADMIN_NAV : EMPLOYEE_NAV;
  const link = (it) => `
    <a href="${it.href}" data-match="${it.match.join(',')}" title="${esc(it.label)}" class="sidebar-nav-link flex items-center gap-3 px-3 py-2.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change">
      ${icon(it.icon, 'text-[20px] shrink-0')}<span class="sidebar-label flex-1">${esc(it.label)}</span>
      ${it.badge ? `<span data-nav-badge="${it.badge}" class="hidden min-w-[20px] px-1.5 py-0.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm text-center tabular-nums"></span>` : ''}
    </a>`;
  let html = items.map(link).join('');
  if (isTeamLead()) {
    html += `<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">My Team</span>
      ${link({ href: '#/team', icon: 'groups', label: 'Team & Approvals', match: ['team'] })}
    </div>`;
  }
  if (isSuperAdmin()) {
    html += `<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Admin Controls</span>
      ${link({ href: '#/settings', icon: 'admin_panel_settings', label: 'RBAC & Policies', match: ['settings'] })}
    </div>`;
  }
  return html;
}

export function highlightNav() {
  const section = (location.hash.replace(/^#\//, '').split('/')[0]) || 'company';
  els.nav?.querySelectorAll('.sidebar-nav-link').forEach((a) => {
    const active = a.dataset.match.split(',').includes(section);
    a.toggleAttribute('aria-current', active);
    a.classList.toggle('bg-light-primary-container', active);
    a.classList.toggle('text-light-on-primary-container', active);
    a.classList.toggle('text-light-on-surface-variant', !active);
    a.classList.toggle('hover:bg-light-surface-container-low', !active);
    a.classList.toggle('hover:text-light-on-surface', !active);
  });
}

const isDesktopWidth = () => window.matchMedia('(min-width: 1024px)').matches;

/** Small screens: the sidebar slides in over the page. */
export function setDrawer(open) {
  if (!els.sidebar?.isConnected) return;
  const show = open && !isDesktopWidth();
  els.sidebar.classList.toggle('-translate-x-full', !show);
  els.sidebar.classList.toggle('translate-x-0', show);
  els.sidebar.classList.toggle('shadow-2xl', show);
  document.getElementById('sidebar-backdrop')?.classList.toggle('hidden', !show);
  els.app.querySelector('[data-action="open-drawer"]')?.setAttribute('aria-expanded', String(show));
  if (show) els.sidebar.querySelector('a, button')?.focus();
}

window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setDrawer(false); });
window.addEventListener('hashchange', () => setDrawer(false));
window.matchMedia('(min-width: 1024px)').addEventListener('change', () => { setDrawer(false); applyCollapsed(); });

function toggleSidebar() {
  collapsed = !collapsed;
  applyCollapsed();
}
function applyCollapsed() {
  // After sign-out the old sidebar is gone; window-size changes must not touch it.
  if (!els.sidebar?.isConnected) return;
  // Collapsing to icons is a desktop feature; the mobile drawer is always full width.
  const c = collapsed && isDesktopWidth();
  els.sidebar.classList.toggle('lg:w-20', c);
  els.sidebar.classList.toggle('lg:w-64', !c);
  document.getElementById('sidebar-logo').classList.toggle('hidden', c);
  document.getElementById('sidebar-toggle-icon').textContent = c ? 'menu' : 'menu_open';
  els.sidebar.querySelectorAll('.sidebar-label').forEach((n) => n.classList.toggle('hidden', c));
  els.sidebar.querySelectorAll('.sidebar-nav-link, .sidebar-user-card').forEach((n) => n.classList.toggle('justify-center', c));
}

/** Give a view a fresh root element (old listeners die with the old root). */
export function newPage(title) {
  els.title.textContent = title;
  document.title = `${title} — Sapphire EMS`;
  const root = document.createElement('div');
  root.className = 'flex flex-col gap-6 fade-in';
  els.main.replaceChildren(root);
  els.scroll.scrollTop = 0;
  highlightNav();
  return root;
}

// ---------------- notifications ----------------
export function setUnread(n) {
  state.unread = n || 0;
  const dot = document.getElementById('notif-dot');
  if (!dot) return;
  dot.classList.toggle('hidden', !state.unread);
  dot.textContent = state.unread > 9 ? '9+' : String(state.unread);
}

export async function refreshUnread() {
  try {
    const me = await get('/auth/me');
    setUnread(me.unread_notifications);
    setPendingRegistrations(me.pending_registrations);
    popNewNotifications(me.latest_notification_id);
  } catch { /* ignore */ }
}

/** Red count next to "Registrations" in the sidebar (HR / Super Admin). */
export function setPendingRegistrations(n) {
  state.pendingRegistrations = n || 0;
  const b = els.nav?.querySelector('[data-nav-badge="registrations"]');
  if (!b) return;
  b.textContent = state.pendingRegistrations > 99 ? '99+' : String(state.pendingRegistrations);
  b.classList.toggle('hidden', !state.pendingRegistrations);
}

async function toggleNotifications() {
  els.userMenu.classList.add('hidden');
  const panel = els.notifPanel;
  if (!panel.classList.contains('hidden')) { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  panel.innerHTML = `<div class="p-4 text-light-on-surface-variant font-body text-body-sm">Loading…</div>`;
  try {
    const { notifications } = await get('/notifications');
    const links = NOTIFICATION_LINKS;
    panel.innerHTML = `
      <div class="flex items-center justify-between px-4 py-3 border-b border-light-outline-variant">
        <span class="font-title text-title-sm">Notifications</span>
        <button type="button" data-action="read-all" class="font-label text-label-md text-light-primary-container hover:underline">Mark all as read</button>
      </div>
      <div class="max-h-96 overflow-y-auto divide-y divide-light-outline-variant">
        ${notifications.length ? notifications.map((n) => `
          <a href="${links[n.link] || '#/company'}" class="flex gap-3 px-4 py-3 hover:bg-light-surface-container-low">
            <span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-transparent' : 'bg-light-primary-container'}"></span>
            <span class="min-w-0">
              <span class="block font-title text-title-sm text-light-on-surface">${esc(n.title)}</span>
              ${n.body ? `<span class="block font-body text-body-sm text-light-on-surface-variant">${esc(n.body)}</span>` : ''}
              <span class="block font-mono text-mono-sm text-light-outline tabular-nums mt-0.5">${esc(fmtDay(n.created_at))}</span>
            </span>
          </a>`).join('') : `<p class="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant">You're all caught up.</p>`}
      </div>`;
    panel.querySelector('[data-action="read-all"]').addEventListener('click', async () => {
      await post('/notifications/read-all');
      setUnread(0);
      panel.classList.add('hidden');
    });
    panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => panel.classList.add('hidden')));
  } catch (err) {
    panel.innerHTML = `<div class="p-4 text-light-error font-body text-body-sm">${esc(err.message)}</div>`;
  }
}

// ---------------- dialogs ----------------
function showHelp() {
  openModal({
    title: 'Sapphire EMS help',
    subtitle: 'Quick guide to the HR & employee management system.',
    width: 'max-w-xl',
    body: `<ul class="flex flex-col gap-3 font-body text-body-md text-light-on-surface">
      <li class="flex gap-3">${icon('my_location', 'text-[20px] text-light-primary-container')}<span><b>Geo-fenced check-in</b> uses your device location (Windows Settings → Privacy → Location must be on). The server verifies your distance from your assigned office.</span></li>
      <li class="flex gap-3">${icon('event_available', 'text-[20px] text-light-primary-container')}<span><b>Leave requests</b> are checked against balance and document rules. Missed a day? Turn it into Annual Leave from Attendance → Missed days, within the same month. Sick leave goes to your Team Lead; other leave and Team Leads' leave go to HR.</span></li>
      <li class="flex gap-3">${icon('schedule', 'text-[20px] text-light-primary-container')}<span><b>Punctuality:</b> late check-in = 1 point, late + early check-out = 2 points; 5 points in a row deduct 1 day of salary. Outside the office? Apply for Work From Home from the check-in screen.</span></li>
      <li class="flex gap-3">${icon('apartment', 'text-[20px] text-light-primary-container')}<span><b>Events</b> — confirm RSVPs or save events to your calendar.</span></li>
      <li class="flex gap-3">${icon('shield_lock', 'text-[20px] text-light-primary-container')}<span>Your session is held securely by the desktop app and ends when you sign out or close the app.</span></li>
    </ul>`,
  });
}

function changePasswordModal() {
  openModal({
    title: 'Change password',
    subtitle: 'Use at least 8 characters with letters and numbers.',
    width: 'max-w-md',
    body: `<form class="flex flex-col gap-4" novalidate>
      ${field('Current password', input('current_password', { type: 'password', attrs: 'autocomplete="current-password"' }), { required: true })}
      ${field('New password', input('password', { type: 'password', attrs: 'autocomplete="new-password"' }), { required: true })}
      ${field('Confirm new password', input('password_confirmation', { type: 'password', attrs: 'autocomplete="new-password"' }), { required: true })}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">Update password</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try {
            await put('/auth/password', formData(form));
            toast('Password updated. Other sessions were signed out.');
            close();
          } catch (err) { showErrors(form, err); }
        });
      });
    },
  });
}
