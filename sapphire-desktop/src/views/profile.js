import { get, post, put, patch, del, downloadFile } from '../api.js';
import { state, adminMode, isSuperAdmin, roleLabel } from '../state.js';
import { newPage } from '../shell.js';
import { navigate } from '../router.js';
import {
  C, esc, icon, pill, avatar, on, toast, openModal, confirmDialog, field, input, select, formData, showErrors, withBusy,
  loading, errorBlock, emptyState, fmtDate, fmtDay, fmtTime, fmtMoney, fmtDays, ageFrom, attendancePill, readFileBase64,
} from '../ui.js';

let activeTab = 'leave';

export function renderMyProfile() {
  return renderProfile({ self: true });
}
export function renderEmployeeProfile(id) {
  return renderProfile({ id });
}

async function renderProfile({ id = null, self = false }) {
  const asAdmin = adminMode() && !self;
  const root = newPage(self ? 'My Profile' : 'Employee Registration & Profile');
  root.innerHTML = loading();

  let data;
  try {
    data = self ? await get('/me/profile') : await get(`/employees/${id}`);
  } catch (err) {
    root.innerHTML = errorBlock(err);
    root.querySelector('[data-action="retry"]').addEventListener('click', () => renderProfile({ id, self }));
    return;
  }
  const u = data.employee;
  // HR Managers cannot change Super Admin accounts.
  const canManage = asAdmin && (isSuperAdmin() || u.role !== 'superadmin');
  data.attendance_exempt = data.attendance_exempt || u.role === 'superadmin';
  const pq = data.punctuality || { late_streak: 0, threshold: 5, deducted_days: 0, deducted_amount: 0, deductions: [] };
  const canUpload = asAdmin || self || u.id === state.user.id;
  const reload = () => renderProfile({ id, self });

  const row = (label, value, ic, { mono = false, extra = '' } = {}) => `
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <span class="block ${C.dt}">${label}</span>
        <span class="${mono ? 'font-mono text-mono-md tabular-nums' : 'font-body text-body-md'} text-light-on-surface break-words">${value ? esc(value) : '<span class="text-light-outline">—</span>'}${extra}</span>
      </div>
      <span class="text-light-on-surface-variant shrink-0">${icon(ic, 'text-[18px]')}</span>
    </div>`;
  const dl = (pairs) => `<dl class="grid grid-cols-1 gap-2.5 text-body-md">${pairs.map(([k, v, mono]) => `
    <div class="flex justify-between gap-3"><dt class="${C.dt}">${k}</dt><dd class="${mono ? 'font-mono text-mono-md tabular-nums' : ''} text-light-on-surface text-right">${v}</dd></div>`).join('')}</dl>`;

  const shift = u.shift ? `${esc(u.shift.name)} (${esc(u.shift.start_time)} – ${esc(u.shift.end_time)})` : '—';
  const total = (u.gross_salary || 0) + (u.recurring_allowance || 0);

  root.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        ${asAdmin ? `<a href="#/employees" class="inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline mb-1">${icon('arrow_back', 'text-[16px]')}Employee directory</a>` : ''}
        <h1 class="font-headline text-headline-md text-light-on-surface">${esc(u.employee_code)} : ${esc(u.name)}</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant">${[u.designation, u.department, u.geofence?.name].filter(Boolean).map(esc).join(' · ')}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        ${canManage ? `
          <button type="button" data-action="reset-pw" class="${C.btnSecondarySm}">${icon('lock_reset', 'text-[18px]')}Reset Password</button>
          ${u.id !== state.user.id ? `<button type="button" data-action="toggle-status" class="${C.btnSecondarySm}">${icon(u.status === 'active' ? 'person_off' : 'person_check', 'text-[18px]')}${u.status === 'active' ? 'Deactivate' : 'Reactivate'}</button>` : ''}
          <a href="#/employees/${u.id}/edit" class="${C.btnSecondarySm}">${icon('edit', 'text-[18px]')}Edit Profile</a>
          <a href="#/employees/new" class="${C.btnPrimary}">${icon('person_add', 'text-[18px]')}<span>Register Employee</span></a>` : asAdmin ? '' : `
          <a href="#/leave/request" class="${C.btnPrimary}">${icon('event_available', 'text-[18px]')}<span>Request Leave</span></a>`}
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Column 1: identity -->
      <section class="lg:col-span-3 ${C.card} overflow-hidden flex flex-col">
        <div class="h-24 bg-light-secondary-container relative flex items-end justify-center">
          <div class="relative translate-y-8">
            ${avatar(u, 'w-20 h-20 border-4 !border-light-surface-container-lowest', 'text-headline-sm')}
            ${canUpload ? `<label class="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center cursor-pointer hover:bg-light-primary border-2 border-light-surface-container-lowest" title="Change photo">
              ${icon('photo_camera', 'text-[16px]')}<input type="file" accept="image/png,image/jpeg,image/webp" data-avatar class="hidden"></label>` : ''}
          </div>
        </div>
        <div class="pt-11 pb-5 px-5 text-center border-b border-light-outline-variant">
          <h2 class="font-headline text-headline-sm text-light-on-surface">${esc(u.employee_code)} : ${esc(u.name)}</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant">${esc(u.designation || '')}</p>
        </div>
        <div class="p-5 flex flex-col gap-4">
          ${row('Login ID', u.login_id, 'badge', { mono: true })}
          ${row('Address', u.address, 'location_on')}
          ${row('Work Email', u.email, 'mail')}
          ${u.personal_email !== undefined ? row('Personal Email', u.personal_email, 'alternate_email') : ''}
          ${row('Date of Birth', u.date_of_birth ? fmtDate(u.date_of_birth) : '', 'cake', { mono: true, extra: u.date_of_birth ? `<span class="block font-body text-body-sm text-light-on-surface-variant">${esc(ageFrom(u.date_of_birth))}</span>` : '' })}
          ${row('Marital Status', u.marital_status, 'person')}
          <div class="pt-3 border-t border-light-outline-variant flex flex-col gap-4">
            ${row('National ID', u.cnic, 'id_card', { mono: true })}
            ${row('Phone', u.phone, 'call', { mono: true })}
            ${row('Employee Code', u.employee_code, 'qr_code_2', { mono: true })}
          </div>
        </div>
      </section>

      <!-- Column 2: employment, salary, method -->
      <section class="lg:col-span-4 flex flex-col gap-4">
        <article class="${C.card} p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <span class="font-label text-label-md text-light-on-surface-variant uppercase">Status</span>
            ${u.status === 'active' ? pill('Active', 'success', 'text-label-md') : pill('Inactive', 'error', 'text-label-md')}
          </div>
          ${dl([
            ['Employment', esc(u.employment_type || '—')],
            ['Pay Type', esc(u.pay_type || '—')],
            ['Shift', shift],
            ['Hire Date', esc(fmtDate(u.hire_date)), true],
            ['Joining Date', esc(fmtDate(u.joining_date)), true],
            ['Work Location', esc(u.geofence?.name || '—')],
            ['Designation', u.designation ? `<span class="px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container font-label text-label-md">${esc(u.designation)}</span>` : '—'],
            ['Department', esc(u.department || '—')],
            ['Line Manager', u.manager ? `${esc(u.manager.name)} (${esc(u.manager.employee_code)})` : '—'],
            ['System Role', esc(u.role_label || roleLabel(u.role))],
          ])}
        </article>
        <article class="${C.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${icon('payments', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">${self ? 'Salary Summary' : 'Salary'}</h2></header>
          ${dl([
            ['Pay Period', 'Monthly Payroll'],
            ['Start Date', esc(fmtDate(u.joining_date)), true],
            ['Gross Salary', esc(fmtMoney(u.gross_salary)), true],
            ['Recurring Allowance', esc(fmtMoney(u.recurring_allowance)), true],
            ['Total Earnings', `<b>${esc(fmtMoney(total || null))}</b>`, true],
            ...(data.attendance_exempt ? [] : [['Late Points', `${pq.late_streak} / ${pq.threshold}`, true], ['Late Deductions (this month)', pq.deducted_days ? `<span class="text-light-error">− ${esc(fmtMoney(pq.deducted_amount))} (${pq.deducted_days} day${pq.deducted_days === 1 ? '' : 's'})</span>` : 'None', true]]),
          ])}
          ${data.attendance_exempt ? '' : `<p class="${C.hint}">Late = 1 point, late + early check-out = 2 points. ${pq.threshold} points in a row deduct 1 day of salary (gross ÷ 30).</p>`}
        </article>
        <article class="${C.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${icon('account_balance', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">Payment Method</h2></header>
          ${dl([['Bank Name', esc(u.bank_name || '—')], ['IBAN', `<span class="font-mono text-mono-sm">${esc(u.iban || '—')}</span>`]])}
        </article>
      </section>

      <!-- Column 3: manager + tabs -->
      <section class="lg:col-span-5 flex flex-col gap-4">
        <div class="${C.card} p-4 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            ${u.manager ? avatar(u.manager, 'w-10 h-10') : `<span class="w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${icon('supervisor_account')}</span>`}
            <div class="min-w-0">
              <p class="${C.dt}">Reporting Manager</p>
              <p class="font-title text-title-sm text-light-on-surface truncate">${u.manager ? `${esc(u.manager.name)} (${esc(u.manager.employee_code)})` : 'No line manager assigned'}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container text-light-on-surface-variant font-label text-label-sm whitespace-nowrap">${u.direct_reports_count ? `${u.direct_reports_count} Direct Report${u.direct_reports_count === 1 ? '' : 's'}` : 'No Team Member'}</span>
        </div>

        <div class="flex flex-col gap-4">
          <div role="tablist" aria-label="Profile sections" class="flex flex-wrap items-center gap-1.5 ${C.card} p-2">
            ${[['leave', 'Leave'], ['attendance', 'Attendance'], ['documents', 'Documents'], ['assets', 'Assets']].map(([k, l]) => `
              <button role="tab" type="button" data-tab="${k}" aria-selected="${k === activeTab}" class="px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${k === activeTab ? 'bg-light-primary-container text-light-on-primary-container' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'}">${l}</button>`).join('')}
          </div>
          <div id="tab-panel" class="${C.card} p-5 flex flex-col gap-3"></div>
        </div>
      </section>
    </div>
    ${data.email_prefs ? emailPrefsCard(data.email_prefs) : ''}`;

  const panel = root.querySelector('#tab-panel');
  const renderTab = () => {
    root.querySelectorAll('[data-tab]').forEach((b) => {
      const on_ = b.dataset.tab === activeTab;
      b.setAttribute('aria-selected', on_);
      b.className = `px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${on_ ? 'bg-light-primary-container text-light-on-primary-container' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'}`;
    });
    panel.innerHTML = tabHtml(activeTab, data, { asAdmin, canUpload, self });
  };
  renderTab();

  on(root, 'click', '[data-tab]', (e, b) => { activeTab = b.dataset.tab; renderTab(); });

  // avatar upload
  root.querySelector('[data-avatar]')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const payload = await readFileBase64(file, 2 * 1048576);
      const r = await post(`/employees/${u.id}/avatar`, { file: payload });
      toast(r.message);
      if (u.id === state.user.id) { state.user.avatar_url = r.avatar_url; window.dispatchEvent(new Event('sapphire:user-updated')); }
      reload();
    } catch (err) { toast(err.messages ? err.messages.join(' ') : err.message, 'error'); }
  });

  // admin actions
  on(root, 'click', '[data-action="reset-pw"]', async () => {
    if (!(await confirmDialog({ title: 'Reset password?', message: `${u.name} will be signed out everywhere and must use a new temporary password.`, confirmText: 'Reset password' }))) return;
    try { const r = await post(`/employees/${u.id}/reset-password`); showTempPassword(u, r.temporary_password); } catch (err) { toast(err.message, 'error'); }
  });
  on(root, 'click', '[data-action="toggle-status"]', async () => {
    const deactivate = u.status === 'active';
    if (deactivate && !(await confirmDialog({ title: 'Deactivate employee?', message: `${u.name} will be signed out and can no longer sign in. Records are kept.`, confirmText: 'Deactivate', danger: true }))) return;
    try {
      const r = deactivate ? await del(`/employees/${u.id}`) : await put(`/employees/${u.id}`, { ...editablePayload(u), status: 'active' });
      toast(r.message); reload();
    } catch (err) { toast(err.message, 'error'); }
  });

  // my email settings
  root.querySelector('#email-prefs')?.addEventListener('change', async (e) => {
    const box = e.currentTarget;
    const body = Object.fromEntries([...box.querySelectorAll('input[type=checkbox]')].map((i) => [i.name, i.checked]));
    try { const r = await put('/me/email-preferences', body); toast(r.message); } catch (err) { e.target.checked = !e.target.checked; toast(err.message, 'error'); }
  });

  // leave adjustments
  on(root, 'click', '[data-action="adjust-leave"]', () => adjustLeaveModal(u, data.leave_balances, reload));

  // documents
  on(root, 'click', '[data-action="upload-doc"]', () => uploadDocModal(u, reload));
  on(root, 'click', '[data-download]', async (e, b) => {
    try { const p = await downloadFile(`/documents/${b.dataset.download}/download`, b.dataset.name); if (p) toast('Document saved.'); } catch (err) { toast(err.message, 'error'); }
  });
  on(root, 'click', '[data-doc-status]', async (e, b) => {
    try { const r = await patch(`/documents/${b.dataset.id}`, { status: b.dataset.docStatus }); toast(r.message); reload(); } catch (err) { toast(err.message, 'error'); }
  });
  on(root, 'click', '[data-doc-delete]', async (e, b) => {
    if (!(await confirmDialog({ title: 'Delete document?', message: 'The file will be permanently removed.', confirmText: 'Delete', danger: true }))) return;
    try { const r = await del(`/documents/${b.dataset.docDelete}`); toast(r.message); reload(); } catch (err) { toast(err.message, 'error'); }
  });

  // assets
  on(root, 'click', '[data-action="assign-asset"]', () => assetModal(u, reload));
  on(root, 'click', '[data-asset-status]', async (e, b) => {
    try { const r = await put(`/assets/${b.dataset.id}`, { status: b.dataset.assetStatus }); toast(r.message); reload(); } catch (err) { toast(err.message, 'error'); }
  });
  on(root, 'click', '[data-asset-delete]', async (e, b) => {
    if (!(await confirmDialog({ title: 'Remove asset?', message: 'This asset record will be deleted.', confirmText: 'Remove', danger: true }))) return;
    try { const r = await del(`/assets/${b.dataset.assetDelete}`); toast(r.message); reload(); } catch (err) { toast(err.message, 'error'); }
  });
}

