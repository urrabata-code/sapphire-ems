import { get } from '../api.js';
import { newPage } from '../shell.js';
import { C, esc, icon, pill, avatar, on, loading, errorBlock, emptyState, fmtDay, fmtDayShort, fmtDays, fmtTime, attendancePill, leaveStatusPill } from '../ui.js';
import { approvalCell, bindApprovalActions } from './leave.js';

let statusFilter = 'pending';

const dateRange = (r) => (r.start_date === r.end_date ? fmtDay(r.start_date) : `${fmtDayShort(r.start_date)} – ${fmtDay(r.end_date)}`) + ` (${fmtDays(r.days)}d)`;

export async function renderTeam() {
  const root = newPage('Team & Approvals');
  root.innerHTML = loading();

  let team; let requests;
  try {
    [team, { requests }] = await Promise.all([get('/team/members'), get('/team/leave-requests', { status: statusFilter })]);
  } catch (err) { root.innerHTML = errorBlock(err); root.querySelector('[data-action="retry"]').onclick = renderTeam; return; }

  const waiting = requests.filter((r) => r.can_decide).length;
  const present = team.members.filter((m) => m.today).length;

  root.innerHTML = `
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">My Team</h1>
      <p class="${C.hint}">Sick leave requests from your team come to you for approval. Other leave types are approved by HR.</p>
    </div>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="${C.card} p-5"><span class="${C.dt}">Team Members</span><p class="font-headline text-headline-lg tabular-nums">${team.members.length}</p></div>
      <div class="${C.card} p-5"><span class="${C.dt}">Checked In Today</span><p class="font-headline text-headline-lg tabular-nums">${present} / ${team.members.length}</p></div>
      <div class="${C.card} p-5"><span class="${C.dt}">Awaiting Your Approval</span><p class="font-headline text-headline-lg tabular-nums ${waiting ? 'text-on-warning-container' : ''}">${waiting}</p></div>
    </section>

    <section class="${C.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <h2 class="font-headline text-headline-sm text-light-on-surface">Team Leave Requests</h2>
        <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
          ${['pending', 'approved', 'declined', 'all'].map((s) => `<button type="button" data-filter="${s}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${s === statusFilter ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm' : 'text-light-on-surface-variant hover:text-light-on-surface'}">${s}</button>`).join('')}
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
            <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${esc(r.policy_check || '—')}${r.has_document ? `<button type="button" data-doc="${r.id}" data-name="${esc(r.document_name || 'document')}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${icon('attach_file', 'text-[14px]')}Medical document</button>` : ''}</td>
            <td class="px-4 py-3.5">${leaveStatusPill(r.status)}${r.decision_note ? `<p class="${C.hint} mt-1">${esc(r.decision_note)}</p>` : ''}</td>
            <td class="px-4 py-3.5 text-right">${approvalCell(r)}</td>
          </tr>`).join('')}
        </tbody></table></div>` : emptyState('inbox', `No ${statusFilter === 'all' ? '' : statusFilter} team leave requests`)}
    </section>

    <section class="${C.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant"><h2 class="font-headline text-headline-sm text-light-on-surface">Today's Team Attendance</h2></div>
      ${team.members.length ? `<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
          <th scope="col" class="${C.th}">Member</th><th scope="col" class="${C.th}">Check-In</th><th scope="col" class="${C.th}">Check-Out</th><th scope="col" class="${C.th}">Status</th><th scope="col" class="${C.th}">Late Points</th>
        </tr></thead>
        <tbody class="divide-y divide-light-outline-variant">
          ${team.members.map((m) => `<tr>
            <td class="${C.td}"><div class="flex items-center gap-2.5">${avatar(m, 'w-8 h-8', 'text-label-sm')}<div><p class="font-title text-title-sm">${esc(m.name)} (${esc(m.employee_code)})</p><p class="${C.hint}">${esc(m.designation || '')}</p></div></div></td>
            <td class="${C.tdMono}">${m.today ? esc(fmtTime(m.today.check_in_at)) : '—'}</td>
            <td class="${C.tdMono}">${m.today?.check_out_at ? esc(fmtTime(m.today.check_out_at)) : '—'}</td>
            <td class="px-4 py-3.5">${m.today ? attendancePill(m.today) : pill('Not checked in', 'neutral')}</td>
            <td class="px-4 py-3.5">${m.late_streak ? pill(`${m.late_streak} / 5 late points`, m.late_streak >= 3 ? 'error' : 'warning') : pill('On track', 'success')}</td>
          </tr>`).join('')}
        </tbody></table></div>` : emptyState('group_off', 'No team members', 'HR assigns team members by setting you as their Reporting Line Manager.')}
    </section>`;

  on(root, 'click', '[data-filter]', (e, b) => { statusFilter = b.dataset.filter; renderTeam(); });
  bindApprovalActions(root, renderTeam);
}
