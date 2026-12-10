// lean/KeepPiecesCard.tsx
// "Keep your pieces" on the profile: first name, surname and email, once.
// The founders get an email (contact form) with who they are and the pieces
// they liked; the waiting list too if the box is ticked.
// The details stay on this device, so the card then disappears and the
// profile greets them by name. No password: real sign-in comes at launch.
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EMAIL_RE, rememberContact, sendToFounders, type SavedPiece } from './saved';
import { formatPrice } from './shopData';
import { Mused } from './Mused';

function pieceLine(p: SavedPiece) {
    const bits = [p.title + (p.vendor ? ` by ${p.vendor}` : ''), p.price != null ? formatPrice(p.price, p.currency) : null];
    return `- ${bits.filter(Boolean).join(' · ')}\n  ${window.location.origin}/wardrobe/${p.handle}`;
}

export function KeepPiecesCard({ liked }: { liked: SavedPiece[] }) {
    const [firstName, setFirstName] = useState('');
    const [surname, setSurname] = useState('');
    const [email, setEmail] = useState('');
    const [consent, setConsent] = useState(false);
    const [note, setNote] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!firstName.trim() || !surname.trim()) return setNote('Please add your first name and surname.');
        if (!EMAIL_RE.test(email.trim())) return setNote('Please enter a valid email address.');

        setSubmitting(true);
        setNote('');
        const message = [
            'Keep your pieces: a new member of the lookbook.',
            '',
            `Liked (${liked.length})`,
            ...(liked.length ? liked.map(pieceLine) : ['- none yet']),
        ].join('\n');
        try {
            const contact = { firstName, surname, email };
            await sendToFounders(contact, message, consent);
            rememberContact(contact);
        } catch (err) {
            setNote(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
            setSubmitting(false);
        }
    };

    const field = 'w-full min-w-0 bg-white/60 border border-plum/30 px-4 py-3.5 text-[16px] placeholder:text-plum/40 focus:outline-none focus:border-plum';

    return (
        <section className="mx-auto max-w-[1400px] px-5 md:px-6 pt-8 md:pt-9">
            <div className="border border-plum/20 bg-white/40 p-6 md:p-10 md:grid md:grid-cols-12 md:gap-10">
                <div className="md:col-span-5">
                    <p className="lean-label text-[10px] opacity-60">Keep your pieces</p>
                    <h2 className="lean-display text-[28px] md:text-[36px] leading-[1.05] mt-2">Don&rsquo;t lose what you love.</h2>
                    <p className="text-[15px] leading-relaxed mt-3 opacity-85 [text-wrap:pretty]">
                        Leave your details and we&rsquo;ll email you first when your pieces are ready to buy.
                    </p>
                </div>
                <form onSubmit={submit} noValidate className="md:col-span-7 mt-6 md:mt-0 space-y-4">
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
                    <button type="submit" disabled={submitting} className="group lean-btn lean-btn-solid w-full justify-center py-4 disabled:opacity-60">
                        {submitting ? 'Keeping…' : 'Keep my pieces'}
                    </button>
                    <p className="text-[12px] opacity-60">
                        By continuing, you agree to our{' '}
                        <Link to="/terms" className="underline underline-offset-2">
                            Terms
                        </Link>{' '}
                        and{' '}
                        <Link to="/privacy" className="underline underline-offset-2">
                            Privacy Policy
                        </Link>
                        .
                    </p>
                </form>
            </div>
        </section>
    );
}
