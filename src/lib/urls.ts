export type AppSurface = 'marketing' | 'dashboard' | 'all';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_MARKETING_URL ||
  'https://meridian.example.com'
).replace(/\/$/, '');

export const MARKETING_URL = (
  process.env.NEXT_PUBLIC_MARKETING_URL || SITE_URL
).replace(/\/$/, '');

export const DASHBOARD_URL = (
  process.env.NEXT_PUBLIC_DASHBOARD_URL || SITE_URL
).replace(/\/$/, '');

export const DEFAULT_DASHBOARD_PATH = '/app/overview';
export const DEFAULT_DASHBOARD_URL = `${DASHBOARD_URL}${DEFAULT_DASHBOARD_PATH}`;

export function getAppSurface(): AppSurface {
  const raw = (process.env.NEXT_PUBLIC_APP_SURFACE || 'all').trim().toLowerCase();
  if (raw === 'marketing' || raw === 'dashboard') {
    return raw;
  }
  return 'all';
}

export function getAllowedRedirectOrigins(): string[] {
  const origins = new Set<string>();
  for (const candidate of [SITE_URL, MARKETING_URL, DASHBOARD_URL]) {
    try {
      origins.add(new URL(candidate).origin);
    } catch {
      origins.add('https://meridian.example.com');
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    const { hostname, origin } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      origins.add(origin);
    }
  }

  return Array.from(origins);
}

/**
 * Validates `next` against relative `/app/...` paths and allowlisted origins.
 * In single-origin (`all`) mode, defaults to `/app/overview` to keep navigation same-origin.
 */
export function sanitizeRedirectTarget(
  next: string | null | undefined,
  options?: { surface?: AppSurface }
): string {
  const surface = options?.surface ?? getAppSurface();
  const isSplitMarketing = surface === 'marketing' && DASHBOARD_URL !== MARKETING_URL;
  const fallback = isSplitMarketing ? DEFAULT_DASHBOARD_URL : DEFAULT_DASHBOARD_PATH;

  if (!next || typeof next !== 'string') {
    return fallback;
  }

  const trimmed = next.trim();
  if (!trimmed || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }

  // Relative `/app` or `/app/...` path
  if (trimmed === '/app' || trimmed.startsWith('/app/')) {
    if (isSplitMarketing) {
      return `${DASHBOARD_URL}${trimmed}`;
    }
    return trimmed;
  }

  // Absolute URL: must match an allowlisted origin
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      const allowed = getAllowedRedirectOrigins();
      if (allowed.includes(parsed.origin)) {
        return parsed.toString();
      }
    } catch {
      return fallback;
    }
  }

  return fallback;
}
