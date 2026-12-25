export const ROLE = 'provider' as const;
export const API_ORIGIN = ((import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000').replace(/\/$/, '');
export const LANDING_URL = (import.meta.env.VITE_LANDING_URL as string | undefined) ?? 'https://carexhelper.com';
