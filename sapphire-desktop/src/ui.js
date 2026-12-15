// Shared UI helpers & design-system class recipes (from the Stitch "Sapphire HR" kit).

export const C = {
  card: 'bg-light-surface-container-lowest border border-light-outline-variant rounded-md',
  btnPrimary: 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed',
  btnPrimarySm: 'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed',
  btnSecondary: 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60',
  btnSecondarySm: 'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60',
  btnDangerSm: 'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors duration-state-change',
  btnIcon: 'inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-state-change',
  input: 'w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container',
  inputMono: 'w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container',
  label: 'font-label text-label-md text-light-on-surface',
  hint: 'font-body text-body-sm text-light-on-surface-variant',
  sectionHead: 'flex items-center gap-2 pb-3 border-b border-light-outline-variant',
  th: 'px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap',
  td: 'px-4 py-3.5 font-body text-body-md text-light-on-surface',
  tdMono: 'px-4 py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap',
  dt: 'font-label text-label-sm text-light-on-surface-variant uppercase',
};

const TONES = {
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  info: 'bg-info-container text-on-info-container',
  error: 'bg-light-error-container text-light-on-error-container',
  neutral: 'bg-light-surface-container text-light-on-surface-variant',
  primary: 'bg-light-primary-container text-light-on-primary-container',
};

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const icon = (name, cls = 'text-[20px]') => `<span class="material-symbols-outlined ${cls}" aria-hidden="true">${esc(name)}</span>`;

export const pill = (text, tone = 'neutral', extra = '') =>
  `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${TONES[tone] || TONES.neutral} font-label text-label-sm whitespace-nowrap ${extra}">${esc(text)}</span>`;

export function avatar(user, size = 'w-9 h-9', textSize = 'text-label-md') {
  const name = user?.name || '?';
  if (user?.avatar_url) {
    return `<img src="${esc(user.avatar_url)}" alt="${esc(name)}" class="${size} rounded-full object-cover border border-light-outline-variant shrink-0">`;
  }
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  return `<span class="${size} rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant inline-flex items-center justify-center font-label ${textSize} shrink-0" aria-label="${esc(name)}">${esc(initials)}</span>`;
}

// ---------- formatting (DD/MM/YYYY, 09:04 AM, PKR 185,000) ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');

