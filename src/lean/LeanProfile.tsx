// lean/LeanProfile.tsx
// A very simple profile, kept on this device (no account): the pieces the
// visitor added to their pieces (liked).
import { Link } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { HeartButton } from './HeartButton';
import { formatPrice, sized, useCountryPrice } from './shopData';
import { useCountry } from './market';
import { piecePrice, priceNote, useFx } from './pricing';
import { useContact, useSaved, type SavedPiece } from './saved';
import { KeepPiecesCard } from './KeepPiecesCard';
import './lean.css';

export function LeanProfile() {
    const { liked } = useSaved();
    // Their details from "Keep your pieces" or a pre-reserve, if any
    const contact = useContact();
    const firstName = contact.firstName;

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 pt-9 pb-9 md:pt-12 md:pb-10">
                    <p className="lean-label text-[10px] opacity-70">Your profile</p>
                    <h1 className="lean-display text-[40px] md:text-[64px] leading-[1] mt-3">
                        {firstName ? `${firstName}’s pieces.` : 'Your pieces.'}
                    </h1>
                    <p className="text-[14px] mt-4 opacity-75">
                        {contact.email ? <>Kept here for you. We&rsquo;ll email {contact.email} first when they&rsquo;re ready to buy.</> : 'Kept here for you.'}
                    </p>
                </div>
            </section>

            {!contact.email && liked.length > 0 && <KeepPiecesCard liked={liked} />}

            <section className="mx-auto max-w-[1400px] px-5 md:px-6 pt-8 md:pt-9 pb-14 md:pb-20 min-h-[40vh]">
                {liked.length > 0 && (
                    <p className="lean-label text-[10px] opacity-60 mb-6">
                        {liked.length} {liked.length === 1 ? 'piece' : 'pieces'}
                    </p>
                )}
                {liked.length ? (
                    <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-7">
                        {liked.map((p) => (
                            <SavedCard key={p.handle} p={p} />
                        ))}
                    </ul>
                ) : (
                    <Empty text="Tap the heart on any piece to keep it here." />
                )}
            </section>

            <LeanFooter />
        </div>
    );
}

function SavedCard({ p }: { p: SavedPiece }) {
    // Saved in one currency; shown in the visitor's country price today
    const country = useCountry();
    const local = useCountryPrice(p.handle);
    const fx = useFx();
    const delivered = local && fx ? piecePrice(p.vendor, local.min, country, fx, p.handle) : null;
    const price = delivered ? (delivered.available ? delivered.total : null) : local ? local.min : p.price;
    const currency = local?.currency ?? p.currency;
    return (
        <li className="relative">
            <Link to={`/wardrobe/${p.handle}`} className="group block">
                <div className="relative lean-mat">
                    <div className="lean-mat-print">
                    {p.image && (
                        <img
                            src={sized(p.image, 600)}
                            alt={p.title}
                            loading="lazy"
                            className="h-full w-full object-cover lean-mat-img transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                    )}
                    </div>
                </div>
                {p.vendor && <p className="lean-label text-[9px] mt-3 opacity-60">{p.vendor}</p>}
                <p className="lean-display text-[16px] md:text-[19px] leading-snug mt-1 line-clamp-2">{p.title}</p>
                {price != null && <p className="text-[13px] mt-1 opacity-80">{formatPrice(price, currency)}</p>}
                {delivered && !delivered.available && <p className="text-[13px] mt-1 opacity-60">{priceNote(delivered, country)}</p>}
            </Link>
            <HeartButton piece={p} className="absolute right-2 top-2 h-9 w-9 rounded-full bg-[#F9F0DC]/85 backdrop-blur text-plum" size={18} />
        </li>
    );
}

function Empty({ text }: { text: string }) {
    return (
        <div className="py-11 text-center">
            <p className="lean-display text-[24px] md:text-[28px]">Nothing here yet.</p>
            <p className="text-[15px] mt-3 opacity-75">{text}</p>
            <Link to="/wardrobe" className="group lean-btn lean-btn-line mt-8 py-4 sm:py-[0.8rem]">
                Find your next obsession
            </Link>
        </div>
    );
}
