import logoUrl from '../assets/logo-wide.png';
import markUrl from '../assets/mark.png';
import { login, testConnection, getConfig, publicPost, publicGet, setApiBaseUrl, isDesktop } from '../api.js';
import { C, esc, icon, field, input, select, showErrors, withBusy, toast, openModal, formData } from '../ui.js';

export function renderLogin(app, { message, onSuccess }) {
  document.title = 'Sign in — Sapphire EMS';
  app.innerHTML = `
  <div class="h-full overflow-y-auto grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
    <section class="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-light-primary-container text-light-on-primary-container p-12 flex-col justify-between">
      <div class="absolute -right-24 -top-24 w-[28rem] h-[28rem] rounded-full border-2 border-dashed border-white/20"></div>
      <div class="absolute right-10 top-40 w-64 h-64 rounded-full border-2 border-dashed border-white/15"></div>
      <div class="absolute -left-20 -bottom-32 w-[30rem] h-[30rem] rounded-full bg-white/5"></div>
      <div class="relative flex items-center gap-3">
        <span class="w-11 h-11 rounded-md bg-white flex items-center justify-center p-1.5"><img src="${markUrl}" alt="" class="w-full h-full object-contain"></span>
        <span class="font-headline text-headline-sm tracking-wide">SAPPHIRE TECHNOLOGIES</span>
      </div>
      <div class="relative max-w-lg flex flex-col gap-4">
        <h1 class="font-display text-display-lg">HR & Employee Management</h1>
        <p class="font-body text-body-lg text-white/85">Employee profiles, geo-fenced attendance, leave policies and company events — in one secure desktop workspace.</p>
        <div class="grid grid-cols-3 gap-3 pt-4">
          ${[['my_location', 'Geo-fenced check-in'], ['event_available', 'Leave workflows'], ['shield_lock', 'Role-based access']].map(([i, t]) => `
            <div class="rounded-md bg-white/10 border border-white/15 p-3 flex flex-col gap-2">${icon(i, 'text-[22px]')}<span class="font-label text-label-md">${t}</span></div>`).join('')}
        </div>
      </div>
      <p class="relative font-mono text-mono-sm text-white/70">Secured with token authentication · Laravel API · MySQL</p>
    </section>

    <section class="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-8">
      <div class="w-full max-w-md flex flex-col gap-6">
        <img src="${logoUrl}" alt="Sapphire Technologies" class="h-12 w-auto self-start mix-blend-multiply">
        <div>
          <h2 class="font-headline text-headline-lg text-light-on-surface">Sign in</h2>
          <p class="${C.hint} text-body-md">Use your work email or Login ID.</p>
        </div>
        ${message ? `<div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-warning-container text-on-warning-container font-body text-body-sm">${icon('info', 'text-[18px]')}<span>${esc(message)}</span></div>` : ''}
        <form id="login-form" class="${C.card} p-6 flex flex-col gap-4" novalidate>
          ${field('Work email or Login ID', input('login', { placeholder: 'name@sapphiretechnologies.us', attrs: 'autocomplete="username" autofocus' }), { required: true })}
          <label class="flex flex-col gap-1.5">
            <span class="${C.label}">Password <span class="text-light-error">*</span></span>
            <div class="relative">
              <input name="password" type="password" autocomplete="current-password" class="${C.input} pr-11">
              <button type="button" data-toggle-pw aria-label="Show password" class="absolute right-1.5 top-1/2 -translate-y-1/2 ${C.btnIcon} w-8 h-8">${icon('visibility', 'text-[18px]')}</button>
            </div>
          </label>
          <button type="submit" class="${C.btnPrimary} w-full py-3">${icon('login', 'text-[20px]')}<span>Sign in</span></button>
          <button type="button" data-action="forgot" class="self-center font-label text-label-md text-light-primary-container hover:underline">Forgot password?</button>
        </form>
        <p class="text-center font-body text-body-md text-light-on-surface-variant">New to Sapphire Technologies?
          <button type="button" data-action="register" class="font-label text-label-md text-light-primary-container hover:underline">Register yourself</button>
        </p>
        <div class="flex items-center justify-between">
          <span id="api-status" class="inline-flex items-start gap-1.5 font-mono text-mono-sm text-light-on-surface-variant"></span>
          ${isDesktop
            ? `<button type="button" data-action="server" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface" title="Server settings">${icon('dns', 'text-[16px] text-light-primary-container')}<span id="api-host"></span>${icon('expand_more', 'text-[16px]')}</button>`
            : `<span id="api-host" class="font-mono text-mono-sm text-light-outline"></span>`}
        </div>
      </div>
    </section>
  </div>`;

  const form = app.querySelector('#login-form');
  const statusEl = app.querySelector('#api-status');

  async function checkServer() {
    statusEl.innerHTML = `${icon('progress_activity', 'text-[14px] spin')} Checking server…`;
    try {
      await testConnection();
      statusEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-success"></span> API online`;
    } catch (err) {
      const detail = err.errors?.detail?.[0] || err.message;
      statusEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-light-error shrink-0"></span> <span>API offline <button type="button" data-retry-api class="underline">retry</button><span class="block text-light-on-surface-variant break-all select-text max-w-sm">${esc(detail)}</span></span>`;
      statusEl.querySelector('[data-retry-api]').addEventListener('click', checkServer);
    }
  }
  checkServer();
  const showServer = (c) => {
    const preset = (c.presets || []).find(([, url]) => url === c.api_base_url);
    app.querySelector('#api-host').textContent = preset ? preset[0].split(' (')[0] + ' · ' + new URL(c.api_base_url).host : new URL(c.api_base_url).host;
  };
  getConfig().then(showServer).catch(() => {});
  app.querySelector('[data-action="server"]')?.addEventListener('click', async () => {
    const cfg = await getConfig();
    serverSettings(cfg, (next) => { showServer(next); checkServer(); });
  });
  app.querySelector('[data-action="forgot"]').addEventListener('click', () => forgotPassword(form.elements.login.value.includes('@') ? form.elements.login.value.trim() : ''));

  app.querySelector('[data-action="register"]').addEventListener('click', () => registerYourself((email) => {
    form.elements.login.value = email;
    form.elements.password.focus();
  }));

  app.querySelector('[data-toggle-pw]').addEventListener('click', (e) => {
    const pw = form.elements.password;
    pw.type = pw.type === 'password' ? 'text' : 'password';
    e.currentTarget.innerHTML = icon(pw.type === 'password' ? 'visibility' : 'visibility_off', 'text-[18px]');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const loginVal = form.elements.login.value.trim();
    const pw = form.elements.password.value;
    if (!loginVal || !pw) { showErrors(form, { errors: { ...(loginVal ? {} : { login: ['Enter your email or Login ID.'] }), ...(pw ? {} : { password: ['Enter your password.'] }) } }); return; }
    await withBusy(form.querySelector('[type=submit]'), async () => {
      try {
        const res = await login(loginVal, pw);
        form.elements.password.value = '';
        onSuccess(res.user);
      } catch (err) {
        showErrors(form, err);
      }
    });
  });
}

