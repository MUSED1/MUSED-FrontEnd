// lean/GoogleAnalytics.tsx
// Google Tag Manager (or Google Analytics directly), loaded ONLY after the
// visitor accepts cookies in the banner (lean/CookieBanner.tsx). Before that,
// nothing from Google is loaded and no cookie is set, as UK and EU law require.
// That's why the snippet Google gives you is NOT pasted into index.html.
//
// Put it once inside your router, next to <PageviewTracker />:
//   <BrowserRouter>
//     <PageviewTracker />
//     <GoogleAnalytics />
//     <CookieBanner />
//     <Routes>…</Routes>
//   </BrowserRouter>
//
// Two ways to set it up (one is enough):
//
//   A. Google Tag Manager (MUSED's container: GTM-PNJNJ6FK, the default below;
//      VITE_GTM_ID overrides it). The container loads Google Analytics: in
//      Tag Manager add a "Google tag" with your G- Measurement ID, triggered on
//      "Initialization - All Pages", then Publish. Page changes on the site are
//      counted by Google Analytics itself ("Page changes based on browser
//      history events", on by default in the data stream's Enhanced
//      measurement), so this file sends no page views of its own.
//
//   B. Google Analytics directly: set VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX and
//      VITE_GTM_ID=off. Then this file sends one page view per page change, so
//      turn OFF "Page changes based on browser history events" in the data
//      stream's Enhanced measurement, or every page is counted twice.
//
// Not counted: admin pages, local development, and your own browser once you
// open any page with ?notrack (the same switch as the MUSED visit counter).
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useConsent } from './consent';

const gtmEnv = (import.meta.env.VITE_GTM_ID as string | undefined)?.trim();
const GTM_ID = gtmEnv === 'off' ? undefined : gtmEnv || 'GTM-PNJNJ6FK';
const GA_ID = GTM_ID ? undefined : (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();

declare global {
    interface Window {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
    }
}

let loaded = false;

function setupGtag() {
    window.dataLayer = window.dataLayer || [];
    // Google's tag reads the `arguments` object itself, so this must not be an arrow function
    window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
    };
    window.gtag('consent', 'default', {
        analytics_storage: 'granted',
        // No advertising: MUSED doesn't use Google Ads
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
    });
}

// A: the Tag Manager container (which loads Google Analytics)
function loadTagManager(id: string) {
    if (loaded) return;
    loaded = true;
    setupGtag();
    window.dataLayer!.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
}

// B: Google Analytics directly
function loadGoogle(id: string) {
    if (loaded) return;
    loaded = true;
    setupGtag();
    window.gtag!('js', new Date());
    // Page views are sent below, one per page change
    window.gtag!('config', id, { send_page_view: false });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
}

// Declined after accepting: stop Google and remove its cookies
function stopGoogle() {
    window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    const host = window.location.hostname;
    const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`];
    for (const name of document.cookie.split(';').map((c) => c.split('=')[0].trim())) {
        if (!name.startsWith('_ga')) continue;
        for (const d of domains) {
            document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ''}`;
        }
    }
}

function optedOut(): boolean {
    try {
        return !!localStorage.getItem('mused-notrack');
    } catch {
        return false;
    }
}

export function GoogleAnalytics() {
    const { consent } = useConsent();
    const location = useLocation();
    const lastPath = useRef<string | null>(null);
    const enabled =
        !!(GTM_ID || GA_ID) &&
        consent === 'granted' &&
        !optedOut() &&
        !(import.meta.env.DEV && import.meta.env.VITE_ANALYTICS_DEV !== 'true');

    // Accepted -> load; declined later -> stop and clear cookies
    useEffect(() => {
        if (enabled) {
            if (GTM_ID) loadTagManager(GTM_ID);
            else loadGoogle(GA_ID!);
        } else if (loaded && consent === 'denied') stopGoogle();
    }, [enabled, consent]);

    // B only: one page view per page change (not for ?sort= or ?page=).
    // With Tag Manager, Google Analytics counts page changes itself.
    useEffect(() => {
        if (!enabled || GTM_ID) {
            lastPath.current = null; // so the current page counts if they accept now
            return;
        }
        const path = location.pathname;
        if (path === lastPath.current) return;
        lastPath.current = path;
        if (path.startsWith('/admin')) return;
        // Let the page set its title first
        const id = window.setTimeout(() => {
            window.gtag?.('event', 'page_view', {
                page_location: window.location.href,
                page_path: path + location.search,
                page_title: document.title
            });
        }, 0);
        return () => window.clearTimeout(id);
    }, [enabled, location.pathname, location.search]);

    return null;
}