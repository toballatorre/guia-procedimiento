/**
 * Bridge between the service worker registration (main.tsx) and the UI.
 * When everything is precached, the app fires OFFLINE_READY_EVENT; OfflineNotice listens for it.
 */
export const OFFLINE_READY_EVENT = 'app:offline-ready';
export const OFFLINE_NOTICE_KEY = 'offlineNoticeSeen';

export function announceOfflineReady(): void {
  window.dispatchEvent(new Event(OFFLINE_READY_EVENT));
}
