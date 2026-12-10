// lean/ReadingProgress.tsx
// A slim vertical line, fixed halfway down the right edge, with a dot that
// travels down it as you read: it shows how far into the page you are.
// Purely visual (aria-hidden); hidden when the page doesn't scroll.
import { useEffect, useRef, useState } from 'react';

export function ReadingProgress({ className = 'text-cream' }: { className?: string }) {
    const [progress, setProgress] = useState(0);
    const [scrollable, setScrollable] = useState(false);
    const frame = useRef(0);

    useEffect(() => {
        const update = () => {
            frame.current = 0;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            setScrollable(max > 40);
            setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
        };
        const onScroll = () => {
            if (!frame.current) frame.current = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            cancelAnimationFrame(frame.current);
        };
    }, []);

    if (!scrollable) return null;

    return (
        <div aria-hidden="true" className={`pointer-events-none fixed right-2 md:right-6 top-1/2 -translate-y-1/2 z-20 h-[34vh] md:h-[40vh] w-[7px] ${className}`}>
            {/* the track */}
            <div className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-px bg-current opacity-25" />
            {/* what has been read */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-px bg-current opacity-80" style={{ height: `${progress * 100}%` }} />
            {/* where you are */}
            <div
                className="absolute left-0 h-[7px] w-[7px] rounded-full bg-current -translate-y-1/2"
                style={{ top: `${progress * 100}%` }}
            />
        </div>
    );
}
