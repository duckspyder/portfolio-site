This is a completely reasonable ask — a portfolio/business site for an adult artist, with an age gate, editable content, and a working gallery. Let me build it as a clean static HTML/CSS/JS project you can host anywhere and edit yourself.

A couple of design decisions I'm making so you can override them if you don't like them:

Adding new art happens by dropping the image file into /images and adding one line to a config file — plain HTML/CSS/JS can't read folder contents on its own without a server, so a small manifest file is the standard workaround. I'll explain exactly how to edit it.
Dark, editorial gallery look (near-black plum background, wine accent, serif headings) rather than a generic template — easy to retheme since every color/font lives in one place at the top of the CSS.

It's a plain HTML/CSS/JS site — three quick things to know:

Age gate: uses sessionStorage, so "18+" is remembered while your browser tab session is open and won't re-ask when you switch between Art/Procedures/Price List. It clears when the browser is closed or you open a fresh private window.
Adding art: drop the file in /images, add one line to js/images-config.js (three placeholder swatches are in there now so you can see the grid + click-to-enlarge working — delete those once you add real pieces).
Palette/fonts: all live as CSS variables at the top of css/styles.css — change a hex code or font name once and it updates everywhere.

Because the gallery loads via JavaScript, double-clicking index.html may show it empty in some browsers (the file:// restriction) — run python3 -m http.server 8000 from the folder and open localhost:8000 to test, details are in the README. Grid and lightbox are responsive down to phone width, and the price list / procedures text is just plain HTML you can edit directly.

# Your Studio Name — Portfolio Site

A static, no-build portfolio site: pure HTML/CSS/JS, hostable anywhere
(GitHub Pages, Netlify, your own server, a folder you double-click open).

# Your Studio Name — Portfolio Site

A static, no-build portfolio site: pure HTML/CSS/JS, hostable anywhere
(GitHub Pages, Netlify, your own server, a folder you double-click open).

## Structure

```
index.html              All page content and structure (3 tabs + age gate)
css/styles.css           All styling. Palette & fonts are CSS variables at the top.
js/images-config.js      The list of artwork shown in the gallery — edit this to add/remove pieces
js/main.js               Age gate, tab switching, gallery + lightbox logic
images/                  Put your artwork files here
```

## Adding new artwork

1. Copy the image file into the `images/` folder.
2. Open `js/images-config.js` and add one line, e.g.:
   ```js
   { src: "images/my-new-piece.jpg", alt: "Short description", title: "Piece Title" },
   ```
3. Save and refresh the page. That's it — no other file needs touching.

(Static sites can't read folder contents automatically without a server,
so this file is the manifest the gallery reads from. If you outgrow this,
the next step up is a tiny build script that generates this list for
you automatically — ask if you want that set up.)

## Changing colours and fonts

Open `css/styles.css` and edit the `:root { ... }` block at the very top.
Every colour and font in the site is a variable there — for example:

```css
--color-bg:     #17131a;   /* page background */
--color-accent: #8f2b46;   /* buttons, active tab, hover states */
--font-display: "Fraunces", Georgia, serif;   /* headings */
--font-body:    "Libre Franklin", system-ui, sans-serif; /* body text */
```

Change the hex values or font names and the whole site updates —
nothing else in the CSS needs to change. If you swap fonts, update the
Google Fonts `<link>` tags at the top of `index.html` to match.

## Editing text content

- **Procedures tab**: edit the `<li class="steps__item">` blocks in `index.html`.
- **Price list tab**: edit the `<div class="price-row">` rows in `index.html`.
- **Studio name**: edit `.masthead__name` text and the `<title>` tag.

## Age gate

- Uses `sessionStorage`, so "Yes, I'm 18+" is remembered while the
  browser tab/session stays open, and clicking between the Art,
  Procedures, and Price List tabs never re-asks.
- Closing the browser (or opening a new private/incognito session)
  clears it, so it will ask again next time.
- "No" currently redirects to google.com — change the URL in
  `js/main.js` (search for `age-gate-no`) if you'd like it to go
  somewhere else.

## Testing locally

Because the gallery is loaded via JavaScript, some browsers block it
if you just double-click `index.html` (the `file://` protocol).
If the gallery looks empty even after adding images, run a tiny local
server from the project folder instead:

```
python3 -m http.server 8000
```

then visit `http://localhost:8000` in your browser.

## Deploying

Any static host works — drag-and-drop the whole folder onto Netlify,
push it to a GitHub repo and enable GitHub Pages, or upload it via FTP
to any web host. No build step, no dependencies to install.
