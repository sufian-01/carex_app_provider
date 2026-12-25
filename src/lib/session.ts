import { useSyncExternalStore } from 'react';
import { ROLE } from '../config';
import { api, ApiError, hasTokens, onAuthLost, setTokens } from './api';

export interface User { id: string; role: string; phone: string | null; email: string | null; name: string; photo_url: string | null }
interface TokenOut { access_token: string; refresh_token: string; user: User; is_new: boolean }
interface S { user: User | null; ready: boolean }

let state: S = { user: null, ready: !hasTokens() };
const subs = new Set<() => void>();
const set = (p: Partial<S>) => { state = { ...state, ...p }; subs.forEach((f) => f()); };
export const useSession = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => state);

onAuthLost(() => { setTokens(null); set({ user: null }); });

export async function initSession() {
  if (!hasTokens()) return set({ ready: true });
  try { set({ user: await api<User>('/me'), ready: true }); }
  catch (e) { if (e instanceof ApiError && e.status === 401) setTokens(null); set({ user: null, ready: true }); }
}
export const refreshUser = async () => set({ user: await api<User>('/me') });
export const requestOtp = (identifier: string) => api('/auth/otp/request', { body: { identifier, role: ROLE }, auth: false });
export async function verifyOtp(identifier: string, code: string) {
  const d = await api<TokenOut>('/auth/otp/verify', { body: { identifier, role: ROLE, code }, auth: false });
  setTokens({ access: d.access_token, refresh: d.refresh_token });
  set({ user: d.user });
}
export async function logout() {
  try { const t = JSON.parse(localStorage.getItem(`carex-auth-${ROLE}`) ?? 'null'); if (t) await api('/auth/logout', { body: { refresh_token: t.refresh }, auth: false }); } catch { /* ignore */ }
  setTokens(null);
  set({ user: null });
}
