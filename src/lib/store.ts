import { useSyncExternalStore } from 'react';

export type Status = 'draft' | 'under_review' | 'approved';
export interface Offer { id: string; service: string; distanceKm: number; etaMin: number; hours: number; area: string; earn: number; note: string }
export interface Job { id: string; customer: string; address: string; note: string; earn: number; otp: string; stage: 'enroute' | 'started' | 'done'; pay: 'online' | 'cash' }
export interface Earning { label: string; amount: number; pay: 'online' | 'cash' }
export interface State {
  loggedIn: boolean; phone: string; email: string; photo: string; name: string; exp: string; rate: string; services: string[];
  docs: { id: boolean; address: boolean; photo: boolean; cert: boolean };
  policy: boolean; status: Status; online: boolean; offer: Offer | null; job: Job | null; earnings: Earning[];
}

// Mock persistence in localStorage. TODO: replace with backend session (JWT) + API calls.
const KEY = 'carex-provider-v1';
const initial: State = {
  loggedIn: false, phone: '', email: '', photo: '', name: '', exp: '', rate: '', services: [],
  docs: { id: false, address: false, photo: false, cert: false },
  policy: false, status: 'draft', online: false, offer: null, job: null, earnings: []
};

function load(): State {
  try { const raw = localStorage.getItem(KEY); return raw ? { ...initial, ...JSON.parse(raw) } : initial; } catch { return initial; }
}

let state: State = load();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function setState(patch: Partial<State>) {
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked */ }
  emit();
}
export function reset() { state = initial; try { localStorage.removeItem(KEY); } catch { /* ignore */ } emit(); }
export function useStore(): State {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => state);
}
