export const state = {
  user: null,          // signed-in user profile
  lookups: null,       // departments, shifts, geofences, leave types, colleagues
  unread: 0,
};

export const ROLE_LABELS = { superadmin: 'Super Admin', hr_manager: 'HR Manager', team_lead: 'Team Lead', employee: 'Employee' };
export const ROLE_TONES = { superadmin: 'primary', hr_manager: 'info', team_lead: 'warning', employee: 'success' };

export const role = () => state.user?.role || 'employee';
export const roleLabel = (r = role()) => ROLE_LABELS[r] || r;
export const isSuperAdmin = () => role() === 'superadmin';
export const isHrManager = () => role() === 'hr_manager';
export const isTeamLead = () => role() === 'team_lead';
/** HR-level screens (Super Admin + HR Manager). */
export const isAdmin = () => isSuperAdmin() || isHrManager();
export const adminMode = isAdmin;

export function restoreMode() {
  try { localStorage.removeItem('sapphire.mode'); } catch { /* ignore */ }
}
