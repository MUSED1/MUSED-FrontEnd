// lean/LeanHeader.tsx
// The lean site's top bar: logo, four links, account and one call to action.
// Desktop shows the links inline; phones get a full-screen plum menu.
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { MusedLogo } from './MusedLogo';

const LEAN_NAV = [
    { to: '/shop', label: 'Shop' },
    { to: '/events', label: 'Events' },
    { to: '/about', label: 'About' },
    { to: '/partner-with-us', label: 'For brands' },
];

export function LeanHeader() {
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    const { isAuthenticated } = useAuth();
    const account = isAuthenticated ? { to: '/feed', label: 'Account' } : { to: '/login', label: 'Log in' };

    useEffect(() => setOpen(false), [pathname]);
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    return (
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
                        className="hidden md:flex items-center px-6 border-l border-cream/15 lean-label text-[11px] hover:bg-plum transition-colors"
                    >
                        {account.label}
                    </Link>
                    <Link to="/shop" className="group hidden sm:flex items-center gap-3 px-7 border-l border-cream/15">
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
                <div id="lean-menu" className="fixed inset-0 z-50 bg-plum-dark text-cream flex flex-col md:hidden">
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
                        {LEAN_NAV.map(({ to, label }, i) => (
                            <Link key={to} to={to} className="flex items-baseline gap-5 px-5 py-5 border-b border-cream/15">
                                <span className="lean-label text-[10px] opacity-60">0{i + 1}</span>
                                <span className="lean-display text-4xl">{label}</span>
                            </Link>
                        ))}
                    </nav>
                    <Link to={account.to} className="px-5 py-4 border-b border-cream/15 lean-label text-[11px]">
                        {account.label}
                    </Link>
                    <Link to="/shop" className="m-5 flex items-center justify-center gap-3 border border-cream/60 py-4 lean-display text-[19px]">
                        Find your next obsession
                        <ArrowRight />
                    </Link>
                </div>
            )}
        </header>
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
