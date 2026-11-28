/* art.js — finds image files for boats / gear / bait no matter the extension.
 * Looks for img/<folder>/<id>.png first (the cleaned transparent version), then webp, jpg, jpeg.
 * If your file is named differently from the game id, add it to ART_ALIASES below.
 */
const ART_ALIASES = {
  // game id : [other file names (no extension) that should be used for it]
  bait_pack_25: ["bait_bread"]
};

const ART_EXTS = ["png", "webp", "jpg", "jpeg"];
const ART_URL_CACHE = {};   // "folder/id" -> url string | null (none found)
const ART_URL_PENDING = {};

function getArtUrlSync(folder, id) {
  const key = `${folder}/${id}`;
  return Object.prototype.hasOwnProperty.call(ART_URL_CACHE, key) ? ART_URL_CACHE[key] : undefined;
}

function findArtUrl(folder, id) {
  const key = `${folder}/${id}`;
  if (Object.prototype.hasOwnProperty.call(ART_URL_CACHE, key)) return Promise.resolve(ART_URL_CACHE[key]);
  if (ART_URL_PENDING[key]) return ART_URL_PENDING[key];

  const names = [id, ...(ART_ALIASES[id] || [])];
  const candidates = [];
  for (const n of names) for (const e of ART_EXTS) candidates.push(`img/${folder}/${n}.${e}`);

  ART_URL_PENDING[key] = new Promise((resolve) => {
    const tryAt = (i) => {
      if (i >= candidates.length) {
        ART_URL_CACHE[key] = null;
        console.info(`[art] no image found for ${key} (looked for ${candidates[0]})`);
        resolve(null);
        return;
      }
      const probe = new Image();
      probe.onload = () => { ART_URL_CACHE[key] = candidates[i]; resolve(candidates[i]); };
      probe.onerror = () => tryAt(i + 1);
      probe.src = candidates[i];
    };
    tryAt(0);
  });
  return ART_URL_PENDING[key];
}
