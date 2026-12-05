// lean/JoinPopup.tsx
// The waiting-list sign-up as a pop-up: a sheet rising from the bottom on
// phones (in thumb reach), a centred card on desktop. Closes on Escape, the
// Close button or a tap outside.
import { useEffect } from 'react';
import { WaitlistForm } from './WaitlistForm';

export function JoinPopup({ open, onClose }: { open: boolean; onClose: () => void }) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const t = window.setTimeout(() => document.getElementById('popup-email')?.focus({ preventScroll: true }), 350);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prev;
            window.clearTimeout(t);
        };
    }, [open, onClose]);

    return (
        <div className={`fixed inset-0 z-[70] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
            <div
                onClick={onClose}
                className={`absolute inset-0 bg-plum-dark/60 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="join-popup-title"
                className={`lean absolute inset-x-0 bottom-0 md:inset-auto md:left-1/2 md:top-1/2 md:w-[520px] bg-paper text-plum-dark shadow-2xl border-t border-plum/20 md:border
                    px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-10
                    transition-[transform,opacity,visibility] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]
                    ${open
                        ? 'visible translate-y-0 md:-translate-x-1/2 md:-translate-y-1/2 opacity-100'
                        : 'invisible translate-y-full md:-translate-x-1/2 md:-translate-y-[45%] md:opacity-0'}`}
            >
                <div className="md:hidden mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-plum/20" aria-hidden="true" />
                <div className="flex items-start justify-between gap-4">
                    <p className="lean-label text-[10px] opacity-60 pt-1">The waiting list</p>
                    <button type="button" onClick={onClose} className="lean-label text-[11px] -mr-2 -mt-1 px-2 py-2" tabIndex={open ? 0 : -1}>
                        Close
                    </button>
                </div>
                <h2 id="join-popup-title" className="lean-display text-[30px] md:text-[36px] leading-[1.05] mt-2">
                    Be the first to know where we&rsquo;re heading&nbsp;next.
                </h2>
                <div className="mt-6"><WaitlistForm id="popup-email" /></div>
            </div>
        </div>
    );
}
