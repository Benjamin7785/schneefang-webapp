import { COOKIE_MAX_AGE, COOKIE_NAME } from '../domain/constants';
import { Project } from '../domain/types';

function encode(value: string): string {
  try {
    return btoa(unescape(encodeURIComponent(value)));
  } catch (error) {
    console.warn('Encoding cookie failed', error);
    return '';
  }
}

function decode(value: string): string {
  try {
    return decodeURIComponent(escape(atob(value)));
  } catch (error) {
    console.warn('Decoding cookie failed', error);
    return '';
  }
}

export function setCookie(name: string, value: string, maxAge = COOKIE_MAX_AGE) {
  if (typeof document === 'undefined') {
    return;
  }

  document.cookie = `${name}=${value}; max-age=${maxAge}; path=/; SameSite=Lax`;
}

export function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') {
    return undefined;
  }

  const cookies = document.cookie.split(';').map((entry) => entry.trim());
  for (const cookie of cookies) {
    if (cookie.startsWith(`${name}=`)) {
      return cookie.substring(name.length + 1);
    }
  }

  return undefined;
}

export function deleteCookie(name: string) {
  if (typeof document === 'undefined') {
    return;
  }

  document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax`;
}

export function loadProjectsFromCookie(): Project[] {
  const raw = getCookie(COOKIE_NAME);
  if (!raw) {
    return [];
  }

  const decoded = decode(raw);
  if (!decoded) {
    return [];
  }

  try {
    const data = JSON.parse(decoded);
    if (Array.isArray(data)) {
      return data;
    }
  } catch (error) {
    console.warn('Reading projects from cookie failed', error);
  }

  return [];
}

export function persistProjectsToCookie(projects: Project[]) {
  try {
    const serialized = JSON.stringify(projects);
    const encoded = encode(serialized);
    if (encoded) {
      setCookie(COOKIE_NAME, encoded);
    }
  } catch (error) {
    console.warn('Persisting projects failed', error);
  }
}

