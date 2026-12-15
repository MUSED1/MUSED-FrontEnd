// lean/LeanDinner.tsx
// One past dinner: its cover photo fading into the plum, then every photo of
// the evening in a gallery that keeps each photo's own shape. Tap a photo to
// see it large, swipe or use the arrows to move through, and download it.
// Dinners with clips show them first: silent loops that play while on screen,
// and open large, with sound, in the same viewer.
// At the end: the dinners either side, and an invitation to the next one.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { JoinPopup } from './JoinPopup';
import { DINNERS, cld, localThumb, useDinnerPhotos, type Clip } from './dinners';
import './lean.css';
import { withMused } from './Mused';

const isRemote = (u: string) => u.startsWith('http');
const thumb = (u: string) => (isRemote(u) ? cld(u, 700) : localThumb(u));
const large = (u: string) => (isRemote(u) ? cld(u, 1800) : u);

export function LeanDinner({ n }: { n: string }) {
    const i = DINNERS.findIndex((d) => d.n === n);
    const d = DINNERS[i];
    const newer = DINNERS[i - 1];
    const older = DINNERS[i + 1];

    const [attempt, setAttempt] = useState(0);
    const photos = useDinnerPhotos(d, attempt);
    const [broken, setBroken] = useState<Set<string>>(new Set());
    const urls = photos.status === 'ready' ? photos.urls.filter((u) => !broken.has(u)) : [];

    const [open, setOpen] = useState<number | null>(null);
    const [openClip, setOpenClip] = useState<number | null>(null);
    const film = d.film ?? [];
    const [joinOpen, setJoinOpen] = useState(false);
    const closeJoin = useCallback(() => setJoinOpen(false), []);

    useEffect(() => {
        document.title = `${d.name} · MUSED 852`;
        window.scrollTo(0, 0);
        return () => {
            document.title = 'MUSED 852 · A powerhouse for rising brands';
        };
    }, [d.name]);

    const toGallery = (e: React.MouseEvent) => {
        e.preventDefault();
        document.getElementById(film.length ? 'film' : 'gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            {/* ── Opening: the cover photo fading into the plum ── */}
            <section className="bg-plum-dark text-cream relative overflow-hidden">
                <div className="relative flex items-end min-h-[calc(78svh-57px)] md:min-h-[62vh]">
                    <div className="absolute inset-x-0 top-0 h-[58%] md:h-auto md:inset-y-0 md:left-auto md:w-[50%]">
                        <img src={large(d.image)} alt="" className="h-full w-full object-cover object-[50%_35%]" fetchPriority="high" />
                        <div className="lean-hero-veil lean-events-veil absolute inset-0" />
                    </div>
                    <Link
                        to="/events"
                        className="absolute left-5 md:left-6 top-5 z-10 inline-flex items-center gap-2 rounded-full bg-plum-dark/60 backdrop-blur px-4 py-2.5 lean-label text-[10px]"
                    >
                        <BackArrow /> Evenings
                    </Link>

                    <div className="relative w-full mx-auto max-w-[1400px] px-5 md:px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:pb-12 lean-fade">
                        <p className="lean-label text-[10px] opacity-75">
                            Dinner {d.n} · {d.place} · {d.year}
                        </p>
                        <h1 className="lean-display text-[40px] md:text-[60px] lg:text-[72px] leading-[1] mt-4 md:max-w-[46%]">{withMused(d.name)}</h1>
                        <p className="lean-display text-[19px] md:text-[22px] leading-snug mt-4 opacity-90 md:max-w-[46%]">{withMused(d.note)}</p>
                        <p className="text-[15px] leading-relaxed mt-3 max-w-md opacity-75">
                            Step inside our {d.ordinal} dinner. {film.length ? 'Watch the clips, browse the gallery' : 'Browse the gallery'} and download your favourite moments.
                        </p>
                        <a href="#gallery" onClick={toGallery} className="group lean-btn lean-btn-cream mt-7 justify-between sm:justify-start py-4 sm:py-[0.8rem] w-full sm:w-auto max-w-md">
                            {film.length ? 'See the film and photos' : 'See the photos'} <Arrow down />
                        </a>
                    </div>
                </div>
            </section>

            {film.length > 0 && <Film clips={film} onOpen={setOpenClip} />}

            {/* ── The gallery ── */}
            <section id="gallery" className="scroll-mt-[57px] mx-auto max-w-[1400px] px-3 md:px-6 pt-8 md:pt-12 pb-10">
                <div className="px-2 md:px-0 flex items-baseline justify-between mb-6 md:mb-8">
                    <p className="lean-label text-[10px] opacity-60">The evening in photos</p>
                    {photos.status === 'ready' && urls.length > 0 && <p className="lean-label text-[10px] opacity-60">{urls.length} photos</p>}
                </div>

                {photos.status === 'loading' && (
                    <div className="columns-2 md:columns-3 lg:columns-4 gap-2 md:gap-4" aria-busy="true">
                        {Array.from({ length: 8 }, (_, k) => (
                            <div key={k} className={`mb-2 md:mb-4 bg-plum/[0.07] animate-pulse ${k % 3 ? 'aspect-[3/4]' : 'aspect-square'}`} />
                        ))}
                    </div>
                )}

                {photos.status === 'error' && (
                    <div className="py-11 text-center">
                        <p className="lean-display text-[26px]">The photos are taking a moment.</p>
                        <button type="button" onClick={() => setAttempt((a) => a + 1)} className="group lean-btn lean-btn-line mt-6 py-4 sm:py-[0.8rem]">
                            Try again
                        </button>
                    </div>
                )}

                {photos.status === 'ready' && urls.length === 0 && (
                    <div className="py-11 text-center">
                        <p className="lean-display text-[26px]">The photos are on their way.</p>
                        <p className="text-[15px] mt-2 opacity-75">Check back soon.</p>
                    </div>
                )}

                {urls.length > 0 && (
                    <ul className="columns-2 md:columns-3 lg:columns-4 gap-2 md:gap-4">
                        {urls.map((u, k) => (
                            <li key={u} className="mb-2 md:mb-4 break-inside-avoid">
                                <button
                                    type="button"
                                    onClick={() => setOpen(k)}
                                    className="group block w-full overflow-hidden bg-plum/[0.06]"
                                    aria-label={`See photo ${k + 1} large`}
                                >
                                    <img
                                        src={thumb(u)}
                                        alt=""
                                        loading="lazy"
                                        onError={() => setBroken((b) => new Set(b).add(u))}
                                        className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.03]"
                                    />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {/* ── The dinners either side, and the next one ── */}
            <section className="border-t border-plum/15">
                <div className="mx-auto max-w-[1400px] grid grid-cols-2">
                    {newer ? (
                        <Link to={newer.to} className="group px-5 md:px-6 py-8 md:py-10 border-r border-plum/15">
                            <p className="lean-label text-[9px] opacity-60 flex items-center gap-2">
                                <BackArrow /> After
                            </p>
                            <p className="lean-display text-[20px] md:text-[26px] leading-tight mt-2">{withMused(newer.name)}</p>
                            <p className="text-[13px] mt-1 opacity-70">
                                {newer.place} · {newer.year}
                            </p>
                        </Link>
                    ) : (
                        <Link to="/events" className="group px-5 md:px-6 py-8 md:py-10 border-r border-plum/15">
                            <p className="lean-label text-[9px] opacity-60 flex items-center gap-2">
                                <BackArrow /> All evenings
                            </p>
                            <p className="lean-display text-[20px] md:text-[26px] leading-tight mt-2">Six tables so far</p>
                        </Link>
                    )}
                    {older ? (
                        <Link to={older.to} className="group px-5 md:px-6 py-8 md:py-10 text-right">
                            <p className="lean-label text-[9px] opacity-60 flex items-center justify-end gap-2">
                                Before <Arrow />
                            </p>
                            <p className="lean-display text-[20px] md:text-[26px] leading-tight mt-2">{withMused(older.name)}</p>
                            <p className="text-[13px] mt-1 opacity-70">
                                {older.place} · {older.year}
                            </p>
                        </Link>
                    ) : (
                        <div />
                    )}
                </div>
            </section>

            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-10 md:py-14 text-center">
                    <p className="lean-display text-[30px] md:text-[42px] leading-[1.05]">Be the first to know where we&rsquo;re heading&nbsp;next.</p>
                    <button type="button" onClick={() => setJoinOpen(true)} className="group lean-btn lean-btn-cream mt-8 py-4 sm:py-[0.8rem]">
                        Join the next one <Arrow />
                    </button>
                </div>
            </section>

            <LeanFooter />

            {open !== null && urls[open] && (
                <Lightbox urls={urls} index={open} onIndex={setOpen} onClose={() => setOpen(null)} name={`${d.ordinal}-dinner`} />
            )}
            {openClip !== null && film[openClip] && (
                <Lightbox
                    urls={film.map((c) => c.src)}
                    posters={film.map((c) => c.poster)}
                    index={openClip}
                    onIndex={setOpenClip}
                    onClose={() => setOpenClip(null)}
                    name={`${d.ordinal}-dinner-clip`}
                />
            )}
            <JoinPopup open={joinOpen} onClose={closeJoin} />
        </div>
    );
}

// Full-screen photo: swipe or arrows to move, download, Escape to close
function Lightbox({
    urls,
    index,
    onIndex,
    onClose,
    name,
    posters,
}: {
    urls: string[];
    /** Given for clips: the viewer plays them, with sound */
    posters?: string[];
    index: number;
    onIndex: (i: number) => void;
    onClose: () => void;
    name: string;
}) {
    const count = urls.length;
    const go = useCallback((step: number) => onIndex((index + step + count) % count), [index, count, onIndex]);
    const touch = useRef<number | null>(null);
    const u = urls[index];
    const what = posters ? 'clip' : 'photo';

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
        };
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prev;
        };
    }, [go, onClose]);

    // Neighbours load ahead, so swiping feels instant
    useEffect(() => {
        if (posters) return;
        [1, -1].forEach((s) => {
            const img = new Image();
            img.src = large(urls[(index + s + count) % count]);
        });
    }, [index, urls, count, posters]);

    // Cloudinary sends the file as a download; local photos use the download attribute
    const downloadHref = isRemote(u) ? u.replace('/upload/', '/upload/fl_attachment/') : u;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`${what === 'clip' ? 'Clip' : 'Photo'} ${index + 1} of ${count}`}
            className="lean fixed inset-0 z-[70]"
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
                if (touch.current === null) return;
                const dx = e.changedTouches[0].clientX - touch.current;
                touch.current = null;
                if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
            }}
        >
            <div className="h-full bg-plum-dark text-cream flex flex-col">
            <div className="flex items-center justify-between h-14 px-5 border-b border-cream/15 shrink-0">
                <p className="lean-label text-[10px] opacity-70">
                    {index + 1} / {count}
                </p>
                <button type="button" onClick={onClose} className="lean-label text-[11px] px-2 py-2 -mr-2">
                    Close
                </button>
            </div>

            <div className="relative flex-1 min-h-0 flex items-center justify-center p-3 md:p-8" onClick={onClose}>
                {posters ? (
                    <video
                        key={u}
                        src={u}
                        poster={posters[index]}
                        controls
                        autoPlay
                        playsInline
                        onClick={(e) => e.stopPropagation()}
                        onEnded={() => go(1)}
                        className="max-h-full max-w-full object-contain"
                    />
                ) : (
                    <img
                        key={u}
                        src={large(u)}
                        alt=""
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-full max-w-full object-contain select-none"
                        draggable={false}
                    />
                )}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        go(-1);
                    }}
                    aria-label={`Previous ${what}`}
                    className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center border border-cream/40 hover:bg-cream/10"
                >
                    <BackArrow />
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        go(1);
                    }}
                    aria-label={`Next ${what}`}
                    className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center border border-cream/40 hover:bg-cream/10"
                >
                    <Arrow />
                </button>
            </div>

            {/* Phone: everything in thumb reach */}
            <div className="shrink-0 border-t border-cream/15 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex gap-2">
                <button type="button" onClick={() => go(-1)} aria-label={`Previous ${what}`} className="md:hidden shrink-0 w-[54px] flex items-center justify-center border border-cream/40">
                    <BackArrow />
                </button>
                <a
                    href={downloadHref}
                    download={`mused-${name}-${index + 1}`}
                    target={isRemote(u) ? '_blank' : undefined}
                    rel="noopener"
                    className="group lean-btn lean-btn-cream flex-1 md:flex-none md:mx-auto justify-center py-4 sm:py-[0.8rem]"
                >
                    Download
                </a>
                <button type="button" onClick={() => go(1)} aria-label={`Next ${what}`} className="md:hidden shrink-0 w-[54px] flex items-center justify-center border border-cream/40">
                    <Arrow />
                </button>
            </div>
            </div>
        </div>
    );
}

