import { get, post, put, del, saveTextFile } from '../api.js';
import { adminMode } from '../state.js';
import { newPage } from '../shell.js';
import { navigate } from '../router.js';
import {
  C, esc, icon, pill, on, toast, openModal, confirmDialog, field, input, textarea, formData, fillForm, showErrors,
  withBusy, loading, errorBlock, emptyState, monthShort, dayNum, fmtTime, eventCategoryTone, parseDate,
} from '../ui.js';

let scope = 'upcoming';

export async function renderCompany() {
  const admin = adminMode();
  const root = newPage(admin ? 'Company Profile & Events' : 'Company & Events');
  root.innerHTML = loading();

  let company; let events;
  try {
    [company, { events }] = await Promise.all([get('/company'), get('/events', { scope })]);
  } catch (err) {
    root.innerHTML = errorBlock(err);
    root.querySelector('[data-action="retry"]').addEventListener('click', renderCompany);
    return;
  }

  const c = company.company;
  const s = company.stats;
  const cover = c.cover_image_url
    ? `<img src="${esc(c.cover_image_url)}" alt="${esc(c.name)} headquarters" class="absolute inset-0 w-full h-full object-cover">`
    : `<div class="absolute inset-0 bg-light-primary-container overflow-hidden">
        <div class="absolute -left-10 -top-10 w-72 h-72 rounded-full border-2 border-dashed border-white/25"></div>
        <div class="absolute left-24 top-16 w-56 h-56 rounded-full border-2 border-dashed border-white/20"></div>
        <div class="absolute right-6 bottom-6 w-40 h-40 rounded-full bg-white/10"></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="w-20 h-20 rounded-md bg-white/95 text-light-primary-container flex items-center justify-center shadow-lg">${icon('apartment', 'text-[40px]')}</span>
        </div>
      </div>`;

  root.innerHTML = `
    <section class="${C.card} overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div class="lg:col-span-5 relative min-h-[220px]">${cover}</div>
      <div class="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
        <div class="flex items-start justify-between gap-4">
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="font-headline text-headline-lg text-light-on-surface">${esc(c.name)}</h1>
              ${c.is_verified ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">${icon('verified', 'text-[14px]')}Verified Entity</span>` : ''}
            </div>
            <p class="font-body text-body-md text-light-on-surface-variant max-w-prose">${esc(c.description || '')}</p>
          </div>
          ${admin ? `<button type="button" data-action="edit-company" class="${C.btnSecondarySm} shrink-0">${icon('edit', 'text-[18px]')}<span>Edit Profile</span></button>` : ''}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-light-outline-variant">
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Active Employees</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${s.active_employees}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Departments</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${s.departments}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Geofence Zones</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${s.geofence_zones} Office${s.geofence_zones === 1 ? '' : 's'}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Standard Shift</span><span class="font-mono text-mono-md text-light-on-surface tabular-nums pt-1">${esc(s.standard_shift || '—')}</span></div>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-5 flex flex-col gap-4">
        <article class="${C.card} p-5 flex flex-col gap-3">
          <header class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <h2 class="font-title text-title-md text-light-on-surface">Organization Details</h2>
            ${c.registration_no ? `<span class="font-mono text-mono-sm text-light-on-surface-variant">${esc(c.registration_no)}</span>` : ''}
          </header>
          <dl class="flex flex-col gap-3 text-body-md">
            ${[['Primary Office', c.primary_office], ['Work Domain', c.work_domain], ...(admin ? [['Payroll Cycle', c.payroll_cycle]] : []), ['Work Week', c.work_week]]
              .map(([k, v]) => `<div class="flex justify-between gap-4"><dt class="${C.dt}">${k}</dt><dd class="text-light-on-surface text-right">${esc(v || '—')}</dd></div>`).join('')}
          </dl>
        </article>
        <article class="${C.card} p-5 flex flex-col gap-3">
          <header class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <h2 class="font-title text-title-md text-light-on-surface">${admin ? 'Active Company Policies' : 'Company Policies'}</h2>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">${new Date().getFullYear()} Policy</span>
          </header>
          <ul class="flex flex-col gap-4">
            ${company.policies.map((p) => `
              <li class="flex gap-3">
                <span class="w-9 h-9 shrink-0 rounded-DEFAULT bg-info-container text-on-info-container flex items-center justify-center">${icon(p.icon, 'text-[20px]')}</span>
                <div><p class="font-title text-title-sm text-light-on-surface">${esc(p.title)}</p><p class="${C.hint}">${esc(p.body)}</p></div>
              </li>`).join('')}
          </ul>
        </article>
      </section>

      <section class="lg:col-span-7 flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-headline text-headline-md text-light-on-surface">${scope === 'upcoming' ? 'Upcoming Events' : 'Past Events'}</h2>
            <p class="${C.hint}">Company-wide town halls, engineering sprints, and scheduled holidays.</p>
          </div>
          <div class="flex items-center gap-2">
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${['upcoming', 'past'].map((sc) => `<button type="button" data-scope="${sc}" class="px-2.5 py-1 rounded-sm font-label text-label-md ${sc === scope ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm' : 'text-light-on-surface-variant hover:text-light-on-surface'}">${sc === 'upcoming' ? 'Upcoming' : 'Past'}</button>`).join('')}
            </div>
            ${admin ? `<a href="#/events/new" class="${C.btnPrimarySm}">${icon('add', 'text-[18px]')}<span>Create Event</span></a>` : ''}
          </div>
        </div>
        <div class="flex flex-col gap-3" id="event-list">
          ${events.length ? events.map((e) => eventCard(e, admin)).join('') : `<div class="${C.card}">${emptyState('event', scope === 'upcoming' ? 'No upcoming events' : 'No past events', admin ? 'Create an event to share it with the team.' : 'New town halls and holidays will appear here.')}</div>`}
        </div>
      </section>
    </div>`;

  const byId = Object.fromEntries(events.map((e) => [String(e.id), e]));

  on(root, 'click', '[data-scope]', (e, b) => { scope = b.dataset.scope; renderCompany(); });
  on(root, 'click', '[data-action="edit-company"]', () => editCompany(c));
  on(root, 'click', '[data-rsvp]', async (e, b) => {
    const ev = byId[b.dataset.rsvp];
    await withBusy(b, async () => {
      try {
        const res = ev.my_rsvp ? await del(`/events/${ev.id}/rsvp`) : await post(`/events/${ev.id}/rsvp`);
        toast(res.message);
        renderCompany();
      } catch (err) { toast(err.message, 'error'); }
    });
  });
  on(root, 'click', '[data-ics]', async (e, b) => {
    const ev = byId[b.dataset.ics];
    try {
      const saved = await saveTextFile(buildIcs(ev, c.name), `${ev.title.replace(/[^\w\- ]+/g, '').trim() || 'event'}.ics`);
      if (saved) toast('Calendar file saved. Open it to add the event to Outlook / Google Calendar.');
    } catch (err) { toast(err.message, 'error'); }
  });
  on(root, 'click', '[data-edit-event]', (e, b) => navigate(`#/events/${b.dataset.editEvent}/edit`));
  on(root, 'click', '[data-delete-event]', async (e, b) => {
    const ev = byId[b.dataset.deleteEvent];
    if (!(await confirmDialog({ title: 'Delete event?', message: `“${ev.title}” will be removed from everyone's calendar.${ev.notify && ev.event_date >= new Date().toISOString().slice(0, 10) ? ' Everyone who was invited will be told it is cancelled' + (ev.send_email ? ' (in the app and by email).' : ' (in the app).') : ''}`, confirmText: 'Delete', danger: true }))) return;
    try { const r = await del(`/events/${ev.id}`); toast(r.message); renderCompany(); } catch (err) { toast(err.message, 'error'); }
  });
}