/** Two steps: email → 6-digit code + new password. Works the same in the desktop and web apps. */
function forgotPassword(prefill = '') {
  openModal({
    title: 'Reset your password',
    subtitle: 'We will email you a 6-digit code.',
    width: 'max-w-md',
    body: `<form data-step="1" class="flex flex-col gap-4" novalidate>
        ${field('Work email', input('email', { type: 'email', value: prefill, placeholder: 'name@sapphiretechnologies.us', attrs: 'autocomplete="email"' }), { required: true })}
        <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
          <button type="submit" class="${C.btnPrimarySm}">${icon('mail', 'text-[18px]')}Send code</button>
        </div>
      </form>
      <form data-step="2" class="hidden flex-col gap-4" novalidate>
        <p data-sent class="${C.hint}"></p>
        ${field('6-digit code', input('code', { placeholder: '123456', mono: true, attrs: 'inputmode="numeric" maxlength="6" autocomplete="one-time-code"' }), { required: true })}
        ${field('New password', input('password', { type: 'password', attrs: 'autocomplete="new-password"' }), { required: true, hint: 'At least 8 characters with letters and numbers.' })}
        ${field('Confirm new password', input('password_confirmation', { type: 'password', attrs: 'autocomplete="new-password"' }), { required: true })}
        <div class="flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-resend class="font-label text-label-md text-light-primary-container hover:underline">Send a new code</button>
          <button type="submit" class="${C.btnPrimarySm}">${icon('lock_reset', 'text-[18px]')}Change password</button>
        </div>
      </form>`,
    onMount: ({ el, close }) => {
      const f1 = el.querySelector('[data-step="1"]');
      const f2 = el.querySelector('[data-step="2"]');
      let email = '';
      const send = async (btn) => withBusy(btn, async () => {
        try {
          const r = await publicPost('/auth/forgot-password', { email });
          f1.classList.add('hidden');
          f2.classList.remove('hidden'); f2.classList.add('flex');
          f2.querySelector('[data-sent]').textContent = `${r.message} Check ${email}.`;
          f2.elements.code.focus();
        } catch (err) { showErrors(f1, err); }
      });
      f1.addEventListener('submit', (e) => {
        e.preventDefault();
        email = f1.elements.email.value.trim();
        if (!email) { showErrors(f1, { errors: { email: ['Enter your work email.'] } }); return; }
        send(f1.querySelector('[type=submit]'));
      });
      f2.querySelector('[data-resend]').addEventListener('click', (e) => send(e.currentTarget));
      f2.addEventListener('submit', async (e) => {
        e.preventDefault();
        await withBusy(f2.querySelector('[type=submit]'), async () => {
          try {
            const r = await publicPost('/auth/reset-password', { email, ...formData(f2) });
            toast(r.message, 'success', 6000);
            close();
          } catch (err) { showErrors(f2, err); }
        });
      });
    },
  });
}

