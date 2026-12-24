import { get, post } from '../api.js';
import { state, isSuperAdmin, ROLE_LABELS } from '../state.js';
import { newPage, setPendingRegistrations } from '../shell.js';
import { loadLookups } from '../lookups.js';
import { C, esc, icon, pill, on, field, input, select, textarea, formData, showErrors, withBusy, toast, openModal, loading, errorBlock, emptyState, fmtDate, fmtDay, todayISO } from '../ui.js';

const TABS = [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']];
let tab = 'pending';

/** HR Manager + Super Admin: approve or reject people who registered from the login page. */
export async function renderRegistrations() {
  const root = newPage('Registrations');
  root.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">Registration Requests</h1>
        <p class="${C.hint}">People who registered themselves from the sign-in screen. Approving creates their employee account with the password they chose.</p>
      </div>
    </div>
    <div role="tablist" class="flex gap-1 p-1 rounded-DEFAULT bg-light-surface-container w-full sm:w-fit overflow-x-auto">
      ${TABS.map(([v, l]) => `<button type="button" role="tab" data-tab="${v}" aria-selected="${v === tab}" class="flex-1 sm:flex-none px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap ${v === tab ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm' : 'text-light-on-surface-variant hover:text-light-on-surface'}">${l}<span data-count="${v}"></span></button>`).join('')}
    </div>
    <div id="reg-list" class="${C.card} overflow-hidden">${loading()}</div>`;

  const list = root.querySelector('#reg-list');
  let items = [];

  const load = async () => {
    list.innerHTML = loading();
    try {
      const r = await get('/registrations', { status: tab });
      items = r.requests;
      setPendingRegistrations(r.pending_count);
      root.querySelector('[data-count="pending"]').innerHTML = r.pending_count ? ` <span class="ml-1 px-1.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm tabular-nums">${r.pending_count}</span>` : '';
      list.innerHTML = items.length ? table() : emptyState('how_to_reg', tab === 'pending' ? 'No requests waiting' : `No ${tab} requests`,
        tab === 'pending' ? 'New sign-ups from the login page will appear here.' : '');
    } catch (err) { list.innerHTML = errorBlock(err); }
  };

  const table = () => `
    <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${C.th}">Applicant</th><th scope="col" class="${C.th}">Phone</th><th scope="col" class="${C.th}">Department</th>
        <th scope="col" class="${C.th}">Designation</th><th scope="col" class="${C.th}">Submitted</th>
        <th scope="col" class="${C.th}">${tab === 'pending' ? '' : tab === 'approved' ? 'Account' : 'Reason'}</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${items.map((r) => `
          <tr>
            <td class="${C.td}"><p class="font-title text-title-sm">${esc(r.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant break-all">${esc(r.email)}</p></td>
            <td class="${C.td} font-mono text-mono-sm whitespace-nowrap">${esc(r.phone || '—')}</td>
            <td class="${C.td}">${esc(r.department || '—')}</td>
            <td class="${C.td}">${esc(r.designation || '—')}</td>
            <td class="${C.td} whitespace-nowrap">${fmtDate(r.submitted_at)}</td>
            <td class="px-4 py-3">${tab === 'pending'
              ? `<div class="flex justify-end gap-2">
                  <button type="button" data-review="${r.id}" class="${C.btnPrimarySm} whitespace-nowrap">${icon('fact_check', 'text-[18px]')}Review</button>
                  <button type="button" data-reject="${r.id}" class="${C.btnSecondarySm} whitespace-nowrap">${icon('block', 'text-[18px]')}Reject</button>
                </div>`
              : tab === 'approved'
                ? `<div class="flex flex-col gap-0.5">${pill('Approved', 'success')}<span class="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">Login ID ${esc(r.login_id || '—')} · by ${esc(r.reviewed_by || '—')}</span>${r.user_id ? `<a href="#/employees/${r.user_id}" class="font-label text-label-md text-light-primary-container hover:underline">Open profile</a>` : ''}</div>`
                : `<div class="flex flex-col gap-0.5">${pill('Rejected', 'error')}<span class="font-body text-body-sm text-light-on-surface-variant">${esc(r.rejection_reason || 'No reason given')} · by ${esc(r.reviewed_by || '—')}</span></div>`}
            </td>
          </tr>`).join('')}
      </tbody></table></div>`;

  on(root, 'click', '[data-tab]', (e, b) => { tab = b.dataset.tab; renderRegistrations(); });
  on(root, 'click', '[data-action="retry"]', load);
  on(root, 'click', '[data-review]', (e, b) => review(items.find((x) => String(x.id) === b.dataset.review), load));
  on(root, 'click', '[data-reject]', (e, b) => reject(items.find((x) => String(x.id) === b.dataset.reject), load));
  load();
}

function detail(label, value) {
  return `<div class="flex flex-col gap-0.5"><span class="${C.label}">${esc(label)}</span><span class="font-body text-body-md text-light-on-surface break-words">${esc(value || '—')}</span></div>`;
}

async function review(r, reload) {
  if (!state.lookups) { try { await loadLookups(); } catch { /* handled below */ } }
  const L = state.lookups || { departments: [], shifts: [], geofences: [], colleagues: [] };
  const roles = isSuperAdmin() ? ['employee', 'team_lead', 'hr_manager'] : ['employee', 'team_lead'];
  // Suggest the department's Team Lead as line manager.
  const dept = L.departments.find((d) => d.id === r.department_id);
  const lead = L.colleagues.find((c) => c.role === 'team_lead' && dept && c.department === dept.name);
  const officeZone = L.geofences.find((g) => !g.is_remote_exempt);

  openModal({
    title: `Review ${r.name}`,
    subtitle: `Registered ${fmtDay(r.submitted_at)}. Approving creates the account; they sign in with the password they chose.`,
    width: 'max-w-3xl',
    body: `<div class="flex flex-col gap-5">
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-DEFAULT bg-light-surface-container-low">
        ${detail('Email', r.email)}${detail('Phone', r.phone)}${detail('CNIC', r.cnic)}
        ${detail('Date of birth', r.date_of_birth ? fmtDate(r.date_of_birth) : '')}${detail('Gender', r.gender ? r.gender[0].toUpperCase() + r.gender.slice(1) : '')}${detail('Address', r.address)}
      </section>
      <form class="flex flex-col gap-4" novalidate>
        <h3 class="font-title text-title-md text-light-on-surface">Employment details</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${field('Access role', select('role', roles.map((x) => [x, ROLE_LABELS[x]]), 'employee'), { required: true })}
          ${field('Department', select('department_id', [['', 'No department'], ...L.departments.map((d) => [d.id, d.name])], r.department_id ?? ''))}
          ${field('Designation', input('designation', { value: r.designation || '', placeholder: 'e.g., Software Engineer' }))}
          ${field('Reporting line manager', select('manager_id', [['', 'No line manager'], ...L.colleagues.map((c) => [c.id, `${c.name} (${c.employee_code})`])], lead?.id ?? ''))}
          ${field('Shift schedule', select('shift_id', L.shifts.map((s) => [s.id, `${s.name} (${s.start_time} – ${s.end_time})`]), L.shifts[0]?.id ?? ''))}
          ${field('Work location (geofence)', select('geofence_id', L.geofences.map((g) => [g.id, g.label]), officeZone?.id ?? ''))}
          ${field('Joining date', input('joining_date', { type: 'date', value: todayISO() }))}
          ${field('Gross salary (PKR / month)', input('gross_salary', { type: 'number', placeholder: 'e.g., 120000', mono: true, attrs: 'min="0" step="1000"' }), { hint: 'Used for salary deductions. You can set it later.' })}
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${C.btnSecondarySm} justify-center">Cancel</button>
          <button type="submit" class="${C.btnPrimarySm} justify-center">${icon('how_to_reg', 'text-[18px]')}Approve &amp; create account</button>
        </div>
      </form>
    </div>`,
    onMount: ({ el, close }) => {
      const f = el.querySelector('form');
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(f.querySelector('[type=submit]'), async () => {
          try {
            const res = await post(`/registrations/${r.id}/approve`, formData(f));
            close();
            toast(res.message, 'success', 8000);
            loadLookups().catch(() => {});
            reload();
          } catch (err) { showErrors(f, err); }
        });
      });
    },
  });
}

function reject(r, reload) {
  openModal({
    title: `Reject ${r.name}?`,
    subtitle: 'No account is created. They get an email with your reason.',
    width: 'max-w-md',
    body: `<form class="flex flex-col gap-4" novalidate>
      ${field('Reason (optional)', textarea('reason', { rows: 3, placeholder: 'e.g., Please register with your Sapphire work email.' }))}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90">${icon('block', 'text-[18px]')}Reject request</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const f = el.querySelector('form');
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(f.querySelector('[type=submit]'), async () => {
          try {
            const res = await post(`/registrations/${r.id}/reject`, formData(f));
            close();
            toast(res.message);
            reload();
          } catch (err) { showErrors(f, err); }
        });
      });
    },
  });
}