function eventCard(e, admin) {
  const time = e.start_time ? `${fmtTime(e.start_time)}${e.end_time ? ` – ${fmtTime(e.end_time)}` : ''}` : 'Full Day';
  const sub = [time, e.location && e.category !== 'holiday' ? e.location : null, e.category === 'holiday' ? 'Geo-fenced attendance paused per company holiday calendar' : null, e.category !== 'holiday' && e.description ? e.description : null]
    .filter(Boolean).slice(0, 3).join(' · ');
  const past = parseDate(e.event_date) < new Date(new Date().toDateString());

  let action = '';
  if (e.category === 'holiday') {
    action = pill('Paid Holiday', 'success', 'text-label-md px-3 py-1');
  } else if (e.require_rsvp && !past) {
    action = e.my_rsvp
      ? `<button type="button" data-rsvp="${e.id}" title="Click to withdraw RSVP" class="${C.btnSecondarySm}">${icon('check_circle', 'text-[18px] text-success')}<span>Going</span></button>
         <button type="button" data-ics="${e.id}" class="${C.btnIcon}" aria-label="Add to calendar" title="Add to Calendar">${icon('calendar_add_on')}</button>`
      : `<button type="button" data-rsvp="${e.id}" class="${C.btnPrimarySm}"><span>Confirm RSVP</span></button>`;
  } else if (!past) {
    action = `<button type="button" data-ics="${e.id}" class="${C.btnSecondarySm}"><span>Add to Calendar</span></button>`;
  }

  return `
  <article class="${C.card} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${past ? 'opacity-80' : ''}">
    <div class="flex items-start gap-4 min-w-0">
      <div class="w-14 h-14 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
        <span class="font-label text-label-sm uppercase">${monthShort(e.event_date)}</span>
        <span class="font-headline text-headline-sm tabular-nums leading-none">${dayNum(e.event_date)}</span>
      </div>
      <div class="flex flex-col gap-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="font-title text-title-md text-light-on-surface">${esc(e.title)}</h3>
          ${pill(e.category_label, eventCategoryTone(e.category))}
        </div>
        <p class="font-body text-body-sm text-light-on-surface-variant">${esc(sub)}</p>
        ${admin && e.require_rsvp ? `<p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${e.rsvp_count} RSVP${e.rsvp_count === 1 ? '' : 's'} · ${e.audience === 'all' ? 'All employees' : e.audience === 'leads' ? 'Department leads' : 'Department only'}</p>` : ''}
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      ${action}
      ${admin ? `<button type="button" data-edit-event="${e.id}" class="${C.btnIcon}" aria-label="Edit event" title="Edit">${icon('edit', 'text-[18px]')}</button>
                 <button type="button" data-delete-event="${e.id}" class="${C.btnIcon} hover:!text-light-error" aria-label="Delete event" title="Delete">${icon('delete', 'text-[18px]')}</button>` : ''}
    </div>
  </article>`;
}

