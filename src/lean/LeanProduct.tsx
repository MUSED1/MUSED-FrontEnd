// lean/LeanProduct.tsx
// One piece: photos (swipe on phones, stacked on larger screens), then the
// label, name, price, options and "Add to bag". On phones a slim bar with
// the button stays at the bottom once the main button scrolls away. Below:
// the details and more from the same label.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { PieceCard } from './PieceCard';
import { bag } from './bag';
import { formatPrice, hasStorefront, sized, useProduct, useShopProducts, type ProductDetail } from './shopData';
import { HeartButton } from './HeartButton';
import { CountryPicker } from './CountryPicker';
import { DDU_NOTICE, countryName, useCountry } from './market';
import { POLICY_PATH, RETURN_DAYS, deliveryText, shipsFrom } from './delivery';
import { UK_MINIMUM_NOTE, piecePrice, priceNote, useFx } from './pricing';
import { LOOKBOOK, askToLike, useSaved } from './saved';
import { brandByVendor, labelPath, type Brand } from './brands';
import './lean.css';

export function LeanProduct() {
    const { handle } = useParams();
    const state = useProduct(handle);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [handle]);

    useEffect(() => {
        if (state.status === 'ready') document.title = `${state.product.title} · MUSED 852`;
        return () => {
            document.title = 'MUSED 852 · A powerhouse for rising brands';
        };
    }, [state]);

    return (
        <div className="lean min-h-screen">
            <LeanHeader />
            {state.status === 'ready' ? (
                <Piece key={state.product.handle} product={state.product} currency={state.currency} />
            ) : state.status === 'loading' ? (
                <div className="mx-auto max-w-[1400px] md:px-6 md:pt-8 md:grid md:grid-cols-12 md:gap-10" aria-busy="true">
                    <div className="md:col-span-7 aspect-[3/4] bg-plum/[0.06] animate-pulse" />
                    <div className="md:col-span-5 px-5 md:px-0 pt-6">
                        <div className="h-2 w-20 bg-plum/10" />
                        <div className="h-8 w-3/4 bg-plum/10 mt-4" />
                        <div className="h-3 w-16 bg-plum/10 mt-4" />
                    </div>
                </div>
            ) : (
                <div className="px-5 py-28 text-center">
                    <p className="lean-display text-[30px]">
                        {state.status === 'missing' ? 'This piece has found its home.' : 'This piece is taking a moment.'}
                    </p>
                    <p className="text-[15px] mt-3 opacity-80">
                        {state.status === 'missing' ? 'It may have sold, or moved.' : 'Refresh the page, or come back in a minute.'}
                    </p>
                    <Link to="/wardrobe" className="group lean-btn lean-btn-line mt-8">
                        Back to the wardrobe <Arrow />
                    </Link>
                </div>
            )}
            <LeanFooter />
        </div>
    );
}

