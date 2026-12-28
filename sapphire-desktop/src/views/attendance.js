import { get, post, put, saveTextFile } from '../api.js';
import { state, adminMode, isSuperAdmin } from '../state.js';
import { newPage } from '../shell.js';
import { loadLookups } from '../lookups.js';
import { C, esc, icon, pill, avatar, on, toast, openModal, field, input, textarea, showErrors, withBusy, loading, errorBlock, emptyState, fmtDay, fmtTime, fmtCoords, fmtMoney, attendancePill, todayISO } from '../ui.js';

let logDate = todayISO();
let historyMonth = todayISO().slice(0, 7);
let selectedZoneId = null;
let lastFix = null; // { latitude, longitude, accuracy, at }

// ---------------------------------------------------------------- geolocation
export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) { reject(new Error('Location services are not available on this device.')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { lastFix = { latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: Math.round(p.coords.accuracy || 0), at: Date.now() }; resolve(lastFix); },
      (e) => reject(new Error({
        1: 'Location permission was denied. Turn on Windows Settings → Privacy & security → Location (and allow desktop apps), then try again.',
        2: 'Your location could not be determined. Check that Wi-Fi / location services are enabled.',
        3: 'Locating timed out. Please try again.',
      }[e.code] || e.message)),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 15000 },
    );
  });
}

function distanceM(a, b) {
  const R = 6371000; const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude); const dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