function buildIcs(e, org) {
  const d = e.event_date.replaceAll('-', '');
  const t = (hm) => hm.replace(':', '') + '00';
  const escIcs = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (m) => '\\' + m);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  let dates;
  if (e.start_time) {
    dates = `DTSTART:${d}T${t(e.start_time)}\r\nDTEND:${d}T${t(e.end_time || e.start_time)}`;
  } else {
    const next = parseDate(e.event_date); next.setDate(next.getDate() + 1);
    const nd = `${next.getFullYear()}${String(next.getMonth() + 1).padStart(2, '0')}${String(next.getDate()).padStart(2, '0')}`;
    dates = `DTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${nd}`;
  }
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sapphire Technologies//Sapphire EMS//EN', 'BEGIN:VEVENT',
    `UID:sapphire-event-${e.id}@sapphire-ems`, `DTSTAMP:${stamp}`, dates, `SUMMARY:${escIcs(e.title)}`,
    `LOCATION:${escIcs(e.location)}`, `DESCRIPTION:${escIcs(e.description)}`, `ORGANIZER;CN=${escIcs(org)}:mailto:hr@sapphire.local`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

function editCompany(c) {
  openModal({
    title: 'Edit company profile',
    subtitle: 'Shown to every employee on the Company & Events page.',
    body: `<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${field('Company name', input('name'), { required: true })}
      ${field('Registration no.', input('registration_no', { mono: true }))}
      ${field('Description', textarea('description', { rows: 3 }), { span: 'sm:col-span-2' })}
      ${field('Primary office', input('primary_office'))}
      ${field('Work domain', input('work_domain'))}
      ${field('Payroll cycle', input('payroll_cycle'))}
      ${field('Work week', input('work_week'))}
      ${field('Standard shift', input('standard_shift', { placeholder: '09:00 – 18:00' }))}
      ${field('Cover image URL (https)', input('cover_image_url', { placeholder: 'https://…' }), { hint: 'Optional banner photo.' })}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">${icon('save', 'text-[18px]')}Save Profile</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      fillForm(form, c);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try { const r = await put('/company', formData(form)); toast(r.message); close(); renderCompany(); } catch (err) { showErrors(form, err); }
        });
      });
    },
  });
}
