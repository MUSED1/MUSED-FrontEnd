// lean/bag.ts
// The shopping bag: a small store kept in localStorage so it survives a
// refresh, shared by every page through useBag(). It also tracks whether the
// bag drawer is open, so "Add to bag" can open it.
import { useSyncExternalStore } from 'react';
import { variantPrices } from './shopData';

export interface BagLine {
    variantId: string;
    handle: string;
    title: string;
    vendor: string | null;
    variantTitle: string | null;
    price: number;
    currency: string;
    image: string | null;
    quantity: number;
}

interface BagState {
    lines: BagLine[];
    open: boolean;
}

const KEY = 'mused-bag';
const MAX_QTY = 10;

function read(): BagLine[] {
    try {
        const raw = localStorage.getItem(KEY);
        const lines = raw ? (JSON.parse(raw) as BagLine[]) : [];
        return Array.isArray(lines) ? lines.filter((l) => l && l.variantId && l.quantity > 0) : [];
    } catch {
        return [];
    }
}

let state: BagState = { lines: typeof window === 'undefined' ? [] : read(), open: false };
const listeners = new Set<() => void>();

function set(next: Partial<BagState>) {
    state = { ...state, ...next };
    if (next.lines) {
        try {
            localStorage.setItem(KEY, JSON.stringify(state.lines));
        } catch {
            /* private mode: the bag still works for this visit */
        }
    }
    listeners.forEach((l) => l());
}

// Another tab changed the bag
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
        if (e.key === KEY) set({ lines: read() });
    });
}

export const bag = {
    add(line: Omit<BagLine, 'quantity'>, quantity = 1) {
        const existing = state.lines.find((l) => l.variantId === line.variantId);
        const lines = existing
            ? state.lines.map((l) => (l === existing ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l))
            : [...state.lines, { ...line, quantity }];
        set({ lines, open: true });
    },
    setQuantity(variantId: string, quantity: number) {
        const lines =
            quantity <= 0
                ? state.lines.filter((l) => l.variantId !== variantId)
                : state.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l));
        set({ lines });
    },
    remove(variantId: string) {
        set({ lines: state.lines.filter((l) => l.variantId !== variantId) });
    },
    open() {
        set({ open: true });
    },
    close() {
        set({ open: false });
    },
    /** Swap every line's price for the one Shopify charges in that country */
    async reprice(country: string) {
        const ids = state.lines.map((l) => l.variantId);
        if (!ids.length) return;
        try {
            const prices = await variantPrices(ids, country);
            if (!prices.size) return;
            const lines = state.lines.map((l) => {
                const p = prices.get(l.variantId);
                return p && (p.price !== l.price || p.currency !== l.currency) ? { ...l, ...p } : l;
            });
            if (lines.some((l, i) => l !== state.lines[i])) set({ lines });
        } catch {
            /* keep the prices we have; checkout shows the final ones */
        }
    },
};

const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

export function useBag() {
    const s = useSyncExternalStore(subscribe, () => state, () => state);
    const count = s.lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = s.lines.reduce((n, l) => n + l.price * l.quantity, 0);
    const currency = s.lines[0]?.currency ?? 'USD';
    return { ...s, count, subtotal, currency };
}