// ---------------------------------------------------------------- page
export async function renderAttendance() {
  const admin = adminMode();
  const root = newPage(admin ? 'Geo-Fenced Attendance & Policies' : 'Geo-Fence Check-In');
  root.innerHTML = loading();

  let today; let zones = [];
  try {
    [today, zones] = await Promise.all([
      get('/attendance/today'),
      admin ? get('/geofences').then((r) => r.geofences) : Promise.resolve([]),
    ]);
  } catch (err) { root.innerHTML = errorBlock(err); root.querySelector('[data-action="retry"]').onclick = renderAttendance; return; }

  const physicalZones = zones.filter((z) => !z.is_remote_exempt);
  if (admin) {
    if (!physicalZones.some((z) => z.id === selectedZoneId)) selectedZoneId = (today.geofence && !today.geofence.is_remote_exempt ? today.geofence.id : physicalZones[0]?.id) ?? null;
  }
  const zone = admin ? physicalZones.find((z) => z.id === selectedZoneId) || today.geofence : today.geofence;

  root.innerHTML = `
    ${today.exempt ? `<section class="${C.card} p-5 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">${icon('admin_panel_settings', 'text-[24px] text-light-primary-container')}<div><p class="font-title text-title-md">Attendance overview</p><p class="${C.hint}">Super Admin accounts don't record attendance. Monitor the team's check-ins below.</p></div></div>
      <button type="button" data-action="export" class="${C.btnSecondary}">${icon('download', 'text-[18px]')}<span>Export Log</span></button>
    </section>` : `<section id="checkin-banner" class="${C.card} p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"></section>`}
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-5 flex flex-col gap-4">
        <article class="${C.card} p-6 flex flex-col gap-4">
          <header class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <h2 class="font-headline text-headline-sm text-light-on-surface">${admin ? 'Active Geofence Zone' : 'Assigned Geofence Zone'}</h2>
              <p class="${C.hint} truncate">${zone ? `${esc(zone.name)}${zone.address ? ` · ${esc(zone.address)}` : ''}` : 'No zone assigned'}</p>
            </div>
            ${zone ? pill(zone.is_remote_exempt ? 'Remote Exempt' : `${zone.radius_m}m Radius`, 'info', 'tabular-nums') : ''}
          </header>
          ${admin && physicalZones.length > 1 ? `<select id="zone-select" class="${C.input}">${physicalZones.map((z) => `<option value="${z.id}" ${z.id === selectedZoneId ? 'selected' : ''}>${esc(z.name)} · ${z.employees} staff</option>`).join('')}</select>` : ''}
          <div id="radar"></div>
          ${admin && !isSuperAdmin() && zone && !zone.is_remote_exempt ? `<p class="pt-4 border-t border-light-outline-variant ${C.hint}">Policy: ${zone.radius_m}m radius · ${zone.grace_minutes}-min grace · outside check-ins are not registered. Only a Super Admin can change zone settings.</p>` : ''}
          ${isSuperAdmin() && zone && !zone.is_remote_exempt ? `
          <form id="policy-form" class="pt-4 border-t border-light-outline-variant flex flex-col gap-3" novalidate>
            <div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Geofence Policy Settings</h3><span class="font-label text-label-sm text-light-primary-container">Admin Only</span></div>
            <div class="grid grid-cols-2 gap-3">
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Allowed Radius (m)</span><input name="radius_m" type="number" min="10" max="50000" value="${zone.radius_m}" class="${C.inputMono}"></label>
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Late Grace (mins)</span><input name="grace_minutes" type="number" min="0" max="240" value="${zone.grace_minutes}" class="${C.inputMono}"></label>
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Center Latitude</span><input name="latitude" type="number" step="0.000001" value="${zone.latitude ?? ''}" class="${C.inputMono}"></label>
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Center Longitude</span><input name="longitude" type="number" step="0.000001" value="${zone.longitude ?? ''}" class="${C.inputMono}"></label>
            </div>
            <button type="button" data-action="use-my-location" class="self-start inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline">${icon('my_location', 'text-[16px]')}Use my current location as zone center</button>
            <button type="submit" class="w-full py-2 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary transition-colors duration-state-change">Save Geofence Policy</button>
          </form>` : ''}
        </article>
        ${today.exempt ? '' : punctualityCard(today.punctuality)}
        ${admin ? `<article id="deductions-card" class="${C.card} p-6 flex flex-col gap-3">${loading()}</article>` : ''}
      </section>
      <section class="lg:col-span-7 ${C.card} overflow-hidden flex flex-col" id="log-card"></section>
    </div>`;

  const banner = root.querySelector('#checkin-banner');
  const radar = root.querySelector('#radar');
  const logCard = root.querySelector('#log-card');

  const drawRadar = (pos) => { radar.innerHTML = radarHtml(zone, pos); };
  const drawBanner = (ctx) => { if (banner) banner.innerHTML = bannerHtml(ctx, admin); };

  drawBanner(today);
  const recPos = today.record?.check_in_lat != null ? { latitude: today.record.check_in_lat, longitude: today.record.check_in_lng } : null;
  drawRadar(lastFix && Date.now() - lastFix.at < 120000 ? lastFix : recPos);

  // Live location preview (non-blocking; server is the source of truth).
  if (zone && !zone.is_remote_exempt && !today.exempt) {
    getPosition().then((pos) => { if (root.isConnected) { drawRadar(pos); drawBanner({ ...today, preview: pos }); } }).catch(() => {});
  }

  // ------- right column: log or history
  const loadLog = async () => {
    logCard.innerHTML = loading();
    try {
      if (admin) {
        const d = await get('/attendance/daily', { date: logDate });
        logCard.innerHTML = dailyLogHtml(d);
      } else {
        const d = await get('/attendance/me', { month: historyMonth });
        logCard.innerHTML = historyHtml(d);
      }
    } catch (err) { logCard.innerHTML = errorBlock(err); }
  };
  loadLog();

  const dedCard = root.querySelector('#deductions-card');
  if (dedCard) {
    get('/attendance/deductions').then((d) => { dedCard.innerHTML = deductionsHtml(d); }).catch((err) => { dedCard.innerHTML = `<p class="${C.hint}">${esc(err.message)}</p>`; });
  }

  // ------- events
  on(root, 'click', '[data-action="retry"]', loadLog);
  on(root, 'change', '#log-date', (e) => { logDate = e.target.value || todayISO(); loadLog(); });
  on(root, 'change', '#history-month', (e) => { historyMonth = e.target.value || todayISO().slice(0, 7); loadLog(); });
  on(root, 'change', '#zone-select', (e) => { selectedZoneId = Number(e.target.value); renderAttendance(); });

  on(root, 'click', '[data-action="check-in"], [data-action="check-out"]', async (e, b) => {
    const out = b.dataset.action === 'check-out';
    await withBusy(b, async () => {
      try {
        const pos = await getPosition();
        drawRadar(pos);
        const r = await post(out ? '/attendance/check-out' : '/attendance/check-in', pos);
        toast(r.message, r.record.status === 'outside' && !out ? 'error' : 'success', 6000);
        if (r.deduction) toast(`Salary deduction applied: ${r.deduction.reason}`, 'error', 9000);
        renderAttendance();
      } catch (err) {
        if (err.errors?.geofence && !out) wfhPopup(err.errors.geofence[0], today.wfh_today);
        else toast(err.messages ? err.messages.join(' ') : err.message, 'error', 7000);
      }
    });
  });

  on(root, 'click', '[data-action="refresh-location"]', async (e, b) => {
    await withBusy(b, async () => {
      try { const pos = await getPosition(); drawRadar(pos); drawBanner({ ...today, preview: pos }); toast(`Location updated (±${pos.accuracy}m).`, 'info'); } catch (err) { toast(err.message, 'error', 7000); }
    });
  });

  on(root, 'click', '[data-action="export"]', () => exportModal());

  on(root, 'click', '[data-action="use-my-location"]', async (e, b) => {
    try {
      const pos = await getPosition();
      const f = root.querySelector('#policy-form');
      f.elements.latitude.value = pos.latitude.toFixed(6);
      f.elements.longitude.value = pos.longitude.toFixed(6);
      toast(`Center set to your location (±${pos.accuracy}m). Save to apply.`, 'info');
    } catch (err) { toast(err.message, 'error', 7000); }
  });

  root.querySelector('#policy-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const body = {
      radius_m: Number(f.elements.radius_m.value),
      grace_minutes: Number(f.elements.grace_minutes.value),
      latitude: f.elements.latitude.value === '' ? null : Number(f.elements.latitude.value),
      longitude: f.elements.longitude.value === '' ? null : Number(f.elements.longitude.value),
    };
    await withBusy(f.querySelector('[type=submit]'), async () => {
      try { const r = await put(`/geofences/${zone.id}`, body); toast(r.message); await loadLookups(); renderAttendance(); } catch (err) { showErrors(f, err); }
    });
  });
}

