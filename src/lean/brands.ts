// lean/brands.ts
// Every label on MUSED in one place: its name, logo, and the founder's story.
// Each label has its own page at /labels/<slug> (LeanLabel.tsx), reached by
// tapping its logo in "The labels" or its name on a piece. Not in the menu.
//
// To add a story: fill in `story` (one string per paragraph, pasted as
// written), `founder` (e.g. 'Maela, founder') and `photo` (put the image in
// /public/brands/ and write '/brands/name.jpg').
// A paragraph starting with "The MUSED take:" is shown set apart, as our note.
// `vendor` must match the brand name exactly as Shopify spells it.

export interface Brand {
    slug: string;
    name: string;
    /** The brand name exactly as Shopify spells it (the product's vendor) */
    vendor: string;
    /** Cream logo for plum backgrounds, and its height in px on desktop (set by eye) */
    logo?: { src: string; h: number };
    story?: string[];
    /** Heading above the story; "Meet the founder" when not set */
    heading?: string;
    founder?: string;
    photo?: string;
    /** A separate, ready-cropped photo for the tile on "The labels" */
    /** Where the photo sits in its frame on the label's page, e.g. '50% 80%' to keep a face low in the picture in view; '50% 30%' when not set */
    photoPosition?: string;
    tilePhoto?: string;
    /** Where the photo sits in its tile on "The labels", e.g. '50% 100%' to show its lower part */
    tilePosition?: string;
    /** Logos only show in "The labels" when this is true */
    inFlow?: boolean;
}

