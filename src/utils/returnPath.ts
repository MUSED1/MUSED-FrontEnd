// utils/returnPath.ts
// Where to go after signing in, for sign-ins that leave the site and come back
// (Google, Apple) and so lose the router's own state. Kept for this tab only,
// and forgotten after half an hour.
const KEY = 'mused-return';
const MAX_AGE_MS = 30 * 60 * 1000;

export function rememberReturn(path: string) {
    try {
        sessionStorage.setItem(KEY, JSON.stringify({ path, at: Date.now() }));
    } catch {
        /* private mode: they land on the usual page instead */
    }
}

export function forgetReturn() {
    try {
        sessionStorage.removeItem(KEY);
    } catch {
        /* private mode */
    }
}

/** The page to go back to, or null. Only ever a page of this site. */
export function returnPath(): string | null {
    try {
        const { path, at } = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') ?? {};
        return typeof path === 'string' && /^\/(?!\/)/.test(path) && Date.now() - at < MAX_AGE_MS ? path : null;
    } catch {
        return null;
    }
}
