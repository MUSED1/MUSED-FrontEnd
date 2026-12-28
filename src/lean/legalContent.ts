// lean/legalContent.ts
// The wording of the legal pages, shown by LeanLegal.tsx.
// Terms and Privacy: drafted in December 2026 for the site as it is now
// (a lookbook with liked pieces, the waiting list, events, brands).
// Updated 8 December 2026: pre-reserving was folded into liking.
// Updated 27 December 2026: brands sell and MUSED is their agent; orders and
// analytics cookies added to the privacy policy.
// They are a plain-English draft, to be checked by the founders and ideally
// a lawyer. Waiting List Terms: the October 2026 notice, unchanged.
//
// A block is a paragraph (string), a bold lead-in ({ lead }) or a list ({ list }).
// The contact email and the names "Privacy Policy", "Waiting List Terms" and
// "Terms & Conditions", "Shipping & Returns" become links automatically.

export const CONTACT_EMAIL = 'info@mused852.com';

export type LegalBlock = string | { lead: string } | { list: string[] };
export interface LegalSection {
    id: string;
    title: string;
    body: LegalBlock[];
}
export interface LegalPage {
    title: string;
    updated: string;
    intro: string;
    sections: LegalSection[];
}

const TERMS: LegalPage = {
    title: 'Terms & Conditions',
    updated: '28 December 2026',
    intro:
        'The ground rules for using mused852.com and coming to our evenings, written as plainly as we could. By using the site, you agree to them.',
    sections: [
        {
            id: 'about',
            title: 'Who we are',
            body: [
                'MUSED 852 (“MUSED”, “we”, “us”) is a curated online store for emerging fashion brands, with events that bring the people who wear fashion closer to the people who make it.',
                'MUSED is operated by MUSED 852 LLC, a limited liability company registered in Delaware, United States. When sales open, MUSED 852 LLC is the seller of every piece on the site.',
                'These Terms apply when you browse the site, like a piece, join our waiting list, send us a message or brand enquiry, or attend a MUSED event.',
            ],
        },
        {
            id: 'lookbook',
            title: 'The site today: a lookbook',
            body: [
                'We are not selling yet. For now, the site is a lookbook to discover the pieces and the brands behind them.',
                {
                    list: [
                        'Prices, sizes and availability are shown as a preview and may change before sales open.',
                        'Photos and descriptions are provided by the brands. Colours and details may look slightly different in person.',
                        'A piece being shown does not mean it will be available to buy.',
                    ],
                },
            ],
        },
        {
            id: 'liked',
            title: 'Liked pieces',
            body: [
                'When you tap the heart on a piece, it is saved to your pieces, on your own device, in your browser. If you clear your browser data or change device, your pieces will not follow you.',
                'The first time you like a piece, we ask for your first name, surname and email address. We receive them together with the pieces you have liked so far, so we can let you know when they can be bought. The same happens if you leave your details under “Keep your pieces”.',
            ],
        },
        {
            id: 'interest',
            title: 'Liking is not buying',
            body: [
                'Liking a piece tells us you love it. It is a way to show your interest, not a purchase.',
                {
                    list: [
                        'No payment is taken and no contract of sale is made.',
                        'It does not guarantee that the piece, size or price will be available, or when.',
                        'We may email you when a piece you liked can be bought. You are free to buy it or not.',
                        'You can ask us to forget your details and your pieces at any time by writing to info@mused852.com.',
                    ],
                },
                'We may let the brand know there is interest in a piece. We will not share your contact details with the brand without your agreement.',
            ],
        },
        {
            id: 'buying',
            title: 'When sales open',
            body: [
                'We choose pieces from independent brands and sell them to you ourselves. MUSED 852 LLC is the seller:',
                {
                    list: [
                        'When you buy a piece, your contract of sale is with MUSED 852 LLC, even though the brand designed it and ships it for us.',
                        'You pay us, and MUSED 852 appears on your receipt and card statement.',
                        'Your order is a request to buy. It is accepted when we email you to confirm it. If we cannot supply a piece after you have paid, we will tell you and refund you in full.',
                        'If you buy pieces from several brands at once, you have one order with us, and it may arrive in several parcels.',
                        'We are responsible to you for the piece, its delivery, returns and refunds. Write to us at info@mused852.com: you never need to contact the brand.',
                    ],
                },
                'Prices, shipping, duties and payment will be set out clearly at checkout, and delivery and returns are explained in our Shipping & Returns policy.',
                'We will update these Terms before sales open, and the version shown at checkout will apply to your order.',
            ],
        },
        {
            id: 'brands',
            title: 'The brands',
            body: [
                'Each brand on MUSED is an independent business that designs and supplies its pieces to us. The brand owns its name, designs, photos and stories. We buy each piece from the brand and sell it to you.',
                'Brands apply to join through our brand enquiry form. Applying does not guarantee a place: we choose the brands we curate.',
            ],
        },
        {
            id: 'events',
            title: 'Our evenings',
            body: [
                'Places at MUSED events are limited and offered at our discretion. Joining the waiting list does not guarantee an invitation.',
                {
                    list: [
                        'Dates, venues and formats may change, and an event may be cancelled. We will let you know as early as we can.',
                        'Where alcohol is served, you must be of legal drinking age in that country.',
                        'Please treat other guests, brands, our team and the venue with respect. We may ask anyone who does not to leave.',
                        'You are responsible for your own belongings during the event.',
                    ],
                },
            ],
        },
        {
            id: 'photos',
            title: 'Photos and videos at events',
            body: [
                'We photograph and film our evenings. By attending, you agree that we may take photos and videos in which you appear, and use them on our website, social media, press and marketing, without payment.',
                'If you would prefer not to be photographed, tell us in writing before the event at info@mused852.com, and let our team know on the night.',
            ],
        },
        {
            id: 'using',
            title: 'Using the site',
            body: [
                { lead: 'Please do not:' },
                {
                    list: [
                        'copy, scrape or reuse the photos, texts or designs on the site without permission;',
                        'try to disrupt, hack or overload the site;',
                        'submit false information or someone else’s details in our forms.',
                    ],
                },
                'The MUSED name, logo and site design belong to MUSED. Brand content belongs to each brand.',
            ],
        },
        {
            id: 'liability',
            title: 'Our responsibility',
            body: [
                'We work hard to keep the site accurate and available, but we provide it “as is” and cannot promise it will always be error-free or uninterrupted.',
                'When you buy from us, we are responsible for giving you a piece that matches its description and meets the standards the law requires. To the extent the law allows, MUSED is not liable for indirect or consequential loss, or for loss that was not foreseeable. Nothing in these Terms limits your legal rights as a consumer, or any liability that cannot be limited by law.',
            ],
        },
        {
            id: 'privacy',
            title: 'Your information',
            body: [
                'How we handle your personal information is explained in our Privacy Policy and, for the waiting list, our Waiting List Terms.',
            ],
        },
        {
            id: 'changes',
            title: 'Changes to these Terms',
            body: [
                'We will update these Terms as MUSED grows, for example when sales open. The date at the top shows the latest version. Continuing to use the site means you accept the updated Terms.',
            ],
        },
        {
            id: 'law',
            title: 'If something goes wrong',
            body: [
                'Please talk to us first at info@mused852.com: we will always try to sort things out kindly and quickly.',
                'These Terms are governed by the laws of Florida, United States, and the courts of Miami-Dade County have jurisdiction over any dispute.',
                'If you are a consumer, this does not take away any protection, or any right to go to your local courts, that the law of the country where you live gives you.',
            ],
        },
    ],
};

