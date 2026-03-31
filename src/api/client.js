import { apiUrl } from './config';

export async function apiFetch(path, options = {}) {
  const timeoutMs = options.timeoutMs ?? 8000;
  const headers = options.headers ? { ...options.headers } : {};
  const hasBody = options.body !== undefined && options.body !== null;
  const isFormData = hasBody && typeof FormData !== 'undefined' && options.body instanceof FormData;

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      headers,
      signal: controller.signal
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (data && data.detail) ||
      (data && data.error) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}
