// lean/PieceCard.tsx
// One piece in a grid: photo, label, name and price, linking to its page.
import { Link } from 'react-router-dom';
import { formatPrice, isSoldOut, priceOf, sized, type ShopProduct } from './shopData';

export function PieceCard({ p, currency, fromWardrobe = false }: { p: ShopProduct; currency: string; fromWardrobe?: boolean }) {
    const price = priceOf(p);
    const soldOut = isSoldOut(p);
    return (
        <li>
            <Link to={`/wardrobe/${p.handle}`} state={fromWardrobe ? { fromWardrobe: true } : undefined} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F5F2ED] border border-plum/10">
                    <img
                        src={sized(p.image!.url, 600)}
                        srcSet={`${sized(p.image!.url, 400)} 400w, ${sized(p.image!.url, 600)} 600w, ${sized(p.image!.url, 900)} 900w`}
                        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                        alt={p.image!.altText || p.title}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${soldOut ? 'opacity-60' : ''}`}
                    />
                    {soldOut && (
                        <span className="absolute left-2 top-2 bg-paper/90 px-2 py-1 lean-label text-[9px]">Sold out</span>
                    )}
                </div>
                {p.vendor && <p className="lean-label text-[9px] mt-3 opacity-60">{p.vendor}</p>}
                <p className="lean-display text-[16px] md:text-[19px] leading-snug mt-1 line-clamp-2">{p.title}</p>
                {price && (
                    <p className="text-[13px] mt-1 opacity-80">
                        {price.varies ? 'From ' : ''}
                        {formatPrice(price.min, currency)}
                    </p>
                )}
            </Link>
        </li>
    );
}
