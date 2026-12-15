import { get, post, put, del } from '../api.js';
import { newPage } from '../shell.js';
import { loadLookups } from '../lookups.js';
import { ROLE_LABELS } from '../state.js';
import { C, esc, icon, pill, avatar, on, toast, openModal, confirmDialog, field, input, formData, fillForm, showErrors, withBusy, loading, errorBlock, emptyState, fmtTime, fmtCoords } from '../ui.js';

export async function renderSettings() {
  const root = newPage('RBAC & Policies');
  root.innerHTML = loading();

  let zones; let depts; let shifts; let staff; let wt;
  try {
    [{ geofences: zones }, { departments: depts }, { shifts }, { employees: staff }, wt] = await Promise.all([
      get('/geofences'), get('/departments'), get('/shifts'), get('/employees', { status: 'active' }), get('/settings/work-time'),
    ]);
  } catch (err) { root.innerHTML = errorBlock(err); root.querySelector('[data-action="retry"]').onclick = renderSettings; return; }

  const count = (r) => staff.filter((x) => x.role === r).length;
  const leaders = staff.filter((x) => ['superadmin', 'hr_manager'].includes(x.role));

  root.innerHTML = `
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">RBAC &amp; Policies</h1>
      <p class="${C.hint}">Role-based access, geofence zones, departments and shift schedules used across Sapphire EMS.</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-4 flex flex-col gap-4">
        <article class="${C.card} p-5 flex flex-col gap-4">
          <header class="flex items-center gap-2 pb-3 border-b border-light-outline-variant">${icon('admin_panel_settings', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">Role-Based Access</h2></header>
          <div class="grid grid-cols-2 gap-3">
            ${[['superadmin', 'bg-light-primary-container text-light-on-primary-container'], ['hr_manager', 'bg-info-container text-on-info-container'], ['team_lead', 'bg-warning-container text-on-warning-container'], ['employee', 'bg-success-container text-on-success-container']]
              .map(([r, tone]) => `<div class="p-3 rounded-DEFAULT ${tone}"><span class="block font-label text-label-sm">${ROLE_LABELS[r]}s</span><span class="font-headline text-headline-md tabular-nums">${count(r)}</span></div>`).join('')}
          </div>
          <ul class="flex flex-col gap-3 text-body-sm">
            <li class="flex gap-2">${icon('shield_lock', 'text-[18px] text-light-primary-container shrink-0')}<span><b>Super Admin</b> — every screen and action, including geofence zones, departments, shifts and Super Admin accounts. Approves HR Managers' leave.</span></li>
            <li class="flex gap-2">${icon('shield_person', 'text-[18px] text-light-primary-container shrink-0')}<span><b>HR Manager</b> — directory, registration, payroll, leave policies, events, attendance log &amp; exports. Approves annual leave and Team Leads' leave.</span></li>
            <li class="flex gap-2">${icon('groups', 'text-[18px] text-light-primary-container shrink-0')}<span><b>Team Lead</b> — self-service plus their team's attendance; approves the team's sick leave.</span></li>
            <li class="flex gap-2">${icon('person', 'text-[18px] text-light-primary-container shrink-0')}<span><b>Employee</b> — own profile, geo-fenced check-in, leave requests, events &amp; RSVPs.</span></li>
          </ul>
          <div class="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
            <span class="${C.dt}">Super Admins &amp; HR Managers</span>
            ${leaders.map((a) => `<a href="#/employees/${a.id}" class="flex items-center gap-2.5 p-2 rounded-DEFAULT hover:bg-light-surface-container-low">${avatar(a, 'w-8 h-8', 'text-label-sm')}<span class="min-w-0"><span class="block font-title text-title-sm truncate">${esc(a.name)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant">${esc(a.employee_code)} · ${esc(a.role_label)}</span></span></a>`).join('')}
            <p class="${C.hint}">Change a person's role from their profile → Edit Profile → System Role.</p>
          </div>
        </article>
        <a href="#/company" class="${C.card} p-4 flex items-center justify-between hover:bg-light-surface-container-low"><span class="flex items-center gap-2 font-title text-title-sm">${icon('apartment', 'text-[20px] text-light-primary-container')}Company profile &amp; events</span>${icon('chevron_right')}</a>
      </section>

      <section class="lg:col-span-8 flex flex-col gap-6">
        <form id="work-time" class="${C.card} p-5 flex flex-col gap-4" novalidate>
          <header class="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant">
            <div class="flex items-center gap-2">${icon('schedule', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">Working Hours &amp; Late Policy</h2></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant">Applies to everyone</span>
          </header>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            ${field('Office start time', input('start_time', { type: 'time', value: wt.start_time }), { required: true })}
            ${field('Office end time', input('end_time', { type: 'time', value: wt.end_time }), { required: true, hint: 'Checking out before this counts as leaving early.' })}
            ${field('Grace period (minutes)', input('grace_minutes', { type: 'number', value: wt.grace_minutes, mono: true, attrs: 'min="0" max="240"' }), { required: true })}
          </div>
          <p id="wt-summary" class="${C.hint}"></p>
          <div class="flex justify-end"><button type="submit" class="${C.btnPrimarySm}">${icon('save', 'text-[18px]')}Save Working Hours</button></div>
        </form>
        <article class="${C.card} overflow-hidden">
          <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
            <div class="flex items-center gap-2">${icon('my_location', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">Geofence Zones</h2></div>
            <button type="button" data-add="zone" class="${C.btnPrimarySm}">${icon('add', 'text-[18px]')}Add Zone</button>
          </div>
          ${zones.length ? `<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
            <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
              <th class="${C.th}">Zone</th><th class="${C.th}">Center</th><th class="${C.th}">Radius</th><th class="${C.th}">Grace</th><th class="${C.th}">Staff</th><th class="${C.th}"></th></tr></thead>
            <tbody class="divide-y divide-light-outline-variant">
              ${zones.map((z) => `<tr>
                <td class="${C.td}"><p class="font-title text-title-sm">${esc(z.name)}</p><p class="${C.hint}">${esc(z.address || '')}</p></td>
                <td class="${C.tdMono} text-mono-sm">${z.is_remote_exempt ? pill('Remote exempt', 'info') : esc(fmtCoords(z.latitude, z.longitude))}</td>
                <td class="${C.tdMono}">${z.is_remote_exempt ? '—' : `${z.radius_m}m`}</td>
                <td class="${C.tdMono}">${z.grace_minutes}m</td>
                <td class="${C.tdMono}">${z.employees}</td>
                <td class="px-4 py-3.5 text-right whitespace-nowrap">${rowActions('zone', z.id)}</td></tr>`).join('')}
            </tbody></table></div>` : emptyState('location_off', 'No zones')}
        </article>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article class="${C.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${icon('corporate_fare', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">Departments</h2></div>
              <button type="button" data-add="dept" class="${C.btnSecondarySm}">${icon('add', 'text-[18px]')}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${depts.map((d) => `<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${esc(d.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant">${esc(d.code || '—')} · ${d.users_count} staff</p></div>
                <div class="whitespace-nowrap">${rowActions('dept', d.id)}</div></li>`).join('')}
            </ul>
          </article>
          <article class="${C.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${icon('schedule', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">Shift Schedules</h2></div>
              <button type="button" data-add="shift" class="${C.btnSecondarySm}">${icon('add', 'text-[18px]')}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${shifts.map((s) => `<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${esc(s.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${esc(fmtTime(s.start_time))} – ${esc(fmtTime(s.end_time))}</p></div>
                <div class="whitespace-nowrap">${rowActions('shift', s.id)}</div></li>`).join('')}
            </ul>
          </article>
        </div>
      </section>
    </div>`;

  const wtForm = root.querySelector('#work-time');
  const wtSummary = () => {
    const d = formData(wtForm);
    const [h, m] = (d.start_time || '00:00').split(':').map(Number);
    const late = new Date(2000, 0, 1, h, m + Number(d.grace_minutes || 0));
    root.querySelector('#wt-summary').textContent = `Check-ins up to ${fmtTime(`${String(late.getHours()).padStart(2, '0')}:${String(late.getMinutes()).padStart(2, '0')}`)} are on time; later is late (1 point). Late + leaving before ${fmtTime(d.end_time || '00:00')} = 2 points. 5 points in a row deduct 1 day of salary.`;
  };
  wtForm.addEventListener('input', wtSummary);
  wtSummary();
  wtForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = formData(wtForm);
    await withBusy(wtForm.querySelector('[type=submit]'), async () => {
      try { const r = await put('/settings/work-time', { ...d, grace_minutes: Number(d.grace_minutes), shift_id: wt.shift_id }); toast(r.message); await loadLookups(); renderSettings(); } catch (err) { showErrors(wtForm, err); }
    });
  });

  const data = { zone: zones, dept: depts, shift: shifts };
  const find = (kind, id) => data[kind].find((x) => String(x.id) === String(id));

  on(root, 'click', '[data-add]', (e, b) => editModal(b.dataset.add));
  on(root, 'click', '[data-edit]', (e, b) => editModal(b.dataset.edit, find(b.dataset.edit, b.dataset.id)));
  on(root, 'click', '[data-remove]', async (e, b) => {
    const kind = b.dataset.remove; const item = find(kind, b.dataset.id);
    if (!(await confirmDialog({ title: `Delete ${item.name}?`, message: 'Employees linked to it will be left unassigned.', confirmText: 'Delete', danger: true }))) return;
    try { const r = await del(`${PATHS[kind]}/${item.id}`); toast(r.message); await loadLookups(); renderSettings(); } catch (err) { toast(err.message, 'error'); }
  });
}

const PATHS = { zone: '/geofences', dept: '/departments', shift: '/shifts' };

const rowActions = (kind, id) => `
  <button type="button" data-edit="${kind}" data-id="${id}" class="${C.btnIcon} w-8 h-8" aria-label="Edit" title="Edit">${icon('edit', 'text-[18px]')}</button>
  <button type="button" data-remove="${kind}" data-id="${id}" class="${C.btnIcon} w-8 h-8 hover:!text-light-error" aria-label="Delete" title="Delete">${icon('delete', 'text-[18px]')}</button>`;

function editModal(kind, item = null) {
  const titles = { zone: 'geofence zone', dept: 'department', shift: 'shift' };
  const bodies = {
    zone: `${field('Zone name', input('name', { placeholder: 'Sapphire Office — Lahore HQ' }), { required: true, span: 'sm:col-span-2' })}
      ${field('Address', input('address', { placeholder: 'Gulberg III, Lahore' }), { span: 'sm:col-span-2' })}
      ${field('Center latitude', input('latitude', { type: 'number', mono: true, attrs: 'step="0.000001"' }))}
      ${field('Center longitude', input('longitude', { type: 'number', mono: true, attrs: 'step="0.000001"' }))}
      ${field('Allowed radius (m)', input('radius_m', { type: 'number', mono: true, attrs: 'min="10"' }), { required: true })}
      ${field('Late grace (mins)', input('grace_minutes', { type: 'number', mono: true, attrs: 'min="0"' }), { required: true })}
      <label class="sm:col-span-2 flex items-center gap-2"><input type="checkbox" name="is_remote_exempt" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${C.label}">Remote exempt (check in from anywhere)</span></label>`,
    dept: `${field('Department name', input('name'), { required: true })}${field('Code', input('code', { mono: true, placeholder: 'SE' }))}`,
    shift: `${field('Shift name', input('name', { placeholder: 'Shift 3' }), { required: true, span: 'sm:col-span-2' })}
      ${field('Start time', input('start_time', { type: 'time' }), { required: true })}${field('End time', input('end_time', { type: 'time' }), { required: true })}`,
  };
  openModal({
    title: `${item ? 'Edit' : 'Add'} ${titles[kind]}`,
    width: 'max-w-lg',
    body: `<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>${bodies[kind]}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">${icon('save', 'text-[18px]')}Save</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      fillForm(form, item || (kind === 'zone' ? { radius_m: 150, grace_minutes: 15 } : {}));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = formData(form);
        if (kind === 'zone') ['latitude', 'longitude', 'radius_m', 'grace_minutes'].forEach((k) => { if (d[k] !== null) d[k] = Number(d[k]); });
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try {
            const r = item ? await put(`${PATHS[kind]}/${item.id}`, d) : await post(PATHS[kind], d);
            toast(r.message); close(); await loadLookups(); renderSettings();
          } catch (err) { showErrors(form, err); }
        });
      });
    },
  });
}
