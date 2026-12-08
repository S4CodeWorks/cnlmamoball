export type Theme = 'auto' | 'light' | 'dark';
export type CookieConsent = 'unset' | 'accepted' | 'declined';

export const LS_THEME = 'cpm_theme';
export const LS_CONSENT = 'cpm_cookie_consent';

function readPreference(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readTheme(): Theme {
  const saved = readPreference(LS_THEME);
  return saved === 'light' || saved === 'dark' ? saved : 'auto';
}

export function readConsent(): CookieConsent {
  const consent = readPreference(LS_CONSENT);
  return consent === 'accepted' || consent === 'declined' ? consent : 'unset';
}
