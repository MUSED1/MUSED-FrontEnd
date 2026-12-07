// lean/LeanProfile.tsx
// A very simple profile, kept on this device (no account): the pieces the
// visitor liked and the ones they pre-reserved.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { HeartButton } from './HeartButton';
import { formatPrice, sized } from './shopData';
import { lastContact, saved, useSaved, type SavedPiece } from './saved';
import './lean.css';

export function LeanProfile() {
    const { liked, reserved } = useSaved();
    // The first name they gave when pre-reserving, if any
    const [firstName] = useState(() => lastContact().name.trim().split(/\s+/)[0] ?? '');
    const [tab, setTab] = useState<'liked' | 'reserved'>(() => (reserved.length && !liked.length ? 'reserved' : 'liked'));

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 pt-9 pb-9 md:pt-16 md:pb-14">
                    <p className="lean-label text-[10px] opacity-70">Your profile</p>
                    <h1 className="lean-display text-[40px] md:text-[64px] leading-[1] mt-3">
                        {firstName ? `${firstName}’s pieces.` : 'Your pieces.'}
                    </h1>
                    <p className="text-[14px] mt-4 opacity-75">Kept here for you.</p>
                </div>
            </section>

            <div className="sticky top-14 z-20 bg-[#F9F0DC] border-b border-plum/15">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 flex gap-8" role="tablist">
                    {(
                        [
                            ['liked', 'Liked', liked.length],
                            ['reserved', 'Pre-reserved', reserved.length],
                        ] as const
                    ).map(([key, label, n]) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={tab === key}
                            onClick={() => setTab(key)}
                            className={`py-4 lean-label text-[11px] border-b-2 -mb-px transition-colors ${
                                tab === key ? 'border-plum' : 'border-transparent opacity-60'
                            }`}
                        >
                            {label} <span className="opacity-60">({n})</span>
                        </button>
                    ))}
                </div>
            </div>

            <section className="mx-auto max-w-[1400px] px-5 md:px-6 pt-8 md:pt-12 pb-20 md:pb-28 min-h-[40vh]">
                {tab === 'liked' ? (
                    liked.length ? (
                        <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-9">
                            {liked.map((p) => (
                                <SavedCard key={p.handle} p={p} />
                            ))}
                        </ul>
                    ) : (
                        <Empty text="Tap the heart on any piece to keep it here." />
                    )
                ) : reserved.length ? (
                    <ul className="border-t border-plum/15">
                        {reserved.map((p) => (
                            <li key={`${p.handle}-${p.option}`} className="flex gap-4 py-5 border-b border-plum/15">
                                <Link to={`/wardrobe/${p.handle}`} className="shrink-0">
                                    {p.image ? (
                                        <img src={sized(p.image, 300)} alt="" className="w-20 h-[100px] object-cover border border-plum/10" />
                                    ) : (
                                        <div className="w-20 h-[100px] bg-plum/[0.06]" />
                                    )}
                                </Link>
                                <div className="min-w-0 flex-1">
                                    {p.vendor && <p className="lean-label text-[9px] opacity-60">{p.vendor}</p>}
                                    <Link to={`/wardrobe/${p.handle}`} className="block lean-display text-[18px] md:text-[20px] leading-snug mt-1 line-clamp-2">
                                        {p.title}
                                    </Link>
                                    <p className="text-[13px] mt-1 opacity-75">
                                        {[p.option, p.price != null ? formatPrice(p.price, p.currency) : null].filter(Boolean).join(' · ')}
                                    </p>
                                    <p className="lean-label text-[9px] mt-3 opacity-60">
                                        Pre-reserved {new Date(p.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => saved.removeReserved(p.handle, p.option)}
                                    className="self-start lean-label text-[9px] opacity-60 hover:opacity-100 py-1"
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <Empty text="Pieces you pre-reserve will wait for you here." />
                )}
            </section>

            <LeanFooter />
        </div>
    );
}

function SavedCard({ p }: { p: SavedPiece }) {
    return (
        <li className="relative">
            <Link to={`/wardrobe/${p.handle}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F5F2ED] border border-plum/10">
                    {p.image && (
                        <img
                            src={sized(p.image, 600)}
                            alt={p.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                    )}
                </div>
                {p.vendor && <p className="lean-label text-[9px] mt-3 opacity-60">{p.vendor}</p>}
                <p className="lean-display text-[16px] md:text-[19px] leading-snug mt-1 line-clamp-2">{p.title}</p>
                {p.price != null && <p className="text-[13px] mt-1 opacity-80">{formatPrice(p.price, p.currency)}</p>}
            </Link>
            <HeartButton piece={p} className="absolute right-2 top-2 h-9 w-9 rounded-full bg-[#F9F0DC]/85 backdrop-blur text-plum" size={18} />
        </li>
    );
}

function Empty({ text }: { text: string }) {
    return (
        <div className="py-16 text-center">
            <p className="lean-display text-[24px] md:text-[28px]">Nothing here yet.</p>
            <p className="text-[15px] mt-3 opacity-75">{text}</p>
            <Link to="/wardrobe" className="group lean-btn lean-btn-line mt-8 py-4 sm:py-[0.8rem]">
                Find your next obsession
            </Link>
        </div>
    );
}
