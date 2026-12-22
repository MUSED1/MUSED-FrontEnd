// lean/LeanLegal.tsx
// One calm layout for the legal pages (Terms, Privacy, Shipping & returns, Waiting list terms):
// a plum opening with the title and date, links between the three pages,
// then numbered sections with a contents list that stays in view on desktop.
// The wording lives in legalContent.ts.
import { Fragment, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { LEGAL, CONTACT_EMAIL, type LegalBlock, type LegalPage } from './legalContent';
import './lean.css';
import { Mused } from './Mused';

const PAGES = [
    { to: '/terms', label: 'Terms' },
    { to: '/privacy', label: 'Privacy' },
    { to: '/shipping-returns', label: 'Shipping & returns' },
    { to: '/waitlist-terms', label: 'Waiting list' },
];

export function LeanLegal({ page }: { page: keyof typeof LEGAL }) {
    const doc: LegalPage = LEGAL[page];

    useEffect(() => {
        document.title = `${doc.title} · MUSED 852`;
        window.scrollTo(0, 0);
        return () => {
            document.title = 'MUSED 852 · A powerhouse for rising brands';
        };
    }, [doc.title]);

    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 pt-8 pb-8 md:pt-14 md:pb-10 lean-fade">
                    <p className="lean-label text-[10px] opacity-70">Legal</p>
                    <h1 className="lean-display text-[40px] md:text-[64px] leading-[1.02] mt-3 max-w-3xl">{doc.title}</h1>
                    <p className="lean-label text-[10px] opacity-60 mt-5">Last updated {doc.updated}</p>
                    <p className="text-[16px] md:text-[17px] leading-relaxed mt-6 max-w-2xl opacity-85 [text-wrap:pretty]">{doc.intro}</p>
                </div>
                <nav aria-label="Legal pages" className="border-t border-cream/15">
                    <div className="mx-auto max-w-[1400px] px-5 md:px-6 flex gap-7">
                        {PAGES.map((p) => (
                            <NavLink
                                key={p.to}
                                to={p.to}
                                className={({ isActive }) =>
                                    `py-4 lean-label text-[10px] border-b-2 transition-colors ${
                                        isActive ? 'border-cream' : 'border-transparent opacity-60 hover:opacity-100'
                                    }`
                                }
                            >
                                {p.label}
                            </NavLink>
                        ))}
                    </div>
                </nav>
            </section>

            <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-12 md:py-14 md:grid md:grid-cols-12 md:gap-12">
                {/* Contents: stays in view on desktop */}
                <aside className="hidden md:block md:col-span-3">
                    <div className="sticky top-[89px]">
                        <p className="lean-label text-[10px] opacity-60">Contents</p>
                        <ol className="mt-4 space-y-2.5">
                            {doc.sections.map((s, i) => (
                                <li key={s.id}>
                                    <a href={`#${s.id}`} className="group flex gap-3 text-[14px] leading-snug opacity-75 hover:opacity-100">
                                        <span className="lean-label text-[9px] pt-[3px] w-5 shrink-0 opacity-60">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="lean-underline">{s.title}</span>
                                    </a>
                                </li>
                            ))}
                        </ol>
                    </div>
                </aside>

                <div className="md:col-span-8 md:col-start-5">
                    {doc.sections.map((s, i) => (
                        <section key={s.id} id={s.id} className="scroll-mt-[80px] border-t border-plum/15 first:border-t-0 first:pt-0 pt-9 pb-9">
                            <p className="lean-label text-[10px] opacity-50">{String(i + 1).padStart(2, '0')}</p>
                            <h2 className="lean-display text-[26px] md:text-[32px] leading-[1.1] mt-2">{s.title}</h2>
                            <div className="mt-4 space-y-4 text-[16px] leading-relaxed opacity-90 max-w-2xl [text-wrap:pretty]">
                                {s.body.map((b, j) => (
                                    <Block key={j} b={b} />
                                ))}
                            </div>
                        </section>
                    ))}

                    <div className="border-t border-plum/15 pt-9">
                        <p className="lean-display text-[22px] md:text-[26px]">Questions?</p>
                        <p className="text-[16px] leading-relaxed mt-2 opacity-85">
                            Write to us at{' '}
                            <a href={`mailto:${CONTACT_EMAIL}`} className="lean-underline">
                                {CONTACT_EMAIL}
                            </a>
                            . We read every message.
                        </p>
                        <Link to="/" className="inline-block lean-label text-[10px] opacity-60 hover:opacity-100 mt-8">
                            Back to <Mused />
                        </Link>
                    </div>
                </div>
            </div>

            <LeanFooter />
        </div>
    );
}

function Block({ b }: { b: LegalBlock }) {
    if (typeof b === 'string') return <p>{withLinks(b)}</p>;
    if ('lead' in b) return <p className="font-medium">{withLinks(b.lead)}</p>;
    return (
        <ul className="space-y-2">
            {b.list.map((item, i) => (
                <li key={i} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-plum/50" />
                    <span>{withLinks(item)}</span>
                </li>
            ))}
        </ul>
    );
}

// Turns the contact email and the names of the other legal pages into links
const LINKS: Record<string, string> = {
    [CONTACT_EMAIL]: `mailto:${CONTACT_EMAIL}`,
    'Privacy Policy': '/privacy',
    'Waiting List Terms': '/waitlist-terms',
    'Terms & Conditions': '/terms',
    'Shipping & Returns': '/shipping-returns',
};
const LINK_RE = new RegExp(`(${Object.keys(LINKS).map((k) => k.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&')).join('|')})`, 'g');

function withLinks(text: string) {
    return text.split(LINK_RE).map((part, i) => {
        const href = LINKS[part];
        if (!href) return <Fragment key={i}>{part}</Fragment>;
        return href.startsWith('mailto:') ? (
            <a key={i} href={href} className="lean-underline">
                {part}
            </a>
        ) : (
            <Link key={i} to={href} className="lean-underline">
                {part}
            </Link>
        );
    });
}