function bannerHtml(ctx, admin) {
  const { shift, geofence: zone, record: rec, attendance_mode: mode, attendance_note: note, preview, wfh_today: wfh } = ctx;
  const shiftText = shift ? `${fmtTime(shift.start_time)} – ${fmtTime(shift.end_time)}` : 'No shift assigned';
  let statusPill; let detail; let action;

  const livePreview = preview && zone && !zone.is_remote_exempt && zone.latitude != null
    ? distanceM(preview, zone) : null;

  if (mode === 'paused') {
    statusPill = pill(`Attendance paused · ${note}`, 'warning', 'text-label-md px-2.5 py-1');
    detail = 'Geo-fenced check-in is paused today per the company holiday calendar.';
    action = '';
  } else if (!rec && wfh === 'approved') {
    statusPill = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${icon('home_work', 'text-[16px]')}Work From Home approved today</span>`;
    detail = 'You can check in from anywhere today.';
    action = `<button type="button" data-action="check-in" class="${C.btnPrimary} px-5 py-3">${icon('home_work', 'text-[20px]')}<span>Check In (Work From Home)</span></button>`;
  } else if (!rec) {
    if (zone?.is_remote_exempt || mode === 'remote') statusPill = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${icon('public', 'text-[16px]')}Remote check-in allowed${mode === 'remote' ? ` · ${esc(note)}` : ''}</span>`;
    else if (livePreview != null) statusPill = livePreview <= zone.radius_m
      ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${icon('verified_user', 'text-[16px]')}Inside ${esc(zone.name)} Geofence</span>`
      : `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${icon('wrong_location', 'text-[16px]')}Outside ${esc(zone.name)} Geofence — check-in not allowed</span>`;
    else statusPill = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-md">${icon('location_searching', 'text-[16px]')}Not checked in yet</span>`;
    detail = `${preview ? `Current GPS: <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${esc(fmtCoords(preview.latitude, preview.longitude))}</span> · ` : ''}${shift ? esc(shift.name) : ''}${zone ? ` (${zone.grace_minutes}-min grace policy active)` : ''}`;
    if (wfh === 'pending') detail += ' · <span class="text-on-warning-container">Work From Home request pending approval</span>';
    action = zone ? `<button type="button" data-action="check-in" class="${C.btnPrimary} px-5 py-3">${icon('my_location', 'text-[20px]')}<span>Check In Now</span></button>` : '';
  } else if (!rec.check_out_at) {
    const inside = rec.status !== 'outside';
    statusPill = rec.status === 'remote'
      ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${icon('home_work', 'text-[16px]')}${wfh === 'approved' ? 'Work From Home check-in' : 'Remote check-in'}</span>`
      : inside
        ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${icon('verified_user', 'text-[16px]')}Inside ${esc(zone?.name || 'Office')} Geofence</span>`
        : `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${icon('wrong_location', 'text-[16px]')}Checked in outside geofence</span>`;
    detail = `Checked in at <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${esc(fmtTime(rec.check_in_at))}</span> · GPS <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${esc(fmtCoords(rec.check_in_lat, rec.check_in_lng))}</span>${rec.status === 'late' ? ` · <span class="text-on-warning-container">Late by ${rec.late_minutes} min</span>` : ''}`;
    action = `${!inside ? `<button type="button" data-action="check-in" class="${C.btnSecondary}">${icon('refresh', 'text-[18px]')}<span>Retry Check-In</span></button>` : ''}
      <button type="button" data-action="check-out" class="${C.btnPrimary} px-5 py-3">${icon('my_location', 'text-[20px]')}<span>Check Out${shift ? ` (${fmtTime(shift.end_time)})` : ''}</span></button>`;
  } else {
    statusPill = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${icon('task_alt', 'text-[16px]')}Shift complete</span>`;
    detail = `Checked in <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${esc(fmtTime(rec.check_in_at))}</span> · Checked out <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${esc(fmtTime(rec.check_out_at))}</span>`;
    action = `<span class="${C.btnSecondary} pointer-events-none opacity-70">${icon('check', 'text-[18px]')}Checked Out</span>`;
  }

  const distText = rec?.check_in_distance_m != null && !rec.check_out_at
    ? `${rec.check_in_distance_m}m from center · ${zone?.radius_m ?? '—'}m allowed`
    : livePreview != null ? `${livePreview}m from center · ${zone.radius_m}m allowed` : '';

  return `
    <div class="lg:col-span-7 flex flex-col gap-2">
      <div class="flex items-center gap-2 flex-wrap">${statusPill}${distText ? `<span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${esc(distText)}</span>` : ''}</div>
      <h1 class="font-headline text-headline-lg text-light-on-surface">Today's Shift: ${esc(shiftText)}</h1>
      <p class="font-body text-body-md text-light-on-surface-variant">${detail}${rec?.early_leave ? ` · <span class="text-on-warning-container">Left ${rec.early_minutes} min early</span>` : ''}</p>
    </div>
    <div class="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3">
      ${action}
      ${mode !== 'paused' && zone && !zone.is_remote_exempt ? `<button type="button" data-action="refresh-location" class="${C.btnIcon} border border-light-outline-variant w-11 h-11" title="Refresh my location" aria-label="Refresh my location">${icon('near_me')}</button>` : ''}
      ${admin ? `<button type="button" data-action="export" class="${C.btnSecondary} py-3">${icon('download', 'text-[18px]')}<span>Export Log</span></button>` : ''}
    </div>`;
}

/** Outside the geofence: offer a Work From Home request for today. */
function wfhPopup(message, wfhStatus) {
  const lookups = state.lookups?.leave_types || [];
  const wfhType = lookups.find((t) => t.code === 'wfh');
  openModal({
    title: 'You are outside the office',
    subtitle: 'Attendance can only be marked inside the office geofence.',
    width: 'max-w-md',
    body: wfhStatus === 'pending'
      ? `<div class="flex flex-col gap-4"><p class="font-body text-body-md">${esc(message)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-warning-container text-on-warning-container font-body text-body-sm">${icon('hourglass_top', 'text-[18px]')}<span>Your Work From Home request for today is waiting for HR approval. Once approved, you can check in from anywhere.</span></div>
          <div class="flex justify-end"><button type="button" data-close class="${C.btnPrimarySm}">OK</button></div></div>`
      : `<form class="flex flex-col gap-4" novalidate>
          <p class="font-body text-body-md text-light-on-surface">${esc(message)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-info-container text-on-info-container font-body text-body-sm">${icon('home_work', 'text-[18px] shrink-0')}<span>Working from home today? Send a Work From Home request to HR. Once approved you can check in from here. Every 2 Work From Home / Half Days = 1 Annual Leave day.</span></div>
          ${field('Reason', textarea('reason', { rows: 3, placeholder: 'e.g., Waiting for internet technician at home' }), { required: true })}
          <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
            <button type="button" data-close class="${C.btnSecondarySm}">Not now</button>
            <button type="submit" class="${C.btnPrimarySm}" ${wfhType ? '' : 'disabled'}>${icon('home_work', 'text-[18px]')}Apply for Work From Home</button>
          </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      if (!form) return;
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const reason = form.elements.reason.value.trim();
        if (!reason) { showErrors(form, { errors: { reason: ['Please give a reason.'] } }); return; }
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try {
            const d = todayISO();
            const r = await post('/leave/requests', { leave_type_id: wfhType.id, duration_type: 'full', start_date: d, end_date: d, reason });
            toast(r.message, 'success', 6000);
            close();
            renderAttendance();
          } catch (err) { showErrors(form, err); }
        });
      });
    },
  });
}

