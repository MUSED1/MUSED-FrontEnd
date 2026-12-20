// lean/saved.ts
// The visitor's own pieces, kept on their device (no account): the pieces
// they liked and the ones they pre-reserved. Shared by every page through
// useSaved(). While the site is a lookbook, pre-reserving replaces the bag.
import { useSyncExternalStore } from 'react';
import { API_CONFIG } from '../utils/api';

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

// Send likes and pre-reserves to the backend (POST /api/interest), so the
// founders can see what people love (backend: routes/interest.js).
// Switched on: the Privacy Policy ("What stays on your device") in
// legalContent.ts must say likes and the email are now sent to MUSED.
export const SEND_INTEREST = true;

const KEYS = { liked: 'mused-liked', reserved: 'mused-reserved' } as const;
const DEVICE_KEY = 'mused-device';
const CONTACT_KEY = 'mused-contact';
// Set once this browser's earlier likes have been sent (see sendExistingLikes)
const SENT_KEY = 'mused-interest-sent';

// While designing locally only: open any page with ?reset to forget this
// browser's pieces and details and see the site as a new visitor.
// Never runs on the live site.
if (typeof window !== 'undefined' && import.meta.env.DEV && new URLSearchParams(window.location.search).has('reset')) {
    for (const k of [KEYS.liked, KEYS.reserved, DEVICE_KEY, CONTACT_KEY, SENT_KEY]) localStorage.removeItem(k);
    const url = new URL(window.location.href);
    url.searchParams.delete('reset');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

function read<T>(key: string): T[] {
    try {
        const raw = localStorage.getItem(key);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list.filter((x) => x && x.handle) : [];
    } catch {
        return [];
    }
}

// Pre-reserving was folded into liking: pieces pre-reserved before are kept
// as liked pieces, so nobody loses anything.
function initial(): SavedState {
    const liked = read<SavedPiece>(KEYS.liked);
    const old = read<ReservedPiece>(KEYS.reserved);
    if (!old.length) return { liked, reserved: [] };
    const merged = [...liked];
    for (const r of old) {
        if (!merged.some((x) => x.handle === r.handle)) {
            const { handle, title, vendor, image, price, currency } = r;
            merged.push({ handle, title, vendor, image, price, currency });
        }
    }
    try {
        localStorage.setItem(KEYS.liked, JSON.stringify(merged));
        localStorage.removeItem(KEYS.reserved);
    } catch {
        /* ignore */
    }
    return { liked: merged, reserved: [] };
}

let state: SavedState = typeof window === 'undefined' ? { liked: [], reserved: [] } : initial();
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

// An anonymous code for this browser, so one person's likes can be grouped
// before we know their email (and joined to their account later)
function deviceId(): string {
    try {
        let id = localStorage.getItem(DEVICE_KEY);
        if (!id) {
            id = crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
            localStorage.setItem(DEVICE_KEY, id);
        }
        return id;
    } catch {
        return 'unknown';
    }
}

type InterestType = 'like' | 'unlike' | 'reserve' | 'unreserve';

// Tell the backend; never blocks or breaks the page if it fails
function sendInterest(type: InterestType, piece: Pick<SavedPiece, 'handle' | 'title' | 'vendor' | 'price' | 'currency'>, option: string | null = null) {
    if (!SEND_INTEREST) return;
    const email = lastContact().email || null;
    const body = JSON.stringify({
        type,
        handle: piece.handle,
        title: piece.title,
        vendor: piece.vendor,
        option,
        price: piece.price,
        currency: piece.currency,
        email,
        deviceId: deviceId(),
        at: new Date().toISOString(),
    });
    fetch(`${API_CONFIG.baseURL}/interest`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(
        () => {},
    );
}

// Likes made before sending was switched on exist only in this browser.
// Send them once, so the founders see them too. Safe to repeat: the backend
// keeps one record per visitor and piece. Only for visitors who have given
// their details (everyone who liked something has, via the like form).
function sendExistingLikes() {
    if (!SEND_INTEREST || typeof window === 'undefined') return;
    try {
        if (localStorage.getItem(SENT_KEY)) return;
        if (state.liked.length && !lastContact().email) return; // wait until we know them
        state.liked.slice(0, 100).forEach((piece) => sendInterest('like', piece));
        localStorage.setItem(SENT_KEY, '1');
    } catch {
        /* storage blocked: try again next visit */
    }
}

export const saved = {
    like(piece: SavedPiece) {
        if (state.liked.some((x) => x.handle === piece.handle)) return;
        set({ liked: [piece, ...state.liked] });
        sendInterest('like', piece);
    },
    toggleLike(piece: SavedPiece) {
        const on = state.liked.some((x) => x.handle === piece.handle);
        set({ liked: on ? state.liked.filter((x) => x.handle !== piece.handle) : [piece, ...state.liked] });
        sendInterest(on ? 'unlike' : 'like', piece);
    },
    reserve(piece: SavedPiece, option: string | null) {
        const others = state.reserved.filter((x) => !(x.handle === piece.handle && x.option === option));
        set({ reserved: [{ ...piece, option, at: new Date().toISOString() }, ...others] });
        sendInterest('reserve', piece, option);
    },
    removeReserved(handle: string, option: string | null) {
        const piece = state.reserved.find((x) => x.handle === handle && x.option === option);
        set({ reserved: state.reserved.filter((x) => !(x.handle === handle && x.option === option)) });
        if (piece) sendInterest('unreserve', piece, option);
    },
};

// The visitor's details: from the "Keep your pieces" card or a pre-reserve,
// so they never type them twice. Kept on this device only.
export interface Contact {
    firstName: string;
    surname: string;
    email: string;
}

function readContact(): Contact {
    try {
        const c = JSON.parse(localStorage.getItem(CONTACT_KEY) || '{}');
        if (c.firstName === undefined && c.name) {
            // Saved before first name and surname were separate
            const [first = '', ...rest] = String(c.name).trim().split(/\s+/);
            return { firstName: first, surname: rest.join(' '), email: c.email || '' };
        }
        return { firstName: c.firstName || '', surname: c.surname || '', email: c.email || '' };
    } catch {
        return { firstName: '', surname: '', email: '' };
    }
}

let contact: Contact = typeof window === 'undefined' ? { firstName: '', surname: '', email: '' } : readContact();
const contactListeners = new Set<() => void>();

export function lastContact(): Contact {
    return contact;
}
export function rememberContact(next: Contact) {
    contact = { firstName: next.firstName.trim(), surname: next.surname.trim(), email: next.email.trim() };
    try {
        localStorage.setItem(CONTACT_KEY, JSON.stringify(contact));
    } catch {
        /* ignore */
    }
    contactListeners.forEach((l) => l());
    sendExistingLikes(); // now that we know them
}
export const fullName = (c: Contact) => `${c.firstName} ${c.surname}`.trim();

// Send this browser's earlier likes once (needs `contact`, defined just above)
sendExistingLikes();

export function useContact(): Contact {
    return useSyncExternalStore(
        (cb) => {
            contactListeners.add(cb);
            return () => contactListeners.delete(cb);
        },
        () => contact,
        () => contact,
    );
}

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Sends the visitor's details and a message to the founders by email (the
// contact form), and adds them to the waiting list if they ticked the box.
// Throws if the message could not be sent.
export async function sendToFounders(c: Contact, message: string, consent: boolean) {
    const res = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.contact}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fullName(c), email: c.email.trim(), message }),
    });
    let result: { success?: boolean; message?: string } = {};
    try {
        result = await res.json();
    } catch {
        /* non-JSON response */
    }
    if (!(res.ok && result.success)) throw new Error(result.message || 'Something went wrong. Please try again.');
    if (consent) {
        // Same list as the waiting-list form; a failure here should not undo the rest
        fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.waitlist}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email: c.email.trim(), consent: true, website: '', source: 'landing' }),
        }).catch(() => {});
    }
}

// ── Tapping a heart ──
// The first time, a form asks for first name, surname and email (LikePopup);
// once we know them, a heart simply likes the piece.
export interface LikeAsk {
    piece: SavedPiece;
    option: string | null;
}
let likeAsk: LikeAsk | null = null;
const askListeners = new Set<() => void>();
const setAsk = (next: LikeAsk | null) => {
    likeAsk = next;
    askListeners.forEach((l) => l());
};

export function askToLike(piece: SavedPiece, option: string | null = null) {
    if (contact.email) return saved.like(piece);
    setAsk({ piece, option });
}
export const closeLikeAsk = () => setAsk(null);
export function useLikeAsk(): LikeAsk | null {
    return useSyncExternalStore(
        (cb) => {
            askListeners.add(cb);
            return () => askListeners.delete(cb);
        },
        () => likeAsk,
        () => likeAsk,
    );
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