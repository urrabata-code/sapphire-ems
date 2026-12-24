import { get, post, put } from '../api.js';
import { state } from '../state.js';
import { newPage } from '../shell.js';
import { navigate } from '../router.js';
import { C, esc, icon, pill, field, input, select, textarea, formData, fillForm, showErrors, withBusy, toast, loading, errorBlock, monthShort, dayNum, fmtTime, eventCategoryTone, todayISO } from '../ui.js';

const CATS = [['all_hands', 'All Hands'], ['training', 'Training Workshop'], ['holiday', 'Public Holiday (Office Closed)'], ['offsite', 'Team Offsite']];
const CAT_LABEL = { all_hands: 'All Hands', training: 'Training', holiday: 'Office Closed', offsite: 'Team Offsite' };

export async function renderEventForm(id = null) {
  const root = newPage(id ? 'Edit Event' : 'Create Event');
  root.innerHTML = loading();
  let existing = null;
  try {
    if (id) {
      const [{ events: up }, { events: past }] = await Promise.all([get('/events', { scope: 'upcoming' }), get('/events', { scope: 'past' })]);
      existing = [...up, ...past].find((e) => String(e.id) === String(id));
      if (!existing) throw new Error('Event not found.');
    }
  } catch (err) { root.innerHTML = errorBlock(err); root.querySelector('[data-action="retry"]').onclick = () => renderEventForm(id); return; }

  const depts = state.lookups?.departments || [];
  const total = state.lookups?.colleagues?.length ?? '';
  const audience = [['all', `All Employees (${total} Staff)`], ...depts.map((d) => [`dept:${d.id}`, d.name]), ['leads', 'Department Leads Only']];

  root.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">${id ? 'Edit Event' : 'Schedule Upcoming Event'}</h1>
        <p class="${C.hint}">Publish town halls, training workshops, or public holidays to the Sapphire Technologies calendar.</p>
      </div>
      <a href="#/company" class="${C.btnSecondarySm}">${icon('arrow_back', 'text-[18px]')}Back to Events Hub</a>
    </div>
    <form class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" novalidate>
      <div class="lg:col-span-8 flex flex-col gap-6">
        <section class="${C.card} p-6 flex flex-col gap-5">
          <header class="${C.sectionHead}">${icon('calendar_month', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">1. Event Details &amp; Schedule</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${field('Event Title', input('title', { placeholder: 'e.g., Q1 Product & Engineering Kickoff' }), { required: true, span: 'sm:col-span-2' })}
            ${field('Event Category', select('category', CATS, 'all_hands'), { required: true })}
            ${field('Event Date', input('event_date', { type: 'date', value: todayISO() }), { required: true })}
            ${field('Start Time', input('start_time', { type: 'time', value: '15:00' }), { hint: 'Leave empty for a full-day event.' })}
            ${field('End Time', input('end_time', { type: 'time', value: '16:30' }))}
            ${field('Description & Agenda', textarea('description', { rows: 3, placeholder: 'Agenda, speakers, what to prepare…' }), { span: 'sm:col-span-2' })}
          </div>
        </section>
        <section class="${C.card} p-6 flex flex-col gap-5">
          <header class="${C.sectionHead}">${icon('location_on', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">2. Venue, Audience &amp; Attendance Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${field('Location / Virtual Link', input('location', { placeholder: 'Sapphire HQ Auditorium & Google Meet' }), { span: 'sm:col-span-2' })}
            ${field('Target Audience', select('audience', audience, 'all'))}
            ${field('Geo-Fence Attendance Impact', select('attendance_impact', [['normal', 'Normal Shift — Standard Geofence Active'], ['paused', 'Public Holiday — Pause Geo-Fence Check-In'], ['remote', 'Offsite Event — Allow Remote Check-In']], 'normal'))}
          </div>
        </section>
      </div>
      <aside class="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-0">
        <article class="${C.card} p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between"><h2 class="font-title text-title-md">Event Feed Preview</h2>${pill('Live', 'success')}</div>
          <div id="preview" class="p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant"></div>
          <label class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="font-label text-label-md">Require Employee RSVP</span>
            <input type="checkbox" name="require_rsvp" checked class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <label class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="flex flex-col"><span class="font-label text-label-md">${id ? 'Notify invited people of changes' : 'Send In-App Notification'}</span><span class="${C.hint}">Also shows as a Windows / browser pop-up</span></span>
            <input type="checkbox" name="notify" checked class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <label data-email-row class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="flex flex-col"><span class="font-label text-label-md">Also send by email</span><span class="${C.hint}">For important events. People can turn event emails off.</span></span>
            <input type="checkbox" name="send_email" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <div class="flex flex-col gap-2 pt-2">
            <button type="submit" class="${C.btnPrimary} w-full">${icon('event_available', 'text-[20px]')}<span>${id ? 'Save Event' : 'Publish Event'}</span></button>
            <button type="reset" class="${C.btnSecondary} w-full">Reset Form</button>
          </div>
        </article>
      </aside>
    </form>`;

  const form = root.querySelector('form');
  if (existing) fillForm(form, { ...existing, start_time: existing.start_time || '', end_time: existing.end_time || '' });

  const preview = () => {
    const d = formData(form);
    const time = d.start_time ? `${fmtTime(d.start_time)}${d.end_time ? ` – ${fmtTime(d.end_time)}` : ''}` : 'Full Day';
    root.querySelector('#preview').innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-12 h-12 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
          <span class="font-label text-label-sm uppercase">${esc(monthShort(d.event_date) || '—')}</span>
          <span class="font-headline text-headline-sm tabular-nums leading-none">${esc(dayNum(d.event_date) || '--')}</span>
        </div>
        <div class="min-w-0 flex flex-col gap-1">
          ${pill(CAT_LABEL[d.category] || '', eventCategoryTone(d.category), 'self-start')}
          <p class="font-title text-title-sm text-light-on-surface break-words">${esc(d.title || 'Untitled event')}</p>
          <p class="font-body text-body-sm text-light-on-surface-variant">${esc(time)}${d.location ? ` · ${esc(d.location)}` : ''}</p>
        </div>
      </div>`;
  };
  const syncEmail = () => {
    const on_ = form.elements.notify.checked;
    form.elements.send_email.disabled = !on_;
    if (!on_) form.elements.send_email.checked = false;
    root.querySelector('[data-email-row]').classList.toggle('opacity-50', !on_);
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'notify') syncEmail(); });
  syncEmail();
  form.addEventListener('input', preview);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'category' && e.target.value === 'holiday') {
      form.elements.attendance_impact.value = 'paused';
      form.elements.require_rsvp.checked = false;
      form.elements.start_time.value = '';
      form.elements.end_time.value = '';
    }
    preview();
  });
  form.addEventListener('reset', () => setTimeout(() => { if (existing) fillForm(form, existing); syncEmail(); preview(); }));
  preview();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = formData(form);
    d.require_rsvp = form.elements.require_rsvp.checked;
    d.notify = form.elements.notify.checked;
    d.send_email = form.elements.send_email.checked;
    await withBusy(form.querySelector('[type=submit]'), async () => {
      try {
        const r = id ? await put(`/events/${id}`, d) : await post('/events', d);
        toast(r.message);
        navigate('#/company');
      } catch (err) { showErrors(form, err); }
    });
  });
}
