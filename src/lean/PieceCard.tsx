// lean/PieceCard.tsx
// One piece in a grid: photo, label, name and price, linking to its page.
import { Link } from 'react-router-dom';
import { HeartButton } from './HeartButton';
import { formatPrice, isSoldOut, priceOf, sized, useCountryPrice, type ShopProduct } from './shopData';
import { useCountry } from './market';
import { piecePrice, useFx } from './pricing';

// wardrobeDepth: how many pages back the wardrobe is, so a piece page can
// return to the previous piece or straight to the wardrobe where you were
export function PieceCard({ p, currency, wardrobeDepth }: { p: ShopProduct; currency: string; wardrobeDepth?: number }) {
    // The visitor's country price (from Shopify), else the card's own dollars
    const country = useCountry();
    const local = useCountryPrice(p.handle);
    const own = priceOf(p);
    const base = local ?? (own ? { ...own, currency } : null);
    // Delivered to the visitor's country (shipping, and VAT where we collect it)
    const fx = useFx();
    const delivered = base && fx && local ? piecePrice(p.vendor, base.min, country, fx, p.handle) : null;
    const price = base ? { ...base, min: delivered?.total ?? base.min } : null;
    const shownCurrency = base?.currency ?? currency;
    const soldOut = isSoldOut(p);
    // Can't be shipped to the visitor's country: not shown
    if (delivered && !delivered.available) return null;
    return (
        <li className="relative">
            <Link to={`/wardrobe/${p.handle}`} state={wardrobeDepth ? { wardrobeDepth } : undefined} className="group block">
                <div className="relative lean-mat">
                    <div className="lean-mat-print">
                    <img
                        src={sized(p.image!.url, 600)}
                        srcSet={`${sized(p.image!.url, 400)} 400w, ${sized(p.image!.url, 600)} 600w, ${sized(p.image!.url, 900)} 900w`}
                        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                        alt={p.image!.altText || p.title}
                        loading="lazy"
                        className={`h-full w-full object-cover lean-mat-img transition-transform duration-700 group-hover:scale-[1.03] ${soldOut ? 'opacity-60' : ''}`}
                    />
                    </div>
                    {soldOut && (
                        <span className="absolute left-2 top-2 bg-paper/90 px-2 py-1 lean-label text-[9px]">Sold out</span>
                    )}
                </div>
                {p.vendor && <p className="lean-label text-[9px] mt-3 opacity-60">{p.vendor}</p>}
                <p className="lean-display text-[16px] md:text-[19px] leading-snug mt-1 line-clamp-2">{p.title}</p>
                {price && (
                    <p className="text-[13px] mt-1 opacity-80">
                        {price.varies ? 'From ' : ''}
                        {formatPrice(price.min, shownCurrency)}
                    </p>
                )}
            </Link>
            {p.image && (
                <HeartButton
                    piece={{ handle: p.handle, title: p.title, vendor: p.vendor ?? null, image: p.image.url, price: price ? price.min : null, currency: shownCurrency }}
                    className="absolute right-2 top-2 h-9 w-9 rounded-full bg-[#F9F0DC]/85 backdrop-blur text-plum"
                    size={18}
                />
            )}
        </li>
    );
}
