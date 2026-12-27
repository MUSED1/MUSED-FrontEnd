// lean/BagDrawer.tsx
// The bag, sliding in from the right: each piece with its photo, option and
// quantity, the subtotal, and checkout. Opens after "Add to bag" and from
// the header. Closes on Escape or a tap outside.
import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { bag, useBag } from './bag';
import { formatPrice, sized } from './shopData';
import { CountryPicker } from './CountryPicker';
import { DDU_NOTICE, countryName, useCountry } from './market';
import { POLICY_PATH, RETURNS_SHORT, deliveryText } from './delivery';
import { UK_MINIMUM_GBP, parcel, useFx, type Parcel } from './pricing';

export function BagDrawer() {
    const { lines, open, currency, count } = useBag();
    const country = useCountry();
    const navigate = useNavigate();
    // One parcel per brand: shipping counted once, VAT and fees as at checkout
    const fx = useFx();
    const parcels = useMemo(() => {
        const byBrand = new Map<string, typeof lines>();
        for (const l of lines) byBrand.set(l.vendor ?? '', [...(byBrand.get(l.vendor ?? '') ?? []), l]);
        return [...byBrand].map(([brand, ls]) => ({ brand, lines: ls, p: fx ? parcel(brand, ls, country, fx) : null }));
    }, [lines, country, fx]);
    const prices = new Map<string, number>();
    for (const { lines: ls, p } of parcels) ls.forEach((l, i) => prices.set(l.variantId, p?.available ? p.linePrices[i] : l.price));
    const ok = parcels.filter((x) => x.p?.available).map((x) => x.p as Parcel);
    const blocked = parcels.filter((x) => x.p && !x.p.available);
    const dduBrands = parcels.filter((x) => x.p?.available && x.p.ddu).map((x) => x.brand);
    const goods = ok.reduce((n, p) => n + p.goods, 0);
    const shipping = ok.reduce((n, p) => n + p.shipping, 0);
    const importFee = ok.reduce((n, p) => n + p.importFee, 0);
    const subtotal = ok.reduce((n, p) => n + p.total, 0);

    // Prices follow the visitor's country (euros with VAT in the EU)
    useEffect(() => {
        bag.reprice(country);
    }, [country, lines.length]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && bag.close();
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prev;
        };
    }, [open]);

    return (
        <div className={`fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
            <div
                onClick={() => bag.close()}
                className={`absolute inset-0 bg-plum-dark/50 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
            />
            <aside
                role="dialog"
                aria-modal="true"
                aria-label="Your bag"
                className={`lean absolute right-0 top-0 h-full w-full sm:w-[440px] flex flex-col bg-paper shadow-2xl transition-[transform,visibility] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                    open ? 'translate-x-0 visible' : 'translate-x-full invisible'
                }`}
            >
                <div className="flex h-14 items-center justify-between px-5 border-b border-plum/15 shrink-0">
                    <p className="lean-display text-[22px]">
                        Your bag {count > 0 && <span className="lean-label text-[10px] not-italic align-middle opacity-60 ml-1">{count}</span>}
                    </p>
                    <button type="button" onClick={() => bag.close()} className="lean-label text-[11px] px-2 py-2" tabIndex={open ? 0 : -1}>
                        Close
                    </button>
                </div>

                {lines.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                        <p className="lean-display text-[28px]">Nothing here yet.</p>
                        <p className="text-[15px] mt-2 opacity-75">Your next obsession is waiting.</p>
                        <Link to="/wardrobe" onClick={() => bag.close()} className="group lean-btn lean-btn-solid mt-8" tabIndex={open ? 0 : -1}>
                            Find your next obsession
                        </Link>
                    </div>
                ) : (
                    <>
                        <ul className="flex-1 overflow-y-auto px-5 divide-y divide-plum/10">
                            {lines.map((l) => (
                                <li key={l.variantId} className="flex gap-4 py-5">
                                    <Link to={`/wardrobe/${l.handle}`} onClick={() => bag.close()} className="shrink-0" tabIndex={open ? 0 : -1}>
                                        {l.image ? (
                                            <img src={sized(l.image, 240)} alt="" className="w-20 aspect-[3/4] object-cover bg-[#F5F2ED]" />
                                        ) : (
                                            <div className="w-20 aspect-[3/4] bg-[#F5F2ED]" />
                                        )}
                                    </Link>
                                    <div className="flex-1 min-w-0 flex flex-col">
                                        {l.vendor && <p className="lean-label text-[9px] opacity-60">{l.vendor}</p>}
                                        <p className="lean-display text-[17px] leading-snug mt-0.5 line-clamp-2">{l.title}</p>
                                        {l.variantTitle && <p className="text-[13px] opacity-70 mt-0.5">{l.variantTitle}</p>}
                                        {deliveryText(l.vendor, country) && <p className="text-[12px] opacity-60 mt-0.5">{deliveryText(l.vendor, country)}</p>}
                                        <div className="mt-auto pt-3 flex items-center justify-between">
                                            <div className="flex items-center border border-plum/25">
                                                <button
                                                    type="button"
                                                    aria-label={`One less ${l.title}`}
                                                    onClick={() => bag.setQuantity(l.variantId, l.quantity - 1)}
                                                    className="w-8 h-8 text-[16px]"
                                                    tabIndex={open ? 0 : -1}
                                                >
                                                    −
                                                </button>
                                                <span className="w-6 text-center text-[14px]" aria-live="polite">{l.quantity}</span>
                                                <button
                                                    type="button"
                                                    aria-label={`One more ${l.title}`}
                                                    onClick={() => bag.setQuantity(l.variantId, l.quantity + 1)}
                                                    className="w-8 h-8 text-[16px]"
                                                    tabIndex={open ? 0 : -1}
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <p className="text-[14px]">{formatPrice((prices.get(l.variantId) ?? l.price) * l.quantity, l.currency)}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => bag.remove(l.variantId)}
                                            className="self-start mt-2 text-[12px] underline underline-offset-2 opacity-60 hover:opacity-100"
                                            tabIndex={open ? 0 : -1}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <div className="shrink-0 border-t border-plum/15 px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                            {fx && (
                                <dl className="text-[13px] space-y-1 mb-3 opacity-80">
                                    <div className="flex justify-between"><dt>Pieces</dt><dd>{formatPrice(goods, currency)}</dd></div>
                                    <div className="flex justify-between">
                                        <dt>Shipping{ok.length > 1 ? ` (${ok.length} parcels)` : ''}</dt>
                                        <dd>{shipping ? formatPrice(shipping, currency) : 'Free'}</dd>
                                    </div>
                                    {importFee > 0 && (
                                        <div className="flex justify-between"><dt>EU import fee</dt><dd>{formatPrice(importFee, currency)}</dd></div>
                                    )}
                                </dl>
                            )}
                            <div className="flex items-baseline justify-between">
                                <span className="lean-label text-[10px]">Total</span>
                                <span className="text-[18px]">{formatPrice(subtotal, currency)}</span>
                            </div>
                            <CountryPicker className="mt-2" />
                            <p className="text-[12px] mt-1 opacity-60">
                                {ok.some((p) => p.vatIncluded) ? 'Shipping and VAT included.' : 'Shipping included.'} Each label sells its own pieces and ships its own parcel; MUSED is its agent.
                            </p>
                            <p className="text-[12px] mt-1 opacity-60">
                                {RETURNS_SHORT}{' '}
                                <Link to={POLICY_PATH} onClick={() => bag.close()} className="underline underline-offset-2" tabIndex={open ? 0 : -1}>
                                    Policy
                                </Link>
                            </p>
                            {blocked.map(({ brand, p }) => (
                                <p key={brand} className="text-[12px] mt-1 text-plum">
                                    {p?.reason === 'uk_minimum'
                                        ? `${brand}: UK orders must be over £${UK_MINIMUM_GBP} per label for now.`
                                        : `${brand} doesn't ship to ${countryName(country)} yet.`}
                                </p>
                            ))}
                            {dduBrands.length > 0 && (
                                <p className="text-[12px] mt-1 opacity-60">
                                    {dduBrands.join(', ')}: {DDU_NOTICE}
                                </p>
                            )}
                            <button
                                type="button"
                                disabled={blocked.length > 0}
                                onClick={() => {
                                    bag.close();
                                    navigate('/checkout');
                                }}
                                className="group lean-btn lean-btn-solid w-full justify-center mt-5 py-4 disabled:opacity-60 disabled:cursor-not-allowed"
                                tabIndex={open ? 0 : -1}
                            >
                                Checkout
                            </button>
                        </div>
                    </>
                )}
            </aside>
        </div>
    );
}
