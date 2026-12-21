// lean/LeanHeader.tsx
// The lean site's top bar: logo, four links, account and one call to action.
// Desktop shows the links inline; phones get a full-screen plum menu.
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { MusedLogo } from './MusedLogo';
import { BagDrawer } from './BagDrawer';
import { bag, useBag } from './bag';
import { HeartIcon } from './HeartButton';
import { LikePopup } from './LikePopup';
import { CountryModal } from './CountryModal';
import { countryName, currencyOf, flagOf, openCountryPicker, useCountry } from './market';
import { hasStorefront } from './shopData';
import { LOOKBOOK, useSaved } from './saved';

const LEAN_NAV = [
    { to: '/wardrobe', label: 'Wardrobe' },
    { to: '/labels', label: 'The labels' },
    { to: '/events', label: 'Events' },
    { to: '/about', label: 'About' },
    { to: '/partner-with-us', label: 'For brands' },
];

export function LeanHeader() {
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    const { isAuthenticated } = useAuth();
    const { count } = useBag();
    const { count: savedCount } = useSaved();
    const country = useCountry();
    // Lookbook phase: no bag or log-in, just the visitor's own pieces
    const account = LOOKBOOK
        ? { to: '/profile', label: 'Your pieces' }
        : isAuthenticated
          ? { to: '/feed', label: 'Account' }
          : { to: '/login', label: 'Log in' };

    useEffect(() => setOpen(false), [pathname]);
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    return (
        <>
        <header className="sticky top-0 z-40 bg-plum-dark text-cream border-b border-cream/15">
            <div className="flex h-14 items-stretch">
                <Link to="/" aria-label="MUSED 852, home" className="flex items-center px-5 md:px-6 md:border-r border-cream/15">
                    <MusedLogo className="text-[21px]" label="" />
                </Link>

                <nav className="hidden md:flex flex-1 items-center justify-center gap-9">
                    {LEAN_NAV.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `lean-label text-[11px] pb-0.5 border-b transition-colors ${
                                    isActive ? 'border-cream' : 'border-transparent hover:border-cream/50'
                                }`
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="ml-auto md:ml-0 flex items-stretch">
                    <Link
                        to={account.to}
                        className={`${LOOKBOOK ? 'hidden' : 'hidden md:flex'} items-center px-6 border-l border-cream/15 lean-label text-[11px] hover:bg-plum transition-colors`}
                    >
                        {account.label}
                    </Link>
                    {hasStorefront && (
                        <button
                            type="button"
                            onClick={() => openCountryPicker(true)}
                            className="flex items-center gap-1.5 px-4 md:px-5 border-l border-cream/15 hover:bg-plum transition-colors"
                            aria-label={`Shipping to ${countryName(country)}, prices in ${currencyOf(country).code}. Change country`}
                        >
                            <span className="text-[19px] leading-none" aria-hidden="true">{flagOf(country)}</span>
                            <Chevron />
                        </button>
                    )}
                    {LOOKBOOK ? (
                    <Link
                        to="/profile"
                        className="relative flex items-center px-5 md:px-6 border-l border-cream/15 hover:bg-plum transition-colors"
                        aria-label={savedCount ? `Your pieces, ${savedCount}` : 'Your pieces'}
                    >
                        <HeartIcon size={23} />
                        {savedCount > 0 && (
                            <span className="absolute top-1/2 left-1/2 ml-[5px] -mt-[17px] inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full bg-cream text-plum-dark text-[10px] leading-none font-medium">
                                {savedCount}
                            </span>
                        )}
                    </Link>
                    ) : (
                    <button
                        type="button"
                        onClick={() => bag.open()}
                        className="relative flex items-center px-5 md:px-6 border-l border-cream/15 hover:bg-plum transition-colors"
                        aria-label={count ? `Bag, ${count} ${count === 1 ? 'piece' : 'pieces'}` : 'Bag, empty'}
                    >
                        <BagIcon />
                        {count > 0 && (
                            <span className="absolute top-1/2 left-1/2 ml-[5px] -mt-[17px] inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full bg-cream text-plum-dark text-[10px] leading-none font-medium">
                                {count}
                            </span>
                        )}
                    </button>
                    )}
                    <Link to="/wardrobe" className="group hidden sm:flex items-center gap-3 px-7 border-l border-cream/15">
                        <span className="lean-display text-[17px] lean-underline">Find your next obsession</span>
                        <ArrowRight />
                    </Link>
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="md:hidden flex items-center px-5 border-l border-cream/15 lean-label text-[11px]"
                        aria-expanded={open}
                        aria-controls="lean-menu"
                    >
                        Menu
                    </button>
                </div>
            </div>

            {open && (
                <div
                    id="lean-menu"
                    className="fixed inset-0 z-50 bg-plum-dark text-cream flex flex-col md:hidden"
                    // Any link closes the menu, even one to the page already open
                    onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
                >
                    <div className="flex h-14 items-stretch border-b border-cream/15">
                        <Link to="/" aria-label="MUSED 852, home" className="flex items-center px-5">
                            <MusedLogo className="text-[21px]" label="" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="ml-auto flex items-center px-5 border-l border-cream/15 lean-label text-[11px]"
                        >
                            Close
                        </button>
                    </div>
                    <nav className="flex-1 flex flex-col">
                        {[{ to: '/', label: 'Home' }, ...LEAN_NAV].map(({ to, label }, i) => (
                            <Link key={to} to={to} className="flex items-baseline gap-5 px-5 py-5 border-b border-cream/15">
                                <span className="lean-label text-[10px] opacity-60">0{i + 1}</span>
                                <span className="lean-display text-4xl">{label}</span>
                            </Link>
                        ))}
                    </nav>
                    {hasStorefront && (
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                openCountryPicker(true);
                            }}
                            className="flex items-center justify-between px-5 py-4 border-b border-cream/15 text-left"
                        >
                            <span className="lean-label text-[11px]">Shipping to</span>
                            <span className="flex items-center gap-2 text-[14px]">
                                <span aria-hidden="true">{flagOf(country)}</span>
                                {countryName(country)} · {currencyOf(country).symbol}
                                <Chevron />
                            </span>
                        </button>
                    )}
                    <Link to={account.to} className="px-5 py-4 border-b border-cream/15 lean-label text-[11px]">
                        {account.label}
                    </Link>
                    <Link to="/wardrobe" className="m-5 flex items-center justify-center gap-3 border border-cream/60 py-4 lean-display text-[19px]">
                        Find your next obsession
                        <ArrowRight />
                    </Link>
                </div>
            )}
        </header>
        {LOOKBOOK ? <LikePopup /> : <BagDrawer />}
        <CountryModal />
        </>
    );
}

// A fine down-pointing chevron, for the country button
function Chevron() {
    return (
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
            <path d="M0.5 0.75 5 5.25 9.5 0.75" stroke="currentColor" strokeWidth="1" />
        </svg>
    );
}

// A hairline arrow that slides on hover of its link
function ArrowRight() {
    return (
        <svg width="22" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
            <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}

// A shopping bag in a fine line, to match the logo
function BagIcon() {
    return (
        <svg width="22" height="24" viewBox="0 0 22 24" fill="none" aria-hidden="true">
            <path d="M2.5 7.5h17l-1.2 15H3.7l-1.2-15Z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M7 10V5.5a4 4 0 0 1 8 0V10" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
    );
}
