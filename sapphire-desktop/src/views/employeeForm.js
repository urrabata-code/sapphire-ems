import { get, post, put } from '../api.js';
import { state, isSuperAdmin } from '../state.js';
import { newPage } from '../shell.js';
import { navigate } from '../router.js';
import { loadLookups } from '../lookups.js';
import { C, esc, icon, field, input, select, formData, fillForm, showErrors, withBusy, toast, loading, errorBlock } from '../ui.js';
import { showTempPassword } from './profile.js';

export async function renderEmployeeForm(id = null) {
  const root = newPage(id ? 'Edit Employee' : 'Register Employee');
  root.innerHTML = loading();

  let existing = null; let nextCode = '';
  try {
    if (!state.lookups) await loadLookups();
    if (id) existing = (await get(`/employees/${id}`)).employee;
    else nextCode = (await get('/employees/next-code')).employee_code;
  } catch (err) { root.innerHTML = errorBlock(err); root.querySelector('[data-action="retry"]').onclick = () => renderEmployeeForm(id); return; }

  const L = state.lookups;
  const opt = (arr, labelKey = 'name', blank = null) => [...(blank ? [['', blank]] : []), ...arr.map((x) => [x.id, x[labelKey]])];
  const managers = L.colleagues.filter((c) => String(c.id) !== String(id)).map((c) => [c.id, `${c.name} (${c.employee_code})`]);

  root.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">${id ? `Edit ${esc(existing.name)}` : 'Register New Employee'}</h1>
        <p class="${C.hint}">${id ? 'Update profile, employment, payroll and access details.' : 'Create an official Sapphire Technologies employee profile, assign geofence location, and configure payroll.'}</p>
      </div>
      <a href="${id ? `#/employees/${id}` : '#/employees'}" class="${C.btnSecondarySm}">${icon('arrow_back', 'text-[18px]')}${id ? 'Back to Profile' : 'Back to Directory'}</a>
    </div>

    <form class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" novalidate autocomplete="off">
      <div class="lg:col-span-8 flex flex-col gap-6">
        <section class="${C.card} p-6 flex flex-col gap-5">
          <header class="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <div class="flex items-center gap-2">${icon('person', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">1. Personal &amp; Contact Information</h2></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container px-2 py-0.5 rounded-sm">${id ? `Code: ${esc(existing.employee_code)}` : `Auto Code: EMP-${esc(nextCode)}`}</span>
          </header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${field('Full Legal Name', input('name', { placeholder: 'e.g., Ayesha Tariq' }), { required: true })}
            ${field('Work Email', input('email', { type: 'email', placeholder: 'ayesha.tariq@sapphiretechnologies.us' }), { required: true })}
            ${field('Personal Email', input('personal_email', { type: 'email', placeholder: 'ayesha@gmail.com' }))}
            ${field('National ID (CNIC)', input('cnic', { placeholder: '35202-0000000-0', mono: true }))}
            ${field('Date of Birth', input('date_of_birth', { type: 'date' }))}
            ${field('Phone', input('phone', { type: 'tel', placeholder: '+92 300 0000000', mono: true }))}
            ${field('Gender', select('gender', [['', 'Select…'], ['male', 'Male'], ['female', 'Female'], ['other', 'Other']]), { hint: 'Used for parental leave entitlement.' })}
            ${field('Marital Status', select('marital_status', [['', 'Select…'], 'Single', 'Married', 'Divorced', 'Widowed'].map((v) => (Array.isArray(v) ? v : [v, v]))))}
            ${field('City & Address', input('address', { placeholder: 'Lahore, Pakistan' }), { span: 'sm:col-span-2' })}
          </div>
        </section>

        <section class="${C.card} p-6 flex flex-col gap-5">
          <header class="${C.sectionHead}">${icon('work', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">2. Employment, Shift &amp; Geofence Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${field('Department', select('department_id', opt(L.departments, 'name', 'Select department…')))}
            ${field('Designation', input('designation', { placeholder: 'e.g., Full-Stack Engineer' }))}
            ${field('Assigned Geofence Work Location', select('geofence_id', opt(L.geofences, 'label', 'Select location…')))}
            ${field('Shift Schedule', select('shift_id', [['', 'Select shift…'], ...L.shifts.map((s) => [s.id, `${s.name} (${s.start_time} – ${s.end_time})`])]))}
            ${field('Reporting Line Manager', select('manager_id', [['', 'No line manager'], ...managers]))}
            ${field('Employment Type', select('employment_type', ['Permanent (Confirmed)', 'Permanent (Probation)', 'Contract', 'Internship'].map((v) => [v, v])))}
            ${field('Hire Date', input('hire_date', { type: 'date' }))}
            ${field('Joining Date', input('joining_date', { type: 'date' }))}
          </div>
        </section>

        <section class="${C.card} p-6 flex flex-col gap-5">
          <header class="${C.sectionHead}">${icon('payments', 'text-[20px] text-light-primary-container')}<h2 class="font-title text-title-md">3. Compensation &amp; Bank Method</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${field('Gross Monthly Salary (PKR)', input('gross_salary', { type: 'number', placeholder: '185000', mono: true, attrs: 'min="0" step="1000"' }))}
            ${field('Recurring Allowance (PKR)', input('recurring_allowance', { type: 'number', placeholder: '15000', mono: true, attrs: 'min="0" step="500"' }))}
            ${field('Bank Name', input('bank_name', { placeholder: 'Meezan Bank Ltd.' }))}
            ${field('IBAN / Account Number', input('iban', { placeholder: 'PK36MEZN00028101049218', mono: true }))}
          </div>
        </section>
      </div>

      <aside class="lg:col-span-4 flex flex-col gap-4">
        <article class="${C.card} p-5 flex flex-col gap-4">
          <h2 class="font-title text-title-md">Access &amp; Policy Defaults</h2>
          ${field('System Role (RBAC)', select('role', [
            ['employee', 'Employee — self-service only'],
            ['team_lead', 'Team Lead — approves team sick leave'],
            ['hr_manager', 'HR Manager — directory, policies, approvals'],
            ...(isSuperAdmin() || existing?.role === 'superadmin' ? [['superadmin', 'Super Admin — full access']] : []),
          ], 'employee', !isSuperAdmin() && existing?.role === 'superadmin' ? 'disabled' : ''), { hint: 'Team members report to the Team Lead chosen as their Reporting Line Manager.' })}
          ${field('Login ID', input('login_id', { placeholder: 'Auto-generated if empty', mono: true }))}
          ${field(id ? 'New password (optional)' : 'Initial password (optional)', input('password', { type: 'password', attrs: 'autocomplete="new-password"' }), { hint: id ? 'Leave empty to keep the current password.' : 'Leave empty to generate a secure temporary password.' })}
          <div class="flex flex-col gap-2 p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
            <span class="${C.dt}">Assigned Leave Quota (${new Date().getFullYear()})</span>
            ${L.leave_types.map((t) => `<div class="flex justify-between font-body text-body-sm"><span class="text-light-on-surface-variant">${esc(t.name)}</span><span class="font-mono text-mono-md tabular-nums">${t.days_per_year} Days</span></div>`).join('')}
          </div>
          <div class="flex flex-col gap-2 pt-2">
            <button type="submit" class="${C.btnPrimary} w-full">${icon(id ? 'save' : 'person_add', 'text-[20px]')}<span>${id ? 'Save Changes' : 'Create Employee Profile'}</span></button>
            <button type="reset" class="${C.btnSecondary} w-full">${id ? 'Undo Changes' : 'Clear Form'}</button>
          </div>
        </article>
      </aside>
    </form>`;

  const form = root.querySelector('form');
  const fill = () => {
    if (existing) fillForm(form, existing);
    else {
      const defZone = L.geofences.find((g) => !g.is_remote_exempt);
      fillForm(form, { shift_id: L.shifts[0]?.id ?? '', geofence_id: defZone?.id ?? '', employment_type: 'Permanent (Confirmed)', role: 'employee' });
    }
  };
  fill();
  form.addEventListener('reset', () => setTimeout(fill));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = formData(form);
    await withBusy(form.querySelector('[type=submit]'), async () => {
      try {
        if (id) {
          const r = await put(`/employees/${id}`, { ...d, status: existing.status });
          toast(r.message);
          if (String(id) === String(state.user.id)) { Object.assign(state.user, r.employee); window.dispatchEvent(new Event('sapphire:user-updated')); }
          await loadLookups();
          navigate(`#/employees/${id}`);
        } else {
          const r = await post('/employees', d);
          toast(r.message);
          await loadLookups();
          navigate(`#/employees/${r.employee.id}`);
          if (r.temporary_password) showTempPassword(r.employee, r.temporary_password);
        }
      } catch (err) { showErrors(form, err); }
    });
  });
}
