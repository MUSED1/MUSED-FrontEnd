// lean/CookieBanner.tsx
// Asks once whether we may use Google Analytics cookies. "Decline" is as easy
// as "Accept" (UK ICO / EU guidance), and nothing from Google loads until the
// visitor accepts. Shown again by openCookieSettings() (lean/consent.ts), e.g.
// from a "Cookie settings" link in the footer.
//
// Not shown when Google is switched off (VITE_GTM_ID=off and no
// VITE_GA_MEASUREMENT_ID: no cookies to ask about), nor on admin pages.
import { Link, useLocation } from 'react-router-dom';
import { closeCookieSettings, setConsent, useConsent } from './consent';

// Where your privacy policy lives on the site: change if it's elsewhere
const PRIVACY_PATH = '/privacy';
// Same switches as GoogleAnalytics.tsx: Tag Manager by default, or GA directly
const gtmEnv = (import.meta.env.VITE_GTM_ID as string | undefined)?.trim();
const HAS_GOOGLE = (gtmEnv !== 'off') || !!(import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();

export function CookieBanner() {
    const { consent, bannerOpen } = useConsent();
    const { pathname } = useLocation();
    if (!HAS_GOOGLE || !bannerOpen || pathname.startsWith('/admin')) return null;

    return (
        <div
            role="dialog"
            aria-live="polite"
            aria-label="Cookies"
            className="lean fixed inset-x-3 bottom-3 z-50 md:inset-x-auto md:right-6 md:bottom-6 md:max-w-sm bg-plum-dark text-cream p-5 shadow-[0_12px_40px_rgba(30,5,18,0.35)]"
        >
            <p className="lean-label text-[10px] opacity-70">Cookies</p>
            <p className="text-[14px] leading-relaxed mt-2 opacity-90">
                May we use Google Analytics cookies to see how people find and use the site? No ads, and we never sell your data.{' '}
                <Link to={PRIVACY_PATH} className="underline underline-offset-2 opacity-80 hover:opacity-100">
                    Privacy policy
                </Link>
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={() => setConsent('denied')}
                    className="border border-cream/40 py-2.5 text-[13px] hover:border-cream transition-colors"
                >
                    Decline
                </button>
                <button
                    type="button"
                    onClick={() => setConsent('granted')}
                    className="bg-cream text-plum-dark py-2.5 text-[13px] hover:bg-cream/90 transition-colors"
                >
                    Accept
                </button>
            </div>
            {consent !== null && (
                <button type="button" onClick={closeCookieSettings} className="mt-3 text-[12px] opacity-60 hover:opacity-100">
                    Keep my current choice ({consent === 'granted' ? 'accepted' : 'declined'})
                </button>
            )}
        </div>
    );
}