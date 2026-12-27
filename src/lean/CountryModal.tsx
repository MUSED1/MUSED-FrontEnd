// lean/CountryModal.tsx
// "Where are you shopping?": the visitor confirms their shipping country, so
// every price is the one they'll pay. Opens by itself the first time someone
// looks at pieces (wardrobe or a piece), and from "Shipping to" afterwards.
// Lists only where we ship: the US, the UK and the EU.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
    COUNTRIES,
    chooseCountry,
    currencyOf,
    flagOf,
    hasChosenCountry,
    openCountryPicker,
    useCountry,
    useCountryPickerOpen,
} from './market';
import { hasStorefront } from './shopData';

export function CountryModal() {
    const open = useCountryPickerOpen();
    const country = useCountry();
    const { pathname } = useLocation();
    const [query, setQuery] = useState('');
    const search = useRef<HTMLInputElement>(null);

    // First look at the pieces: ask once
    useEffect(() => {
        if (hasStorefront && pathname.startsWith('/wardrobe') && !hasChosenCountry()) {
            const t = setTimeout(() => openCountryPicker(true), 600);
            return () => clearTimeout(t);
        }
    }, [pathname]);

    const close = () => openCountryPicker(false);

    useEffect(() => {
        if (!open) return;
        setQuery('');
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        // Phones: don't pop the keyboard over the list
        if (window.matchMedia('(min-width: 768px)').matches) setTimeout(() => search.current?.focus(), 50);
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open]);

    // The current (or guessed) country first, then A to Z
    const list = useMemo(() => {
        const q = query.trim().toLowerCase();
        const all = [...COUNTRIES.filter((c) => c.code === country), ...COUNTRIES.filter((c) => c.code !== country)];
        return q ? all.filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q) : all;
    }, [country, query]);

    const pick = (code: string) => {
        chooseCountry(code);
        close();
    };

    if (!hasStorefront) return null;

    return (
        <div className={`fixed inset-0 z-[80] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
            <div
                onClick={close}
                className={`absolute inset-0 bg-plum-dark/60 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="country-title"
                className={`lean absolute inset-x-0 bottom-0 md:inset-auto md:left-1/2 md:top-1/2 md:w-[520px] h-[88svh] md:h-[640px] flex flex-col bg-paper text-plum-dark shadow-2xl border-t border-plum/20 md:border transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                    open
                        ? 'translate-y-0 md:-translate-x-1/2 md:-translate-y-1/2 opacity-100'
                        : 'translate-y-full md:translate-y-[-45%] md:-translate-x-1/2 opacity-0'
                }`}
            >
                <div className="flex justify-end px-3 pt-3 shrink-0">
                    <button type="button" onClick={close} className="lean-label text-[11px] px-2 py-2" tabIndex={open ? 0 : -1}>
                        Close
                    </button>
                </div>
                <div className="px-6 md:px-10 shrink-0 text-center">
                    <h2 id="country-title" className="lean-display text-[30px] md:text-[34px] leading-tight">
                        Where are you shopping?
                    </h2>
                    <p className="text-[14px] mt-2 opacity-75">Confirm your shipping country for accurate prices.</p>
                    <input
                        ref={search}
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search"
                        aria-label="Search countries"
                        className="mt-6 w-full border border-plum/25 bg-transparent px-4 py-3 text-[15px] placeholder:text-plum/40 focus:outline-none focus:border-plum"
                        tabIndex={open ? 0 : -1}
                    />
                </div>
                <ul className="flex-1 overflow-y-auto mt-2 px-6 md:px-10 pb-6">
                    {list.map((c) => {
                        const on = c.code === country;
                        const cur = currencyOf(c.code);
                        return (
                            <li key={c.code}>
                                <button
                                    type="button"
                                    onClick={() => pick(c.code)}
                                    aria-current={on ? 'true' : undefined}
                                    className={`w-full flex items-center gap-4 px-3 py-4 border-b border-plum/10 text-left transition-colors hover:bg-plum/5 ${
                                        on ? 'bg-plum/5' : ''
                                    }`}
                                    tabIndex={open ? 0 : -1}
                                >
                                    <span className="text-[22px] leading-none" aria-hidden="true">
                                        {flagOf(c.code)}
                                    </span>
                                    <span className="flex-1 text-[15px]">{c.name}</span>
                                    <span className="text-[13px] opacity-60">
                                        {cur.symbol} {cur.code}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                    {list.length === 0 && (
                        <li className="py-8 text-center text-[14px] opacity-70">
                            We ship to the US, the UK and the EU for now.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
}