export function parseDate(v) {
  if (!v) return null;
  if (v instanceof Date) return v;
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    const [y, m, d] = v.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}
export const fmtDate = (v) => { const d = parseDate(v); return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '—'; };
export const fmtDay = (v) => { const d = parseDate(v); return d ? `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : '—'; };
export const fmtDayShort = (v) => { const d = parseDate(v); return d ? `${pad(d.getDate())} ${MONTHS[d.getMonth()]}` : '—'; };
export const monthShort = (v) => { const d = parseDate(v); return d ? MONTHS[d.getMonth()] : ''; };
export const dayNum = (v) => { const d = parseDate(v); return d ? pad(d.getDate()) : ''; };
export function fmtTime(v) {
  if (!v) return '—';
  let h; let m;
  if (/^\d{2}:\d{2}/.test(v)) { [h, m] = v.split(':').map(Number); } else { const d = parseDate(v); if (!d) return '—'; h = d.getHours(); m = d.getMinutes(); }
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${pad(((h + 11) % 12) + 1)}:${pad(m)} ${ap}`;
}
export const fmtMoney = (v) => (v === null || v === undefined || v === '' ? '—' : `PKR ${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`);
export const fmtDays = (n) => `${Number(n).toLocaleString('en-US', { maximumFractionDigits: 1 })}`;
export const fmtCoords = (lat, lng) => (lat == null || lng == null ? '—' : `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? 'E' : 'W'}`);
export const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export function ageFrom(dob) {
  const d = parseDate(dob); if (!d) return '';
  const now = new Date();
  let y = now.getFullYear() - d.getFullYear(); let m = now.getMonth() - d.getMonth(); let day = now.getDate() - d.getDate();
  if (day < 0) { m -= 1; day += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
  if (m < 0) { y -= 1; m += 12; }
  return `${y} yr, ${m} mo, ${day} d`;
}

// ---------- DOM helpers ----------
export function on(root, event, selector, handler) {
  root.addEventListener(event, (e) => {
    const target = e.target.closest(selector);
    if (target && root.contains(target)) handler(e, target);
  });
}

export function formData(form) {
  const out = {};
  for (const el of form.elements) {
    if (!el.name || el.disabled) continue;
    if (el.type === 'checkbox') out[el.name] = el.checked;
    else if (el.type === 'file') continue;
    else out[el.name] = el.value.trim() === '' ? null : el.value.trim();
  }
  return out;
}

export function fillForm(form, data) {
  for (const el of form.elements) {
    if (!el.name || !(el.name in data)) continue;
    const v = data[el.name];
    if (el.type === 'checkbox') el.checked = !!v;
    else el.value = v ?? '';
  }
}

/** Show Laravel validation errors next to inputs + a summary. */
export function showErrors(form, err) {
  form.querySelectorAll('[data-error-for]').forEach((n) => n.remove());
  form.querySelectorAll('.ring-light-error').forEach((n) => n.classList.remove('ring-1', 'ring-light-error', 'border-light-error'));
  const errors = err?.errors || {};
  let unplaced = [];
  for (const [field, msgs] of Object.entries(errors)) {
    if (field === 'detail') continue; // technical cause; the main message is shown instead
    const base = field.split('.')[0];
    const input = form.querySelector(`[name="${CSS.escape(base)}"]`);
    if (input) {
      input.classList.add('ring-1', 'ring-light-error', 'border-light-error');
      input.insertAdjacentHTML('afterend', `<span data-error-for="${esc(base)}" class="font-body text-body-sm text-light-error">${esc([].concat(msgs)[0])}</span>`);
    } else {
      unplaced = unplaced.concat(msgs);
    }
  }
  if (!Object.keys(errors).filter((k) => k !== 'detail').length) unplaced = [err?.message || 'Something went wrong.'];
  if (unplaced.length) toast(unplaced.join(' · '), 'error', 6000);
  form.querySelector('.ring-light-error')?.focus();
}

export async function withBusy(button, fn) {
  if (!button) return fn();
  const html = button.innerHTML;
  button.disabled = true;
  button.innerHTML = `${icon('progress_activity', 'text-[18px] spin')}<span>Working…</span>`;
  try { return await fn(); } finally { button.disabled = false; button.innerHTML = html; }
}

// ---------- toasts ----------
export function toast(message, type = 'success', ms = 3800) {
  const host = document.getElementById('toasts');
  const tone = { success: 'bg-light-inverse-surface text-light-inverse-on-surface', error: 'bg-light-error text-light-on-error', info: 'bg-light-inverse-surface text-light-inverse-on-surface' }[type];
  const ic = { success: 'check_circle', error: 'error', info: 'info' }[type];
  const el = document.createElement('div');
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.className = `pointer-events-auto fade-in max-w-md flex items-start gap-2.5 px-4 py-3 rounded-DEFAULT shadow-lg ${tone} font-body text-body-md`;
  el.innerHTML = `${icon(ic, 'text-[20px] shrink-0')}<span>${esc(message)}</span>`;
  host.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 150ms'; setTimeout(() => el.remove(), 160); }, ms);
}

// ---------- modals ----------
export function openModal({ title, subtitle = '', body = '', width = 'max-w-2xl', onMount } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'fixed inset-0 z-[60] bg-light-on-surface/40 flex items-center justify-center p-3 sm:p-4';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.innerHTML = `
    <div class="fade-in bg-light-surface-container-lowest border border-light-outline-variant rounded-md ${width} w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
      <div class="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div>
          <h2 class="font-headline text-headline-md text-light-on-surface">${esc(title)}</h2>
          ${subtitle ? `<p class="font-body text-body-sm text-light-on-surface-variant">${esc(subtitle)}</p>` : ''}
        </div>
        <button type="button" data-close aria-label="Close" class="${C.btnIcon}">${icon('close')}</button>
      </div>
      <div data-body>${body}</div>
    </div>`;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(wrap);
  const ctx = { el: wrap, body: wrap.querySelector('[data-body]'), close };
  onMount?.(ctx);
  wrap.querySelector('input, select, textarea')?.focus();
  return ctx;
}

export function confirmDialog({ title = 'Are you sure?', message = '', confirmText = 'Confirm', danger = false } = {}) {
  return new Promise((resolve) => {
    let done = false;
    const m = openModal({
      title,
      width: 'max-w-md',
      body: `<p class="font-body text-body-md text-light-on-surface-variant">${esc(message)}</p>
        <div class="flex justify-end gap-3 pt-5">
          <button type="button" data-no class="${C.btnSecondarySm}">Cancel</button>
          <button type="button" data-yes class="${danger ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90' : C.btnPrimarySm}">${esc(confirmText)}</button>
        </div>`,
      onMount: ({ el, close }) => {
        el.querySelector('[data-yes]').addEventListener('click', () => { done = true; close(); resolve(true); });
        el.querySelector('[data-no]').addEventListener('click', () => { close(); });
        new MutationObserver((_, obs) => { if (!el.isConnected) { obs.disconnect(); if (!done) resolve(false); } }).observe(document.body, { childList: true });
      },
    });
    m.el.querySelector('[data-yes]').focus();
  });
}

// ---------- form field builders ----------
export function field(label, inputHtml, { hint = '', required = false, span = '' } = {}) {
  return `<label class="flex flex-col gap-1.5 ${span}">
    <span class="${C.label}">${esc(label)}${required ? ' <span class="text-light-error">*</span>' : ''}</span>
    ${inputHtml}
    ${hint ? `<span class="${C.hint}">${esc(hint)}</span>` : ''}
  </label>`;
}
export const input = (name, { type = 'text', value = '', placeholder = '', attrs = '', mono = false } = {}) =>
  `<input name="${esc(name)}" type="${esc(type)}" value="${esc(value)}" placeholder="${esc(placeholder)}" class="${mono ? C.inputMono : C.input}" ${attrs}>`;
export const select = (name, options, value = '', attrs = '') =>
  `<select name="${esc(name)}" class="${C.input}" ${attrs}>${options.map((o) => {
    const [v, l] = Array.isArray(o) ? o : [o.value ?? o.id, o.label ?? o.name];
    return `<option value="${esc(v ?? '')}" ${String(v ?? '') === String(value ?? '') ? 'selected' : ''}>${esc(l)}</option>`;
  }).join('')}</select>`;
export const textarea = (name, { value = '', rows = 3, placeholder = '' } = {}) =>
  `<textarea name="${esc(name)}" rows="${rows}" placeholder="${esc(placeholder)}" class="${C.input}">${esc(value)}</textarea>`;

export const loading = (text = 'Loading…') => `<div class="flex items-center justify-center gap-2 py-16 text-light-on-surface-variant font-body text-body-md">${icon('progress_activity', 'text-[22px] spin')}${esc(text)}</div>`;
export const emptyState = (ic, title, text = '') => `<div class="flex flex-col items-center justify-center text-center gap-2 py-10 px-6">
  <span class="w-12 h-12 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${icon(ic, 'text-[24px]')}</span>
  <p class="font-title text-title-sm text-light-on-surface">${esc(title)}</p>
  ${text ? `<p class="${C.hint} max-w-sm">${esc(text)}</p>` : ''}</div>`;
export const errorBlock = (err) => `<div class="${C.card} p-6 flex items-start gap-3">
  <span class="text-light-error">${icon('cloud_off', 'text-[24px]')}</span>
  <div><p class="font-title text-title-sm text-light-on-surface">Could not load this page</p>
  <p class="${C.hint}">${esc(err?.message || err)}</p>
  <button type="button" data-action="retry" class="${C.btnSecondarySm} mt-3">${icon('refresh', 'text-[18px]')}Try again</button></div></div>`;

/** Read a File into { name, data(base64) } for upload through the Rust bridge. */
export function readFileBase64(file, maxBytes) {
  return new Promise((resolve, reject) => {
    if (maxBytes && file.size > maxBytes) { reject(new Error(`File is larger than ${Math.round(maxBytes / 1048576)} MB.`)); return; }
    const r = new FileReader();
    r.onload = () => resolve({ name: file.name, data: String(r.result).split(',')[1] || '' });
    r.onerror = () => reject(new Error('Could not read the file.'));
    r.readAsDataURL(file);
  });
}

export function leaveStatusPill(status) {
  const map = { pending: ['Pending', 'warning'], approved: ['Approved', 'success'], declined: ['Declined', 'error'], cancelled: ['Cancelled', 'neutral'] };
  const [t, tone] = map[status] || [status, 'neutral'];
  return pill(t, tone, 'text-label-md');
}

export function attendancePill(rec) {
  if (!rec) return pill('Not checked in', 'neutral');
  const d = rec.check_in_distance_m;
  switch (rec.status) {
    case 'on_time': return pill((d != null ? `On Time · Verified (${d}m)` : 'On Time · Verified') + (rec.early_leave ? ' · Left early' : ''), rec.early_leave ? 'warning' : 'success');
    case 'late': return pill(`Late (+${rec.late_minutes}m)${rec.early_leave ? ' · Left early' : ''}`, rec.early_leave ? 'error' : 'warning');
    case 'outside': return pill(d != null ? `Outside Geofence (${d}m)` : 'Outside Geofence', 'error');
    case 'remote': return pill('Remote / Work From Home', 'info');
    default: return pill(rec.status, 'neutral');
  }
}

export const eventCategoryTone = (c) => ({ all_hands: 'info', training: 'warning', holiday: 'error', offsite: 'success' }[c] || 'neutral');
