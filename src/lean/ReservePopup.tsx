// lean/ReservePopup.tsx
// Pre-reserving a piece while the site is a lookbook: name and email in a
// sheet (phones) or card (desktop). It reaches the founders through the
// contact form (POST /api/contact) naming the piece, and joins the waiting
// list too if the box is ticked. The piece is then kept in the profile.
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { API_CONFIG } from '../utils/api';
import { lastContact, rememberContact, saved, type SavedPiece } from './saved';
import { formatPrice, sized } from './shopData';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function ReservePopup({
    open,
    onClose,
    piece,
    option,
}: {
    open: boolean;
    onClose: () => void;
    piece: SavedPiece;
    option: string | null;
}) {
    const [name, setName] = useState(() => lastContact().name);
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
        if (!name.trim()) return setNote('Please add your name.');
        if (!EMAIL_RE.test(email.trim())) return setNote('Please enter a valid email address.');

        setSubmitting(true);
        setNote('');
        const priceText = piece.price != null ? formatPrice(piece.price, piece.currency) : '';
        const message = [
            `Pre-reserve: ${piece.title}${piece.vendor ? ` by ${piece.vendor}` : ''}`,
            option ? `Option: ${option}` : '',
            priceText ? `Price: ${priceText}` : '',
            `${window.location.origin}/wardrobe/${piece.handle}`,
        ]
            .filter(Boolean)
            .join('\n');
        try {
            const res = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.contact}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), message }),
            });
            let result: { success?: boolean; message?: string } = {};
            try {
                result = await res.json();
            } catch {
                /* non-JSON response */
            }
            if (!(res.ok && result.success)) throw new Error(result.message || 'Could not pre-reserve. Please try again.');

            if (consent) {
                // Same list as the waiting-list form; a failure here should not undo the pre-reserve
                fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.waitlist}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ email: email.trim(), consent: true, website: '', source: 'landing' }),
                }).catch(() => {});
            }
            rememberContact(name.trim(), email.trim());
            saved.reserve(piece, option);
            setDone(true);
        } catch (err) {
            setNote(err instanceof Error ? err.message : 'Could not pre-reserve. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const field = 'w-full bg-white/60 border border-plum/30 px-4 py-3.5 text-[16px] placeholder:text-plum/40 focus:outline-none focus:border-plum';

    return (
        <div className={`fixed inset-0 z-[70] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
            <div
                onClick={onClose}
                className={`absolute inset-0 bg-plum-dark/60 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="reserve-title"
                className={`lean absolute inset-x-0 bottom-0 md:inset-auto md:left-1/2 md:top-1/2 md:w-[520px] max-h-[92svh] overflow-y-auto bg-paper text-plum-dark shadow-2xl border-t border-plum/20 md:border
                    px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-10
                    transition-[transform,opacity,visibility] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]
                    ${open
                        ? 'visible translate-y-0 md:-translate-x-1/2 md:-translate-y-1/2 opacity-100'
                        : 'invisible translate-y-full md:-translate-x-1/2 md:-translate-y-[45%] md:opacity-0'}`}
            >
                <div className="md:hidden mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-plum/20" aria-hidden="true" />
                <div className="flex items-start justify-between gap-4">
                    <p className="lean-label text-[10px] opacity-60 pt-1">Pre-reserve</p>
                    <button type="button" onClick={onClose} className="lean-label text-[11px] -mr-2 -mt-1 px-2 py-2" tabIndex={open ? 0 : -1}>
                        Close
                    </button>
                </div>

                <div className="flex gap-4 mt-3">
                    {piece.image && <img src={sized(piece.image, 200)} alt="" className="w-16 h-20 object-cover shrink-0 border border-plum/10" />}
                    <div className="min-w-0">
                        {piece.vendor && <p className="lean-label text-[9px] opacity-60">{piece.vendor}</p>}
                        <p id="reserve-title" className="lean-display text-[20px] leading-snug mt-1 line-clamp-2">{piece.title}</p>
                        <p className="text-[13px] mt-1 opacity-75">
                            {[option, piece.price != null ? formatPrice(piece.price, piece.currency) : null].filter(Boolean).join(' · ')}
                        </p>
                    </div>
                </div>

                {done ? (
                    <div role="status" className="mt-7">
                        <p className="lean-display text-[28px] leading-tight">It&rsquo;s pre-reserved.</p>
                        <p className="text-[15px] leading-relaxed mt-3 opacity-85">
                            We&rsquo;ll email you at {email.trim()} as soon as it&rsquo;s yours to buy.
                        </p>
                        <div className="mt-6 flex flex-col sm:flex-row gap-3">
                            <Link to="/profile" className="group lean-btn lean-btn-solid justify-between sm:justify-start py-4 sm:py-[0.8rem]">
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
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            aria-label="Your name"
                            autoComplete="name"
                            className={field}
                        />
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
                                I'd like to receive emails from MUSED about launches, emerging brands, events, and new collections. I can unsubscribe anytime.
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
                            {submitting ? 'Pre-reserving…' : 'Pre-reserve'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
