// lean/brandStories.ts
// The story of each label, shown under "More from …" on its product pages.
// Key = the brand name exactly as Shopify spells it (the product's vendor).
// Founder photos go in /public/brands/ and are referenced as '/brands/name.jpg'.
// A label with no entry here simply shows no story.

export type BrandStory = {
    /** One string per paragraph, pasted as written */
    story: string[];
    /** e.g. 'Maela, founder' (optional) */
    founder?: string;
    /** e.g. '/brands/maela-co.jpg' (optional) */
    photo?: string;
};

export const BRAND_STORIES: Record<string, BrandStory> = {
    // 'Maela Co.': {
    //     story: ['First paragraph…', 'Second paragraph…'],
    //     founder: 'Name, founder',
    //     photo: '/brands/maela-co.jpg',
    // },
};

// While designing locally, show a sample so the layout can be seen.
// Never shown on the live site.
const SAMPLE: BrandStory = {
    story: [
        'Sample text. The story of the label goes here, as the founder would tell it: where it began, what they make and why.',
        'A second paragraph, to see how longer stories sit on the page.',
    ],
    founder: 'Founder name, founder',
    photo: '/t1.jpg',
};

export function brandStory(vendor?: string | null): BrandStory | null {
    if (!vendor) return null;
    return BRAND_STORIES[vendor] ?? (import.meta.env.DEV ? SAMPLE : null);
}
