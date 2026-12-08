// lean/HeartButton.tsx
// Like / unlike a piece. A fine-line heart that fills in plum when liked.
// The first like asks for the visitor's details (see askToLike).
import { askToLike, saved, useSaved, type SavedPiece } from './saved';

export function HeartButton({ piece, className = '', size = 20 }: { piece: SavedPiece; className?: string; size?: number }) {
    const { isLiked } = useSaved();
    const on = isLiked(piece.handle);
    return (
        <button
            type="button"
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (on) saved.toggleLike(piece);
                else askToLike(piece);
            }}
            aria-pressed={on}
            aria-label={on ? `Unlike ${piece.title}` : `Like ${piece.title}`}
            className={`inline-flex items-center justify-center transition-transform active:scale-90 ${className}`}
        >
            <HeartIcon filled={on} size={size} />
        </button>
    );
}

export function HeartIcon({ filled = false, size = 20 }: { filled?: boolean; size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3.1 1.6-1.9 3.1-3.1 5.2-3.1 3.5 0 5.4 3.5 4.1 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"
                fill={filled ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
        </svg>
    );
}
