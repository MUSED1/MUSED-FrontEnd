// lean/LeanLabel.tsx
// One label's own page (/labels/<slug>): its logo or name on plum, the
// founder's photo and story, then all of its pieces. Not in the menu: it is
// reached from the logos in "The labels" and from a piece's label name.
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { brandBySlug } from './brands';
import { useShopProducts } from './shopData';
import './lean.css';
import { Mused, withMused } from './Mused';

const MUSED_TAKE = 'The MUSED take:';

export function LeanLabel() {
    const { slug } = useParams();
    const shop = useShopProducts();
    const navigate = useNavigate();
    // Came from a piece or the logos: go back there. Otherwise: all the labels.
    const [open, setOpen] = useState(false);
    const cameFromPage = !!(useLocation().state as { back?: boolean } | null)?.back;
    const brand = brandBySlug(
        slug,
        shop.products.map((p) => p.vendor),
    );

    useEffect(() => {
        if (brand?.name) document.title = `${brand.name} · MUSED 852`;
        return () => {
            document.title = 'MUSED 852 · A powerhouse for rising brands';
        };
    }, [brand?.name]);

    // New visits start at the top; going Back keeps your place (see ScrollToTop)
    const navType = useNavigationType();
    useEffect(() => {
        if (navType !== 'POP') window.scrollTo(0, 0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    // Unknown label: wait for the wardrobe before saying so
    if (!brand) {
        return (
            <div className="lean min-h-screen">
                <LeanHeader />
                <div className="px-5 py-28 text-center">
                    {shop.status === 'loading' ? (
                        <div className="mx-auto h-8 w-48 bg-plum/10 animate-pulse" aria-busy="true" />
                    ) : (
                        <>
                            <p className="lean-display text-[30px]">This label is not on <Mused /> yet.</p>
                            <Link to="/wardrobe" className="group lean-btn lean-btn-line mt-8">
                                Back to the wardrobe
                            </Link>
                        </>
                    )}
                </div>
                <LeanFooter />
            </div>
        );
    }

    const shopLink = (
        <Link
            to={`/wardrobe?label=${encodeURIComponent(brand.vendor)}`}
            state={{ fromLabel: brand.name }}
            className="group lean-btn lean-btn-cream w-full md:w-auto justify-between gap-6 py-4 md:py-[0.8rem]"
        >
            Shop {brand.name}
            <svg width="20" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
                <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
            </svg>
        </Link>
    );
    const paragraphs = brand.story?.filter((para) => !para.startsWith(MUSED_TAKE)) ?? [];
    const takes = brand.story?.filter((para) => para.startsWith(MUSED_TAKE)) ?? [];
    const canExpand = takes.length > 0 || paragraphs.join(' ').length > 200;

    return (
        <div className="lean min-h-screen pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
            <LeanHeader />

            {/* The label fills the screen; the footer waits below the fold */}
            <main className="bg-plum-dark text-cream flex flex-col min-h-[calc(100svh-57px-5.5rem-env(safe-area-inset-bottom))] md:min-h-[calc(100svh-57px)]">
            {/* ── The label: name (or logo) in a slim band ── */}
            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 pt-4 pb-5 md:pt-6 md:pb-8">
                    {cameFromPage ? (
                        <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 lean-label text-[10px] opacity-70 hover:opacity-100">
                            <BackArrow /> Back
                        </button>
                    ) : (
                        <Link to="/labels" className="inline-flex items-center gap-2 lean-label text-[10px] opacity-70 hover:opacity-100">
                            <BackArrow /> The labels
                        </Link>
                    )}
                    <div className="mt-3 md:mt-4 text-center lean-fade">
                        {brand.logo ? (
                            <>
                                <h1 className="sr-only">{brand.name}</h1>
                                <img src={brand.logo.src} alt="" className="mx-auto w-auto" style={{ height: `${Math.round(brand.logo.h * 1.3)}px` }} />
                            </>
                        ) : (
                            <h1 className="lean-display text-[36px] md:text-[60px] leading-[1]">{brand.name}</h1>
                        )}
                    </div>
                </div>
            </section>

            {/* ── The founder's story, short until opened ── */}
            {brand.story && (
                <section className="flex-1 flex flex-col w-full mx-auto max-w-[1400px] px-5 md:px-6 pt-4 pb-5 md:py-10 md:grid md:grid-cols-12 md:gap-12 md:items-center">
                    {brand.photo && (
                        /* Phones: the photo takes the space left, so the page is one full screen */
                        <div className="relative flex-1 min-h-[140px] md:min-h-0 md:col-span-5">
                            <img
                                src={brand.photo}
                                alt={brand.name}
                                className="absolute inset-0 h-full w-full md:static md:h-[min(58vh,560px)] object-cover"
                                style={{ objectPosition: brand.photoPosition ?? '50% 30%' }}
                            />
                        </div>
                    )}
                    <div className={`${brand.photo ? 'md:col-span-6 md:col-start-7 mt-4 md:mt-0' : 'md:col-span-8 md:col-start-3'}`}>
                        <div>
                            <h2 className="lean-display text-[26px] md:text-[44px] leading-[1.05]">
                                <span className="hidden md:block lean-label not-italic text-[10px] opacity-60 mb-3">The story</span>
                                {brand.heading ?? 'Meet the founder'}
                            </h2>
                            {brand.founder && !open && <p className="md:hidden lean-label text-[9px] opacity-70 mt-1.5">{brand.founder}</p>}
                        </div>
                        {open ? (
                            <div className="mt-2 md:mt-5 space-y-4 text-[16px] md:text-[18px] leading-relaxed opacity-90 [text-wrap:pretty]">
                                {paragraphs.map((para, i) => (
                                    <p key={i}>{withMused(para)}</p>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-2 md:mt-5 text-[16px] md:text-[18px] leading-relaxed opacity-90 line-clamp-3 md:line-clamp-6">{withMused(paragraphs.join(' '))}</p>
                        )}
                        {brand.founder && (
                            <p className={`lean-label text-[10px] opacity-70 mt-4 ${open ? '' : 'hidden md:block'}`}>{brand.founder}</p>
                        )}
                        {open &&
                            takes.map((para, i) => (
                                <div key={i} className="mt-6 border-l border-cream/30 pl-5">
                                    <p className="lean-label text-[10px] opacity-60">The <Mused /> take</p>
                                    <p className="lean-display italic text-[20px] md:text-[24px] leading-snug mt-2 [text-wrap:pretty]">
                                        {withMused(para.slice(MUSED_TAKE.length).trim())}
                                    </p>
                                </div>
                            ))}
                        {canExpand && (
                            <button type="button" onClick={() => setOpen((o) => !o)} className="mt-2 md:mt-3 lean-display text-[16px] lean-underline">
                                {open ? 'Show less' : 'Read the full story'}
                            </button>
                        )}
                        {/* Larger screens: the shop button sits with the story */}
                        <div className="hidden md:block mt-8">{shopLink}</div>
                    </div>
                </section>
            )}

            {/* No story yet: the button on the page for larger screens */}
            {!brand.story && <div className="hidden md:flex justify-center py-12">{shopLink}</div>}

            </main>

            {/* Phones: the shop button stays at thumb reach */}
            <div className="md:hidden fixed inset-x-0 bottom-0 z-30 h-[calc(5.5rem+env(safe-area-inset-bottom))] flex items-start bg-plum-dark/95 backdrop-blur border-t border-cream/15 px-5 pt-4 pb-[env(safe-area-inset-bottom)]">
                {shopLink}
            </div>

            <LeanFooter />
        </div>
    );
}

function BackArrow() {
    return (
        <svg width="18" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true">
            <path d="M22 4H1M4.5 0.5 1 4l3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}
