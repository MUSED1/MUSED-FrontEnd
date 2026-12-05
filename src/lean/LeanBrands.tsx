// lean/LeanBrands.tsx
// For brands: an invitation for emerging labels. The plum opening with the
// labels drifting past, what MUSED gives a brand, how joining works, and the
// enquiry form (POST /api/brand/inquiries: the founders reply by email and
// send the seller sign-up link themselves, so it is never linked here).
import { useState, type FormEvent } from 'react';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { LogoFlow } from './LogoFlow';
import { API_CONFIG } from '../utils/api';
import './lean.css';

const CONTACT_EMAIL = 'info@mused852.com';

const GIVES = [
    {
        n: 'I',
        title: 'New customers',
        body: 'Your pieces in our curated digital wardrobe, in front of people who dress to express, not to blend in.',
    },
    {
        n: 'II',
        title: 'A seat at the table',
        body: 'Curated nights in Hong Kong, New York and London, bringing the people who wear fashion closer to the people who make it.',
    },
    {
        n: 'III',
        title: "A founders' community",
        body: 'Brand founders sharing connections and lifting each other up.',
    },
];

const STEPS = [
    { n: '01', title: 'Tell us about your brand', body: 'What you make, where you are based, what you are hoping for.' },
    { n: '02', title: 'We talk it through', body: 'Jana & Eva reply by email to get to know you and your pieces.' },
    { n: '03', title: 'Your storefront goes live', body: 'Once it feels right, we set you up and your pieces join the wardrobe.' },
];

export function LeanBrands() {
    const toForm = (e: React.MouseEvent) => {
        e.preventDefault();
        document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => document.getElementById('brand-name-field')?.focus({ preventScroll: true }), 650);
    };

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            {/* ── Opening: the invitation, then the labels drifting past ── */}
            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 pt-14 pb-12 md:pt-24 md:pb-20 lean-fade">
                    <p className="lean-label text-[10px] opacity-70">For brands</p>
                    <h1 className="lean-display text-[46px] md:text-[80px] lg:text-[96px] leading-[0.98] mt-4">
                        Emerging brand?
                        <br />
                        Let&rsquo;s talk.
                    </h1>
                    <p className="text-[16px] md:text-[18px] leading-relaxed mt-6 max-w-lg opacity-85 [text-wrap:pretty]">
                        Making something special? We take on a few new labels each season, and give independent designers access to new
                        customers, a community of founders, and opportunities to grow their&nbsp;businesses.
                    </p>
                    <div className="mt-9 flex flex-col sm:flex-row gap-3 max-w-md sm:max-w-none">
                        <a href="#apply" onClick={toForm} className="group lean-btn lean-btn-cream justify-between sm:justify-start py-4 sm:py-[0.8rem]">
                            Apply to join <Arrow />
                        </a>
                        <a href={`mailto:${CONTACT_EMAIL}`} className="group lean-btn lean-btn-line-light justify-between sm:justify-start py-4 sm:py-[0.8rem]">
                            Email us <Arrow />
                        </a>
                    </div>
                </div>

                <div className="border-t border-cream/15 pt-8 md:pt-10 pb-4">
                    <p className="lean-label text-[10px] opacity-60 text-center">In good company</p>
                    <LogoFlow />
                </div>
            </section>

            {/* ── What MUSED gives a brand ── */}
            <section className="mx-auto max-w-[1400px] px-5 md:px-6 py-16 md:py-24">
                <p className="lean-label text-[10px] opacity-60">What we offer</p>
                <h2 className="lean-display text-[38px] md:text-[52px] leading-[1.04] mt-3 max-w-2xl">More than a place to sell.</h2>
                <ul className="mt-10 md:mt-14 grid md:grid-cols-3 md:gap-10 border-t md:border-t-0 border-plum/15">
                    {GIVES.map((g) => (
                        <li key={g.n} className="border-b md:border md:border-plum/15 border-plum/15 py-8 md:p-8">
                            <span className="lean-display text-[20px] opacity-50">{g.n}</span>
                            <h3 className="lean-display text-[28px] md:text-[32px] leading-[1.05] mt-3">{g.title}</h3>
                            <p className="text-[16px] leading-relaxed mt-4 opacity-85 [text-wrap:pretty]">{g.body}</p>
                        </li>
                    ))}
                </ul>
            </section>

            {/* ── How joining works ── */}
            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-16 md:py-24 grid md:grid-cols-12 gap-10 md:gap-12">
                    <div className="md:col-span-4">
                        <p className="lean-label text-[10px] opacity-60">How it works</p>
                        <h2 className="lean-display text-[38px] md:text-[48px] leading-[1.04] mt-3">Three steps, no&nbsp;rush.</h2>
                    </div>
                    <ol className="md:col-span-7 md:col-start-6 border-t border-cream/15">
                        {STEPS.map((s) => (
                            <li key={s.n} className="flex gap-5 py-6 border-b border-cream/15">
                                <span className="lean-label text-[11px] opacity-50 pt-2 w-7 shrink-0">{s.n}</span>
                                <div>
                                    <p className="lean-display text-[24px] md:text-[26px]">{s.title}</p>
                                    <p className="text-[15px] leading-relaxed mt-1 opacity-75">{s.body}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── The enquiry form ── */}
            <section id="apply" className="scroll-mt-[57px]">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-16 md:py-24 grid md:grid-cols-12 gap-10 md:gap-12">
                    <div className="md:col-span-4">
                        <p className="lean-label text-[10px] opacity-60">Apply to join</p>
                        <h2 className="lean-display text-[38px] md:text-[48px] leading-[1.04] mt-3">Tell us about your&nbsp;brand.</h2>
                        <p className="text-[15px] leading-relaxed mt-5 opacity-75">
                            Or email us at{' '}
                            <a href={`mailto:${CONTACT_EMAIL}`} className="lean-underline">
                                {CONTACT_EMAIL}
                            </a>
                        </p>
                    </div>
                    <div className="md:col-span-7 md:col-start-6">
                        <BrandForm />
                    </div>
                </div>
            </section>

            <LeanFooter />
        </div>
    );
}

