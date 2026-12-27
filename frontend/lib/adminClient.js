import { ApiError } from './errors';

/**
 * Browser-side client for the admin area. Requests go to this app's own
 * /api/admin/* proxy, which attaches the httpOnly session token and forwards
 * them to Laravel. The token is never readable from JavaScript.
 */
export async function adminFetch(path, { method = 'GET', body, query } = {}) {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([k, v]) => v !== undefined && v !== '' && params.set(k, String(v)));
  const qs = params.toString();
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;

  let response;
  try {
    response = await fetch(`/api/admin/${path}${qs ? `?${qs}` : ''}`, {
      method,
      headers: { Accept: 'application/json', ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.');
  }

  if (response.status === 401 && typeof window !== 'undefined') {
    window.location.assign('/api/session');
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? 'Something went wrong.', data?.errors ?? {});
  }
  return data;
}
