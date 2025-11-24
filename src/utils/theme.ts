const THEME_KEY = 'schneefang_theme';

export type AppTheme = 'standard' | 'green';

export function getStoredTheme(): AppTheme {
  if (typeof localStorage === 'undefined') return 'standard';
  const t = localStorage.getItem(THEME_KEY) as AppTheme | null;
  return t === 'green' ? 'green' : 'standard';
}

export function setStoredTheme(theme: AppTheme) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(THEME_KEY, theme);
}

export function applyTheme(theme: AppTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'green') {
    root.setAttribute('data-theme', 'green');
  } else {
    root.removeAttribute('data-theme');
  }
}