function tabHtml(tab, data, { asAdmin, canUpload, self }) {
  if (data.attendance_exempt && (tab === 'leave' || tab === 'attendance')) {
    return emptyState('admin_panel_settings', 'Not applicable', 'Super Admin accounts do not record attendance or take leave.');
  }
  if (tab === 'leave') {
    const year = new Date().getFullYear();
    const canAdjust = asAdmin && data.employee.id !== state.user.id && (isSuperAdmin() || data.employee.role !== 'hr_manager');
    const sign = (n) => `${n > 0 ? '+' : '−'}${fmtDays(Math.abs(n))}`;
    const note = (b) => [
      b.custom_allowance ? `Personal allowance ${fmtDays(b.base_quota)}/yr (policy ${fmtDays(b.policy_quota)})` : null,
      b.adjusted ? `${sign(b.adjusted)} adjusted for ${year}` : null,
      b.carried_over ? `+${fmtDays(b.carried_over)} carried over` : null,
    ].filter(Boolean);
    const describe = (a) => {
      if (a.kind === 'adjust') return `${sign(a.days)} ${esc(a.leave_type)} day${Math.abs(a.days) === 1 ? '' : 's'} for ${a.year}`;
      return a.days === null ? `${esc(a.leave_type)} back to company policy from ${a.year}` : `${esc(a.leave_type)} allowance set to ${fmtDays(a.days)} days/yr from ${a.year}`;
    };
    const history = data.leave_adjustments || [];
    return `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-title text-title-sm">${self ? 'My Leave Balances' : 'Leave Balances'} (${year} Policy)</h3>
        <div class="flex items-center gap-3">
          ${canAdjust ? `<button type="button" data-action="adjust-leave" class="${C.btnSecondarySm}">${icon('tune', 'text-[18px]')}Adjust leave</button>` : ''}
          <a href="${asAdmin ? '#/leave' : '#/leave/request'}" class="font-label text-label-md text-light-primary-container hover:underline">${asAdmin ? 'Manage Leave' : 'Request Leave'}</a>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        ${data.leave_balances.map((b) => `
          <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border ${note(b).length && !b.is_unit ? 'border-light-primary-container/40' : 'border-light-outline-variant'}">
            <span class="block font-label text-label-sm text-light-on-surface-variant truncate">${esc(b.name.replace(/ (Paid )?Leave$/, ''))}</span>
            ${b.is_unit
              ? `<span class="font-headline text-headline-sm text-light-on-surface tabular-nums">${fmtDays(b.units_used)}</span><span class="block font-body text-body-sm text-light-on-surface-variant">used this year</span>`
              : `<span class="font-headline text-headline-sm text-light-on-surface tabular-nums">${fmtDays(b.remaining)} / ${fmtDays(b.quota)}</span>
                 ${note(b).map((n) => `<span class="block font-body text-body-sm text-light-primary-container">${esc(n)}</span>`).join('')}`}
            ${b.pending ? `<span class="block font-mono text-mono-sm text-on-warning-container">${fmtDays(b.pending)} pending</span>` : ''}
          </div>`).join('')}
      </div>
      ${history.length ? `
        <h4 class="font-title text-title-sm pt-2">Leave changes by HR</h4>
        <ul class="flex flex-col divide-y divide-light-outline-variant">
          ${history.map((a) => `<li class="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div class="min-w-0"><p class="font-body text-body-md text-light-on-surface">${describe(a)}</p>
              <p class="font-body text-body-sm text-light-on-surface-variant break-words">${esc(a.reason)}</p></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">${esc(a.created_by || '—')} · ${fmtDate(a.created_at)}</span>
          </li>`).join('')}
        </ul>` : ''}`;
  }
  if (tab === 'attendance') {
    const rows = data.recent_attendance;
    return `<h3 class="font-title text-title-sm">Recent Geo-Fenced Check-Ins</h3>
      ${rows.length ? `<ul class="flex flex-col text-body-md divide-y divide-light-outline-variant">
        ${rows.map((r) => `<li class="flex items-center justify-between gap-3 py-2.5">
          <span class="font-mono text-mono-md tabular-nums">${esc(fmtDay(r.work_date))} · ${esc(fmtTime(r.check_in_at))}${r.check_out_at ? ` – ${esc(fmtTime(r.check_out_at))}` : ''}</span>
          ${attendancePill(r)}</li>`).join('')}
      </ul>` : emptyState('location_off', 'No check-ins yet')}`;
  }
  if (tab === 'documents') {
    const docs = data.documents;
    const tone = { verified: 'success', pending: 'warning', rejected: 'error' };
    return `<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Onboarding Documents</h3>
        ${canUpload ? `<button type="button" data-action="upload-doc" class="${C.btnSecondarySm}">${icon('upload_file', 'text-[18px]')}Upload</button>` : ''}</div>
      ${docs.length ? `<ul class="flex flex-col divide-y divide-light-outline-variant">
        ${docs.map((d) => `<li class="flex items-center justify-between gap-3 py-2.5">
          <div class="min-w-0"><p class="font-body text-body-md truncate">${esc(d.title)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant truncate">${esc(d.original_name)} · ${Math.max(1, Math.round(d.size_bytes / 1024))} KB</p></div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${pill(d.status[0].toUpperCase() + d.status.slice(1), tone[d.status])}
            <button type="button" data-download="${d.id}" data-name="${esc(d.original_name)}" class="${C.btnIcon} w-8 h-8" title="Download" aria-label="Download">${icon('download', 'text-[18px]')}</button>
            ${asAdmin ? `${d.status !== 'verified' ? `<button type="button" data-doc-status="verified" data-id="${d.id}" class="${C.btnIcon} w-8 h-8" title="Mark verified" aria-label="Verify">${icon('verified', 'text-[18px]')}</button>` : ''}
              ${d.status !== 'rejected' ? `<button type="button" data-doc-status="rejected" data-id="${d.id}" class="${C.btnIcon} w-8 h-8" title="Reject" aria-label="Reject">${icon('block', 'text-[18px]')}</button>` : ''}
              <button type="button" data-doc-delete="${d.id}" class="${C.btnIcon} w-8 h-8 hover:!text-light-error" title="Delete" aria-label="Delete">${icon('delete', 'text-[18px]')}</button>` : ''}
          </div></li>`).join('')}
      </ul>` : emptyState('description', 'No documents uploaded', canUpload ? 'Upload contracts, CNIC copies or certificates (PDF / image, max 5 MB).' : '')}`;
  }
  const assets = data.assets;
  const tone = { assigned: 'info', returned: 'neutral', repair: 'warning' };
  return `<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Assigned Company Hardware</h3>
      ${asAdmin ? `<button type="button" data-action="assign-asset" class="${C.btnSecondarySm}">${icon('add', 'text-[18px]')}Assign Asset</button>` : ''}</div>
    ${assets.length ? `<div class="flex flex-col gap-2">${assets.map((a) => `
      <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3">
        <div class="min-w-0"><p class="font-title text-title-sm truncate">${esc(a.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">Asset #${esc(a.asset_tag)}${a.assigned_on ? ` · since ${esc(fmtDate(a.assigned_on))}` : ''}</p></div>
        <div class="flex items-center gap-1.5 shrink-0">${pill(a.status[0].toUpperCase() + a.status.slice(1), tone[a.status])}
          ${asAdmin ? `${a.status !== 'returned' ? `<button type="button" data-asset-status="returned" data-id="${a.id}" class="${C.btnIcon} w-8 h-8" title="Mark returned" aria-label="Mark returned">${icon('assignment_return', 'text-[18px]')}</button>` : `<button type="button" data-asset-status="assigned" data-id="${a.id}" class="${C.btnIcon} w-8 h-8" title="Re-assign" aria-label="Re-assign">${icon('assignment_ind', 'text-[18px]')}</button>`}
          <button type="button" data-asset-delete="${a.id}" class="${C.btnIcon} w-8 h-8 hover:!text-light-error" title="Remove" aria-label="Remove">${icon('delete', 'text-[18px]')}</button>` : ''}
        </div></div>`).join('')}</div>` : emptyState('devices', 'No hardware assigned')}`;
}

