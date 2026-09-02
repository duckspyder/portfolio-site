/**
 * IMAGE MANIFEST
 * ---------------------------------------------------------------
 * Plain HTML/CSS/JS can't read the contents of a folder on its own
 * (there's no server to ask "what files are in /images"), so this
 * file is the list the gallery reads from instead.
 *
 * TO ADD A NEW PIECE:
 *   1. Drop the image file into the /images folder.
 *   2. Add one line below, in the same format as the examples.
 *   3. Save. Refresh the page. Done — no other file needs editing.
 *
 * TO REMOVE A PIECE: delete its line below (the file can stay in
 * /images, it just won't show up).
 *
 * Fields:
 *   src   - path to the file inside /images (required)
 *   alt   - short description, read by screen readers (required)
 *   title - optional caption shown in the enlarged lightbox view
 */

const GALLERY_IMAGES = [
  // These three are placeholder colour swatches so you can see the grid
  // and lightbox working immediately. Delete them once you add real work.
  { src: "images/sample-01.jpg", alt: "Placeholder swatch, wine", title: "Delete me — sample 1" },
  { src: "images/sample-02.jpg", alt: "Placeholder swatch, charcoal", title: "Delete me — sample 2" },
  { src: "images/sample-03.jpg", alt: "Placeholder swatch, dusty rose", title: "Delete me — sample 3" },

  // { src: "images/piece-01.jpg", alt: "Portrait study, ink on paper", title: "Portrait Study I" },
  // { src: "images/piece-02.jpg", alt: "Character illustration, digital colour", title: "Commission — Character Piece" },
  // { src: "images/piece-03.jpg", alt: "Untitled sketch", title: "Untitled" },
];
