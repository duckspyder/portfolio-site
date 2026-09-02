# Your Studio Name — Portfolio Site

A static portfolio/commission site — HTML/CSS/JS, deployed on Vercel with
one build-time script and no runtime backend or database.

## How the gallery works now (no more manual editing)

`public/js/images-config.js` used to be a file you edited by hand every
time you added a piece. Now it's **generated automatically** by
`scripts/build-gallery.js`, which runs as part of the Vercel build:

1. Drop your image into `public/images/`.
2. Commit and push (or drag-and-drop redeploy on Vercel).
3. On every deploy, Vercel runs `npm run build`, which scans
   `public/images/` and rewrites `images-config.js` to match exactly
   what's in that folder — in filename order.
4. Done. Nothing else to touch.

Captions/titles default to a Title Case version of the filename
(`character-commission-03.jpg` → "Character Commission 03"). If you want
a custom title or alt text for a specific piece, add it to
`public/images/captions.json`:

```json
{
  "character-commission-03.jpg": {
    "alt": "Full-colour character illustration, digital",
    "title": "Commission — Character Piece"
  }
}
```

Nothing needs a custom entry unless you want to override the default.

**Why build-time instead of a live API/backend:** this keeps the actual
deployed site 100% static (fast, cacheable, works on any static host),
avoids any server code that has to run on every visitor's request, and
needs no database. It's the standard way to get "dynamic-feeling"
content out of a plain static site.

## Deploying to Vercel

1. Push this project to a GitHub/GitLab/Bitbucket repo (or drag the
   folder into the Vercel dashboard's "Add New Project" screen).
2. Vercel auto-detects `package.json` and `vercel.json` — no manual
   config needed. It will run `npm run build` and serve the `public/`
   folder.
3. Every future push redeploys automatically, regenerating the gallery.

You can also deploy from the CLI:

```bash
npm install -g vercel
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

## Project structure

```
public/                 Everything that actually gets deployed
  index.html             Page content and structure (3 tabs + age gate)
  css/styles.css          All styling — palette & fonts as CSS variables
  js/main.js              Age gate, tabs, gallery, lightbox, swipe gestures
  js/images-config.js     AUTO-GENERATED — do not hand-edit, see above
  images/                 Put your artwork files here
  images/captions.json    Optional custom titles/alt text (see above)
scripts/build-gallery.js  The build-time generator script
package.json              Defines the "build" command Vercel runs
vercel.json                Tells Vercel to run the build and deploy public/
```

## Mobile behaviour

- Age-gate buttons stack full-width on narrow screens so they're easy to
  tap accurately.
- Gallery grid reflows down to 2 columns on phones.
- Lightbox supports **swipe left/right** to move between pieces, in
  addition to the on-screen arrows and keyboard arrows.
- All interactive buttons meet the 44×44px minimum touch target size.
- Layout respects the iPhone notch / home-indicator safe areas.
- Scroll is properly locked behind the lightbox on iOS Safari (which
  ignores plain `overflow: hidden`).

## Changing colours and fonts

Open `public/css/styles.css` and edit the `:root { ... }` block at the
top — every colour and font in the site is a variable there:

```css
--color-bg:     #17131a;   /* page background */
--color-accent: #8f2b46;   /* buttons, active tab, hover states */
--font-display: "Fraunces", Georgia, serif;
--font-body:    "Libre Franklin", system-ui, sans-serif;
```

If you swap fonts, update the Google Fonts `<link>` tags in
`public/index.html` to match.

## Editing text content

- **Procedures tab**: edit the `<li class="steps__item">` blocks in
  `public/index.html`.
- **Price list tab**: edit the `<div class="price-row">` rows in
  `public/index.html`.
- **Studio name**: edit `.masthead__name` text and the `<title>` tag.

## Age gate

- Uses `sessionStorage`, so "Yes, I'm 18+" is remembered for the current
  browser tab/session and won't re-ask when switching between tabs.
- Closing the browser (or opening a new private/incognito window) clears
  it, so it asks again next time.
- "No" redirects to google.com — change the URL in `public/js/main.js`
  (search for `age-gate-no`) if you'd like it to go somewhere else.

## Testing locally

```bash
npm run build              # generates images-config.js from public/images/
cd public && python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Double-clicking `index.html`
directly (the `file://` protocol) will still show an empty gallery in
most browsers — always test through a local server, same as production.
