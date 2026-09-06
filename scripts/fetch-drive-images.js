/**
 * BUILD-TIME GOOGLE DRIVE SYNC
 * ---------------------------------------------------------------
 * Runs automatically before build-gallery.js (see package.json ->
 * "build" script). It downloads every image from a public Google
 * Drive folder into public/images/, so build-gallery.js can then
 * scan that folder exactly like it always has.
 *
 * Requires two environment variables, set in Vercel's dashboard:
 *   DRIVE_API_KEY    - a Google Cloud API key restricted to the Drive API
 *   DRIVE_FOLDER_ID  - the ID of the (publicly link-shared) Drive folder
 *
 * If either is missing, this script skips itself instead of failing
 * the build - so local builds / previews without the env vars set
 * still work off whatever's already in public/images/.
 *
 * It also removes any previously-downloaded file that's no longer in
 * the Drive folder, so deleting art from Drive removes it from the
 * site on the next deploy. It never touches files it didn't download
 * itself (tracked via .drive-synced.json), so anything you add to
 * public/images/ by hand is left alone.
 */

const fs = require("fs");
const path = require("path");
const https = require("https");

const IMAGES_DIR = path.join(__dirname, "..", "public", "images");
const SYNC_MANIFEST = path.join(IMAGES_DIR, ".drive-synced.json");

const API_KEY = process.env.DRIVE_API_KEY;
const FOLDER_ID = process.env.DRIVE_FOLDER_ID;

const IMAGE_MIME_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (res.statusCode !== 200) {
          let body = "";
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () =>
            reject(new Error(`Drive API returned ${res.statusCode}: ${body}`))
          );
          return;
        }
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch (err) {
            reject(err);
          }
        });
      })
      .on("error", reject);
  });
}

function httpDownloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    https
      .get(url, (res) => {
        if (res.statusCode !== 200) {
          file.close();
          fs.unlinkSync(destPath);
          reject(new Error(`Download failed (${res.statusCode}) for ${destPath}`));
          return;
        }
        res.pipe(file);
        file.on("finish", () => file.close(resolve));
      })
      .on("error", (err) => {
        file.close();
        fs.unlink(destPath, () => reject(err));
      });
  });
}

async function listDriveImages() {
  const files = [];
  let pageToken = "";

  do {
    const q = encodeURIComponent(`'${FOLDER_ID}' in parents and trashed = false`);
    const url =
      `https://www.googleapis.com/drive/v3/files?q=${q}` +
      `&fields=nextPageToken,files(id,name,mimeType,modifiedTime)` +
      `&pageSize=1000&key=${API_KEY}` +
      (pageToken ? `&pageToken=${pageToken}` : "");

    const data = await httpGetJson(url);
    for (const f of data.files || []) {
      if (IMAGE_MIME_EXT[f.mimeType]) files.push(f);
    }
    pageToken = data.nextPageToken || "";
  } while (pageToken);

  return files;
}

function loadSyncManifest() {
  if (!fs.existsSync(SYNC_MANIFEST)) return {};
  try {
    return JSON.parse(fs.readFileSync(SYNC_MANIFEST, "utf8"));
  } catch {
    return {};
  }
}

function safeFilename(driveFile) {
  const ext = IMAGE_MIME_EXT[driveFile.mimeType];
  const base = driveFile.name.replace(/\.[^.]+$/, "");
  const cleaned = base.replace(/[^a-zA-Z0-9-_ ]/g, "").trim().replace(/\s+/g, "-");
  return `${cleaned || driveFile.id}${ext}`;
}

async function main() {
  if (!API_KEY || !FOLDER_ID) {
    console.log(
      "[fetch-drive-images] DRIVE_API_KEY or DRIVE_FOLDER_ID not set - skipping Drive sync, using public/images/ as-is."
    );
    return;
  }

  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  const previousSync = loadSyncManifest();
  const driveFiles = await listDriveImages();

  const newSync = {};
  for (const f of driveFiles) {
    const filename = safeFilename(f);
    const destPath = path.join(IMAGES_DIR, filename);
    newSync[filename] = f.modifiedTime;

    const unchanged =
      previousSync[filename] === f.modifiedTime && fs.existsSync(destPath);
    if (unchanged) continue;

    const downloadUrl = `https://www.googleapis.com/drive/v3/files/${f.id}?alt=media&key=${API_KEY}`;
    console.log(`[fetch-drive-images] Downloading ${filename}...`);
    await httpDownloadFile(downloadUrl, destPath);
  }

  // Remove files that were synced from Drive before but are no longer there.
  for (const oldFilename of Object.keys(previousSync)) {
    if (!newSync[oldFilename]) {
      const stalePath = path.join(IMAGES_DIR, oldFilename);
      if (fs.existsSync(stalePath)) {
        fs.unlinkSync(stalePath);
        console.log(`[fetch-drive-images] Removed ${oldFilename} (deleted from Drive)`);
      }
    }
  }

  fs.writeFileSync(SYNC_MANIFEST, JSON.stringify(newSync, null, 2));
  console.log(`[fetch-drive-images] Synced ${driveFiles.length} image(s) from Drive.`);
}

main().catch((err) => {
  console.error("[fetch-drive-images] Failed:", err.message);
  // Don't fail the whole deploy over a Drive hiccup - fall back to
  // whatever's already in public/images/ from the last successful sync.
});