const PRIVACY: LegalPage = {
    title: 'Privacy Policy',
    updated: '28 December 2026',
    intro:
        'What we collect when you use mused852.com, why, and what you can ask of us. We keep it to what we need, and we never sell your information.',
    sections: [
        {
            id: 'who',
            title: 'Who we are',
            body: [
                'MUSED 852 is operated by MUSED 852 LLC, a limited liability company registered in Delaware, United States. We handle personal data in line with applicable data protection laws, including Hong Kong’s Personal Data (Privacy) Ordinance.',
            ],
        },
        {
            id: 'collect',
            title: 'What we collect',
            body: [
                { lead: 'Only what you choose to give us:' },
                {
                    list: [
                        'Waiting list: your email address, when you joined and whether you agreed to receive our emails.',
                        'Liked pieces: when you first like a piece, or leave your details under “Keep your pieces”, your first name, surname, email address and the pieces you have liked so far.',
                        'Messages and brand enquiries: your name, email address, brand name and what you write to us.',
                        'Events: the details you give us to attend, and photos and videos taken on the night.',
                        'Orders, once sales open: your name, contact details, delivery address, what you bought, and any return or complaint. Card details go straight to our payment provider; we do not see or keep them.',
                    ],
                },
            ],
        },
        {
            id: 'device',
            title: 'What stays on your device',
            body: [
                'Some things are kept only in your own browser: the pieces you like, and your name and email so you never have to type them twice. Pieces you like after you have given us your details stay on your device and are not sent to us.',
                'You can remove them at any time by clearing your browser data.',
                'If you accept analytics cookies, we use Google Analytics to see how people find and use the site. Nothing from Google is loaded unless you accept, and you can change your mind at any time under “Cookie settings” at the bottom of the page. We do not use advertising cookies.',
            ],
        },
        {
            id: 'use',
            title: 'How we use it',
            body: [
                {
                    list: [
                        'To tell you when a piece you liked can be bought.',
                        'To reply to your messages and brand enquiries.',
                        'To sell you the pieces you order, take your payment, and handle delivery, returns and refunds, once sales open.',
                        'To organise our events and invite you to them.',
                        'To send you news about launches, brands, events and collections, only if you agreed to receive it.',
                        'To understand which pieces and brands people love, so we can curate better.',
                        'To keep the site safe and meet our legal obligations.',
                    ],
                },
            ],
        },
        {
            id: 'share',
            title: 'Who we share it with',
            body: [
                'We never sell your personal information. We share it only with:',
                {
                    list: [
                        'service providers that help us run MUSED, such as website hosting, our servers, image hosting, our online store, payments, email delivery and, if you accept it, analytics, who may only use it to provide their service to us;',
                        'a brand, only when you agree or when you buy one of its pieces. We are the seller, and the brand ships for us, so we give it your name, delivery address, the contact details the carrier needs, your order, and any return or complaint. It uses them to send your order, handle returns and meet its legal obligations;',
                        'authorities, when the law requires it.',
                    ],
                },
                'Our service providers and the brands may be in the United States or other countries outside yours. Where required, we put appropriate safeguards in place for these transfers.',
            ],
        },
        {
            id: 'keep',
            title: 'How long we keep it',
            body: [
                'We keep your information only for as long as we need it for the reasons above: for example, while you are on the waiting list or until a piece you liked has been offered to you. We keep order records for as long as tax, customs and consumer law require. After that, we delete or anonymise it, unless the law requires us to keep it longer.',
            ],
        },
        {
            id: 'rights',
            title: 'Your rights',
            body: [
                'Depending on where you live, you can ask to see the information we hold about you, correct it, delete it, or stop receiving our emails. Every email we send has an unsubscribe link.',
                'To ask, write to info@mused852.com. You may also complain to your local data protection authority.',
            ],
        },
        {
            id: 'security',
            title: 'Keeping it safe',
            body: [
                'We use reasonable technical and organisational measures to protect your information against loss, misuse and unauthorised access.',
            ],
        },
        {
            id: 'age',
            title: 'Age',
            body: ['MUSED is intended for adults. Please do not send us personal information if you are under 18.'],
        },
        {
            id: 'changes',
            title: 'Changes to this policy',
            body: [
                'We will update this policy as MUSED grows, for example when sales open and you can create an account. The date at the top shows the latest version.',
            ],
        },
    ],
};

