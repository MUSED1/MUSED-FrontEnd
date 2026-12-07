// lean/saved.ts
// The visitor's own pieces, kept on their device (no account): the pieces
// they liked and the ones they pre-reserved. Shared by every page through
// useSaved(). While the site is a lookbook, pre-reserving replaces the bag.
import { useSyncExternalStore } from 'react';

// Lookbook phase: no buying yet, "Pre-reserve" instead of "Add to bag".
// Set to false at launch to bring the bag and checkout back.
export const LOOKBOOK = true;

export interface SavedPiece {
    handle: string;
    title: string;
    vendor: string | null;
    image: string | null;
    price: number | null;
    currency: string;
}

export interface ReservedPiece extends SavedPiece {
    option: string | null;
    at: string;
}

interface SavedState {
    liked: SavedPiece[];
    reserved: ReservedPiece[];
}

const KEYS = { liked: 'mused-liked', reserved: 'mused-reserved' } as const;
const CONTACT_KEY = 'mused-contact';

function read<T>(key: string): T[] {
    try {
        const raw = localStorage.getItem(key);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list.filter((x) => x && x.handle) : [];
    } catch {
        return [];
    }
}

let state: SavedState =
    typeof window === 'undefined'
        ? { liked: [], reserved: [] }
        : { liked: read<SavedPiece>(KEYS.liked), reserved: read<ReservedPiece>(KEYS.reserved) };
const listeners = new Set<() => void>();

function set(next: Partial<SavedState>) {
    state = { ...state, ...next };
    for (const k of Object.keys(next) as (keyof SavedState)[]) {
        try {
            localStorage.setItem(KEYS[k], JSON.stringify(state[k]));
        } catch {
            /* private mode: still works for this visit */
        }
    }
    listeners.forEach((l) => l());
}

// Another tab changed the list
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
        if (e.key === KEYS.liked) set({ liked: read(KEYS.liked) });
        if (e.key === KEYS.reserved) set({ reserved: read(KEYS.reserved) });
    });
}

export const saved = {
    toggleLike(piece: SavedPiece) {
        const on = state.liked.some((x) => x.handle === piece.handle);
        set({ liked: on ? state.liked.filter((x) => x.handle !== piece.handle) : [piece, ...state.liked] });
    },
    reserve(piece: SavedPiece, option: string | null) {
        const others = state.reserved.filter((x) => !(x.handle === piece.handle && x.option === option));
        set({ reserved: [{ ...piece, option, at: new Date().toISOString() }, ...others] });
    },
    removeReserved(handle: string, option: string | null) {
        set({ reserved: state.reserved.filter((x) => !(x.handle === handle && x.option === option)) });
    },
};

// Name and email from the last pre-reserve, so the next one is one tap
export function lastContact(): { name: string; email: string } {
    try {
        const c = JSON.parse(localStorage.getItem(CONTACT_KEY) || '{}');
        return { name: c.name || '', email: c.email || '' };
    } catch {
        return { name: '', email: '' };
    }
}
export function rememberContact(name: string, email: string) {
    try {
        localStorage.setItem(CONTACT_KEY, JSON.stringify({ name, email }));
    } catch {
        /* ignore */
    }
}

const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

export function useSaved() {
    const s = useSyncExternalStore(subscribe, () => state, () => state);
    return {
        ...s,
        isLiked: (handle: string) => s.liked.some((x) => x.handle === handle),
        isReserved: (handle: string) => s.reserved.some((x) => x.handle === handle),
        count: new Set([...s.liked, ...s.reserved].map((x) => x.handle)).size,
    };
}
