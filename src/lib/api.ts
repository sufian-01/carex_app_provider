import { API_ORIGIN, ROLE } from '../config';
import { ensureAwake, markAsleep } from './wake';

const BASE = `${API_ORIGIN}/v1`;
const KEY = `carex-auth-${ROLE}`;

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
interface Tokens { access: string; refresh: string }

let tokens: Tokens | null = (() => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; } })();
let authLost: () => void = () => {};
export const onAuthLost = (fn: () => void) => { authLost = fn; };
export const hasTokens = () => !!tokens;
export function setTokens(t: Tokens | null) {
  tokens = t;
  try { t ? localStorage.setItem(KEY, JSON.stringify(t)) : localStorage.removeItem(KEY); } catch { /* storage blocked */ }
}
export const mediaUrl = (u?: string | null) => (u ? (u.startsWith('http') ? u : API_ORIGIN + u) : undefined);

let refreshing: Promise<boolean> | null = null;
async function doRefresh(): Promise<boolean> {
  if (!tokens) return false;
  try {
    const r = await fetch(`${BASE}/auth/refresh`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: tokens.refresh }) });
    if (!r.ok) { setTokens(null); return false; }
    const d = await r.json();
    setTokens({ access: d.access_token, refresh: d.refresh_token });
    return true;
  } catch { return false; }
}

export async function api<T = void>(path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const send = () => {
    const headers: Record<string, string> = {};
    const isForm = init.body instanceof FormData;
    if (init.body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
    if (init.auth !== false && tokens) headers.Authorization = `Bearer ${tokens.access}`;
    return fetch(BASE + path, { method: init.method ?? (init.body !== undefined ? 'POST' : 'GET'), headers, body: init.body === undefined ? undefined : isForm ? (init.body as FormData) : JSON.stringify(init.body) });
  };
  await ensureAwake();
  let r: Response;
  try { r = await send(); } catch { markAsleep(); throw new ApiError(0, 'network', 'No internet connection. Check and try again.'); }
  if (r.status === 401 && tokens && init.auth !== false) {
    refreshing ??= doRefresh().finally(() => { refreshing = null; });
    if (await refreshing) { try { r = await send(); } catch { throw new ApiError(0, 'network', 'No internet connection. Check and try again.'); } } else { authLost(); }
  }
  if (r.status === 204) return undefined as T;
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, data?.error?.code ?? 'error', data?.error?.message ?? 'Something went wrong. Please try again.');
  return data as T;
}
