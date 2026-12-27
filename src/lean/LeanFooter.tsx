// lean/LeanFooter.tsx
// Four short link columns, then the logo, kept modest.
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { MusedLogo } from './MusedLogo';
import { JoinPopup } from './JoinPopup';
import { openCookieSettings } from './consent';

const COLUMNS = [
    { title: 'Wardrobe', links: [{ to: '/wardrobe', label: 'All pieces' }, { to: '/labels', label: 'The labels' }] },
    { title: 'Meet', links: [{ to: '/events', label: 'Evenings' }, { join: true, label: 'Request an invite' }] },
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
    const [joinOpen, setJoinOpen] = useState(false);
    const closeJoin = useCallback(() => setJoinOpen(false), []);
    return (
        <footer className="bg-plum text-cream">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-5 py-6 md:py-8 border-t border-cream/15">
                {COLUMNS.map((col) => (
                    <div key={col.title} className="px-5 md:px-6">
                        <p className="lean-label text-[10px] opacity-60 mb-2">{col.title}</p>
                        <ul className="space-y-1 text-[14px]">
                            {col.links.map((l) => (
                                <li key={l.label}>
                                    {'join' in l ? (
                                        <button type="button" onClick={() => setJoinOpen(true)} className="hover:opacity-70 text-left">
                                            {l.label}
                                        </button>
                                    ) : 'to' in l && l.to ? (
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
            <div className="border-t border-cream/15 px-5 md:px-6 pt-5 md:pt-6 pb-5 overflow-hidden">
                <p className="flex justify-center">
                    <MusedLogo className="text-[32px] md:text-[40px]" />
                </p>
                <div className="mt-3 flex flex-col items-center text-center gap-2 text-[12px] opacity-70">
                    <span>A powerhouse for rising brands. Hong Kong, New York, London.</span>
                    <span className="flex gap-4">
                        <Link to="/terms" className="hover:opacity-70">Terms</Link>
                        <Link to="/privacy" className="hover:opacity-70">Privacy</Link>
                        <Link to="/shipping-returns" className="hover:opacity-70">Shipping & returns</Link>
                        <button type="button" onClick={openCookieSettings} className="hover:opacity-70">Cookie settings</button>
                    </span>
                </div>
            </div>
            <JoinPopup open={joinOpen} onClose={closeJoin} />
        </footer>
    );
}