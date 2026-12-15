// lean/dinners.ts
// The past MUSED dinners, newest first: shown as cards on /events and as a
// photo gallery on each dinner's own page (LeanDinner.tsx).
// Photos: the first dinner's are in /public/dinnerimages and the sixth's in
// /public/dinners/sixth (1800px, with 700px copies in its thumbs/ folder, and
// its clips, 960px and at most 8 seconds, in film/); the
// others come from the backend image library (GET /api/images), picked by
// upload date.
import { useEffect, useState } from 'react';

// Cloudinary resizes on request
export const cld = (url: string, w: number) =>
    url.includes('/upload/') ? url.replace('/upload/', `/upload/w_${w},q_auto,f_auto/`) : url;

// Local photos under /dinners/<name>/ have a small copy in /dinners/<name>/thumbs/
export const localThumb = (url: string) => (url.startsWith('/dinners/') ? url.replace(/\/([^/]+)$/, '/thumbs/$1') : url);

export interface Dinner {
    n: string;
    ordinal: string;
    title: string;
    /** The evening's own name, shown on its gallery page */
    name: string;
    place: string;
    year: string;
    note: string;
    image: string;
    to: string;
    photos: { local: string[] } | { from?: string; until: string };
    /** Short clips of the evening, shown above the photos */
    film?: Clip[];
}

export interface Clip {
    src: string;
    poster: string;
    portrait: boolean;
}

// One letter per clip, in the order they were filmed: p = portrait, l = landscape
const clips = (dir: string, shapes: string): Clip[] =>
    [...shapes].map((c, i) => ({ src: `${dir}/sf${i + 1}.mp4`, poster: `${dir}/sf${i + 1}.jpg`, portrait: c === 'p' }));

export const DINNERS: Dinner[] = [
    {
        n: 'VI',
        ordinal: 'sixth',
        title: 'Sixth Dinner',
        name: 'Sixth Dinner',
        place: 'London',
        year: '2026',
        note: 'The one in Chinatown, where we launched in London',
        image: '/dinners/sixth/sd1.jpg',
        to: '/sixth-dinner',
        photos: { local: Array.from({ length: 114 }, (_, i) => `/dinners/sixth/sd${i + 1}.jpg`) },
        // Filmed by Harland Cossons
        film: clips('/dinners/sixth/film', 'pplppppppplppllpppppllpplllllllllllllllllppllllllllpllplllllllllllpplplplppppppl'),
    },
    {
        n: 'V',
        ordinal: 'fifth',
        title: 'Fifth Dinner',
        name: 'Mused in the Far East',
        place: 'Hong Kong',
        year: '2026',
        note: 'The one where east met west',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1782104109/WhatsApp_Image_2026-06-21_at_10.05.50_PM_1_gdfqvo.jpg',
        to: '/fifth-dinner',
        photos: { from: '2026-06-19T00:00:00Z', until: '2026-06-26T00:00:00Z' },
    },
    {
        n: 'IV',
        ordinal: 'fourth',
        title: 'Fourth Dinner',
        name: 'Quick Eternity',
        place: 'New York',
        year: '2026',
        note: 'The one where we celebrated our biggest milestone yet',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1777850352/mused-clothing/ugb3kphrjxuzr9kd5gpp.jpg',
        to: '/fourth-dinner',
        photos: { from: '2026-04-02T00:00:00Z', until: '2026-06-01T00:00:00Z' },
    },
    {
        n: 'III',
        ordinal: 'third',
        title: 'Third Dinner',
        name: 'Third Dinner',
        place: 'Hong Kong',
        year: '2025',
        note: 'The one in the former Victoria Prison',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1774682644/WhatsApp_Image_2026-03-28_at_12.37.30_AM_ow9yhs.jpg',
        to: '/third-dinner',
        photos: { from: '2026-03-20T00:00:00Z', until: '2026-04-01T00:00:00Z' },
    },
    {
        n: 'II',
        ordinal: 'second',
        title: 'Second Dinner',
        name: 'Second Dinner',
        place: 'Hong Kong',
        year: '2025',
        note: 'The one where we opened MUSED to everyone',
        image: 'https://res.cloudinary.com/dapfjngt2/image/upload/v1774682835/WhatsApp_Image_2026-03-28_at_12.37.31_AM_1_tyuldc.jpg',
        to: '/second-dinner',
        photos: { until: '2026-03-20T00:00:00Z' },
    },
    {
        n: 'I',
        ordinal: 'first',
        title: 'First Dinner',
        name: 'First Dinner',
        place: 'Hong Kong',
        year: '2024',
        note: 'The first table. The one where it all started.',
        image: '/dinnerimages/fd1.jpeg',
        to: '/first-dinner',
        photos: { local: Array.from({ length: 56 }, (_, i) => `/dinnerimages/fd${i + 1}.jpeg`) },
    },
];

// ── Photos from the backend library, fetched once and shared by every dinner ──

const API = 'https://mused-backend.onrender.com/api/images';
interface LibraryImage {
    _id: string;
    cloudinaryUrl: string;
    createdAt: string;
}
let library: Promise<LibraryImage[]> | null = null;

function loadLibrary(): Promise<LibraryImage[]> {
    if (!library) {
        library = (async () => {
            const all: LibraryImage[] = [];
            for (let page = 1; page < 50; page++) {
                const res = await fetch(`${API}?page=${page}&limit=100`);
                if (!res.ok) throw new Error(`Error ${res.status}`);
                const json = await res.json();
                if (!json.success) throw new Error(json.message || 'Could not load the photos');
                const data: LibraryImage[] = json.data || [];
                all.push(...data);
                const totalPages = json.pagination?.totalPages ?? 1;
                if (page >= totalPages || data.length < 100) break;
            }
            // Oldest first, as the evening unfolded
            return all.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        })();
        library.catch(() => {
            library = null; // let "Try again" fetch afresh
        });
    }
    return library;
}

export type PhotosState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; urls: string[] };

export function useDinnerPhotos(d: Dinner, attempt = 0): PhotosState {
    const [state, setState] = useState<PhotosState>(() =>
        'local' in d.photos ? { status: 'ready', urls: d.photos.local } : { status: 'loading' },
    );

    useEffect(() => {
        const photos = d.photos;
        if ('local' in photos) {
            setState({ status: 'ready', urls: photos.local });
            return;
        }
        let live = true;
        setState({ status: 'loading' });
        loadLibrary()
            .then((all) => {
                if (!live) return;
                const from = photos.from ? new Date(photos.from).getTime() : -Infinity;
                const until = new Date(photos.until).getTime();
                const urls = all
                    .filter((img) => {
                        const t = new Date(img.createdAt).getTime();
                        return t >= from && t < until && img.cloudinaryUrl;
                    })
                    .map((img) => img.cloudinaryUrl);
                setState({ status: 'ready', urls });
            })
            .catch(() => live && setState({ status: 'error' }));
        return () => {
            live = false;
        };
    }, [d, attempt]);

    return state;
}
