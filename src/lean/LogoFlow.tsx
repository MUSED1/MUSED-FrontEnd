// lean/LogoFlow.tsx
// The labels on MUSED, as one cream line of logos drifting slowly across.
// Each logo opens that label's own page with its founder's story.
// The list is drawn twice so the loop is seamless; it pauses on hover and
// stands still for visitors who prefer less motion.
import { Link } from 'react-router-dom';
import { BRANDS } from './brands';

const LABELS = BRANDS.filter((b) => b.inFlow && b.logo);

export function LogoFlow() {
    return (
        <div className="lean-flow" aria-label="Labels on MUSED">
            <ul className="lean-flow-track">
                {[0, 1].map((copy) =>
                    LABELS.map((l) => (
                        <li key={`${copy}-${l.name}`} aria-hidden={copy === 1 || undefined}>
                            <Link to={`/labels/${l.slug}`} state={{ back: true }} tabIndex={copy === 1 ? -1 : undefined} className="lean-flow-item">
                                <img src={l.logo!.src} alt={l.name} style={{ '--h': `${l.logo!.h}px` } as React.CSSProperties} loading="lazy" />
                            </Link>
                        </li>
                    )),
                )}
            </ul>
        </div>
    );
}