const FIELD = 'w-full bg-white/60 border border-plum/30 px-4 py-3.5 text-[16px] placeholder:text-plum/40 focus:outline-none focus:border-plum';

function BrandForm() {
    const [brandName, setBrandName] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !message.trim()) {
            setError('Please add your name, email and a few words about your brand.');
            return;
        }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const res = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.brandInquiries}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    brandName: brandName.trim() || undefined,
                    message: message.trim(),
                }),
            });
            let result: { success?: boolean; message?: string } = {};
            try {
                result = await res.json();
            } catch {
                /* non-JSON response */
            }
            if (res.ok && result.success) setSent(true);
            else throw new Error(result.message || 'Could not send your message. Please try again.');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not send your message. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (sent) {
        return (
            <div role="status" className="border border-plum/25 px-6 py-8">
                <p className="lean-display text-[30px] leading-tight">Message sent.</p>
                <p className="text-[16px] leading-relaxed mt-3 opacity-85">
                    Thank you for reaching out. We&rsquo;ll get back to you at {email} soon.
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={submit} noValidate className="space-y-5">
            <label className="block">
                <span className="lean-label text-[10px] opacity-70">Brand name</span>
                <input
                    id="brand-name-field"
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    autoComplete="organization"
                    className={`${FIELD} mt-2`}
                />
            </label>
            <div className="grid sm:grid-cols-2 gap-5">
                <label className="block">
                    <span className="lean-label text-[10px] opacity-70">Your name</span>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={`${FIELD} mt-2`} />
                </label>
                <label className="block">
                    <span className="lean-label text-[10px] opacity-70">Email</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        className={`${FIELD} mt-2`}
                    />
                </label>
            </div>
            <label className="block">
                <span className="lean-label text-[10px] opacity-70">About your brand</span>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    placeholder="What you make, where you're based, what you're hoping for…"
                    className={`${FIELD} mt-2 resize-y`}
                />
            </label>

            {error && (
                <p role="alert" className="text-[14px]">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={submitting}
                className="group lean-btn lean-btn-solid w-full sm:w-auto justify-between sm:justify-start py-4 sm:py-[0.8rem] disabled:opacity-60"
            >
                {submitting ? 'Sending…' : 'Send'} <Arrow />
            </button>
        </form>
    );
}

function Arrow() {
    return (
        <svg width="20" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
            <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}
