import { useSyncExternalStore } from 'react';

// Free hosts (Render) put the API to sleep when idle; the first request can take up to a minute.
// We check /healthz first, wait (with a visible message) until it answers, then send the real request.
let origin = '';
let awake = false;
let waking = false;
let inflight: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function initWake(apiOrigin: string) {
  origin = apiOrigin;
  void ensureAwake(); // warm the server as soon as the page opens
}
export function markAsleep() { awake = false; }

export function ensureAwake(): Promise<void> {
  if (awake || !origin) return Promise.resolve();
  inflight ??= (async () => {
    const showTimer = setTimeout(() => { if (!awake) { waking = true; emit(); } }, 2000);
    for (let i = 0; i < 40 && !awake; i++) {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 20000);
        const r = await fetch(`${origin}/healthz`, { cache: 'no-store', signal: ctl.signal });
        clearTimeout(t);
        if (r.ok) awake = true;
      } catch { /* still asleep or offline */ }
      if (!awake) await sleep(2500);
    }
    clearTimeout(showTimer);
    waking = false;
    emit();
    inflight = null;
  })();
  return inflight;
}

export const useWaking = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => waking);

export function WakeBanner() {
  const w = useWaking();
  if (!w) return null;
  return (
    <div role="status" aria-live="polite" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '12px 16px', textAlign: 'center', background: '#fdf3e1', color: '#a15c07', borderBottom: '1px solid #f0d9a8', font: '500 14px system-ui, sans-serif' }}>
      Server is waking up. This can take up to a minute. Please wait, it will continue by itself.
    </div>
  );
}