function editablePayload(u) {
  const keys = ['name', 'email', 'personal_email', 'login_id', 'employee_code', 'role', 'phone', 'cnic', 'date_of_birth', 'gender', 'marital_status', 'address', 'department_id', 'designation', 'employment_type', 'pay_type', 'shift_id', 'geofence_id', 'manager_id', 'hire_date', 'joining_date', 'gross_salary', 'recurring_allowance', 'bank_name', 'iban'];
  return Object.fromEntries(keys.map((k) => [k, u[k] ?? null]));
}

export function showTempPassword(u, pw) {
  openModal({
    title: 'Temporary password',
    subtitle: `Share this securely with ${u.name}. It is shown only once.`,
    width: 'max-w-md',
    body: `<div class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-3 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
        <span class="font-mono text-headline-sm tabular-nums select-all">${esc(pw)}</span>
        <button type="button" data-copy class="${C.btnSecondarySm}">${icon('content_copy', 'text-[18px]')}Copy</button>
      </div>
      <p class="${C.hint}">Sign-in: <span class="font-mono">${esc(u.email)}</span> or Login ID <span class="font-mono">${esc(u.login_id)}</span>. Ask them to change it from the profile menu after signing in.</p>
      <div class="flex justify-end"><button type="button" data-close class="${C.btnPrimarySm}">Done</button></div></div>`,
    onMount: ({ el }) => el.querySelector('[data-copy]').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(pw); toast('Copied to clipboard.'); } catch { toast('Copy failed — select the text instead.', 'error'); }
    }),
  });
}

