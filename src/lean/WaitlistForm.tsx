// lean/WaitlistForm.tsx
// The waiting-list sign-up in the lean style: email, consent, Join. Posts to
// the same backend list as /waitlist, so everyone lands in one place.
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { API_CONFIG } from '../utils/api';
import { Mused } from './Mused';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function WaitlistForm({ id = 'waitlist-email', tone = 'light' }: { id?: string; tone?: 'light' | 'dark' }) {
    const [email, setEmail] = useState('');
    const [consent, setConsent] = useState(false);
    const [honeypot, setHoneypot] = useState('');
    const [note, setNote] = useState('');
    const [done, setDone] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const dark = tone === 'dark';

    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const value = email.trim();
        if (!EMAIL_RE.test(value)) return setNote('Please enter a valid email address.');
        if (!consent) return setNote('Please tick the box to join the waitlist.');

        setSubmitting(true);
        setNote('');
        try {
            const res = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.waitlist}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                // Same source as the /waitlist page, so the backend accepts it as before
                body: JSON.stringify({ email: value, consent, website: honeypot, source: 'landing' }),
            });
            let data: { message?: string } = {};
            try {
                data = await res.json();
            } catch {
                /* non-JSON response */
            }
            if (res.ok || res.status === 409) {
                // 409 = already on the list, still good news
                setNote(data.message || "You're on the list. We'll be in touch soon.");
                setDone(true);
                setEmail('');
                setConsent(false);
            } else {
                setNote(data.message || 'Something went wrong. Please try again.');
            }
        } catch {
            setNote('Could not connect. Please check your connection and try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (done) {
        return (
            <div role="status" aria-live="polite" className={`border px-5 py-6 ${dark ? 'border-cream/30' : 'border-plum/25'}`}>
                <p className="lean-display text-[24px] leading-snug">{note}</p>
            </div>
        );
    }

    return (
        <form onSubmit={submit} noValidate>
            <div className="flex gap-2">
                <input
                    id={id}
                    type="email"
                    placeholder="your@email.com"
                    aria-label="Email address"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`min-w-0 flex-1 px-4 py-4 sm:py-[0.8rem] text-[16px] border focus:outline-none ${
                        dark
                            ? 'bg-cream/95 text-plum-dark border-cream placeholder:text-plum/50 focus:bg-cream'
                            : 'bg-white/60 border-plum/30 placeholder:text-plum/45 focus:border-plum'
                    }`}
                />
                {/* Honeypot: hidden from people, bots fill it in */}
                <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="absolute -left-[9999px] w-px h-px opacity-0"
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className={`group lean-btn shrink-0 px-6 disabled:opacity-60 ${dark ? 'lean-btn-line-light' : 'lean-btn-solid'}`}
                >
                    {submitting ? 'Joining…' : 'Join'}
                </button>
            </div>

            <label className="mt-4 flex items-start gap-3 cursor-pointer">
                <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className={`mt-[3px] h-[18px] w-[18px] shrink-0 cursor-pointer ${dark ? 'accent-[#FFF0C8]' : 'accent-[#5B1B3A]'}`}
                />
                <span className="text-[14px] leading-relaxed opacity-85">
                    I'd like to receive emails from <Mused /> about launches, emerging brands, events, and new collections. I can unsubscribe anytime.
                </span>
            </label>

            <p role="status" aria-live="polite" className="min-h-[1.25rem] mt-3 text-[14px]">
                {note}
            </p>

            <p className="text-[12px] mt-1 opacity-60">
                By joining, you acknowledge our{' '}
                <Link to="/waitlist-terms" className="underline underline-offset-2">
                    Waitlist Terms &amp; Privacy Notice
                </Link>
                .
            </p>
        </form>
    );
}
