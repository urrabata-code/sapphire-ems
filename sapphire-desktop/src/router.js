// Minimal hash router: "#/employees/12/edit" -> route pattern "employees/:id/edit".
const routes = [];
let notFound = null;

export function route(pattern, handler) {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/\/:(\w+)/g, (_, k) => { keys.push(k); return '/([^/]+)'; }) + '$');
  routes.push({ re, keys, handler });
}
export const fallback = (handler) => { notFound = handler; };

export function resolve() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0];
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return r.handler(params);
    }
  }
  return notFound?.();
}

export const navigate = (hash) => {
  if (location.hash === hash) resolve();
  else location.hash = hash;
};
