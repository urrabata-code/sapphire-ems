import logoUrl from '../assets/logo-wide.png';
import markUrl from '../assets/mark.png';
import { login, testConnection, getConfig, publicPost } from '../api.js';
import { C, esc, icon, field, input, showErrors, withBusy, toast, openModal, formData } from '../ui.js';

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
        <div class="flex items-center justify-between">
          <span id="api-status" class="inline-flex items-start gap-1.5 font-mono text-mono-sm text-light-on-surface-variant"></span>
          <span id="api-host" class="font-mono text-mono-sm text-light-outline"></span>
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
  getConfig().then((c) => { app.querySelector('#api-host').textContent = new URL(c.api_base_url).host; }).catch(() => {});
  app.querySelector('[data-action="forgot"]').addEventListener('click', () => forgotPassword(form.elements.login.value.includes('@') ? form.elements.login.value.trim() : ''));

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
