// Pop-up (Windows toast in the desktop app, browser notification in the web app) for every new in-app notification.
import { get, isDesktop, showNativeNotification } from './api.js';
import { state } from './state.js';
import { C, icon } from './ui.js';
import markUrl from './assets/mark.png';

export const NOTIFICATION_LINKS = { events: '#/company', leave: '#/leave', profile: '#/profile', team: '#/team', attendance: '#/attendance', registrations: '#/registrations', employees: '#/employees' };

const seenKey = () => `sapphire.notif.seen.${state.user?.id}`;
const readSeen = () => { try { return Number(localStorage.getItem(seenKey())) || 0; } catch { return 0; } };
const writeSeen = (id) => { try { localStorage.setItem(seenKey(), String(id)); } catch { /* ignore */ } };
let busy = false;

/** Called on every unread poll with the newest notification id from /auth/me. */
export async function popNewNotifications(latestId) {
  if (!state.user || !latestId || busy) return;
  const seen = readSeen();
  if (latestId <= seen) return;
  busy = true;
  try {
    const firstRun = !seen; // first time on this PC/browser: only pop very recent ones
    const { notifications } = await get('/notifications');
    const fresh = notifications
      .filter((n) => n.id > seen && !n.read && (!firstRun || Date.now() - Date.parse(n.created_at) < 15 * 60 * 1000))
      .reverse();
    writeSeen(latestId);
    if (!fresh.length) return;
    if (fresh.length > 3) {
      await showNativeNotification(`${fresh.length} new notifications`, fresh.slice(-3).map((n) => n.title).join(' · '), '#/company', markUrl);
      return;
    }
    for (const n of fresh) {
      await showNativeNotification(n.title, n.body || '', NOTIFICATION_LINKS[n.link] || '#/company', markUrl);
    }
  } catch { /* a missed pop-up is not worth an error message */ } finally { busy = false; }
}

/** Web app only: browsers need a click before they allow pop-ups. Ask once, nicely. */
export function offerBrowserNotifications() {
  if (isDesktop || !('Notification' in window) || Notification.permission !== 'default') return;
  try { if (localStorage.getItem('sapphire.notif.prompt') === 'later') return; } catch { /* ignore */ }
  if (document.getElementById('notif-offer')) return;
  const card = document.createElement('div');
  card.id = 'notif-offer';
  card.setAttribute('role', 'dialog');
  card.className = 'fixed z-[55] bottom-4 right-4 left-4 sm:left-auto sm:w-96 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl p-4 flex gap-3 fade-in';
  card.innerHTML = `
    <span class="w-10 h-10 rounded-full bg-info-container text-light-primary-container flex items-center justify-center shrink-0">${icon('notifications_active', 'text-[22px]')}</span>
    <div class="flex flex-col gap-2 min-w-0">
      <p class="font-title text-title-sm text-light-on-surface">Turn on pop-up notifications?</p>
      <p class="font-body text-body-sm text-light-on-surface-variant">See leave requests, approvals and other updates even when this tab is in the background.</p>
      <div class="flex gap-2 pt-1">
        <button type="button" data-yes class="${C.btnPrimarySm}">${icon('notifications', 'text-[18px]')}Turn on</button>
        <button type="button" data-no class="${C.btnSecondarySm}">Not now</button>
      </div>
    </div>`;
  document.body.appendChild(card);
  card.querySelector('[data-yes]').addEventListener('click', async () => {
    card.remove();
    try {
      if ((await Notification.requestPermission()) === 'granted') {
        showNativeNotification('Notifications are on', 'You will get a pop-up for new leave requests and decisions.', '#/company', markUrl);
      }
    } catch { /* ignore */ }
  });
  card.querySelector('[data-no]').addEventListener('click', () => {
    card.remove();
    try { localStorage.setItem('sapphire.notif.prompt', 'later'); } catch { /* ignore */ }
  });
}

export function removeNotificationOffer() { document.getElementById('notif-offer')?.remove(); }
