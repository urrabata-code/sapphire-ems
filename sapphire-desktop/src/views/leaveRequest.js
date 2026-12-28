import { get, post } from '../api.js';
import { state } from '../state.js';
import { newPage } from '../shell.js';
import { navigate } from '../router.js';
import { C, esc, icon, field, input, select, textarea, formData, showErrors, withBusy, toast, loading, errorBlock, readFileBase64, fmtDays, fmtDay, todayISO } from '../ui.js';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function defaultStart() {
  const d = new Date(); d.setDate(d.getDate() + 3);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d;
}

export async function renderLeaveRequest() {
  const monthStart = `${todayISO().slice(0, 7)}-01`; // past days allowed within the current month only
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const root = newPage('Request Leave');
  root.innerHTML = loading();

  let balances; let me;
  try {
    [{ balances }, me] = await Promise.all([get('/leave/balances'), get('/me/profile')]);
  } catch (err) { root.innerHTML = errorBlock(err); root.querySelector('[data-action="retry"]').onclick = renderLeaveRequest; return; }
  const manager = me.employee.manager;
  const annualLeft = balances.find((b) => b.code === 'annual')?.available ?? 0;
  const preselect = balances.find((b) => b.code === params.get('type'))?.leave_type_id ?? balances[0]?.leave_type_id;
  const colleagues = (state.lookups?.colleagues || []).filter((c) => c.id !== state.user.id);

  const start = defaultStart(); const end = new Date(start); end.setDate(end.getDate() + 2);
  while (end.getDay() === 0 || end.getDay() === 6) end.setDate(end.getDate() + 1);

  root.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">Request Time Off</h1>
        <p class="${C.hint}">Submit a leave application for manager review according to Sapphire Technologies ${new Date().getFullYear()} leave policies.</p>
      </div>
      <a href="#/leave" class="${C.btnSecondarySm}">${icon('arrow_back', 'text-[18px]')}Back to My Leave</a>
    </div>
    <form class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" novalidate>
      <div class="lg:col-span-8 flex flex-col gap-6">
        <section class="${C.card} p-6 flex flex-col gap-5">
          <header class="${C.sectionHead}">${icon('event_available', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">1. Leave Type &amp; Dates</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label class="flex flex-col gap-1.5">
              <span class="${C.label}">Leave Type <span class="text-light-error">*</span></span>
              ${select('leave_type_id', balances.map((b) => [b.leave_type_id, b.is_unit ? `${b.name} (${fmtDays(b.units_used)} used this year)` : `${b.name} (${fmtDays(b.available)} days ${b.code === 'parental' && b.quota <= 14 ? 'Paternity' : 'left'})`]), preselect)}
              <span id="type-hint" class="${C.hint}"></span>
            </label>
            <div data-duration-wrap class="hidden">${field('Which half?', select('duration_type', [['full', 'Full Day(s)'], ['first_half', 'First Half (morning)'], ['second_half', 'Second Half (afternoon)']], 'full'), { required: true, hint: 'Every 2 Half Days / Work From Home days = 1 Annual Leave day.' })}</div>
            ${field('Start Date', input('start_date', { type: 'date', value: iso(start), attrs: `min="${monthStart}"` }), { required: true, hint: 'Missed a day? You can pick past days from this month.' })}
            ${field('End Date', input('end_date', { type: 'date', value: iso(end), attrs: `min="${monthStart}"` }), { required: true, hint: 'Weekends and company holidays are excluded automatically.' })}
            ${field('Reason for Leave', textarea('reason', { rows: 3, placeholder: 'Briefly explain your leave request for your line manager...' }), { required: true, span: 'sm:col-span-2', hint: `Visible to your reporting manager${manager ? ` (${manager.name})` : ''} and HR Admin.` })}
          </div>
        </section>
        <section class="${C.card} p-6 flex flex-col gap-5">
          <header class="${C.sectionHead}">${icon('assignment_ind', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">2. Work Handover &amp; Supporting Documents</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${field('Backup Colleague', select('backup_user_id', [['', 'No backup needed'], ...colleagues.map((c) => [c.id, `${c.name} (${c.employee_code})${c.department ? ` — ${c.department}` : ''}`])]), { hint: 'Recommended for absences longer than 2 working days.' })}
            ${field('Emergency Contact Number', input('emergency_contact', { type: 'tel', value: me.employee.phone || '', placeholder: '+92 300 0000000', mono: true }), { hint: 'Used only for urgent production escalations.' })}
            <div class="sm:col-span-2 flex flex-col gap-1.5">
              <span class="${C.label}">Supporting Document (Optional)</span>
              <div data-dropzone class="p-5 rounded-DEFAULT border-2 border-dashed border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-4 transition-colors duration-state-change">
                <div class="flex items-center gap-3">
                  <span class="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">${icon('upload_file')}</span>
                  <div><p id="file-label" class="font-title text-title-sm">Attach PDF or Image (Max 5 MB)</p><p class="${C.hint}">Required for Sick Leave of more than 2 consecutive days.</p></div>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" data-action="clear-file" class="hidden ${C.btnDangerSm}">Remove</button>
                  <label class="${C.btnSecondarySm} cursor-pointer">Browse File<input type="file" name="document" accept=".pdf,.png,.jpg,.jpeg,.webp" class="hidden"></label>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <aside class="lg:col-span-4 flex flex-col gap-4">
        <article class="${C.card} p-5 flex flex-col gap-4">
          <h2 class="font-title text-title-md">Leave Summary &amp; Policy Check</h2>
          <div id="summary" class="flex flex-col gap-4"></div>
          <div class="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
            <button type="submit" class="${C.btnPrimary} w-full">${icon('send', 'text-[20px]')}<span>Submit Leave Request</span></button>
            <a href="#/leave" class="${C.btnSecondary} w-full">Cancel</a>
          </div>
        </article>
      </aside>
    </form>`;

  const form = root.querySelector('form');
  if (/^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '')) {
    form.elements.start_date.value = params.get('date');
    form.elements.end_date.value = params.get('date');
  }
  const summary = root.querySelector('#summary');
  const fileInput = form.elements.document;
  const dz = root.querySelector('[data-dropzone]');
  let file = null;
  let seq = 0;

  const setFile = (f) => {
    file = f;
    root.querySelector('#file-label').textContent = f ? `${f.name} · ${Math.max(1, Math.round(f.size / 1024))} KB` : 'Attach PDF or Image (Max 5 MB)';
    root.querySelector('[data-action="clear-file"]').classList.toggle('hidden', !f);
    if (!f) fileInput.value = '';
    refresh();
  };
  fileInput.addEventListener('change', () => setFile(fileInput.files[0] || null));
  root.querySelector('[data-action="clear-file"]').addEventListener('click', () => setFile(null));
  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('border-light-primary-container'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('border-light-primary-container'));
  dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('border-light-primary-container'); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); });

  const typeHint = () => {
    const b = balances.find((x) => String(x.leave_type_id) === form.elements.leave_type_id.value);
    root.querySelector('#type-hint').textContent = b ? `Policy: ${b.description || ''}` : '';
  };

  async function refresh() {
    typeHint();
    const code = balances.find((x) => String(x.leave_type_id) === form.elements.leave_type_id.value)?.code;
    const halfDay = code === 'half_day';
    const wrap = root.querySelector('[data-duration-wrap]');
    wrap.classList.toggle('hidden', !halfDay);
    if (halfDay && form.elements.duration_type.value === 'full') form.elements.duration_type.value = 'first_half';
    if (!halfDay) form.elements.duration_type.value = 'full';
    form.elements.end_date.closest('label').classList.toggle('hidden', halfDay);
    const d = formData(form);
    if (halfDay) { form.elements.end_date.value = d.start_date || ''; d.end_date = d.start_date; }
    if (!d.start_date || !d.end_date) return;
    const my = ++seq;
    summary.innerHTML = `<div class="${C.hint} flex items-center gap-2">${icon('progress_activity', 'text-[16px] spin')}Checking policy…</div>`;
    try {
      const p = await post('/leave/requests/preview', { leave_type_id: Number(d.leave_type_id), duration_type: d.duration_type, start_date: d.start_date, end_date: d.end_date, has_document: !!file });
      if (my !== seq) return;
      summary.innerHTML = `
        ${p.is_unit ? `<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested</span><span class="font-mono text-mono-md tabular-nums">${fmtDays(p.days)} Day${p.days === 1 ? '' : 's'}</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Annual Leave left</span><span class="font-mono text-mono-md tabular-nums">${fmtDays(annualLeft)} Days</span></div>
          <p class="${C.hint}">Every 2 Work From Home / Half Days (any dates) = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted instead.</p>
        </div>` : `<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Available Balance</span><span class="font-mono text-mono-md tabular-nums">${fmtDays(p.available)} Days</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested Duration</span><span class="font-mono text-mono-md tabular-nums">${fmtDays(p.days)} Days</span></div>
          <div class="flex justify-between font-body text-body-md pt-2.5 border-t border-light-outline-variant"><span class="font-title text-title-sm">Remaining Balance</span><span class="font-mono text-mono-md tabular-nums font-semibold ${p.ok ? 'text-light-primary-container' : 'text-light-error'}">${fmtDays(p.remaining_after)} Days</span></div>
        </div>`}
        ${p.excluded_dates.length ? `<p class="${C.hint}">Excluded (weekends/holidays): ${p.excluded_dates.map((x) => esc(fmtDay(x))).join(', ')}</p>` : ''}
        <div class="flex flex-col gap-2">
          <span class="${C.dt}">Policy Compliance</span>
          ${p.checks.map((c) => `<div class="flex items-start gap-2 font-body text-body-sm ${c.ok ? 'text-on-success-container' : 'text-light-error'}">${icon(c.ok ? 'check_circle' : 'cancel', 'text-[18px] shrink-0')}<span>${esc(c.label)}</span></div>`).join('')}
          <div class="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant">${icon('supervisor_account', 'text-[18px] shrink-0')}<span>Approval by ${esc(p.approver_label || 'HR Manager')}</span></div>
        </div>`;
      form.querySelector('[type=submit]').disabled = !p.ok;
    } catch (err) {
      if (my !== seq) return;
      summary.innerHTML = `<div class="flex items-start gap-2 font-body text-body-sm text-light-error">${icon('error', 'text-[18px]')}<span>${esc(err.messages.join(' '))}</span></div>`;
      form.querySelector('[type=submit]').disabled = true;
    }
  }

  form.addEventListener('change', (e) => { if (e.target.name !== 'document') refresh(); });
  refresh();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = formData(form);
    if (!d.reason) { showErrors(form, { errors: { reason: ['Please give a reason for your leave request.'] } }); return; }
    await withBusy(form.querySelector('[type=submit]'), async () => {
      try {
        const body = { ...d, leave_type_id: Number(d.leave_type_id), backup_user_id: d.backup_user_id ? Number(d.backup_user_id) : null };
        if (file) body.document = await readFileBase64(file, 5 * 1048576);
        const r = await post('/leave/requests', body);
        toast(r.message);
        navigate('#/leave');
      } catch (err) { showErrors(form, err.errors ? err : { message: err.message }); }
    });
  });
}
