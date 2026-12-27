// Server-side only. The browser never talks to Laravel directly.
export const API_URL = (process.env.LARAVEL_API_URL ?? 'http://localhost:8000/api/v1').replace(/\/$/, '');
export const TOKEN_COOKIE = 'academy_token';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
