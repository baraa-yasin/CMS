import { cache } from 'react';
import { notFound } from 'next/navigation';
import { API_URL } from './config';
import { ApiError } from './errors';

/** Server-side GET against the public Laravel API. */
export async function apiFetch(path, query = {}) {
  const url = new URL(`${API_URL}${path}`);
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  });

  let response;
  try {
    // no-store: content published in the CMS must show up immediately.
    response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  } catch {
    throw new ApiError(0, 'The content service is unreachable. Please try again shortly.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.message ?? 'Request failed.', body.errors);
  }
  return response.json();
}

/** Like apiFetch, but turns a 404 into Next.js' notFound() page. */
async function orNotFound(promise) {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export const getSite = cache(async () => (await apiFetch('/site')).data);
export const getCourses = (query) => apiFetch('/courses', query);
export const getCourse = cache(async (slug) => (await orNotFound(apiFetch(`/courses/${encodeURIComponent(slug)}`))).data);
export const getPosts = (query) => apiFetch('/posts', query);
export const getPost = cache(async (slug) => (await orNotFound(apiFetch(`/posts/${encodeURIComponent(slug)}`))).data);
export const getPage = cache(async (slug) => (await orNotFound(apiFetch(`/pages/${encodeURIComponent(slug)}`))).data);
export const getCategories = async (type) => (await apiFetch('/categories', { type })).data;
