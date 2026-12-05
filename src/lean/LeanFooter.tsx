// lean/LeanFooter.tsx
// Four short link columns, then the logo set huge.
import { Link } from 'react-router-dom';
import { MusedLogo } from './MusedLogo';

const COLUMNS = [
    { title: 'Wardrobe', links: [{ to: '/wardrobe', label: 'All pieces' }] },
    { title: 'Meet', links: [{ to: '/events', label: 'Evenings' }, { to: '/events/next', label: 'Request an invite' }] },
    { title: 'Us', links: [{ to: '/about', label: 'About' }, { to: '/partner-with-us', label: 'For brands' }] },
    {
        title: 'Follow',
        links: [
            { href: 'https://www.instagram.com/mused852', label: 'Instagram @mused852' },
            { href: 'mailto:info@mused852.com', label: 'info@mused852.com' },
        ],
    },
];

export function LeanFooter() {
    return (
        <footer className="bg-plum text-cream">
            <div className="grid grid-cols-2 md:grid-cols-4 border-t border-cream/15">
                {COLUMNS.map((col, i) => (
                    <div
                        key={col.title}
                        className={`px-5 md:px-6 py-7 border-cream/15 ${i % 2 === 0 ? 'border-r' : 'md:border-r'} ${
                            i < 2 ? 'border-b md:border-b-0' : ''
                        } ${i === 3 ? 'md:border-r-0' : ''}`}
                    >
                        <p className="lean-label text-[10px] opacity-60 mb-3">{col.title}</p>
                        <ul className="space-y-1.5 text-[14px]">
                            {col.links.map((l) => (
                                <li key={l.label}>
                                    {'to' in l && l.to ? (
                                        <Link to={l.to} className="hover:opacity-70">{l.label}</Link>
                                    ) : (
                                        <a href={(l as { href: string }).href} className="hover:opacity-70" target="_blank" rel="noreferrer">
                                            {l.label}
                                        </a>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <div className="border-t border-cream/15 px-5 md:px-6 pt-6 md:pt-10 pb-5 overflow-hidden">
                <p className="flex justify-center py-2 md:py-4">
                    <MusedLogo className="text-[17vw] md:text-[9vw] xl:text-[8rem]" />
                </p>
                <div className="mt-2 pt-4 border-t border-cream/15 flex flex-wrap justify-between gap-2 text-[12px] opacity-70">
                    <span>A powerhouse for rising brands. Hong Kong, New York, London.</span>
                    <span className="flex gap-4">
                        <Link to="/terms" className="hover:opacity-70">Terms</Link>
                        <Link to="/privacy" className="hover:opacity-70">Privacy</Link>
                    </span>
                </div>
            </div>
        </footer>
    );
}