export const BRANDS: Brand[] = [
    {
        slug: 'riide',
        name: 'RIIDE',
        vendor: 'RIIDE',
        logo: { src: '/brands/riide.png', h: 38 },
        inFlow: true,
        story: [
            'Rooted in Chinese and Polish heritage, shaped by Hong Kong and inspired by Europe, RIIDE is founder Leah’s expression of a life between cultures.',
            'Reimagining traditional Chinese design through sensual silhouettes and delicate detailing.',
            'An invitation where east meets west.',
        ],
        founder: 'Leah, founder',
        photo: '/brands/riide-founder.jpg',
    },
    {
        slug: 'seamone-paris',
        name: 'Seamone Paris',
        vendor: 'Seamone Paris',
        logo: { src: '/brands/seamone-paris.png', h: 50 },
        inFlow: true,
        story: [
            'Founded by CHIARA, Seamone is a Paris-designed, French-made label revisiting the spirit of the 60s and 70s through a contemporary lens. From signature trapeze dresses to disco-inspired shirts, each piece is produced in small quantities in South of France ateliers.',
            'More than following trends, Seamone is about capturing a feeling: a little nostalgia, a little extravagance, and a LOT of freedom...',
        ],
        founder: 'Chiara, founder',
        photo: '/brands/seamone-paris-founder.jpg',
        tilePosition: '50% 100%',
    },
    {
        slug: 'sessa',
        name: 'SESSA',
        vendor: 'SESSA',
        logo: { src: '/brands/sessa.png', h: 44 },
        inFlow: true,
        story: [
            'Meet Venessa Endraos, Founder & Designer. Driven by her love for textiles and fashion, Venessa studied textile design and luxury brand management before turning a lifelong dream into reality. With a clear creative vision, she launched her debut collection, Metamorphosis, in 2026. Rooted in transformation and self-expression, her designs invite the wearer to become part of the creative process.',
            'The signature Orion Jacket and Pants feature silver grommets through which silk scarves, ribbons and chains can be woven, allowing each piece to be reinvented time and time again.',
            'Because clothing should make room for individuality, not dictate it.',
        ],
        heading: 'Behind the label',
        founder: 'Venessa Endraos, Founder & Designer',
        photo: '/brands/sessa-founder.jpg',
    },
    {
        slug: 'belted-collective',
        name: 'Belted Collective',
        vendor: 'Belted Collective',
        logo: { src: '/brands/belted-collective.png', h: 78 },
        inFlow: true,
        story: [
            'A chance encounter in Hong Kong. A friendship that found its feet in Maastricht. Founded by Maxi & Cathi, what began with handmade chokers crafted from fabrics sourced at their local weekly market soon became something bigger. A trip back to Hong Kong introduced them to Meiling, a made-to-measure tailor, and led to the creation of their now-signature Mandarin Cord Jacket.',
            "Their philosophy is simple: create only what they would love to have in their own wardrobes. Quality, traceability and a little something you won't find on everyone else.",
        ],
        heading: 'Meet the founders',
        founder: 'Maxi & Cathi, founders',
        photo: '/brands/belted-collective-founders.jpg',
        tilePhoto: '/brands/belted-collective-tile.jpg',
    },
    {
        slug: 'yasoli',
        name: 'YASOLI',
        vendor: 'YASOLI',
        logo: { src: '/brands/yasoli.png', h: 30 },
        inFlow: true,
        story: [
            'Founded by Brazilian fashion designer Yasmin Linhares, Yasoli was born from a fascination with the women behind the art of handmade embroidery.',
            'Combining contemporary design with time-honoured craftsmanship, each piece is made in São Paulo and hand-embroidered in Uberlândia, Minas Gerais, without haste and with intention.',
            'The MUSED take: In a world that moves too fast, Yasoli reminds us of the beauty of taking time. Pieces worth discovering, wearing and keeping.',
        ],
        founder: 'Yasmin Linhares, founder',
        photo: '/brands/yasoli-founder.jpg',
    },
    {
        slug: 'kimoncho',
        name: 'KIMOONCHO',
        // Shopify spells it 'Sofia Turygina' (see vendorNames.ts)
        vendor: 'KIMOONCHO',
        logo: { src: '/brands/kimoncho.png', h: 36 },
        inFlow: true,
        heading: 'Two cultures. One unexpected encounter.',
        story: [
            'Born in Milan in 2021, KIMOONCHO brings together the timeless elegance of the Japanese kimono and the expressive spirit of the Latin American poncho, through the lens of Italian craftsmanship. From rich silks to intricate embroidery and transformative silhouettes, each piece tells a story that transcends borders. Crafted in Italy in exceptionally limited quantities, KIMOONCHO embraces a slower, more intentional approach to fashion.',
            'Because the most memorable pieces are the ones not everyone owns.',
        ],
        photo: '/brands/kimoncho-founder.jpg',
    },
    {
        slug: 'pin-people',
        name: 'Pin People',
        vendor: 'Pin People',
        logo: { src: '/brands/pin-people.png', h: 28 },
        inFlow: true,
        heading: 'Meet the founders',
        story: [
            'Pin People launched on December 1, 2025. Driven by our love for classic accessories and beautiful details, we started a brand that reinvents the classic brooch.',
            'What makes our brand extra special is the personal story behind the collections. Each item is named after a grandmother or a special person who has inspired us. It’s a tribute to the women who came before us and from whom we inherited a love of style; our first collection is therefore named after our grandmothers.',
        ],
        photo: '/brands/pin-people-founders.jpg',
        tilePosition: '50% 100%',
    },
    {
        slug: 'maela-co',
        name: 'Maela Co.',
        vendor: 'Maela Co.',
        logo: { src: '/brands/maela-co.png', h: 62 },
        inFlow: true,
        heading: 'A Legacy Woven by Hand',
        story: [
            'My earliest memories of style weren’t found in stores—they were made at home, stitch by stitch, by my mother. Growing up wearing the pieces she knitted with her own hands, I learned early on that true beauty carries warmth, patience, and intention.',
            'Years later, when I stepped into the corporate world, one quiet certainty stayed with me: one day, I would build something of my own. Yet I knew it couldn’t be just another business. I wanted to create something with real value—something timeless, soulful, and worthy of becoming a legacy.',
            'That vision led me right back to where my love for craft began. Together with my mother, Maela Co. was born—a celebration of heritage, modern design, and the irreplaceable touch of the human hand.',
            'Today, alongside a dedicated circle of skilled women artisans, we design and handcraft bags and accessories that bridge generations. Every piece is thoughtfully shaped from natural, tactile fibers—created not for a single season, but to be carried, cherished, and passed down as a story of its own.',
        ],
        photo: '/brands/maela-co-portrait.jpg',
        tilePhoto: '/brands/maela-co-labels-tile.jpg',
        photoPosition: '50% 52%',
    },
];

export const slugify = (s: string) =>
    s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

/** A label by its page address; labels not listed above still get a simple page */
export function brandBySlug(slug: string | undefined, vendors: (string | null)[] = []): Brand | null {
    if (!slug) return null;
    const known = BRANDS.find((b) => b.slug === slug);
    if (known) return known;
    const vendor = vendors.find((v) => v && slugify(v) === slug);
    return vendor ? { slug, name: vendor, vendor } : null;
}

/** A label by its Shopify vendor name */
export function brandByVendor(vendor: string | null | undefined): Brand | null {
    if (!vendor) return null;
    const known = BRANDS.find((b) => b.vendor === vendor);
    return known ?? { slug: slugify(vendor), name: vendor, vendor };
}

export const labelPath = (vendor: string) => `/labels/${brandByVendor(vendor)?.slug ?? slugify(vendor)}`;
