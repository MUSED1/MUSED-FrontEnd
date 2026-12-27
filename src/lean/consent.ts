// lean/consent.ts
// The visitor's cookie choice, shared by the cookie banner and Google Analytics.
// Kept on their device ('mused-cookie-consent'):
//   'granted'  they accepted analytics cookies
//   'denied'   they declined
//   (nothing)  they haven't chosen yet -> the banner shows
//
// openCookieSettings() shows the banner again, e.g. from a "Cookie settings"
// link in the footer, so a visitor can change their mind at any time.
import { useSyncExternalStore } from 'react';

export type Consent = 'granted' | 'denied' | null;

const KEY = 'mused-cookie-consent';

function read(): Consent {
    try {
        const v = localStorage.getItem(KEY);
        return v === 'granted' || v === 'denied' ? v : null;
    } catch {
        return null;
    }
}

let consent: Consent = typeof window === 'undefined' ? null : read();
let bannerOpen = consent === null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function getConsent(): Consent {
    return consent;
}

export function setConsent(next: 'granted' | 'denied') {
    consent = next;
    bannerOpen = false;
    try {
        localStorage.setItem(KEY, next);
    } catch {
        /* private mode: the choice lasts for this visit */
    }
    emit();
}

// Show the banner again (their current choice stays until they pick again)
export function openCookieSettings() {
    bannerOpen = true;
    emit();
}

export function closeCookieSettings() {
    bannerOpen = false;
    emit();
}

const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

export function useConsent(): { consent: Consent; bannerOpen: boolean } {
    const c = useSyncExternalStore(subscribe, () => consent, () => null);
    const open = useSyncExternalStore(subscribe, () => bannerOpen, () => false);
    return { consent: c, bannerOpen: open };
}