/* ---------- self-registration ---------- */

const pad2 = (n) => String(n).padStart(2, '0');
const isoDaysAgo = (years) => { const d = new Date(); d.setFullYear(d.getFullYear() - years); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };

/** Same rules as the server (RegistrationController). Each returns an error message or ''. */
const REG_RULES = {
  name: (v) => {
    if (!v) return 'Enter your full name.';
    if (v.length < 3) return 'Enter your full name (at least 3 letters).';
    if (v.length > 120) return 'Name is too long (120 characters max).';
    if (!/^\p{L}[\p{L}\s.'-]*$/u.test(v)) return 'Use letters only (spaces, dots, apostrophes and hyphens are fine).';
    return '';
  },
  email: (v) => {
    if (!v) return 'Enter your work email.';
    if (v.length > 191) return 'Email is too long.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email address, e.g. name@sapphiretechnologies.us.';
    return '';
  },
  phone: (v) => {
    if (!v) return 'Enter your phone number.';
    if (!/^\+?[0-9 ()-]+$/.test(v)) return 'Use digits only (you may start with + and use spaces or dashes).';
    const n = v.replace(/\D/g, '').length;
    if (n < 10 || n > 15) return 'Enter a valid phone number (10 to 15 digits).';
    return '';
  },
  department_id: (v) => (v ? '' : 'Choose your department.'),
  designation: (v) => {
    if (!v) return '';
    if (v.length > 120) return 'Designation is too long (120 characters max).';
    if (!/^[\p{L}\p{N}\s.,&()/'-]+$/u.test(v)) return 'Designation can only contain letters, numbers and simple punctuation.';
    return '';
  },
  cnic: (v) => (!v || /^\d{5}-?\d{7}-?\d$/.test(v) ? '' : 'CNIC must be 13 digits, e.g. 35202-1234567-1.'),
  date_of_birth: (v) => {
    if (!v) return '';
    if (Number.isNaN(Date.parse(v))) return 'Enter a valid date.';
    if (v > isoDaysAgo(16)) return 'You must be at least 16 years old.';
    if (v <= isoDaysAgo(80)) return 'Enter a real date of birth.';
    return '';
  },
  address: (v) => (v && v.length > 191 ? 'Address is too long (191 characters max).' : ''),
  password: (v) => {
    if (!v) return 'Choose a password.';
    if (v.length < 8 || !/\p{L}/u.test(v) || !/\d/.test(v)) return 'Use at least 8 characters with letters and numbers.';
    if (v.length > 72) return 'Password is too long (72 characters max).';
    return '';
  },
  password_confirmation: (v, f) => (!v ? 'Re-enter your password.' : v !== f.elements.password.value ? 'The passwords do not match.' : ''),
};

function setFieldError(f, name, msg) {
  const el = f.elements[name];
  if (!el) return;
  f.querySelector(`[data-error-for="${name}"]`)?.remove();
  el.classList.toggle('ring-1', !!msg);
  el.classList.toggle('ring-light-error', !!msg);
  el.classList.toggle('border-light-error', !!msg);
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (msg) el.insertAdjacentHTML('afterend', `<span data-error-for="${esc(name)}" role="alert" class="font-body text-body-sm text-light-error">${esc(msg)}</span>`);
}

/** Self-registration: the request waits for HR / Super Admin approval before an account exists. */
function registerYourself(onDone) {
  openModal({
    title: 'Register yourself',
    subtitle: 'Send your details to HR. You can sign in once your registration is approved.',
    width: 'max-w-2xl',
    body: `<div data-reg>${icon('progress_activity', 'text-[22px] spin')}</div>`,
    onMount: async ({ el, close }) => {
      const host = el.querySelector('[data-reg]');
      let departments = [];
      try { departments = (await publicGet('/auth/register')).departments; } catch (err) {
        host.innerHTML = `<p class="font-body text-body-md text-light-error">Could not reach the server: ${esc(err.message)}</p>`;
        return;
      }
      const check = (ok, text, key) => `<li data-pw="${key}" class="flex items-center gap-1.5 ${ok ? 'text-success' : 'text-light-on-surface-variant'}">${icon(ok ? 'check_circle' : 'radio_button_unchecked', 'text-[16px]')}${text}</li>`;
      host.innerHTML = `<form class="flex flex-col gap-5" novalidate autocomplete="off">
        <div data-form-error class="hidden items-start gap-2 p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm" role="alert"></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${field('Full name', input('name', { placeholder: 'e.g., Ayesha Tariq', attrs: 'autocomplete="name" maxlength="120"' }), { required: true })}
          ${field('Work email', input('email', { type: 'email', placeholder: 'name@sapphiretechnologies.us', attrs: 'autocomplete="email" maxlength="191"' }), { required: true, hint: 'You will sign in with this email.' })}
          ${field('Phone', input('phone', { type: 'tel', placeholder: '+92 300 0000000', mono: true, attrs: 'autocomplete="tel" maxlength="20" inputmode="tel"' }), { required: true })}
          ${field('Department', select('department_id', [['', 'Select department…'], ...departments.map((d) => [d.id, d.name])]), { required: true })}
          ${field('Designation', input('designation', { placeholder: 'e.g., Software Engineer', attrs: 'maxlength="120"' }))}
          ${field('National ID (CNIC)', input('cnic', { placeholder: '35202-0000000-0', mono: true, attrs: 'inputmode="numeric" maxlength="15"' }))}
          ${field('Date of birth', input('date_of_birth', { type: 'date', attrs: `max="${isoDaysAgo(16)}" min="${isoDaysAgo(80)}"` }))}
          ${field('Gender', select('gender', [['', 'Select…'], ['male', 'Male'], ['female', 'Female'], ['other', 'Other']]))}
          ${field('City & address', input('address', { placeholder: 'Lahore, Pakistan', attrs: 'autocomplete="street-address" maxlength="191"' }), { span: 'sm:col-span-2' })}
          <div class="flex flex-col gap-1.5">
            ${field('Password', input('password', { type: 'password', attrs: 'autocomplete="new-password" maxlength="72"' }), { required: true })}
            <ul data-pw-list class="flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm">${check(false, '8+ characters', 'len')}${check(false, 'A letter', 'letter')}${check(false, 'A number', 'digit')}</ul>
          </div>
          ${field('Confirm password', input('password_confirmation', { type: 'password', attrs: 'autocomplete="new-password" maxlength="72"' }), { required: true })}
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${C.btnSecondarySm} justify-center">Cancel</button>
          <button type="submit" class="${C.btnPrimarySm} justify-center">${icon('how_to_reg', 'text-[18px]')}Send for approval</button>
        </div>
      </form>`;
      const f = host.querySelector('form');
      const banner = f.querySelector('[data-form-error]');
      const touched = new Set();
      const val = (name) => String(f.elements[name].value ?? '').trim();
      const validate = (name) => {
        const msg = REG_RULES[name]?.(name.startsWith('password') ? f.elements[name].value : val(name), f) || '';
        setFieldError(f, name, msg);
        return !msg;
      };
      const pwChecklist = () => {
        const v = f.elements.password.value;
        const list = f.querySelector('[data-pw-list]');
        list.innerHTML = check(v.length >= 8, '8+ characters', 'len') + check(/\p{L}/u.test(v), 'A letter', 'letter') + check(/\d/.test(v), 'A number', 'digit');
      };

      // CNIC: digits only, dashes added automatically (35202-1234567-1).
      f.elements.cnic.addEventListener('input', (e) => {
        const d = e.target.value.replace(/\D/g, '').slice(0, 13);
        e.target.value = [d.slice(0, 5), d.slice(5, 12), d.slice(12)].filter(Boolean).join('-');
      });
      // Phone: drop characters that can never be valid.
      f.elements.phone.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/[^0-9+ ()-]/g, ''); });

      f.addEventListener('focusout', (e) => {
        const name = e.target.name;
        if (!REG_RULES[name]) return;
        if (!touched.has(name) && !String(e.target.value).trim() && name !== 'department_id') return; // don't nag on an untouched empty field
        touched.add(name);
        validate(name);
      });
      f.addEventListener('input', (e) => {
        const name = e.target.name;
        banner.classList.add('hidden');
        if (name === 'password') {
          pwChecklist();
          if (touched.has('password_confirmation')) validate('password_confirmation');
        }
        if (touched.has(name)) validate(name);
      });
      f.addEventListener('change', (e) => {
        const name = e.target.name;
        if (e.target.tagName === 'SELECT' || e.target.type === 'date') { touched.add(name); validate(name); }
      });
      f.elements.name.focus();

      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        banner.classList.add('hidden');
        let firstBad = null;
        for (const name of Object.keys(REG_RULES)) {
          touched.add(name);
          if (!validate(name) && !firstBad) firstBad = f.elements[name];
        }
        if (firstBad) { firstBad.focus(); firstBad.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        const d = formData(f);
        d.password = f.elements.password.value;
        d.password_confirmation = f.elements.password_confirmation.value;
        await withBusy(f.querySelector('[type=submit]'), async () => {
          try {
            const r = await publicPost('/auth/register', d);
            const email = String(d.email).trim();
            host.innerHTML = `<div class="flex flex-col items-center text-center gap-3 py-4">
              <span class="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">${icon('mark_email_read', 'text-[28px]')}</span>
              <h3 class="font-headline text-headline-sm text-light-on-surface">Registration sent</h3>
              <p class="font-body text-body-md text-light-on-surface-variant max-w-md">${esc(r.message)}</p>
              <button type="button" data-done class="${C.btnPrimarySm} mt-2">${icon('login', 'text-[18px]')}Back to sign in</button>
            </div>`;
            host.querySelector('[data-done]').addEventListener('click', () => { close(); onDone(email); });
          } catch (err) {
            const fieldErrors = Object.entries(err.errors || {}).filter(([k]) => k !== 'detail' && f.elements[k]);
            fieldErrors.forEach(([k, msgs]) => setFieldError(f, k, [].concat(msgs)[0]));
            if (fieldErrors.length) {
              f.elements[fieldErrors[0][0]].focus();
            } else {
              const msg = err.status >= 500 && !/database/i.test(err.message)
                ? 'The server could not save your registration right now. Please try again in a few minutes, or contact HR.'
                : (err.message || 'Something went wrong.');
              banner.innerHTML = `${icon('error', 'text-[18px] shrink-0')}<span>${esc(msg)}</span>`;
              banner.classList.remove('hidden'); banner.classList.add('flex');
              banner.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          }
        });
      });
    },
  });
}

/** Desktop: choose Local / Live / custom API server. The choice is saved on this PC. */
function serverSettings(cfg, onSaved) {
  const presets = cfg.presets || [];
  const isPreset = presets.some(([, url]) => url === cfg.api_base_url);
  const option = (value, label, sub, checked) => `
    <label class="flex items-start gap-3 p-3 rounded-DEFAULT border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer has-[:checked]:border-light-primary-container has-[:checked]:bg-info-container/40">
      <input type="radio" name="server" value="${esc(value)}" ${checked ? 'checked' : ''} class="mt-1 text-light-primary-container focus:ring-light-primary-container">
      <span class="min-w-0"><span class="block font-title text-title-sm text-light-on-surface">${esc(label)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant break-all">${esc(sub)}</span></span>
    </label>`;
  openModal({
    title: 'Server settings',
    subtitle: 'Choose which Sapphire API this app connects to. Saved on this PC.',
    width: 'max-w-lg',
    body: `<form class="flex flex-col gap-3" novalidate>
      ${presets.map(([label, url]) => option(url, label, url, url === cfg.api_base_url)).join('')}
      ${option('custom', 'Custom address', 'Another server, e.g. a staging site', !isPreset)}
      <div data-custom class="${isPreset ? 'hidden' : ''}">${field('API address', input('custom_url', { value: isPreset ? '' : cfg.api_base_url, placeholder: 'https://example.com/api/v1', mono: true }), { hint: 'Must end with /api/v1. Use https:// for internet servers.' })}</div>
      <p class="${C.hint}">Switching server signs you out, so your session is never sent to a different server.</p>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${C.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${C.btnPrimarySm}">${icon('save', 'text-[18px]')}Save &amp; connect</button>
      </div></form>`,
    onMount: ({ el, close }) => {
      const form = el.querySelector('form');
      form.addEventListener('change', () => {
        el.querySelector('[data-custom]').classList.toggle('hidden', form.elements.server.value !== 'custom');
      });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const choice = form.elements.server.value;
        const url = choice === 'custom' ? form.elements.custom_url.value.trim() : choice;
        if (!url) { showErrors(form, { errors: { custom_url: ['Enter the API address.'] } }); return; }
        await withBusy(form.querySelector('[type=submit]'), async () => {
          try {
            const next = await setApiBaseUrl(url);
            close();
            toast('Server saved.');
            onSaved(next);
          } catch (err) { showErrors(form, choice === 'custom' ? { errors: { custom_url: [err.message] } } : err); }
        });
      });
    },
  });
}
