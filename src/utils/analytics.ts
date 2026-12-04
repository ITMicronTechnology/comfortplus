/** First-party, cookieless visitor analytics. Hits go to /api/track. */

function randomId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function storedId(storage: Storage | undefined, key: string) {
  try {
    if (!storage) return randomId();
    let id = storage.getItem(key);
    if (!id) {
      id = randomId();
      storage.setItem(key, id);
    }
    return id;
  } catch {
    return randomId();
  }
}

let lastPath = '';
let lastAt = 0;

function send(payload: Record<string, unknown>) {
  const body = JSON.stringify({
    ...payload,
    visitorId: storedId(window.localStorage, 'cp_vid'),
    sessionId: storedId(window.sessionStorage, 'cp_sid'),
  });
  try {
    if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return;
  } catch {
    /* fall through */
  }
  fetch('/api/track', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
}

export function trackPageview(path: string) {
  const now = Date.now();
  // Ignore duplicate fires (React StrictMode, quick re-renders)
  if (path === lastPath && now - lastAt < 1500) return;
  const referrer = lastPath ? '' : document.referrer;
  lastPath = path;
  lastAt = now;
  send({ type: 'pageview', path, referrer });
}

export function trackEvent(name: string) {
  send({ type: 'event', name, path: window.location.pathname });
}
