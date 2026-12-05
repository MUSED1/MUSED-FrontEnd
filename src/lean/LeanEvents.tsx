// lean/LeanEvents.tsx
// Evenings: a photo from the last dinner fading into the plum, the next
// evening with its pre-register button in thumb reach, the past dinners as a
// row you swipe through, and a drifting band of moments from the tables.
import { useCallback, useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { JoinPopup } from './JoinPopup';
import './lean.css';

// Pre-registering means joining the waiting list, in a pop-up on this page

// Cloudinary resizes on request
const cld = (url: string, w: number) => url.replace('/upload/', `/upload/w_${w},q_auto,f_auto/`);

const PAST = [
    {
        n: 'V',
        title: 'Fifth Dinner',
        place: 'Hong Kong',
        year: '2026',
        note: 'The one where east met west',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1782104109/WhatsApp_Image_2026-06-21_at_10.05.50_PM_1_gdfqvo.jpg',
        to: '/fifth-dinner',
    },
    {
        n: 'IV',
        title: 'Fourth Dinner',
        place: 'New York',
        year: '2026',
        note: 'The one where we celebrated our biggest milestone yet',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1777850352/mused-clothing/ugb3kphrjxuzr9kd5gpp.jpg',
        to: '/fourth-dinner',
    },
    {
        n: 'III',
        title: 'Third Dinner',
        place: 'Hong Kong',
        year: '2025',
        note: 'The one in the former Victoria Prison',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1774682644/WhatsApp_Image_2026-03-28_at_12.37.30_AM_ow9yhs.jpg',
        to: '/third-dinner',
    },
    {
        n: 'II',
        title: 'Second Dinner',
        place: 'Hong Kong',
        year: '2025',
        note: 'The one where we opened MUSED to everyone',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1774682835/WhatsApp_Image_2026-03-28_at_12.37.31_AM_1_tyuldc.jpg',
        to: '/second-dinner',
    },
    {
        n: 'I',
        title: 'First Dinner',
        place: 'Hong Kong',
        year: '2024',
        note: 'The first table. The one where it all started.',
        image: '/dinnerimages/fd1.jpeg',
        to: '/first-dinner',
    },
];

const HERO = PAST[0].image;

export function LeanEvents() {
    const [joinOpen, setJoinOpen] = useState(false);
    const closeJoin = useCallback(() => setJoinOpen(false), []);

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            {/* ── Hero: the last dinner fading into the plum ── */}
            <section className="bg-plum-dark text-cream relative overflow-hidden">
                <div className="relative flex items-end min-h-[calc(88svh-57px)] md:min-h-[78vh]">
                    <div className="absolute inset-x-0 top-0 h-[80%] md:h-auto md:inset-y-0 md:left-auto md:w-[50%]">
                        <img
                            src={cld(HERO, 1800)}
                            alt="Guests around the table at the fifth MUSED dinner in Hong Kong"
                            className="h-full w-full object-cover object-[22%_60%] md:object-[50%_45%]"
                            fetchPriority="high"
                        />
                        <div className="lean-hero-veil lean-events-veil absolute inset-0" />
                    </div>

                    <div className="relative w-full mx-auto max-w-[1400px] px-5 md:px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:pb-20 lean-fade">
                        <p className="lean-label text-[10px] opacity-75">Evenings · Hong Kong · New York · London</p>
                        <h1 className="lean-display text-[38px] md:text-[60px] lg:text-[76px] leading-[1] mt-4">
                            Step into our world.
                        </h1>
                        <p className="text-[15px] md:text-[16px] leading-relaxed mt-5 max-w-md opacity-80 [text-wrap:pretty]">
                            An excuse to dress up, discover independent minds and meet people worth knowing. Consider yourself&nbsp;invited.
                        </p>
                        <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md sm:max-w-none">
                            <button type="button" onClick={() => setJoinOpen(true)} className="group lean-btn lean-btn-cream justify-between sm:justify-start py-4 sm:py-[0.8rem]"
                            >
                                Join the next one <Arrow />
                            </button>
                            <a href="#past" className="group lean-btn lean-btn-line-light justify-between sm:justify-start py-4 sm:py-[0.8rem]">
                                See past evenings <Arrow down />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── The next evening ── */}
            <section className="mx-auto max-w-[1400px] px-5 md:px-6 py-14 md:py-24">
                <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-center">
                    <div className="md:col-span-5">
                        <p className="lean-label text-[10px] opacity-60">Next evening</p>
                        <h2 className="lean-display text-[40px] md:text-[56px] leading-[1.02] mt-3">
                            Drinks, Dinners
                            <br />
                            &amp; Gathers.
                        </h2>
                    </div>
                    <div className="md:col-span-6 md:col-start-7">
                        <p className="lean-label text-[10px]">
                            <span className="inline-block border border-plum px-3 py-1.5">Date to be announced</span>
                        </p>
                        <p className="text-[16px] md:text-[17px] leading-relaxed mt-5 [text-wrap:pretty]">
                            An excuse to wear your favourite statement piece, meet the minds behind the brands and sit next to someone you
                            haven&rsquo;t met&nbsp;yet.
                        </p>
                        <p className="text-[16px] md:text-[17px] leading-relaxed mt-4 [text-wrap:pretty]">
                            From Hong Kong to New York, and now London. Wherever we go, there&rsquo;s a seat at our&nbsp;table.
                        </p>
                        <p className="lean-display text-[20px] md:text-[22px] leading-snug mt-6">Be the first to know where we&rsquo;re heading&nbsp;next.</p>
                        <button
                            type="button"
                            onClick={() => setJoinOpen(true)}
                            className="group lean-btn lean-btn-solid mt-7 w-full sm:w-auto justify-between sm:justify-start py-4 sm:py-[0.8rem]"
                        >
                            Join the next one <Arrow />
                        </button>
                    </div>
                </div>
            </section>

            {/* ── Past evenings: swipe on phones, a row on desktop ── */}
            <section id="past" className="border-t border-plum/15 scroll-mt-[57px] pt-14 md:pt-20 pb-6">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 flex items-end justify-between">
                    <div>
                        <p className="lean-label text-[10px] opacity-60">Past evenings</p>
                        <h2 className="lean-display text-[34px] md:text-[44px] leading-[1.05] mt-3">Five tables so far.</h2>
                    </div>
                    <p className="md:hidden lean-label text-[9px] opacity-50 pb-2">Swipe</p>
                </div>

                <ul className="lean-chips mt-8 md:mt-12 flex md:grid md:grid-cols-5 gap-3 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-px-5 px-5 md:px-6 md:mx-auto md:max-w-[1400px] pb-2">
                    {PAST.map((e) => (
                        <li key={e.n} className="snap-start shrink-0 w-[72%] sm:w-[44%] md:w-auto">
                            <Link to={e.to} className="group block">
                                <div className="relative aspect-[3/4] overflow-hidden bg-plum/[0.06]">
                                    <img
                                        src={e.image.startsWith('http') ? cld(e.image, 700) : e.image}
                                        alt=""
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                                    />
                                    <span className="absolute left-3 top-3 lean-display text-[22px] text-cream drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
                                        {e.n}
                                    </span>
                                </div>
                                <p className="lean-label text-[9px] opacity-60 mt-4">
                                    {e.place} · {e.year}
                                </p>
                                <p className="lean-display text-[20px] leading-snug mt-1">{e.title}</p>
                                <p className="text-[14px] leading-snug mt-1 opacity-75">{e.note}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            {/* ── Moments from the tables ── */}
            <Moments onJoin={() => setJoinOpen(true)} />

            <JoinPopup open={joinOpen} onClose={closeJoin} />

            <LeanFooter />
        </div>
    );
}

// A slow band of photos from the first dinner; tap one to see it large
function Moments({ onJoin }: { onJoin: () => void }) {
    const photos = useMemo(() => {
        const all = Array.from({ length: 56 }, (_, i) => `/dinnerimages/fd${i + 1}.jpeg`);
        for (let i = all.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [all[i], all[j]] = [all[j], all[i]];
        }
        return all.slice(0, 18);
    }, []);
    const [open, setOpen] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <section className="bg-plum-dark text-cream py-14 md:py-20 overflow-hidden">
            <div className="mx-auto max-w-[1400px] px-5 md:px-6 text-center">
                <p className="lean-label text-[10px] opacity-60">Behind the scenes</p>
                <h2 className="lean-display text-[34px] md:text-[44px] leading-[1.05] mt-3">
                    Sneak peeks of our <em>muses</em>.
                </h2>
            </div>

            <div className="lean-moments mt-10 md:mt-12">
                <div className="lean-moments-track flex w-max gap-3 md:gap-4">
                    {[...photos, ...photos].map((src, i) => (
                        <button
                            key={`${src}-${i}`}
                            type="button"
                            onClick={() => setOpen(src)}
                            tabIndex={i < photos.length ? 0 : -1}
                            aria-hidden={i >= photos.length}
                            aria-label="See this photo large"
                            className="shrink-0 w-[42vw] sm:w-[28vw] md:w-[220px] aspect-[4/5] overflow-hidden bg-cream/5"
                        >
                            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-12 text-center px-5">
                <button type="button" onClick={onJoin} className="group lean-btn lean-btn-cream py-4 sm:py-[0.8rem]">
                    Join the next table <Arrow />
                </button>
            </div>

            {open && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Photo"
                    onClick={() => setOpen(null)}
                    className="fixed inset-0 z-[70] bg-plum-dark/95 flex items-center justify-center p-5"
                >
                    <img src={open} alt="" className="max-h-[82vh] max-w-full object-contain" />
                    <button type="button" onClick={() => setOpen(null)} className="absolute top-4 right-4 lean-label text-[11px] px-3 py-2">
                        Close
                    </button>
                </div>
            )}
        </section>
    );
}

function Arrow({ down = false }: { down?: boolean }) {
    return (
        <svg
            width="22"
            height="8"
            viewBox="0 0 22 8"
            fill="none"
            aria-hidden="true"
            className={`transition-transform duration-500 ${down ? 'rotate-90 scale-75 group-hover:translate-x-1' : 'group-hover:translate-x-1'}`}
        >
            <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}
