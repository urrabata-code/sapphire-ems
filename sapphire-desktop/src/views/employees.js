import { get } from '../api.js';
import { state, ROLE_TONES } from '../state.js';
import { newPage } from '../shell.js';
import { navigate } from '../router.js';
import { C, esc, icon, pill, avatar, on, loading, errorBlock, emptyState } from '../ui.js';

const filters = { search: '', department_id: '', status: 'active' };

export async function renderEmployees() {
  const root = newPage('Employee Directory');
  const depts = state.lookups?.departments || [];

  root.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">Employees &amp; Profiles</h1>
        <p class="${C.hint}">Search the Sapphire Technologies directory, open a profile, or register a new employee.</p>
      </div>
      <a href="#/employees/new" class="${C.btnPrimary}">${icon('person_add', 'text-[18px]')}<span>Register Employee</span></a>
    </div>
    <div class="${C.card} p-4 flex flex-wrap items-center gap-3">
      <div class="relative flex-1 min-w-[240px]">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant">${icon('search', 'text-[20px]')}</span>
        <input id="emp-search" type="search" value="${esc(filters.search)}" placeholder="Search by name, email, code or designation" class="${C.input} pl-10">
      </div>
      <select id="emp-dept" class="${C.input} w-auto min-w-[200px]">
        <option value="">All departments</option>
        ${depts.map((d) => `<option value="${d.id}" ${String(d.id) === String(filters.department_id) ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
      </select>
      <select id="emp-status" class="${C.input} w-auto">
        ${[['active', 'Active'], ['inactive', 'Inactive'], ['', 'All statuses']].map(([v, l]) => `<option value="${v}" ${v === filters.status ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </div>
    <div id="emp-table" class="${C.card} overflow-hidden">${loading()}</div>`;

  const table = root.querySelector('#emp-table');
  let timer;
  const load = async () => {
    try {
      const { employees } = await get('/employees', filters);
      table.innerHTML = employees.length ? `
        <div class="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
          <span class="font-title text-title-sm">${employees.length} employee${employees.length === 1 ? '' : 's'}</span>
        </div>
        <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${C.th}">Employee</th><th scope="col" class="${C.th}">Designation</th><th scope="col" class="${C.th}">Department</th>
            <th scope="col" class="${C.th}">Work Location</th><th scope="col" class="${C.th}">Line Manager</th><th scope="col" class="${C.th}">Access</th><th scope="col" class="${C.th}">Status</th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${employees.map((u) => `
              <tr data-open="${u.id}" class="hover:bg-light-surface-container-low cursor-pointer transition-colors duration-state-change">
                <td class="${C.td}"><div class="flex items-center gap-3">${avatar(u)}<div class="min-w-0"><p class="font-title text-title-sm truncate">${esc(u.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">${esc(u.employee_code)} · ${esc(u.email)}</p></div></div></td>
                <td class="${C.td}">${esc(u.designation || '—')}</td>
                <td class="${C.td}">${esc(u.department || '—')}</td>
                <td class="${C.td}">${esc(u.work_location || '—')}</td>
                <td class="${C.td}">${esc(u.manager || '—')}</td>
                <td class="px-4 py-3.5">${pill(u.role_label || u.role, ROLE_TONES[u.role] || 'neutral')}</td>
                <td class="px-4 py-3.5">${u.status === 'active' ? pill('Active', 'success') : pill('Inactive', 'error')}</td>
              </tr>`).join('')}
          </tbody></table></div>` : emptyState('person_search', 'No employees found', 'Try a different search or filter.');
    } catch (err) {
      table.innerHTML = errorBlock(err);
    }
  };
  load();

  root.querySelector('#emp-search').addEventListener('input', (e) => { filters.search = e.target.value; clearTimeout(timer); timer = setTimeout(load, 250); });
  root.querySelector('#emp-dept').addEventListener('change', (e) => { filters.department_id = e.target.value; load(); });
  root.querySelector('#emp-status').addEventListener('change', (e) => { filters.status = e.target.value; load(); });
  on(root, 'click', '[data-open]', (e, tr) => navigate(`#/employees/${tr.dataset.open}`));
  on(root, 'click', '[data-action="retry"]', load);
}
