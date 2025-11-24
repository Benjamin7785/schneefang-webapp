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

// Migration: Zuerst versuchen, von LocalStorage zu laden, dann von Cookie (für Migration)
export function loadProjectsFromCookie(): Project[] {
  // Zuerst versuchen, aus LocalStorage zu laden (größere Kapazität)
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(COOKIE_NAME);
      if (raw) {
        const decoded = decode(raw);
        if (decoded) {
          const data = JSON.parse(decoded);
          if (Array.isArray(data)) {
            return data;
          }
        }
      }
    } catch (error) {
      console.warn('Reading projects from localStorage failed', error);
    }

    // Falls LocalStorage leer ist, versuche Migration von Cookie zu LocalStorage
    try {
      const cookieRaw = getCookie(COOKIE_NAME);
      if (cookieRaw) {
        const decoded = decode(cookieRaw);
        if (decoded) {
          const data = JSON.parse(decoded);
          if (Array.isArray(data) && data.length > 0) {
            // Migriere Daten von Cookie zu LocalStorage
            try {
              const serialized = JSON.stringify(data);
              const encoded = encode(serialized);
              if (encoded) {
                localStorage.setItem(COOKIE_NAME, encoded);
                // Lösche Cookie nach erfolgreicher Migration
                deleteCookie(COOKIE_NAME);
              }
            } catch (migrationError) {
              console.warn('Migration from cookie to localStorage failed', migrationError);
            }
            return data;
          }
        }
      }
    } catch (error) {
      console.warn('Reading from cookie for migration failed', error);
    }
  } else {
    // Fallback auf Cookie (falls LocalStorage nicht verfügbar)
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
  }

  return [];
}

export function persistProjectsToCookie(projects: Project[]) {
  try {
    const serialized = JSON.stringify(projects);
    
    // Verwende LocalStorage statt Cookie (größere Kapazität)
    if (typeof localStorage !== 'undefined') {
      const encoded = encode(serialized);
      if (encoded) {
        try {
          localStorage.setItem(COOKIE_NAME, encoded);
          return; // Erfolgreich in LocalStorage gespeichert
        } catch (error) {
          // Falls LocalStorage voll ist oder Fehler auftritt, warnen
          if (error instanceof DOMException && error.code === 22) {
            console.error('LocalStorage ist voll. Bitte löschen Sie einige Projekte.');
          } else {
            console.warn('Persisting to localStorage failed, falling back to cookie', error);
          }
        }
      }
    }

    // Fallback auf Cookie (falls LocalStorage nicht verfügbar oder Fehler)
    const encoded = encode(serialized);
    if (encoded) {
      setCookie(COOKIE_NAME, encoded);
    }
  } catch (error) {
    console.warn('Persisting projects failed', error);
  }
}

