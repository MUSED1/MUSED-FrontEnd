// lean/LogoFlow.tsx
// The labels on MUSED, as one cream line of logos drifting slowly across.
// The list is drawn twice so the loop is seamless; it pauses on hover and
// stands still for visitors who prefer less motion.
import { Link } from 'react-router-dom';

interface Label {
    name: string;
    src: string;
    /** Logo height in px on desktop, set by eye so each one carries the same weight */
    h: number;
    /** The label's vendor name in Shopify, when its pieces are in the wardrobe */
    vendor?: string;
}

const LABELS: Label[] = [
    { name: 'SESSA', src: '/brands/sessa.png', h: 44, vendor: 'SESSA' },
    { name: 'Belted Collective', src: '/brands/belted-collective.png', h: 78, vendor: 'Belted Collective' },
    { name: 'YASOLI', src: '/brands/yasoli.png', h: 30, vendor: 'YASOLI' },
    { name: 'Kimoncho', src: '/brands/kimoncho.png', h: 36 },
    { name: 'RIIDE', src: '/brands/riide.png', h: 38 },
    { name: 'Seamone Paris', src: '/brands/seamone-paris.png', h: 50 },
];

export function LogoFlow() {
    return (
        <div className="lean-flow" aria-label="Labels on MUSED">
            <ul className="lean-flow-track">
                {[0, 1].map((copy) =>
                    LABELS.map((l) => (
                        <li key={`${copy}-${l.name}`} aria-hidden={copy === 1 || undefined}>
                            <Link to={l.vendor ? `/wardrobe?label=${encodeURIComponent(l.vendor)}` : '/wardrobe'} tabIndex={copy === 1 ? -1 : undefined} className="lean-flow-item">
                                <img src={l.src} alt={l.name} style={{ '--h': `${l.h}px` } as React.CSSProperties} loading="lazy" />
                            </Link>
                        </li>
                    )),
                )}
            </ul>
        </div>
    );
}
