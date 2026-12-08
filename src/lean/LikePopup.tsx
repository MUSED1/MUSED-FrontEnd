// lean/LikePopup.tsx
// The first time a visitor taps a heart (or "Add to your pieces"): first
// name, surname and email in a sheet (phones) or card (desktop). The founders
// get an email through the contact form (POST /api/contact) naming the piece
// and anything else already liked, and the waiting list too if the box is
// ticked. After that, hearts like pieces straight away. Mounted once, in the
// header, and opened through askToLike() in saved.ts.
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EMAIL_RE, closeLikeAsk, lastContact, rememberContact, saved, sendToFounders, useLikeAsk, useSaved, type LikeAsk } from './saved';
import { formatPrice, sized } from './shopData';
import { Mused } from './Mused';

export function LikePopup() {
    const ask = useLikeAsk();
    // Keep showing the last piece while the sheet slides away
    const [shown, setShown] = useState<LikeAsk | null>(ask);
    if (ask && ask !== shown) setShown(ask);
    const open = !!ask;
    if (!shown) return null;
    return <LikeSheet open={open} onClose={closeLikeAsk} ask={shown} />;
}

function LikeSheet({ open, onClose, ask }: { open: boolean; onClose: () => void; ask: LikeAsk }) {
    const { piece, option } = ask;
    const { liked } = useSaved();
    // Slide in on the frame after mounting, so the first opening animates too
    const [shownOpen, setShownOpen] = useState(false);
    useEffect(() => {
        if (!open) return setShownOpen(false);
        const id = requestAnimationFrame(() => setShownOpen(true));
        return () => cancelAnimationFrame(id);
    }, [open]);
    const [firstName, setFirstName] = useState(() => lastContact().firstName);
    const [surname, setSurname] = useState(() => lastContact().surname);
    const [email, setEmail] = useState(() => lastContact().email);
    const [consent, setConsent] = useState(false);
    const [note, setNote] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    useEffect(() => {
        if (!open) return;
        setDone(false);
        setNote('');
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prev;
        };
    }, [open, onClose]);

    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!firstName.trim() || !surname.trim()) return setNote('Please add your first name and surname.');
        if (!EMAIL_RE.test(email.trim())) return setNote('Please enter a valid email address.');

        setSubmitting(true);
        setNote('');
        const priceText = piece.price != null ? formatPrice(piece.price, piece.currency) : '';
        const others = liked.filter((x) => x.handle !== piece.handle);
        const message = [
            `Liked: ${piece.title}${piece.vendor ? ` by ${piece.vendor}` : ''}`,
            option ? `Option: ${option}` : '',
            priceText ? `Price: ${priceText}` : '',
            `${window.location.origin}/wardrobe/${piece.handle}`,
            ...(others.length
                ? ['', `Also liked (${others.length})`, ...others.map((x) => `- ${x.title}${x.vendor ? ` by ${x.vendor}` : ''}\n  ${window.location.origin}/wardrobe/${x.handle}`)]
                : []),
        ]
            .filter((line, i) => line !== '' || i > 3)
            .join('\n');
        try {
            const contact = { firstName, surname, email };
            await sendToFounders(contact, message, consent);
            rememberContact(contact);
            saved.like(piece);
            setDone(true);
        } catch (err) {
            setNote(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const field = 'w-full bg-white/60 border border-plum/30 px-4 py-3.5 text-[16px] placeholder:text-plum/40 focus:outline-none focus:border-plum';

    return (
        <div className={`fixed inset-0 z-[70] ${shownOpen ? '' : 'pointer-events-none'}`} aria-hidden={!shownOpen}>
            <div
                onClick={onClose}
                className={`absolute inset-0 bg-plum-dark/60 transition-opacity duration-500 ${shownOpen ? 'opacity-100' : 'opacity-0'}`}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="like-title"
                className={`lean absolute inset-x-0 bottom-0 md:inset-auto md:left-1/2 md:top-1/2 md:w-[520px] max-h-[92svh] overflow-y-auto bg-paper text-plum-dark shadow-2xl border-t border-plum/20 md:border
                    px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-10
                    transition-[transform,opacity,visibility] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]
                    ${shownOpen
                        ? 'visible translate-y-0 md:-translate-x-1/2 md:-translate-y-1/2 opacity-100'
                        : 'invisible translate-y-full md:-translate-x-1/2 md:-translate-y-[45%] md:opacity-0'}`}
            >
                <div className="md:hidden mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-plum/20" aria-hidden="true" />
                <div className="flex items-start justify-between gap-4">
                    <p className="lean-label text-[10px] opacity-60 pt-1">Your pieces</p>
                    <button type="button" onClick={onClose} className="lean-label text-[11px] -mr-2 -mt-1 px-2 py-2" tabIndex={shownOpen ? 0 : -1}>
                        Close
                    </button>
                </div>

                <div className="flex gap-4 mt-3">
                    {piece.image && <img src={sized(piece.image, 200)} alt="" className="w-16 h-20 object-cover shrink-0 border border-plum/10" />}
                    <div className="min-w-0">
                        {piece.vendor && <p className="lean-label text-[9px] opacity-60">{piece.vendor}</p>}
                        <p id="like-title" className="lean-display text-[20px] leading-snug mt-1 line-clamp-2">{piece.title}</p>
                        <p className="text-[13px] mt-1 opacity-75">
                            {[option, piece.price != null ? formatPrice(piece.price, piece.currency) : null].filter(Boolean).join(' · ')}
                        </p>
                    </div>
                </div>

                {done ? (
                    <div role="status" className="mt-7">
                        <p className="lean-display text-[28px] leading-tight">It&rsquo;s in your pieces.</p>
                        <p className="text-[15px] leading-relaxed mt-3 opacity-85">
                            We&rsquo;ll email you at {email.trim()} as soon as it&rsquo;s yours to buy.
                        </p>
                        <div className="mt-6 flex flex-col sm:flex-row gap-3">
                            <Link to="/profile" onClick={onClose} className="group lean-btn lean-btn-solid justify-between sm:justify-start py-4 sm:py-[0.8rem]">
                                See your pieces
                            </Link>
                            <button type="button" onClick={onClose} className="lean-btn lean-btn-line justify-center py-4 sm:py-[0.8rem]">
                                Keep browsing
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={submit} noValidate className="mt-6 space-y-4">
                        <p className="text-[15px] leading-relaxed opacity-85">
                            We&rsquo;re not selling just yet. Leave your details and we&rsquo;ll email you first when this piece is yours to buy.
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="First name"
                                aria-label="First name"
                                autoComplete="given-name"
                                className={field}
                            />
                            <input
                                type="text"
                                value={surname}
                                onChange={(e) => setSurname(e.target.value)}
                                placeholder="Surname"
                                aria-label="Surname"
                                autoComplete="family-name"
                                className={field}
                            />
                        </div>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                            aria-label="Email address"
                            autoComplete="email"
                            className={field}
                        />
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={consent}
                                onChange={(e) => setConsent(e.target.checked)}
                                className="mt-[3px] h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#5B1B3A]"
                            />
                            <span className="text-[14px] leading-relaxed opacity-85">
                                I'd like to receive emails from <Mused /> about launches, emerging brands, events, and new collections. I can unsubscribe anytime.
                            </span>
                        </label>
                        {note && (
                            <p role="alert" className="text-[14px]">
                                {note}
                            </p>
                        )}
                        <button
                            type="submit"
                            disabled={submitting}
                            className="group lean-btn lean-btn-solid w-full justify-center py-4 disabled:opacity-60"
                        >
                            {submitting ? 'Adding…' : 'Add to your pieces'}
                        </button>
                        <p className="text-[12px] opacity-60">
                            By continuing, you agree to our{' '}
                            <Link to="/terms" onClick={onClose} className="underline underline-offset-2">
                                Terms
                            </Link>{' '}
                            and{' '}
                            <Link to="/privacy" onClick={onClose} className="underline underline-offset-2">
                                Privacy Policy
                            </Link>
                            .
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}