function punctualityCard(p) {
  if (!p) return '';
  const pct = Math.min(100, (p.late_streak / p.threshold) * 100);
  const tone = p.late_streak >= 3 ? 'bg-light-error' : p.late_streak ? 'bg-warning' : 'bg-success';
  return `<article class="${C.card} p-6 flex flex-col gap-3">
    <div class="flex items-center justify-between"><h2 class="font-title text-title-md">My Punctuality</h2>${p.deducted_days ? pill(`${p.deducted_days} day deducted this month`, 'error') : pill('No deductions this month', 'success')}</div>
    <div class="flex items-center justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Late points in a row</span><span class="font-mono text-mono-md tabular-nums">${p.late_streak} / ${p.threshold}</span></div>
    <div class="h-2 rounded-full bg-light-surface-container overflow-hidden"><div class="h-full ${tone}" style="width:${pct}%"></div></div>
    <p class="${C.hint}">Late check-in = 1 point · late check-in + early check-out = 2 points. ${p.threshold} points deduct 1 day of salary; an on-time day resets the count.</p>
    ${p.deductions.length ? `<ul class="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">${p.deductions.map((d) => `<li class="flex justify-between gap-3 font-body text-body-sm"><span>${esc(d.reason)}</span><span class="font-mono text-mono-sm text-light-error tabular-nums whitespace-nowrap">− ${esc(fmtMoney(d.amount))}</span></li>`).join('')}</ul>` : ''}
  </article>`;
}