// The October 2026 notice, wording unchanged
const WAITLIST: LegalPage = {
    title: 'Waiting List Terms & Privacy Notice',
    updated: '28 December 2026',
    intro: 'How we handle your email address when you join the MUSED waiting list.',
    sections: [
        {
            id: 'about',
            title: 'About MUSED',
            body: [
                'MUSED 852 (“MUSED,” “we,” “us,” or “our”) is a curated online store supporting emerging fashion brands through digital discovery, events, and community experiences.',
                'MUSED is operated by MUSED 852 LLC, a limited liability company registered in Delaware, United States.',
            ],
        },
        {
            id: 'collect',
            title: 'Information We Collect',
            body: [
                'When you join the MUSED waitlist, we collect your email address and may retain information relating to your signup, including the date and your communication preferences.',
            ],
        },
        {
            id: 'use',
            title: 'How We Use Your Information',
            body: [
                'We use your email address to:',
                {
                    list: [
                        'Notify you about MUSED’s store and product launches.',
                        'Share announcements about new brands, collections, and store developments.',
                        'Inform you about MUSED events, community initiatives, and early-access opportunities.',
                        'Send marketing communications where you have consented to receive them.',
                    ],
                },
            ],
        },
        {
            id: 'consent',
            title: 'Consent and Unsubscribing',
            body: [
                'By subscribing to MUSED’s marketing emails, you consent to receiving the communications described above.',
                'You can withdraw your consent at any time by clicking the unsubscribe link in our emails or contacting us at info@mused852.com.',
            ],
        },
        {
            id: 'storage',
            title: 'Data Storage and Sharing',
            body: [
                'We may store and process your information in the United States or other countries where our trusted service providers operate.',
                'We may share your information with service providers that help us operate our waitlist, manage subscriber information, and deliver emails.',
                'We do not sell your email address to third-party advertisers.',
                'Where required, we implement appropriate safeguards for international transfers of personal data.',
            ],
        },
        {
            id: 'retention',
            title: 'Data Retention',
            body: [
                'We retain your email address while you remain subscribed or while it is reasonably necessary to administer the waitlist.',
                'If you unsubscribe or request deletion, we will delete or anonymize your information unless limited retention is necessary to comply with applicable laws or maintain an unsubscribe record.',
            ],
        },
        {
            id: 'rights',
            title: 'Your Privacy Rights',
            body: [
                'Depending on your location, you may have the right to access, correct, delete, or request information about how your personal data is processed.',
                'To exercise these rights, contact info@mused852.com.',
                'You may also have the right to lodge a complaint with your local data protection authority.',
            ],
        },
        {
            id: 'participation',
            title: 'Waitlist Participation',
            body: [
                'Joining the MUSED waitlist is free and does not guarantee early access, product availability, or a specific launch date.',
                'MUSED may modify or discontinue the waitlist at its discretion, subject to applicable law.',
            ],
        },
        {
            id: 'updates',
            title: 'Updates to This Notice',
            body: [
                'We may update this notice as our services evolve or legal requirements change. The latest version will be available on our website.',
            ],
        },
        {
            id: 'contact',
            title: 'Contact',
            body: ['MUSED 852, operated by MUSED 852 LLC. info@mused852.com'],
        },
    ],
};