/** My Profile: which optional emails I get. Security, salary and approval emails are always sent. */
function emailPrefsCard(prefs) {
  const row = (name, title, hint) => `
    <label class="flex items-center justify-between gap-4 py-3 border-t border-light-outline-variant first:border-t-0 cursor-pointer">
      <span class="flex flex-col"><span class="font-label text-label-md text-light-on-surface">${title}</span><span class="${C.hint}">${hint}</span></span>
      <input type="checkbox" name="${name}" ${prefs[name] ? 'checked' : ''} class="w-5 h-5 shrink-0 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
    </label>`;
  return `<section id="email-prefs" class="${C.card} p-5 flex flex-col gap-2">
    <header class="flex items-center gap-2">${icon('mail', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">Email notifications</h2></header>
    <p class="${C.hint}">You always get these in the app (and as pop-ups). Choose which you also want by email.</p>
    <div class="flex flex-col">
      ${row('events', 'Company events', 'New, changed and cancelled events that HR chooses to email')}
      ${row('leave', 'Leave balance changes', 'When HR adds, removes or sets your leave days')}
      ${row('documents', 'Documents', 'When HR asks you to upload a document again')}
    </div>
    <p class="font-body text-body-sm text-light-on-surface-variant flex items-start gap-1.5 pt-1">${icon('lock', 'text-[16px] mt-0.5')}Always emailed: leave approvals and decisions, salary deductions, password and account security.</p>
  </section>`;
}