function deductionsHtml(d) {
  return `<div class="flex items-center justify-between"><h2 class="font-title text-title-md">Late Salary Deductions</h2><span class="font-mono text-mono-sm text-light-on-surface-variant">${esc(d.month)}</span></div>
    ${d.deductions.length ? `<ul class="flex flex-col divide-y divide-light-outline-variant">${d.deductions.map((x) => `
      <li class="py-2.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">${avatar(x.user, 'w-8 h-8', 'text-label-sm')}<div class="min-w-0"><p class="font-title text-title-sm truncate">${esc(x.user?.name)} (${esc(x.user?.employee_code)})</p><p class="${C.hint} truncate">${esc(x.reason)}</p></div></div>
        <span class="font-mono text-mono-md text-light-error tabular-nums whitespace-nowrap">− ${esc(fmtMoney(x.amount))}</span></li>`).join('')}</ul>
      <div class="flex justify-between pt-2 border-t border-light-outline-variant font-title text-title-sm"><span>Total (${d.total_days} day${d.total_days === 1 ? '' : 's'})</span><span class="font-mono tabular-nums text-light-error">− ${esc(fmtMoney(d.total_amount))}</span></div>`
      : emptyState('savings', 'No deductions this month', '5 late points in a row deduct 1 day of salary.')}`;
}