// Shipping & Returns: drafted 22 December 2026 with Eva. Applies once sales
// open. Delivery times per brand live in delivery.ts; prices in pricing.ts.
const SHIPPING: LegalPage = {
    title: 'Shipping & Returns',
    updated: '28 December 2026',
    intro:
        'How your pieces travel to you, what you pay along the way, and how to send something back. This applies once sales open: today the site is a lookbook.',
    sections: [
        {
            id: 'who-ships',
            title: 'Who ships your order',
            body: [
                'You buy from MUSED 852 LLC, and each piece is shipped for us directly by the independent brand that made it. If your bag holds pieces from several brands, each brand sends its own parcel.',
                'We ship to the United States, the United Kingdom and the European Union. If a brand does not ship to your country yet, its pieces are hidden from the wardrobe.',
            ],
        },
        {
            id: 'delivery-times',
            title: 'Delivery times',
            body: [
                'Brands prepare and dispatch your order within 5 business days, unless the piece page says otherwise (for example, a piece made to order).',
                'Each piece page shows where it ships from and, where the brand has confirmed it, how many business days it takes to reach you. These are estimates: customs, holidays and carriers can add a few days.',
                'Once your parcel is on its way, you will receive a tracking number by email.',
            ],
        },
        {
            id: 'shipping-costs',
            title: 'Shipping costs',
            body: [
                'Shipping is included in the price you see, for the country you have chosen. We charge it once for each brand’s parcel, so a second piece from the same brand does not pay shipping again: your bag shows the exact total before you pay.',
            ],
        },
        {
            id: 'duties',
            title: 'Duties and taxes',
            body: [
                { lead: 'European Union' },
                {
                    list: [
                        'From a brand inside the EU: VAT is included in the price, and nothing is due on delivery.',
                        'From a brand outside the EU, parcels of €150 or less: we collect your country’s VAT and the EU import fee at checkout. Nothing is due on delivery. See Refunds for what happens to the fee if you return a piece.',
                        'From a brand outside the EU, parcels over €150: the price is shown without VAT. Unless the piece page says they are included, import VAT, duties and import fees are paid by you to the carrier on delivery.',
                    ],
                },
                { lead: 'United Kingdom' },
                {
                    list: [
                        'For now, each brand’s parcel must be over £135. Import VAT and any duties are paid by you to the carrier on delivery, unless the piece page says they are included.',
                    ],
                },
                { lead: 'United States' },
                {
                    list: [
                        'Unless the piece page says they are included, any import duties are paid by you to the carrier on delivery.',
                    ],
                },
                'Whenever something may be due on delivery, we say so on the piece page and in your bag before you pay.',
            ],
        },
        {
            id: 'returns',
            title: 'Returns',
            body: [
                'Changed your mind? You have 14 days from the day your parcel arrives to tell us you would like to return a piece, wherever you live. If your order comes in several parcels, the 14 days start when the last one arrives. No reason needed.',
                {
                    list: [
                        'Write to us at info@mused852.com with your order number and the pieces you are returning. We will send you the return address. This is usually the brand’s studio, which receives returns for us.',
                        'Send the pieces back within 14 days of telling us. Please return them unworn, unwashed and with their tags and packaging. Missing tags or packaging do not stop you returning a piece.',
                        'Return shipping is paid by you. We recommend a tracked service, as the parcel is your responsibility until it reaches the return address.',
                    ],
                },
            ],
        },
        {
            id: 'refunds',
            title: 'Refunds',
            body: [
                'We refund you within 14 days of you telling us you are returning a piece, to the card you paid with. We may wait until the brand has received the piece or you have sent us proof of postage, whichever comes first.',
                'We refund the price of the piece and the standard shipping you paid for it. If you chose a faster shipping option, the difference is not refunded. VAT we collected at checkout is refunded with the piece.',
                'If we collected an EU import fee at checkout, we refund it with the piece wherever the law gives you that right. Otherwise, you bear the fee and it is not refunded.',
                'If you paid import VAT, duties or import fees to the carrier on delivery, we cannot refund those ourselves: the carrier or your customs office can usually return them when the piece is exported back. We will send you the paperwork you need.',
                'If a returned piece shows signs of wear or handling beyond what is needed to try it on, as you would in a shop, we may reduce the refund to reflect that, as the law allows.',
            ],
        },
        {
            id: 'final-sale',
            title: 'Pieces that can’t be returned',
            body: [
                'Only where the law allows it, and always shown on the piece page before you buy:',
                {
                    list: [
                        'pieces made to your measurements or specifications, or clearly personalised for you;',
                        'earrings for pierced ears, swimwear and lingerie delivered with a hygiene seal, once you have opened it.',
                    ],
                },
                'A standard piece that is only made once you order it can still be returned. Faulty or wrong pieces are always covered, including these.',
            ],
        },
        {
            id: 'faulty',
            title: 'Faulty or wrong pieces',
            body: [
                'If a piece arrives damaged, faulty or is not what you ordered, please write to us within 14 days of delivery with a photo. We cover the return shipping, and you get a full refund or a replacement, as you prefer.',
                'This does not limit your legal rights for faulty goods, which last longer than 14 days in many countries.',
            ],
        },
        {
            id: 'delivery-problems',
            title: 'If your parcel doesn’t arrive',
            body: [
                'If tracking has not moved for 10 business days, or your parcel is lost or arrives damaged, write to us. We will arrange a replacement or refund, and deal with the brand and the carrier ourselves.',
                'If a parcel comes back because the address was wrong or the delivery was refused, the return shipping and any charges are deducted from your refund, as far as the law allows.',
            ],
        },
    ],
};

export const LEGAL = { terms: TERMS, privacy: PRIVACY, waitlist: WAITLIST, shipping: SHIPPING } as const;