/** HR / Super Admin: give one employee more or fewer days, or a personal yearly allowance. */
function adjustLeaveModal(u, balances, done) {
  const types = balances.filter((b) => !b.is_unit);
  const y = new Date().getFullYear();
  openModal({
    title: `Adjust leave · ${u.name}`,
    subtitle: 'Only this employee is affected. The change and reason are recorded, and they get a notification.',
    width: 'max-w-xl',
    body: `<form class="flex flex-col gap-4" novalidate>
      <fieldset class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <legend class="${C.label} mb-1.5">What do you want to change?</legend>
        ${[['adjust', 'Add or remove days', 'For one year only, e.g. +2 or −1'], ['allowance', 'Set a personal yearly allowance', 'Replaces the company number from that year on']].map(([v, l, h], i) => `
          <label class="flex items-start gap-3 p-3 rounded-DEFAULT border border-light-outline-variant cursor-pointer has-[:checked]:border-light-primary-container has-[:checked]:bg-info-container/40">
            <input type="radio" name="kind" value="${v}" ${i === 0 ? 'checked' : ''} class="mt-1 text-light-primary-container focus:ring-light-primary-container">
            <span><span class="block font-title text-title-sm">${l}</span><span class="block ${C.hint}">${h}</span></span>
          </label>`).join('')}
      </fieldset>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${field('Leave type', select('leave_type_id', types.map((b) => [b.leave_type_id, b.name])), { required: true })}
        ${field('Year', select('year', [y - 1, y, y + 1].map((v) => [v, String(v)]), y), { required: true })}
        <div data-days-adjust class="sm:col-span-2">${field('Days to add or remove', input('days', { type: 'number', placeholder: 'e.g. 2 or -1', mono: true, attrs: 'step="0.5" min="-365" max="365"' }), { required: true, hint: 'Use a minus sign to remove days. Half days allowed (e.g. 1.5).' })}</div>
        <div data-days-allowance class="hidden sm:col-span-2">${field('Personal allowance (days per year)', input('allowance', { type: 'number', placeholder: 'e.g. 15', mono: true, attrs: 'step="0.5" min="0" max="365"' }), { hint: 'Leave empty to go back to the company policy.' })}</div>
        ${field('Reason', input('reason', { placeholder: 'e.g. Senior grade / overtime on release' }), { required: true, span: 'sm:col-span-2' })}
      </div>
      <p data-now class="p-3 rounded-DEFAULT bg-light-surface-container-low font-body text-body-sm text-light-on-surface-variant"></p>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm} justify-center">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm} justify-center">${icon('save', 'text-[18px]')}Save change</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const f = el.querySelector('form');
      const sync = () => {
        const kind = f.elements.kind.value;
        el.querySelector('[data-days-adjust]').classList.toggle('hidden', kind !== 'adjust');
        el.querySelector('[data-days-allowance]').classList.toggle('hidden', kind !== 'allowance');
        const b = types.find((t) => String(t.leave_type_id) === f.elements.leave_type_id.value);
        el.querySelector('[data-now]').innerHTML = b
          ? `Now (${y}): <strong class="text-light-on-surface">${fmtDays(b.remaining)} of ${fmtDays(b.quota)} days left</strong> · allowance ${fmtDays(b.base_quota)}/yr${b.custom_allowance ? ' (personal)' : ' (company policy)'}${b.adjusted ? ` · ${b.adjusted > 0 ? '+' : ''}${fmtDays(b.adjusted)} adjusted` : ''}${b.carried_over ? ` · +${fmtDays(b.carried_over)} carried over` : ''}${b.used || b.pending ? ` · ${fmtDays(b.used)} used, ${fmtDays(b.pending)} pending` : ''}`
          : '';
      };
      f.addEventListener('change', sync);
      sync();
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = formData(f);
        const kind = f.elements.kind.value;
        const days = kind === 'adjust' ? d.days : d.allowance;
        const errs = {};
        if (kind === 'adjust' && (days === null || Number(days) === 0)) errs.days = ['Enter the days to add (e.g. 2) or remove (e.g. -1).'];
        if (!d.reason) errs.reason = ['Enter a reason. The employee will see it.'];
        if (Object.keys(errs).length) { showErrors(f, { errors: errs }); return; }
        await withBusy(f.querySelector('[type=submit]'), async () => {
          try {
            const r = await post(`/employees/${u.id}/leave-adjustments`, {
              leave_type_id: Number(d.leave_type_id), kind, year: Number(d.year), days: days === null ? null : Number(days), reason: d.reason,
            });
            close();
            toast(r.message, 'success', 6000);
            done();
          } catch (err) {
            if (kind === 'allowance' && err.errors?.days) err.errors.allowance = err.errors.days;
            showErrors(f, err);
          }
        });
      });
    },
  });
}

function uploadDocModal(u, done) {
  openModal({
    title: 'Upload document',
    subtitle: 'PDF, Word or image · max 5 MB',
    width: 'max-w-md',
    body: `<form class="flex flex-col gap-4" novalidate>
      ${field('Document title', select('title', ['Employment Contract (Signed)', 'National ID (CNIC) Copy', 'Educational Certificate', 'Experience Letter', 'Medical Certificate', 'Other'].map((t) => [t, t])), { required: true })}
      <label class="flex flex-col gap-1.5"><span class="${C.label}">File <span class="text-light-error">*</span></span>
        <input type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" class="${C.input} file:mr-3 file:px-3 file:py-1.5 file:rounded-DEFAULT file:border-0 file:bg-light-secondary-container file:text-light-on-secondary-container file:font-label"></label>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">${icon('upload', 'text-[18px]')}Upload</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const file = form.elements.file.files[0];
        if (!file) { showErrors(form, { errors: { file: ['Choose a file to upload.'] } }); return; }
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try {
            const payload = await readFileBase64(file, 5 * 1048576);
            const r = await post(`/employees/${u.id}/documents`, { title: form.elements.title.value, file: payload });
            toast(r.message); close(); done();
          } catch (err) { showErrors(form, err.errors ? err : { errors: { file: [err.message] } }); }
        });
      });
    },
  });
}

function assetModal(u, done) {
  openModal({
    title: 'Assign asset',
    subtitle: `Company hardware issued to ${u.name}.`,
    width: 'max-w-md',
    body: `<form class="flex flex-col gap-4" novalidate>
      ${field('Asset name', input('name', { placeholder: 'MacBook Pro 14" M3' }), { required: true })}
      ${field('Asset tag', input('asset_tag', { placeholder: 'ST-MBP-090', mono: true }), { required: true })}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">Assign</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try { const r = await post(`/employees/${u.id}/assets`, formData(form)); toast(r.message); close(); done(); } catch (err) { showErrors(form, err); }
        });
      });
    },
  });
}

export { navigate };