function radarHtml(zone, pos) {
  if (!zone) return `<div class="h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">${emptyState('location_off', 'No geofence assigned', 'Ask HR to assign a work location to your profile.')}</div>`;
  if (zone.is_remote_exempt || zone.latitude == null) {
    return `<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col items-center justify-center gap-2">
      <span class="w-14 h-14 rounded-full bg-info-container text-on-info-container flex items-center justify-center">${icon('public', 'text-[28px]')}</span>
      <p class="font-title text-title-sm">Remote exempt — check in from anywhere</p></div>`;
  }
  let pin = '';
  if (pos) {
    const d = distanceM(pos, zone);
    const dx = (pos.longitude - zone.longitude) * Math.cos((zone.latitude * Math.PI) / 180) * 111320;
    const dy = (pos.latitude - zone.latitude) * 110540;
    const scale = 88 / zone.radius_m; // circle radius is 88px
    let px = dx * scale; let py = -dy * scale;
    const len = Math.hypot(px, py); const max = 100;
    if (len > max) { px = (px / len) * max; py = (py / len) * max; }
    const inside = d <= zone.radius_m;
    pin = `<div class="absolute flex flex-col items-center -translate-x-1/2 -translate-y-full" style="left: calc(50% + ${px.toFixed(1)}px); top: calc(50% + ${py.toFixed(1)}px);">
      <span class="flex items-center gap-1 px-2 py-0.5 rounded-full ${inside ? 'bg-success text-on-success' : 'bg-light-error text-light-on-error'} font-label text-label-sm whitespace-nowrap shadow">${icon('person_pin_circle', 'text-[14px]')}You (${d >= 1000 ? `${(d / 1000).toFixed(1)}km` : `${d}m`})</span>
      <span class="w-2 h-2 rounded-full ${inside ? 'bg-success' : 'bg-light-error'} mt-0.5"></span></div>`;
  }
  return `<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center overflow-hidden">
    <div class="absolute w-44 h-44 rounded-full border-2 border-light-primary-container/30 pulse-ring"></div>
    <div class="w-44 h-44 rounded-full border-2 border-dashed border-light-primary-container bg-info-container/40 flex items-center justify-center relative">
      <div class="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">${icon('apartment', 'text-[24px]')}</div>
    </div>
    ${pin}
    <span class="absolute bottom-2.5 left-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${esc(fmtCoords(zone.latitude, zone.longitude))}</span>
    <span class="absolute bottom-2.5 right-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">r = ${zone.radius_m}m</span>
  </div>`;
}

