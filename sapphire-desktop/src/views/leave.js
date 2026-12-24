import { get, post, put, del, downloadFile } from '../api.js';
import { adminMode, isSuperAdmin } from '../state.js';
import { newPage } from '../shell.js';
import { loadLookups } from '../lookups.js';
import { C, esc, icon, pill, avatar, on, toast, openModal, confirmDialog, field, input, textarea, formData, fillForm, showErrors, withBusy, loading, errorBlock, emptyState, fmtDayShort, fmtDay, fmtDays, leaveStatusPill } from '../ui.js';

let statusFilter = 'pending';
const UNIT_CODES = ['wfh', 'half_day'];

const dateRange = (r) => {
  const same = r.start_date === r.end_date;
  const half = r.duration_type !== 'full' ? ` · ${r.duration_type === 'first_half' ? '1st half' : '2nd half'}` : '';
  const charged = r.annual_days_charged ? ` · −${fmtDays(r.annual_days_charged)} annual` : r.salary_days_charged ? ` · −${fmtDays(r.salary_days_charged)}d salary` : '';
  return `${same ? fmtDay(r.start_date) : `${fmtDayShort(r.start_date)} – ${fmtDay(r.end_date)}`} (${fmtDays(r.days)}d)${half}${charged}`;
};

/** Approve/decline buttons only for the assigned approver; otherwise who it is waiting on. */
export function approvalCell(r) {
  if (r.status === 'pending' && r.can_decide) {
    return `<div class="inline-flex items-center gap-2">
      <button type="button" data-approve="${r.id}" class="px-3 py-1 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary">Approve</button>
      <button type="button" data-decline="${r.id}" class="px-3 py-1 rounded-DEFAULT border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low">Decline</button></div>`;
  }
  if (r.status === 'pending') return `<span class="font-label text-label-sm text-on-warning-container">Awaiting ${esc(r.approver_label)}</span>`;
  if (r.status === 'cancelled') return `<span class="font-label text-label-sm text-light-on-surface-variant">Withdrawn</span>`;
  return `<span class="font-label text-label-sm text-light-on-surface-variant">${r.status === 'approved' ? 'Approved' : 'Declined'} · ${esc(r.approver_label)}</span>`;
}

/** Approve / decline / document handlers, shared by HR and Team Lead screens. */
export function bindApprovalActions(root, reload) {
  on(root, 'click', '[data-approve]', (e, b) => decisionModal(b.dataset.approve, 'approve', reload));
  on(root, 'click', '[data-decline]', (e, b) => decisionModal(b.dataset.decline, 'decline', reload));
}

