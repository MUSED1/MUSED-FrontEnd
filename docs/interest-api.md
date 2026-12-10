# Likes & pre-reserves: backend endpoint

**For:** Rodrigo (backend) · **From:** Jana & Eva · **Status:** to build

## Why

During the lookbook phase, visitors can tap a heart on any piece and pre-reserve pieces.
Today this is only saved in the visitor's own browser, so we can't see it. We want to know:

- which pieces and labels people like most;
- who pre-reserved what, so we can email them first when a piece can be bought;
- each person's likes, once we know their email.

At launch, visitors will sign in with Shopify customer accounts. Their saved pieces will move
into their account then. That's why every event carries an anonymous `deviceId`.

The website side is ready, but switched off until this endpoint is live. It's controlled by
`SEND_INTEREST` in `src/lean/saved.ts`.

## Endpoint

`POST /api/interest`. Public, with no auth, like `/api/waitlist`. JSON body, one event per call:

```json
{
  "type": "like",                      // "like" | "unlike" | "reserve" | "unreserve"
  "handle": "crochet-ruffled-clutch",  // Shopify product handle
  "title": "Crochet Ruffled Clutch",   // as shown on the site
  "vendor": "Maela Co.",               // Shopify vendor (the label)
  "option": "Standard size",           // chosen variant, or null
  "price": 155,                        // number or null
  "currency": "USD",
  "email": "name@example.com",         // or null if we don't know it yet
  "deviceId": "3f2a…",                 // anonymous random id for this browser
  "at": "2026-12-07T10:15:00.000Z"     // when it happened (client clock)
}
```

**Response:** `201 { "success": true }`. The site ignores the response and never shows
an error, so the endpoint can be strict.

**Validation:**
- `type` must be one of the four values.
- `handle` and `deviceId` are required strings of at most 200 characters.
- `email` is optional and must look like an email.
- `title`, `vendor` and `option` are each at most 300 characters.
- Reject bodies over 4 KB.

**Abuse:** rate-limit by IP, for example 60 requests a minute, the same way as the waitlist.
Store the IP only if you already do so for the waitlist.

## Storage

One collection or table, `interest_events`, with the fields above plus `receivedAt` (server time).
Keep every event (append-only); the current state is worked out when reading:

- a piece is **liked** by a device if its latest like or unlike event is `like`;
- a piece is **pre-reserved** if its latest reserve or unreserve event for that option is `reserve`.

**Linking people:** when an event arrives with an `email`, every event from the same `deviceId`
belongs to that person, including earlier ones that had no email.

## What we need to see (admin only)

Behind the existing admin auth. Two CSV downloads are enough to start:

1. `GET /api/admin/interest/pieces.csv`: one row per piece, with `handle, title, vendor,
   likes (current), pre-reserves (current), last activity`. Sort by likes, highest first.
2. `GET /api/admin/interest/people.csv`: one row per email, with `email, name (if known
   from /contact), liked pieces, pre-reserved pieces (with option), first seen, last seen`.

## Privacy

- When this goes live, we'll update the Privacy Policy, because likes will then be sent to us.
  The website team will make that change.
- **Deletion:** a request to info@mused852.com must remove all events for that email and its
  device ids.
- Delete events with no email after 12 months.

## Later (at launch)

When a visitor signs in with a Shopify customer account, the site will send their `deviceId`.
The backend copies that device's current likes and pre-reserves onto the customer's
Shopify profile (customer metafields), so nothing they saved is lost.