function Piece({ product: p, currency }: { product: ProductDetail; currency: string }) {
    // Back = the page before (often the previous piece). "Keep browsing the
    // wardrobe" = straight back to the wardrobe, at the same filtered spot.
    const navigate = useNavigate();
    const location = useLocation();
    const depth = (location.state as { wardrobeDepth?: number } | null)?.wardrobeDepth ?? 0;
    const hasHistory = location.key !== 'default';
    const back = () => (hasHistory ? navigate(-1) : navigate('/wardrobe'));
    const toWardrobe = () => (depth ? navigate(-depth) : navigate('/wardrobe'));
    const backLabel = depth === 1 || !hasHistory ? 'Wardrobe' : 'Back';

    // Start on the first variant that can be bought
    const firstAvailable = p.variants.find((v) => v.availableForSale) ?? p.variants[0];
    const [picked, setPicked] = useState<Record<string, string>>(() => ({ ...(p.choices[firstAvailable?.id] ?? {}) }));

    const variant = useMemo(() => {
        if (!p.options.length) return p.variants[0];
        return p.variants.find((v) => p.options.every((o) => p.choices[v.id]?.[o.name] === picked[o.name]));
    }, [p, picked]);

    // Whether choosing this value (keeping the other choices) leads to something in stock
    const valueAvailable = (name: string, value: string) =>
        p.variants.some(
            (v) =>
                v.availableForSale &&
                p.choices[v.id]?.[name] === value &&
                p.options.every((o) => o.name === name || p.choices[v.id]?.[o.name] === picked[o.name]),
        );

    const country = useCountry();
    const listPrice = variant ? Number(variant.price) : Number(p.variants[0]?.price);
    // Delivered to the visitor's country: shipping, and VAT where we collect it
    const fx = useFx();
    const delivered = hasStorefront && fx && Number.isFinite(listPrice) ? piecePrice(p.vendor, listPrice, country, fx, p.handle) : null;
    const unavailable = !!delivered && !delivered.available;
    const price = delivered?.available ? delivered.total : listPrice;
    const canBuy = !!variant?.availableForSale && !unavailable;
    const optionText = p.options.length && variant ? variant.title : null;
    const piece = {
        handle: p.handle,
        title: p.title,
        vendor: p.vendor ?? null,
        image: p.images[0]?.url ?? null,
        price: Number.isFinite(price) ? price : null,
        currency,
    };

    // Lookbook phase: add to your pieces (like) instead of buying
    const { isLiked } = useSaved();
    const liked = isLiked(p.handle);

    const buttonText = unavailable
        ? delivered?.reason === 'uk_minimum'
            ? 'Not available in the UK yet'
            : 'Not available in your country yet'
        : !variant
        ? 'Choose an option'
        : !canBuy
          ? 'Sold out'
          : LOOKBOOK
            ? liked
                ? 'In your pieces'
                : 'Add to your pieces'
            : 'Add to bag';

    const add = () => {
        if (!variant || !canBuy) return;
        if (LOOKBOOK) return liked ? navigate('/profile') : askToLike(piece, optionText);
        bag.add({
            variantId: variant.id,
            handle: p.handle,
            title: p.title,
            vendor: p.vendor,
            variantTitle: p.options.length ? variant.title : null,
            price: Number(variant.price), // Shopify's price; the bag applies the €150 rule per brand
            currency,
            image: p.images[0]?.url ?? null,
        });
    };

    const details = useMemo(() => (p.descriptionHtml ? cleanHtml(p.descriptionHtml) : null), [p.descriptionHtml]);

    return (
        <>
            <div className="mx-auto max-w-[1400px] md:px-6 md:pt-6">
                <button type="button" onClick={back} className="group hidden md:inline-flex items-center gap-2 lean-label text-[10px] opacity-70 hover:opacity-100 mb-6">
                    <BackArrow /> {backLabel === 'Wardrobe' ? 'The wardrobe' : 'Back'}
                </button>

                <div className="md:grid md:grid-cols-12 md:gap-10 lg:gap-16 md:items-start">
                    <Gallery images={p.images} title={p.title} onBack={back} backLabel={backLabel} />

                    {/* ── About the piece ── */}
                    <div className="md:col-span-5 md:sticky md:top-[89px] px-5 md:px-0 pt-6 md:pt-0 pb-10">
                        {p.vendor && (
                            <Link to={labelPath(p.vendor)} state={{ back: true }} className="lean-label text-[10px] opacity-70 hover:opacity-100">
                                {p.vendor}
                            </Link>
                        )}
                        <div className="flex items-start justify-between gap-3">
                            <h1 className="lean-display text-[32px] md:text-[44px] leading-[1.05] mt-3">{p.title}</h1>
                            <HeartButton piece={piece} size={24} className="shrink-0 h-11 w-11 -mr-2.5 mt-2 text-plum" />
                        </div>
                        {!unavailable && <p className="text-[18px] mt-3">{formatPrice(price, currency)}</p>}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <CountryPicker />
                            {delivered && <span className="text-[12px] opacity-60">{priceNote(delivered, country)}</span>}
                        </div>

                        {p.options.map((o) => (
                            <fieldset key={o.name} className="mt-7">
                                <legend className="lean-label text-[10px] opacity-70">
                                    {o.name === 'Option' ? 'Choose' : o.name}
                                    {picked[o.name] && <span className="normal-case tracking-normal opacity-100 font-normal"> · {picked[o.name]}</span>}
                                </legend>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {o.values.map((value) => {
                                        const on = picked[o.name] === value;
                                        const inStock = valueAvailable(o.name, value);
                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                aria-pressed={on}
                                                onClick={() => setPicked((s) => ({ ...s, [o.name]: value }))}
                                                className={`min-w-[3rem] px-4 py-2.5 text-[14px] border transition-colors duration-300 ${
                                                    on ? 'bg-plum text-cream border-plum' : 'border-plum/25 hover:border-plum'
                                                } ${inStock ? '' : 'line-through opacity-50'}`}
                                            >
                                                {value}
                                            </button>
                                        );
                                    })}
                                </div>
                            </fieldset>
                        ))}

                        <button
                            type="button"
                            onClick={add}
                            disabled={!canBuy}
                            className="group lean-btn lean-btn-solid !hidden md:!flex w-full justify-between mt-8 py-4 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span>{buttonText}</span>
                            {canBuy && (
                                <span className="flex items-center gap-3">
                                    {formatPrice(price, currency)} <Arrow />
                                </span>
                            )}
                        </button>
                        <p className="text-[13px] mt-3 opacity-70">
                            {LOOKBOOK
                                ? 'We’re not selling just yet. Add it to your pieces and we’ll email you first when it’s yours to buy.'
                                : `Designed and shipped by ${p.vendor || 'the designer'}. Sold by MUSED 852 LLC.`}
                        </p>

                        {details && (
                            <details className="lean-details mt-9 border-t border-plum/15" open>
                                <summary className="flex items-center justify-between py-4 cursor-pointer lean-label text-[10px]">
                                    The details <span className="lean-details-mark" aria-hidden="true" />
                                </summary>
                                <div className="lean-prose text-[15px] leading-relaxed pb-6 opacity-90" dangerouslySetInnerHTML={{ __html: details }} />
                            </details>
                        )}
                        <details className={`lean-details border-t border-plum/15 ${details ? '' : 'mt-9'}`}>
                            <summary className="flex items-center justify-between py-4 cursor-pointer lean-label text-[10px]">
                                Delivery & returns <span className="lean-details-mark" aria-hidden="true" />
                            </summary>
                            <ul className="text-[15px] leading-relaxed pb-6 opacity-90 space-y-2">
                                {unavailable ? (
                                    <li>
                                        {delivered?.reason === 'uk_minimum'
                                            ? `${shipsFrom(p.vendor) ?? 'Shipped by the designer'}. ${UK_MINIMUM_NOTE}.`
                                            : `Not shipping to ${countryName(country)} yet.`}
                                    </li>
                                ) : (
                                    <li>
                                        {[shipsFrom(p.vendor) ?? 'Shipped by the designer', deliveryText(p.vendor, country)?.toLowerCase()]
                                            .filter(Boolean)
                                            .join(' · ')}
                                        {deliveryText(p.vendor, country) && ` to ${countryName(country)}`}. Tracking by email once it’s on its way.
                                    </li>
                                )}
                                {delivered?.available && delivered.ddu && <li>{DDU_NOTICE}</li>}
                                <li>
                                    {RETURN_DAYS} days from delivery to return it, unworn. Return shipping is paid by you; faulty pieces are on us.
                                </li>
                                <li>
                                    <Link to={POLICY_PATH} className="lean-underline">
                                        Shipping & returns policy
                                    </Link>
                                </li>
                            </ul>
                        </details>
                        {p.vendor && (
                            <div className="border-t border-b border-plum/15 py-4 flex items-center justify-between">
                                <span className="lean-label text-[10px]">The label</span>
                                <Link to={labelPath(p.vendor)} state={{ back: true }} className="group inline-flex items-center gap-2 lean-display text-[16px]">
                                    <span className="lean-underline">Meet {p.vendor}</span> <Arrow />
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="md:hidden px-5 pb-4">
                <button type="button" onClick={toWardrobe} className="group inline-flex items-center gap-3 lean-display text-[17px]">
                    <BackArrow /> <span className="lean-underline">Keep browsing the wardrobe</span>
                </button>
            </div>

            <MoreFromLabel product={p} depth={depth} />

            {/* Phone: Add to bag always under the thumb */}
            <div className="md:hidden h-[84px]" aria-hidden="true" />
            <div className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-[#F9F0DC]/95 backdrop-blur border-t border-plum/15 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={back}
                        aria-label={backLabel === 'Back' ? 'Back to the previous page' : 'Back to the wardrobe'}
                        className="shrink-0 flex items-center justify-center w-[54px] border border-plum"
                    >
                        <BackArrow />
                    </button>
                    <button
                        type="button"
                        onClick={add}
                        disabled={!canBuy}
                        className="group lean-btn lean-btn-solid flex-1 justify-between py-4 disabled:opacity-50"
                    >
                        <span>{buttonText}</span>
                        {canBuy && <span>{formatPrice(price, currency)}</span>}
                    </button>
                </div>
            </div>
        </>
    );
}

function Gallery({ images, title, onBack, backLabel }: { images: ProductDetail['images']; title: string; onBack: () => void; backLabel: string }) {
    const [at, setAt] = useState(0);
    const strip = useRef<HTMLDivElement>(null);

    const onScroll = () => {
        const el = strip.current;
        if (el) setAt(Math.round(el.scrollLeft / el.clientWidth));
    };

    if (!images.length)
        return (
            <div className="relative md:col-span-7 aspect-[3/4] bg-[#F5F2ED]">
                <button type="button" onClick={onBack} className="md:hidden absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#F9F0DC]/90 px-4 py-2.5 lean-label text-[10px]">
                    <BackArrow /> {backLabel}
                </button>
            </div>
        );

    return (
        <div className="md:col-span-7">
            {/* Phones: swipe through */}
            <div className="relative md:hidden">
                <button
                    type="button"
                    onClick={onBack}
                    className="group absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-[#F9F0DC]/90 backdrop-blur px-4 py-2.5 shadow-sm lean-label text-[10px]"
                >
                    <BackArrow /> {backLabel}
                </button>
                <div ref={strip} onScroll={onScroll} className="lean-chips flex overflow-x-auto snap-x snap-mandatory">
                    {images.map((img, i) => (
                        <img
                            key={img.url}
                            src={sized(img.url, 900)}
                            alt={img.altText || (i === 0 ? title : '')}
                            loading={i === 0 ? 'eager' : 'lazy'}
                            className="w-full shrink-0 snap-center aspect-[3/4] object-cover bg-[#F5F2ED]"
                        />
                    ))}
                </div>
                {images.length > 1 && (
                    <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5" aria-hidden="true">
                        {images.map((img, i) => (
                            <span key={img.url} className={`h-1.5 rounded-full bg-cream transition-all duration-300 ${i === at ? 'w-5' : 'w-1.5 opacity-60'}`} />
                        ))}
                    </div>
                )}
            </div>
            {/* Larger screens: stacked */}
            <div className="hidden md:flex flex-col gap-4">
                {images.map((img, i) => (
                    <img
                        key={img.url}
                        src={sized(img.url, 1400)}
                        alt={img.altText || (i === 0 ? title : '')}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        className="w-full aspect-[3/4] object-cover bg-[#F5F2ED]"
                    />
                ))}
            </div>
        </div>
    );
}

function MoreFromLabel({ product, depth }: { product: ProductDetail; depth: number }) {
    const shop = useShopProducts();
    const more = shop.products.filter((x) => x.vendor === product.vendor && x.handle !== product.handle && x.image).slice(0, 4);
    const brand = brandByVendor(product.vendor);
    const story = brand?.story ? brand : null;
    if (!more.length && !story) return null;
    return (
        <section className="mx-auto max-w-[1400px] px-5 md:px-6 pt-8 md:pt-14 pb-14 md:pb-20">
            {more.length > 0 && (
                <>
                    <div className="flex items-baseline justify-between mb-6 md:mb-8">
                        <h2 className="lean-display text-[26px] md:text-[34px]">More from {product.vendor}</h2>
                        <Link to={labelPath(product.vendor ?? '')} state={{ back: true }} className="group hidden sm:inline-flex items-center gap-2 lean-display text-[16px]">
                            <span className="lean-underline">See all</span> <Arrow />
                        </Link>
                    </div>
                    <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-7">
                        {more.map((x) => (
                            <PieceCard key={x.id} p={x} currency={shop.currency} wardrobeDepth={depth ? depth + 1 : undefined} />
                        ))}
                    </ul>
                </>
            )}
            {story && <BrandTeaser brand={story} spaced={more.length > 0} />}
        </section>
    );
}

// A glimpse of the label's story under its pieces, leading to its own page
function BrandTeaser({ brand, spaced }: { brand: Brand; spaced: boolean }) {
    return (
        <Link
            to={`/labels/${brand.slug}`}
            state={{ back: true }}
            className={`group ${spaced ? 'mt-10 md:mt-14' : ''} border-t border-plum/15 pt-8 md:pt-9 flex gap-5 md:gap-8 items-center`}
        >
            {brand.photo && (
                <img src={brand.photo} alt="" loading="lazy" className="shrink-0 w-24 md:w-36 aspect-[4/5] object-cover object-center" />
            )}
            <div className="min-w-0">
                <p className="lean-label text-[10px] opacity-60">The story</p>
                <p className="lean-display text-[24px] md:text-[32px] leading-[1.1] mt-2">{brand.name}</p>
                <p className="text-[15px] md:text-[17px] leading-relaxed mt-2 opacity-80 line-clamp-2 md:line-clamp-3 max-w-2xl">{brand.story?.[0]}</p>
                <span className="inline-flex items-center gap-2 mt-3 lean-display text-[16px]">
                    <span className="lean-underline">Read their story</span> <Arrow />
                </span>
            </div>
        </Link>
    );
}

// Keep only simple formatting from a product description: no scripts,
// styles, frames or inline handlers, and links open safely.
const ALLOWED = new Set(['P', 'BR', 'UL', 'OL', 'LI', 'STRONG', 'EM', 'B', 'I', 'A', 'H3', 'H4', 'H5', 'H6', 'SPAN']);
function cleanHtml(html: string) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const walk = (node: Element) => {
        for (const child of [...node.children]) {
            if (!ALLOWED.has(child.tagName)) {
                if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'IMG', 'VIDEO', 'SVG'].includes(child.tagName)) child.remove();
                else child.replaceWith(...child.childNodes);
                continue;
            }
            for (const attr of [...child.attributes]) {
                const keep = child.tagName === 'A' && attr.name === 'href' && /^(https?:|mailto:)/i.test(attr.value.trim());
                if (!keep) child.removeAttribute(attr.name);
            }
            if (child.tagName === 'A') {
                child.setAttribute('target', '_blank');
                child.setAttribute('rel', 'noopener noreferrer');
            }
            walk(child);
        }
    };
    walk(doc.body);
    // Unwrapped elements may have left new children to clean
    walk(doc.body);
    return doc.body.innerHTML.trim() || null;
}

function Arrow() {
    return (
        <svg width="20" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
            <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}

function BackArrow() {
    return (
        <svg width="20" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true" className="transition-transform duration-500 group-hover:-translate-x-1">
            <path d="M22 4H1M4.5 0.5 1 4l3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}