export async function renderLeave() {
  const admin = adminMode();
  const root = newPage(admin ? 'Leave Types & Policy Management' : 'My Leave Requests');
  root.innerHTML = loading();

  let types = []; let balances = []; let requests = [];
  try {
    const calls = [get('/leave/balances')];
    if (admin) calls.push(get('/leave-types'), get('/leave/requests', { status: statusFilter }));
    else calls.push(get('/leave/requests/me'));
    const res = await Promise.all(calls);
    balances = res[0].balances;
    if (admin) { types = res[1].leave_types; requests = res[2].requests; } else { requests = res[1].requests; }
  } catch (err) { root.innerHTML = errorBlock(err); root.querySelector('[data-action="retry"]').onclick = renderLeave; return; }

  const bal = Object.fromEntries(balances.map((b) => [b.leave_type_id, b]));

  if (admin) {
    root.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-md text-light-on-surface">Company Leave Policies</h1>
          <p class="${C.hint}">Leave entitlements, carry-over rules, and approval workflows for Sapphire Technologies.</p>
        </div>
        <div class="flex items-center gap-3">
          <button type="button" data-action="add-type" class="${C.btnSecondary}">${icon('add', 'text-[18px]')}<span>Add Leave Type</span></button>
          ${isSuperAdmin() ? '' : `<a href="#/leave/request" class="${C.btnPrimary}">${icon('event_available', 'text-[18px]')}<span>Request Leave</span></a>`}
        </div>
      </div>
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        ${types.map((t) => {
          const b = bal[t.id];
          return `<article class="h-full ${C.card} p-5 flex flex-col justify-between gap-4 ${t.is_active ? '' : 'opacity-60'}">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-title text-title-md text-light-on-surface">${esc(t.name)}</span>
                <div class="flex items-center gap-1">${t.is_active ? pill(t.tag_label, t.is_paid ? 'success' : 'neutral') : pill('Archived', 'neutral')}
                  <button type="button" data-edit-type="${t.id}" class="${C.btnIcon} w-7 h-7" aria-label="Edit ${esc(t.name)}" title="Edit policy">${icon('edit', 'text-[16px]')}</button></div>
              </div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${UNIT_CODES.includes(t.code) ? '2 = 1 Annual' : `${t.days_per_year} Days`}<span class="font-body text-body-sm text-light-on-surface-variant"> ${UNIT_CODES.includes(t.code) ? 'day' : esc(t.unit_label)}</span></p>
              <p class="${C.hint}">${esc(t.description || '')}</p>
              ${t.carry_over_max ? `<span class="self-start">${pill('Unused days carry over', 'info')}</span>` : ''}
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">${b ? 'Your Balance' : 'Entitlement'}</span>
              <span class="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">${b ? (b.is_unit ? `${fmtDays(b.units_used)} used` : `${fmtDays(b.remaining)} Days Left`) : (UNIT_CODES.includes(t.code) ? 'No fixed quota' : `${t.days_per_year} Days / yr`)}</span>
            </div>
          </article>`;
        }).join('')}
      </section>
      <section class="${C.card} overflow-hidden">
        <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-headline text-headline-sm text-light-on-surface">Leave Requests &amp; Policy Compliance</h2>
          <div class="flex items-center gap-3">
            <span class="font-mono text-mono-sm text-light-on-surface-variant">Showing ${requests.length} ${statusFilter === 'all' ? '' : statusFilter} request${requests.length === 1 ? '' : 's'}</span>
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${['pending', 'approved', 'declined', 'all'].map((s) => `<button type="button" data-filter="${s}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${s === statusFilter ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm' : 'text-light-on-surface-variant hover:text-light-on-surface'}">${s}</button>`).join('')}
            </div>
          </div>
        </div>
        ${requests.length ? `<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${C.th}">Employee</th><th scope="col" class="${C.th}">Leave Type</th><th scope="col" class="${C.th}">Dates</th>
            <th scope="col" class="${C.th}">Policy Check</th><th scope="col" class="${C.th}">Status</th><th scope="col" class="${C.th} text-right">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${requests.map((r) => `<tr class="align-top">
              <td class="${C.td}"><div class="flex items-center gap-2.5">${avatar(r.user, 'w-8 h-8', 'text-label-sm')}<div><p class="font-title text-title-sm">${esc(r.user?.name)} (${esc(r.user?.employee_code)})</p><p class="${C.hint} max-w-xs line-clamp-2" title="${esc(r.reason)}">${esc(r.reason)}</p></div></div></td>
              <td class="${C.td}">${esc(r.leave_type.name)}</td>
              <td class="${C.tdMono}">${esc(dateRange(r))}</td>
              <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${esc(r.policy_check || '—')}${r.has_document ? `<button type="button" data-doc="${r.id}" data-name="${esc(r.document_name || 'document')}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${icon('attach_file', 'text-[14px]')}Document</button>` : ''}</td>
              <td class="px-4 py-3.5">${leaveStatusPill(r.status)}${r.decision_note ? `<p class="${C.hint} mt-1">${esc(r.decision_note)}</p>` : ''}</td>
              <td class="px-4 py-3.5 text-right">${approvalCell(r)}</td>
            </tr>`).join('')}
          </tbody></table></div>` : emptyState('inbox', `No ${statusFilter === 'all' ? '' : statusFilter} leave requests`)}
      </section>`;
  } else {
    root.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-md text-light-on-surface">My Leave Entitlements</h1>
          <p class="${C.hint}">Available balances and leave types according to Sapphire Technologies ${new Date().getFullYear()} policy.</p>
        </div>
        <a href="#/leave/request" class="${C.btnPrimary}">${icon('event_available', 'text-[18px]')}<span>Request Leave</span></a>
      </div>
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        ${balances.map((b) => {
          if (b.is_unit) {
            return `<article class="h-full ${C.card} p-5 flex flex-col justify-between gap-4">
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${esc(b.name)}</span>${pill(b.tag_label, 'info')}</div>
                <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${fmtDays(b.units_used)}<span class="font-body text-body-sm text-light-on-surface-variant"> used this year</span></p>
                <p class="${C.hint}">Every 2 Work From Home / Half Days = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted.</p>
              </div>
              <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
                <span class="text-light-on-surface-variant">Pending</span>
                <span class="font-mono text-mono-md tabular-nums">${fmtDays(b.pending)}</span>
              </div>
            </article>`;
          }
          const parental = b.code === 'parental';
          const rules = [`${fmtDays(b.base_quota ?? b.quota)} days/yr${b.custom_allowance ? ' (your personal allowance)' : ''}`, b.adjusted ? `${b.adjusted > 0 ? '+' : '−'}${fmtDays(Math.abs(b.adjusted))} adjusted by HR this year` : null, b.carried_over ? `+${fmtDays(b.carried_over)} carried over from last year` : null, b.notice_hours ? `${b.notice_hours}h advance notice required` : null, b.requires_document_after_days ? `Medical document for more than ${b.requires_document_after_days - 1} consecutive days` : null, b.code === 'sick' ? 'Approved by Team Lead' : null, b.used_by_wfh_half_day ? `${fmtDays(b.used_by_wfh_half_day)} used by Work From Home / Half Days` : null].filter(Boolean).join(' · ');
          return `<article class="h-full ${C.card} p-5 flex flex-col justify-between gap-4">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${esc(b.name)}</span>${pill(parental ? 'Eligible' : b.tag_label, 'success')}</div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${fmtDays(b.remaining)} Days<span class="font-body text-body-sm text-light-on-surface-variant"> ${parental && b.quota <= 14 ? 'Paternity' : 'left'}</span></p>
              <p class="${C.hint}">${esc(parental ? 'Confirmed permanent employee benefit.' : rules)}</p>
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">Used / Pending</span>
              <span class="font-mono text-mono-md tabular-nums">${fmtDays(b.used)} / ${fmtDays(b.pending)}</span>
            </div>
          </article>`;
        }).join('')}
      </section>
      <section class="${C.card} overflow-hidden">
        <div class="p-5 border-b border-light-outline-variant"><h2 class="font-headline text-headline-sm text-light-on-surface">My Leave History</h2></div>
        ${requests.length ? `<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${C.th}">Leave Type</th><th scope="col" class="${C.th}">Dates</th><th scope="col" class="${C.th}">Approver</th><th scope="col" class="${C.th}">Status</th><th scope="col" class="${C.th} text-right"></th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${requests.map((r) => `<tr>
              <td class="${C.td}">${esc(r.leave_type.name)}<p class="${C.hint} max-w-xs truncate" title="${esc(r.reason)}">${esc(r.reason)}</p></td>
              <td class="${C.tdMono}">${esc(dateRange(r))}</td>
              <td class="${C.td}">${esc(r.approver_label || '—')}</td>
              <td class="px-4 py-3.5">${leaveStatusPill(r.status)}${r.decision_note ? `<p class="${C.hint} mt-1">${esc(r.decision_note)}</p>` : ''}</td>
              <td class="px-4 py-3.5 text-right">${r.status === 'pending' ? `<button type="button" data-cancel="${r.id}" class="${C.btnDangerSm}">Withdraw</button>` : ''}</td>
            </tr>`).join('')}
          </tbody></table></div>` : emptyState('beach_access', 'No leave requests yet', 'Your requests and their approval status will appear here.')}
      </section>`;
  }

  on(root, 'click', '[data-filter]', (e, b) => { statusFilter = b.dataset.filter; renderLeave(); });
  bindApprovalActions(root, renderLeave);
  on(root, 'click', '[data-cancel]', async (e, b) => {
    if (!(await confirmDialog({ title: 'Withdraw leave request?', message: 'Your manager will no longer see this request.', confirmText: 'Withdraw', danger: true }))) return;
    try { const r = await post(`/leave/requests/${b.dataset.cancel}/cancel`); toast(r.message); renderLeave(); } catch (err) { toast(err.message, 'error'); }
  });
  on(root, 'click', '[data-action="add-type"]', () => typeModal());
  on(root, 'click', '[data-edit-type]', (e, b) => typeModal(types.find((t) => String(t.id) === b.dataset.editType)));
}

/** Approve or decline with an optional note. The employee gets it in the app, as a pop-up and by email. */
function decisionModal(id, action, reload = renderLeave) {
  const approve = action === 'approve';
  openModal({
    title: approve ? 'Approve leave request' : 'Decline leave request',
    subtitle: 'The employee is notified in the app, with a pop-up and by email, including your note.',
    width: 'max-w-md',
    body: `<form class="flex flex-col gap-4" novalidate>
      ${field(approve ? 'Note (optional)' : 'Reason (optional)', textarea('note', { rows: 3, placeholder: approve ? 'e.g., Enjoy your time off — please hand over the release tasks to Talha.' : 'e.g., Overlaps with release week — please pick other dates.' }))}
      <p data-count class="${C.hint} -mt-2 text-right tabular-nums">0 / 191</p>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        ${approve
          ? `<button type="submit" class="${C.btnPrimarySm}">${icon('check', 'text-[18px]')}Approve Request</button>`
          : `<button type="submit" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90">${icon('block', 'text-[18px]')}Decline Request</button>`}
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      const note = form.elements.note;
      note.maxLength = 191;
      note.addEventListener('input', () => { el.querySelector('[data-count]').textContent = `${note.value.length} / 191`; });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try { const r = await post(`/leave/requests/${id}/${action}`, formData(form)); toast(r.message); close(); reload(); } catch (err) { showErrors(form, err); }
        });
      });
    },
  });
}