function dailyLogHtml(d) {
  const s = d.summary;
  const chip = (label, n, tone) => `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-DEFAULT ${tone} font-label text-label-sm tabular-nums">${label}<b>${n}</b></span>`;
  return `
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">Daily Attendance Log</h2>
        <p class="${C.hint}">Check-ins verified against Sapphire Technologies geofence policies.</p>
      </div>
      <input id="log-date" type="date" value="${esc(d.date)}" max="${todayISO()}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
    </div>
    <div class="px-5 py-3 flex flex-wrap gap-2 border-b border-light-outline-variant bg-light-surface-container-low">
      ${chip('Checked in', `${s.checked_in}/${s.active_employees}`, 'bg-light-surface-container-lowest border border-light-outline-variant')}
      ${chip('On time', s.on_time, 'bg-success-container text-on-success-container')}
      ${chip('Late', s.late, 'bg-warning-container text-on-warning-container')}
      ${chip('Outside', s.outside, 'bg-light-error-container text-light-on-error-container')}
      ${chip('Remote', s.remote, 'bg-info-container text-on-info-container')}
    </div>
    ${d.records.length ? `<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${C.th}">Employee</th><th scope="col" class="${C.th}">Check-In</th><th scope="col" class="${C.th}">Check-Out</th><th scope="col" class="${C.th}">Distance</th><th scope="col" class="${C.th}">Policy Status</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${d.records.map((r) => `<tr class="hover:bg-light-surface-container-low">
          <td class="${C.td}"><div class="flex items-center gap-2.5">${avatar(r.user, 'w-8 h-8', 'text-label-sm')}<span class="font-title text-title-sm">${esc(r.user?.name)} (${esc(r.user?.employee_code)})</span></div></td>
          <td class="${C.tdMono}">${esc(fmtTime(r.check_in_at))}</td>
          <td class="${C.tdMono}">${r.check_out_at ? esc(fmtTime(r.check_out_at)) : '<span class="text-light-outline">Active</span>'}</td>
          <td class="${C.tdMono}">${r.check_in_distance_m != null ? `${r.check_in_distance_m}m` : '—'}</td>
          <td class="px-4 py-3.5">${attendancePill({ ...r, check_in_distance_m: null })}</td>
        </tr>`).join('')}
      </tbody></table></div>` : emptyState('event_busy', 'No check-ins for this date')}`;
}

/** Working days this month with no check-in and no leave: can still be turned into Annual Leave this month. */
function missedHtml(days) {
  if (!days.length) return '';
  const now = new Date();
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `<section class="m-4 p-4 rounded-DEFAULT border border-warning/40 bg-warning-container/40 flex flex-col gap-3">
    <div class="flex items-start gap-2">
      ${icon('event_busy', 'text-[20px] text-on-warning-container shrink-0')}
      <div><p class="font-title text-title-sm text-light-on-surface">Missed days this month (${days.length})</p>
      <p class="font-body text-body-sm text-light-on-surface-variant">You didn't check in on these days. You can turn them into Annual Leave until ${esc(monthEnd)}; after that they can't be changed.</p></div>
    </div>
    <ul class="flex flex-col divide-y divide-light-outline-variant/60">
      ${days.map((d) => `<li class="flex flex-wrap items-center justify-between gap-2 py-2">
        <span class="font-mono text-mono-md tabular-nums">${esc(fmtDay(d))}</span>
        <a href="#/leave/request?type=annual&date=${esc(d)}" class="${C.btnSecondarySm}">${icon('beach_access', 'text-[18px]')}Use annual leave</a>
      </li>`).join('')}
    </ul>
  </section>`;
}

function historyHtml(d) {
  return `
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">My Attendance History</h2>
        <p class="${C.hint}">Your geo-fenced check-in and check-out logs.</p>
      </div>
      <input id="history-month" type="month" value="${esc(d.month)}" max="${todayISO().slice(0, 7)}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
    </div>
    ${missedHtml(d.missed_days || [])}
    ${d.records.length ? `<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${C.th}">Date</th><th scope="col" class="${C.th}">Check-In</th><th scope="col" class="${C.th}">Check-Out</th><th scope="col" class="${C.th}">Geofence Status</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${d.records.map((r) => `<tr>
          <td class="${C.tdMono}">${esc(fmtDay(r.work_date))}</td>
          <td class="${C.tdMono}">${esc(fmtTime(r.check_in_at))}</td>
          <td class="${C.tdMono}">${r.check_out_at ? esc(fmtTime(r.check_out_at)) : '<span class="text-light-outline">Active</span>'}</td>
          <td class="px-4 py-3.5">${attendancePill(r)}</td>
        </tr>`).join('')}
      </tbody></table></div>` : emptyState('event_busy', 'No attendance records this month')}`;
}

function exportModal() {
  const first = `${todayISO().slice(0, 7)}-01`;
  openModal({
    title: 'Export attendance log',
    subtitle: 'Download a CSV for payroll or audits.',
    width: 'max-w-md',
    body: `<form class="flex flex-col gap-4" novalidate>
      <div class="grid grid-cols-2 gap-3">
        ${field('From', input('from', { type: 'date', value: first }))}
        ${field('To', input('to', { type: 'date', value: todayISO() }))}
      </div>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">${icon('download', 'text-[18px]')}Export CSV</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try {
            const r = await get('/attendance/export', { from: form.elements.from.value, to: form.elements.to.value });
            const saved = await saveTextFile('﻿' + r.content, r.filename);
            if (saved) { toast('Attendance log exported.'); close(); }
          } catch (err) { showErrors(form, err); }
        });
      });
    },
  });
}

export { state };
