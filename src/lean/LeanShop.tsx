// lean/LeanShop.tsx
// The wardrobe (the shop): a short plum intro, a sticky row of label filters (also set
// from the URL, e.g. /wardrobe?label=SESSA, so the logo band can link straight
// to a label), a sort, then every piece in a quiet grid.
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { priceOf, useShopProducts, type ShopProduct } from './shopData';
import { PieceCard } from './PieceCard';
import './lean.css';

type Sort = 'new' | 'price-asc' | 'price-desc';

const SORTS: { value: Sort; label: string }[] = [
    { value: 'new', label: 'Newest' },
    { value: 'price-asc', label: 'Price, low to high' },
    { value: 'price-desc', label: 'Price, high to low' },
];

export function LeanShop() {
    const shop = useShopProducts();
    const [params, setParams] = useSearchParams();
    const label = params.get('label');
    const sort = (params.get('sort') as Sort) || 'new';
    // Arrived from a label page's "Shop" button: offer the way back to it.
    // Kept from the first visit, as changing a filter replaces the location.
    const navigate = useNavigate();
    const location = useLocation();
    const [fromLabel] = useState(() => (location.state as { fromLabel?: string } | null)?.fromLabel ?? null);

    const labels = useMemo(
        () => [...new Set(shop.products.map((p) => p.vendor).filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b)),
        [shop.products],
    );

    const pieces = useMemo(() => {
        const list = shop.products.filter((p) => p.image && (!label || p.vendor === label));
        if (sort === 'new') return list;
        const price = (p: ShopProduct) => priceOf(p)?.min ?? Infinity;
        return [...list].sort((a, b) => (sort === 'price-asc' ? price(a) - price(b) : price(b) - price(a)));
    }, [shop.products, label, sort]);

    // Coming back from a piece: return to the same spot in the grid
    const navType = useNavigationType();
    const scrollKey = `wardrobe-scroll:${params.toString()}`;
    useEffect(() => {
        return () => sessionStorage.setItem(scrollKey, String(window.scrollY));
    }, [scrollKey]);
    useEffect(() => {
        if (navType !== 'POP' || shop.status !== 'ready') return;
        const y = Number(sessionStorage.getItem(scrollKey));
        if (y > 0) requestAnimationFrame(() => window.scrollTo(0, y));
        // Only on arrival, not when filters change afterwards
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shop.status]);

    const setParam = (key: string, value: string | null) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace: true });
    };

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            {/* ── Intro ── */}
            <section className="bg-plum-dark text-cream">
                <div className={`mx-auto max-w-[1400px] px-5 md:px-6 pb-9 md:pb-14 ${fromLabel ? 'pt-6 md:pt-8' : 'pt-9 md:pt-14'}`}>
                    {fromLabel && (
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center gap-2 lean-label text-[10px] opacity-70 hover:opacity-100 mb-6 md:mb-8"
                        >
                            <svg width="18" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true">
                                <path d="M22 4H1M4.5 0.5 1 4l3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
                            </svg>
                            Back to {fromLabel}
                        </button>
                    )}
                    <p className="lean-label text-[10px] opacity-70">The wardrobe</p>
                    <h1 className="lean-display text-[36px] md:text-[72px] leading-[0.98] mt-3 md:mt-4">Find your next obsession.</h1>
                    <p className="text-[14px] md:text-[15px] leading-relaxed mt-3 md:mt-4 max-w-md opacity-80">
                        Statement pieces from up-and-rising designers around the world.
                    </p>
                </div>
            </section>

            {/* ── Labels and sort, kept in reach while you scroll ── */}
            <div className="lean-shop-bar sticky z-30 bg-[#F9F0DC]/95 backdrop-blur border-b border-plum/15">
                <div className="mx-auto max-w-[1400px] flex items-center gap-4 pl-5 md:px-6">
                    <div className="lean-chips flex-1 flex gap-2 overflow-x-auto py-3 pr-5 md:pr-0" role="group" aria-label="Filter by label">
                        <Chip active={!label} onClick={() => setParam('label', null)}>
                            All
                        </Chip>
                        {labels.map((l) => (
                            <Chip key={l} active={label === l} onClick={() => setParam('label', label === l ? null : l)}>
                                {l}
                            </Chip>
                        ))}
                    </div>
                    <label className="hidden md:flex items-center gap-2 text-[13px] shrink-0">
                        <span className="lean-label text-[9px] opacity-60">Sort</span>
                        <select
                            value={sort}
                            onChange={(e) => setParam('sort', e.target.value === 'new' ? null : e.target.value)}
                            className="bg-transparent lean-display text-[15px] pr-1 focus:outline-none cursor-pointer"
                        >
                            {SORTS.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </div>

            {/* ── The pieces ── */}
            <section className="mx-auto max-w-[1400px] px-5 md:px-6 pt-6 md:pt-10 pb-16 md:pb-24">
                <div className="flex items-baseline justify-between mb-5 md:mb-8">
                    <p className="lean-display text-[18px] md:text-[22px]">{label ?? 'All pieces'}</p>
                    <label className="md:hidden flex items-center gap-2">
                        <span className="sr-only">Sort</span>
                        <select
                            value={sort}
                            onChange={(e) => setParam('sort', e.target.value === 'new' ? null : e.target.value)}
                            className="bg-transparent lean-display text-[15px] focus:outline-none"
                        >
                            {SORTS.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                {shop.status === 'error' ? (
                    <div className="py-11 text-center">
                        <p className="lean-display text-[26px]">The pieces are taking a moment.</p>
                        <p className="text-[15px] mt-3 opacity-80">Refresh the page, or come back in a minute.</p>
                    </div>
                ) : shop.status === 'ready' && pieces.length === 0 ? (
                    <div className="py-11 text-center">
                        <p className="lean-display text-[26px]">Nothing here yet.</p>
                        <button type="button" onClick={() => setParam('label', null)} className="group lean-btn lean-btn-line mt-6">
                            See all pieces
                        </button>
                    </div>
                ) : (
                    <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-7 md:gap-y-10">
                        {shop.status === 'loading'
                            ? Array.from({ length: 8 }, (_, i) => (
                                  <li key={i} aria-hidden="true">
                                      <div className="aspect-[4/5] bg-plum/[0.06] animate-pulse" />
                                      <div className="h-2 w-16 bg-plum/10 mt-4" />
                                      <div className="h-3 w-3/4 bg-plum/10 mt-2" />
                                  </li>
                              ))
                            : pieces.map((p) => <PieceCard key={p.id} p={p} currency={shop.currency} wardrobeDepth={1} />)}
                    </ul>
                )}

                {shop.status === 'ready' && pieces.length > 0 && (
                    <div className="mt-14 md:mt-20 text-center">
                        <p className="lean-display text-[22px] md:text-[26px]">New labels join every season.</p>
                        <Link to="/partner-with-us" className="group inline-flex items-center gap-2 mt-3 text-[14px]">
                            <span className="lean-underline">Making something special? Bring your brand</span>
                        </Link>
                    </div>
                )}
            </section>

            <LeanFooter />
        </div>
    );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`shrink-0 whitespace-nowrap px-4 py-2 text-[14px] border transition-colors duration-300 ${
                active ? 'bg-plum text-cream border-plum' : 'border-plum/25 hover:border-plum'
            }`}
        >
            {children}
        </button>
    );
}