function typeModal(t = null) {
  openModal({
    title: t ? `Edit ${t.name}` : 'Add leave type',
    subtitle: 'Entitlement and approval rules applied to every request.',
    body: `<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${field('Name', input('name', { placeholder: 'e.g., Bereavement Leave' }), { required: true })}
      ${field('Code', input('code', { placeholder: 'auto from name', mono: true }), { hint: 'Short identifier, e.g. bereavement' })}
      ${field('Days per year', input('days_per_year', { type: 'number', attrs: 'min="0" max="366"', mono: true }), { required: true })}
      ${field('Unit label', input('unit_label', { placeholder: '/ yr' }))}
      ${field('Advance notice (hours)', input('notice_hours', { type: 'number', attrs: 'min="0"', mono: true }), { hint: '0 = no notice needed' })}
      ${field('Document required after (days)', input('requires_document_after_days', { type: 'number', attrs: 'min="1"', mono: true }), { hint: 'Empty = never required' })}
      ${field('Max carry-over (days)', input('carry_over_max', { type: 'number', attrs: 'min="0"', mono: true }))}
      ${field('Badge label', input('tag_label', { placeholder: 'Paid' }))}
      ${field('Description', textarea('description', { rows: 2 }), { span: 'sm:col-span-2' })}
      <label class="flex items-center gap-2"><input type="checkbox" name="is_paid" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${C.label}">Paid leave</span></label>
      <label class="flex items-center gap-2"><input type="checkbox" name="is_active" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${C.label}">Active (employees can request it)</span></label>
      <div class="sm:col-span-2 flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
        ${t ? `<button type="button" data-delete class="${C.btnDangerSm}">${icon('delete', 'text-[16px]')}Delete / archive</button>` : '<span></span>'}
        <div class="flex gap-3"><button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">${icon('save', 'text-[18px]')}Save Policy</button></div>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      fillForm(form, t || { is_paid: true, is_active: true, unit_label: '/ yr', notice_hours: 0, carry_over_max: 0 });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = formData(form);
        ['days_per_year', 'notice_hours', 'requires_document_after_days', 'carry_over_max'].forEach((k) => { if (d[k] !== null) d[k] = Number(d[k]); });
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try { const r = t ? await put(`/leave-types/${t.id}`, d) : await post('/leave-types', d); toast(r.message); close(); await loadLookups(); renderLeave(); } catch (err) { showErrors(form, err); }
        });
      });
      el.querySelector('[data-delete]')?.addEventListener('click', async () => {
        if (!(await confirmDialog({ title: `Delete ${t.name}?`, message: 'Types with existing requests are archived instead of deleted.', confirmText: 'Delete', danger: true }))) return;
        try { const r = await del(`/leave-types/${t.id}`); toast(r.message); close(); await loadLookups(); renderLeave(); } catch (err) { toast(err.message, 'error'); }
      });
    },
  });
}
