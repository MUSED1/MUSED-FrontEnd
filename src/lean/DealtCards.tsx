// lean/DealtCards.tsx
// Three cream invitation cards with an art-deco hairline border. They arrive
// face down (plum backs with the MUSED mark) and flip over as you scroll to
// them. On larger screens they start stacked as a deck, are dealt out side
// by side, then turn over one after another. CSS transitions only; visitors
// who prefer less motion just see the faces.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MusedLogo } from './MusedLogo';

export interface DealtCard {
    n: string;
    title: string;
    note: string;
    to: string;
    cta: string;
}

// True once the element has been half on screen (and stays true)
function useSeen<T extends Element>(threshold: number) {
    const ref = useRef<T>(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (!('IntersectionObserver' in window)) {
            setSeen(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setSeen(true);
                    io.disconnect();
                }
            },
            { threshold },
        );
        io.observe(el);
        return () => io.disconnect();
    }, [threshold]);
    return [ref, seen] as const;
}

export function DealtCards({ cards }: { cards: DealtCard[] }) {
    const [ref, dealt] = useSeen<HTMLOListElement>(0.35);

    return (
        <ol ref={ref} className={`lean-deck ${dealt ? 'is-dealt' : ''}`}>
            {cards.map((c, i) => (
                <FlipCard key={c.n} card={c} i={i} total={cards.length} />
            ))}
        </ol>
    );
}

function FlipCard({ card: c, i, total }: { card: DealtCard; i: number; total: number }) {
    const [ref, seen] = useSeen<HTMLLIElement>(0.55);

    return (
        <li ref={ref} className={`lean-card ${seen ? 'is-flipped' : ''}`} style={{ '--i': i, '--n': total } as React.CSSProperties}>
            <div className="lean-card-inner">
                <Link to={c.to} className="group lean-card-face">
                    <DecoFan className="hidden md:block shrink-0 mx-auto w-14 opacity-80" />
                    <span className="lean-label text-[10px] md:mt-5 opacity-60">{c.n}</span>
                    <span className="lean-display text-[27px] md:text-[34px] leading-[1.05] mt-1 md:mt-2">{c.title}</span>
                    <span className="text-[14px] leading-snug md:leading-relaxed mt-1.5 md:mt-3 opacity-80 max-w-[18rem] md:max-w-[16rem] [text-wrap:balance]">{c.note}</span>
                    <span className="mt-auto pt-3 md:pt-8 inline-flex items-center gap-2 lean-display text-[16px]">
                        <span className="lean-underline">{c.cta}</span>
                        <svg width="20" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
                            <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
                        </svg>
                    </span>
                    <DecoFan className="hidden md:block shrink-0 mx-auto w-8 mt-6 opacity-50" />
                </Link>
                <div className="lean-card-back" aria-hidden="true">
                    <DecoFan className="w-10 md:w-16 opacity-70" />
                    <MusedLogo className="text-[34px] md:text-[46px] mt-3 md:mt-6" label="" />
                    <span className="lean-label text-[9px] mt-3 md:mt-6 opacity-60">{c.n}</span>
                </div>
            </div>
        </li>
    );
}

// A folding hand fan in hairline: pleats spread from a rivet at the base,
// a scalloped top edge, and every other pleat lightly shaded
function DecoFan({ className = '' }: { className?: string }) {
    const cx = 28;
    const cy = 30;
    const n = 10;
    const outer = 25;
    const inner = 8;
    const start = (162 * Math.PI) / 180;
    const end = (18 * Math.PI) / 180;
    const at = (a: number, r: number) => [cx + Math.cos(a) * r, cy - Math.sin(a) * r] as const;
    const f = (v: number) => v.toFixed(2);
    const angles = Array.from({ length: n + 1 }, (_, k) => start - ((start - end) * k) / n);

    const pleats = angles.slice(0, -1).map((a0, k) => {
        const a1 = angles[k + 1];
        const mid = (a0 + a1) / 2;
        const [x0, y0] = at(a0, outer);
        const [x1, y1] = at(a1, outer);
        const [qx, qy] = at(mid, outer + 2.6);
        const [i0x, i0y] = at(a0, inner);
        const [i1x, i1y] = at(a1, inner);
        return {
            edge: `M${f(x0)} ${f(y0)}Q${f(qx)} ${f(qy)} ${f(x1)} ${f(y1)}`,
            leaf: `M${f(i0x)} ${f(i0y)}L${f(x0)} ${f(y0)}Q${f(qx)} ${f(qy)} ${f(x1)} ${f(y1)}L${f(i1x)} ${f(i1y)}Z`,
            shade: k % 2 === 1,
        };
    });

    return (
        <svg viewBox="0 0 56 34" fill="none" aria-hidden="true" className={className}>
            {pleats.map((p, k) => (
                <path key={`l${k}`} d={p.leaf} fill={p.shade ? 'currentColor' : 'none'} fillOpacity={p.shade ? 0.14 : undefined} />
            ))}
            {angles.map((a, k) => {
                const [x, y] = at(a, outer);
                return <line key={`r${k}`} x1={cx} y1={cy} x2={f(x)} y2={f(y)} stroke="currentColor" strokeWidth="0.6" />;
            })}
            {pleats.map((p, k) => (
                <path key={`e${k}`} d={p.edge} stroke="currentColor" strokeWidth="0.7" />
            ))}
            <path d={`M${f(at(start, inner)[0])} ${f(at(start, inner)[1])}A${inner} ${inner} 0 0 1 ${f(at(end, inner)[0])} ${f(at(end, inner)[1])}`} stroke="currentColor" strokeWidth="0.6" />
            <path d={`M${cx - 1.4} ${cy + 0.6}L${cx} ${cy + 3.4}L${cx + 1.4} ${cy + 0.6}`} stroke="currentColor" strokeWidth="0.7" />
            <circle cx={cx} cy={cy} r="1.5" fill="currentColor" />
        </svg>
    );
}
