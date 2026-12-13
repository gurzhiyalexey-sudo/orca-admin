/**
 * Адрес бэкенда выбирается по тому, где открыт сайт:
 * - localhost / 127.0.0.1 → относительные пути (/api, /storage), которые
 *   Vite-прокси отправляет в backend из Docker (см. vite.config.ts);
 * - любой другой домен (прод) → https://api.orca-shop.kz.
 *
 * Можно переопределить при сборке переменной VITE_API_URL.
 */
const PROD_API_URL = 'https://api.orca-shop.kz';

const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]', '::1'];

export const isLocalhost =
  LOCAL_HOSTNAMES.includes(window.location.hostname) ||
  window.location.hostname.endsWith('.localhost');

export const API_BASE_URL: string = (
  import.meta.env.VITE_API_URL ?? (isLocalhost ? '' : PROD_API_URL)
).replace(/\/+$/, '');

/** Полный адрес эндпоинта API: apiUrl('/api/recipes'). */
export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

/**
 * Адрес файла с бэкенда (картинки рецептов приходят как /storage/...).
 * Абсолютные ссылки, blob: и data: возвращаются без изменений.
 */
export function assetUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^(https?:|blob:|data:|\/\/)/i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

/** Публичный сайт для ссылки «Перейти на сайт». */
export const PUBLIC_SITE_URL: string = isLocalhost
  ? 'http://localhost:5173/recipes/'
  : 'https://orca-shop.kz/recipes/';