// The clips: silent loops that play only while on screen (and load only then).
// The first few show straight away; the rest come with "See all".
const FIRST_CLIPS = 12;

function Film({ clips, onOpen }: { clips: Clip[]; onOpen: (i: number) => void }) {
    const [all, setAll] = useState(false);
    const shown = all ? clips : clips.slice(0, FIRST_CLIPS);
    return (
        <section id="film" className="scroll-mt-[57px] mx-auto max-w-[1400px] px-3 md:px-6 pt-8 md:pt-12">
            <div className="px-2 md:px-0 flex items-baseline justify-between mb-6 md:mb-8">
                <p className="lean-label text-[10px] opacity-60">The evening in film</p>
                <p className="lean-label text-[10px] opacity-60">{clips.length} clips</p>
            </div>
            <ul className="columns-2 md:columns-3 lg:columns-4 gap-2 md:gap-4">
                {shown.map((c, k) => (
                    <li key={c.src} className="mb-2 md:mb-4 break-inside-avoid">
                        <button
                            type="button"
                            onClick={() => onOpen(k)}
                            className="group relative block w-full overflow-hidden bg-plum/[0.06]"
                            aria-label={`Play clip ${k + 1} with sound`}
                        >
                            <LoopClip clip={c} />
                            <span className="absolute left-2.5 bottom-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-plum-dark/55 text-cream backdrop-blur" aria-hidden="true">
                                <svg width="9" height="10" viewBox="0 0 9 10"><path d="M0 0l9 5-9 5z" fill="currentColor" /></svg>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
            {!all && clips.length > FIRST_CLIPS && (
                <div className="mt-8 md:mt-10 flex justify-center">
                    <button type="button" onClick={() => setAll(true)} className="group lean-btn lean-btn-line py-4 sm:py-[0.8rem]">
                        See all {clips.length} clips
                    </button>
                </div>
            )}
        </section>
    );
}

function LoopClip({ clip }: { clip: Clip }) {
    const ref = useRef<HTMLVideoElement>(null);
    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) v.play().catch(() => {});
                else v.pause();
            },
            { rootMargin: '100px 0px' },
        );
        io.observe(v);
        return () => io.disconnect();
    }, []);
    return (
        <video
            ref={ref}
            src={clip.src}
            poster={clip.poster}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            className={`w-full h-auto transition-transform duration-700 group-hover:scale-[1.03] ${clip.portrait ? 'aspect-[9/16]' : 'aspect-video'} object-cover`}
        />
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
            className={`transition-transform duration-500 ${down ? 'rotate-90 scale-75' : 'group-hover:translate-x-1'}`}
        >
            <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}

function BackArrow() {
    return (
        <svg width="18" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true">
            <path d="M22 4H1M4.5 0.5 1 4l3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}
