// lean/LeanBrands.tsx
// For brands: an invitation for emerging labels. The plum opening with the
// labels drifting past, what MUSED gives a brand, how joining works, and the
// enquiry form (POST /api/brand/inquiries: the founders reply by email and
// send the seller sign-up link themselves, so it is never linked here).
import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { LogoFlow } from './LogoFlow';
import { API_CONFIG } from '../utils/api';
import './lean.css';
import { withMused } from './Mused';

const CONTACT_EMAIL = 'info@mused852.com';

const GIVES = [
    {
        n: 'I',
        title: 'Global reach',
        body: 'Reach new markets and connect with a global community of fashion lovers looking for something special.',
    },
    {
        n: 'II',
        title: 'A seat at the table',
        body: 'Curated events in Hong Kong, New York and London, bringing the people who wear fashion closer to the people who make it.',
    },
    {
        n: 'III',
        title: "A founders' community",
        body: 'A space for independent founders to exchange ideas, share connections, and grow alongside one another.',
    },
];

const STEPS = [
    { n: '01', title: 'Tell us about your brand', body: "What you create, where you're based, and the story behind your brand." },
    { n: '02', title: "Let's explore the possibilities", body: "We'll personally reach out to discuss how MUSED can support your brand and what working together could look like." },
    { n: '03', title: 'Your storefront goes live', body: "We'll get your storefront ready and welcome your pieces into the MUSED wardrobe." },
];

export function LeanBrands() {
    const navigate = useNavigate();
    // Opened from another page of the site: offer a way back to it
    const hasHistory = useLocation().key !== 'default';
    const toForm = (e: React.MouseEvent) => {
        e.preventDefault();
        document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => document.getElementById('brand-name-field')?.focus({ preventScroll: true }), 650);
    };

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            {/* ── Opening: the invitation, then the labels drifting past ── */}
            {/* One screen: intro fills the space, the logos sit at the bottom */}
            <section className="bg-plum-dark text-cream flex flex-col min-h-[calc(100svh-57px)]">
                <div className={`flex-1 flex flex-col w-full mx-auto max-w-[1400px] px-5 md:px-6 pb-7 md:pb-12 ${hasHistory ? 'pt-5 md:pt-8' : 'pt-8 md:pt-14'}`}>
                    {hasHistory && (
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center gap-2 lean-label text-[10px] opacity-70 hover:opacity-100 mb-6 md:mb-10 self-start"
                        >
                            <svg width="18" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true">
                                <path d="M22 4H1M4.5 0.5 1 4l3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
                            </svg>
                            Back
                        </button>
                    )}
                    <div className="lean-fade flex-1 flex flex-col">
                    {/* the words float in the space; the button sits low, in thumb reach (computer keeps them together) */}
                    <div className="my-auto md:mb-0">
                    <p className="lean-label text-[10px] opacity-70">For brands</p>
                    <h1 className="lean-display text-[46px] md:text-[80px] lg:text-[96px] leading-[0.98] mt-3 md:mt-4">
                        Emerging brand?
                        <br />
                        Let&rsquo;s talk.
                    </h1>
                    <p className="text-[16px] md:text-[18px] leading-relaxed mt-5 md:mt-6 max-w-lg opacity-85 [text-wrap:pretty]">
                        Making something special? We take on a few new labels each season, and give independent designers access to new
                        customers, a community of founders, and opportunities to grow their&nbsp;businesses.
                    </p>
                    </div>
                    <div className="mt-7 md:mt-9 md:mb-auto flex flex-col sm:flex-row gap-3 max-w-md sm:max-w-none">
                        <a href="#apply" onClick={toForm} className="group lean-btn lean-btn-cream justify-between sm:justify-start py-4 sm:py-[0.8rem]">
                            Email us <Arrow />
                        </a>
                    </div>
                    </div>
                </div>

                <div className="border-t border-cream/15 pt-6 md:pt-8 pb-3">
                    <p className="lean-label text-[10px] opacity-60 text-center">In good company</p>
                    <LogoFlow />
                </div>
            </section>

            {/* ── What MUSED gives a brand (on computer each section below is the height of How it works) ── */}
            <section className="md:min-h-[486px] flex flex-col justify-center mx-auto max-w-[1400px] px-5 md:px-6 py-11 md:py-16">
                <p className="lean-label text-[10px] opacity-60">What we offer</p>
                <h2 className="lean-display text-[38px] md:text-[48px] leading-[1.04] mt-3 max-w-2xl">More than just a marketplace.</h2>
                <ul className="mt-8 md:mt-10 grid md:grid-cols-3 border-t md:border-t-0 border-plum/15">
                    {GIVES.map((g) => (
                        <li key={g.n} className="border-b md:border-b-0 border-plum/15 py-8 md:py-2 md:px-10 md:border-l md:first:border-l-0 md:first:pl-0 md:last:pr-0">
                            <span className="lean-label text-[11px] opacity-50">{g.n}</span>
                            <h3 className="lean-display text-[24px] md:text-[26px] leading-[1.1] mt-2">{withMused(g.title)}</h3>
                            <p className="text-[15px] leading-relaxed mt-1 opacity-75 [text-wrap:pretty]">{withMused(g.body)}</p>
                        </li>
                    ))}
                </ul>
            </section>

            {/* ── How joining works ── */}
            <section className="bg-plum-dark text-cream md:min-h-[486px] flex flex-col justify-center">
                <div className="w-full mx-auto max-w-[1400px] px-5 md:px-6 py-11 md:py-16 grid md:grid-cols-12 gap-10 md:gap-12">
                    <div className="md:col-span-4">
                        <p className="lean-label text-[10px] opacity-60">How it works</p>
                        <h2 className="lean-display text-[38px] md:text-[48px] leading-[1.04] mt-3">Three steps.</h2>
                    </div>
                    <ol className="md:col-span-7 md:col-start-6 border-t border-cream/15">
                        {STEPS.map((s) => (
                            <li key={s.n} className="flex gap-5 py-6 border-b border-cream/15">
                                <span className="lean-label text-[11px] opacity-50 pt-2 w-7 shrink-0">{s.n}</span>
                                <div>
                                    <p className="lean-display text-[24px] md:text-[26px]">{withMused(s.title)}</p>
                                    <p className="text-[15px] leading-relaxed mt-1 opacity-75">{withMused(s.body)}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── The enquiry form ── */}
            <section id="apply" className="scroll-mt-[57px] md:min-h-[486px] flex flex-col justify-center">
                <div className="w-full mx-auto max-w-[1400px] px-5 md:px-6 py-8 md:py-16 grid md:grid-cols-12 gap-6 md:gap-12">
                    <div className="md:col-span-4">
                        <p className="lean-label text-[10px] opacity-60">Apply to join</p>
                        <h2 className="lean-display text-[38px] md:text-[48px] leading-[1.04] mt-3">Tell us about your&nbsp;brand.</h2>
                        <p className="text-[15px] leading-relaxed mt-3 md:mt-5 opacity-75">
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
        <form onSubmit={submit} noValidate className="space-y-4 md:space-y-5">
            {/* brand, name and email: stacked on phone, one row on computer */}
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
            <label className="block sm:col-span-2 md:col-span-1">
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
                    rows={4}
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
