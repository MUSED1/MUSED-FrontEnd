// lean/LeanLabels.tsx
// The labels (/labels): every brand on MUSED as a tile with its logo (or its
// name) on plum, the founder's photo when there is one, and how many pieces
// it has in the wardrobe. Each tile opens the label's own page.
import { Link } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { BRANDS, brandByVendor, type Brand } from './brands';
import { useShopProducts } from './shopData';
import './lean.css';

export function LeanLabels() {
    const shop = useShopProducts();
    const count = (vendor: string) => shop.products.filter((p) => p.vendor === vendor && p.image).length;

    // The labels listed in brands.ts, plus any label in the wardrobe not listed yet
    const listed = new Set(BRANDS.map((b) => b.vendor));
    const extra = [...new Set(shop.products.map((p) => p.vendor).filter((v): v is string => !!v && !listed.has(v)))]
        .map((v) => brandByVendor(v))
        .filter((b): b is Brand => !!b);
    const labels = [...BRANDS, ...extra];

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 pt-9 pb-9 md:pt-14 md:pb-12 lean-fade">
                    <p className="lean-label text-[10px] opacity-70">The labels</p>
                    <h1 className="lean-display text-[40px] md:text-[72px] leading-[1] mt-3">The minds behind the&nbsp;pieces.</h1>
                    <p className="text-[15px] md:text-[17px] leading-relaxed mt-4 max-w-lg opacity-80">
                        Independent designers, each with a story worth knowing.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-[1400px] px-5 md:px-6 py-10 md:py-12">
                <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-7">
                    {labels.map((b) => {
                        const n = count(b.vendor);
                        return (
                            <li key={b.slug}>
                                <Link to={`/labels/${b.slug}`} className="group block">
                                    <div className="relative aspect-[4/5] overflow-hidden bg-plum-dark text-cream flex items-center justify-center">
                                        {b.photo && (
                                            <img
                                                src={b.tilePhoto ?? b.photo}
                                                alt=""
                                                loading="lazy"
                                                style={b.tilePosition ? { objectPosition: b.tilePosition } : undefined}
                                                className="absolute inset-0 h-full w-full object-cover opacity-35 transition-[opacity,transform] duration-700 group-hover:opacity-50 group-hover:scale-[1.03]"
                                            />
                                        )}
                                        {b.logo ? (
                                            <img
                                                src={b.logo.src}
                                                alt=""
                                                loading="lazy"
                                                className="relative w-auto max-w-[70%] object-contain"
                                                style={{ height: `${Math.round(b.logo.h * 0.9)}px` }}
                                            />
                                        ) : (
                                            <span className="relative lean-display text-[24px] md:text-[32px] leading-tight text-center px-4">{b.name}</span>
                                        )}
                                    </div>
                                    <p className="lean-display text-[18px] md:text-[21px] leading-snug mt-3">{b.name}</p>
                                    <p className="lean-label text-[9px] mt-1 opacity-60">
                                        {shop.status === 'loading' ? ' ' : n ? `${n} ${n === 1 ? 'piece' : 'pieces'}` : 'Coming soon'}
                                    </p>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <LeanFooter />
        </div>
    );
}
