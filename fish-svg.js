/* fish-svg.js — Species-accurate vector SVG artwork for all 25 Fly Fishing species.
 * Renders cleanly at 26px cooler chips, 112px collection cards, silhouettes, and canvas leap sprites.
 * All SVGs use viewBox="0 0 120 68" facing left, with unique per-render <defs> IDs.
 */

let _fishSvgUid = 0;

function _fishLg(id, stops, x1 = "0%", y1 = "0%", x2 = "0%", y2 = "100%") {
  const s = stops
    .map(([off, col, op]) => `<stop offset="${off}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ""}/>`)
    .join("");
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s}</linearGradient>`;
}

function _fishRg(id, stops, cx = "50%", cy = "50%", r = "50%") {
  const s = stops
    .map(([off, col, op]) => `<stop offset="${off}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ""}/>`)
    .join("");
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${s}</radialGradient>`;
}

function _fishEye(cx, cy, r, iris = "#f3d26a", stroke = "#141c24") {
  const pr = (r * 0.56).toFixed(2);
  const gx = (cx - r * 0.28).toFixed(2);
  const gy = (cy - r * 0.28).toFixed(2);
  const gr = Math.max(0.7, r * 0.28).toFixed(2);
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${iris}" stroke="${stroke}" stroke-width="0.9"/>` +
    `<circle cx="${(cx - r * 0.08).toFixed(2)}" cy="${cy}" r="${pr}" fill="#0c1218"/>` +
    `<circle cx="${gx}" cy="${gy}" r="${gr}" fill="#ffffff"/>`
  );
}

function _fishSparkles(pts) {
  return pts
    .map(([x, y, r]) => {
      const i = (r * 0.26).toFixed(2);
      return `<path d="M${x} ${y - r} L${x + Number(i)} ${y - Number(i)} L${x + r} ${y} L${x + Number(i)} ${y + Number(i)} L${x} ${y + r} L${x - Number(i)} ${y + Number(i)} L${x - r} ${y} L${x - Number(i)} ${y - Number(i)} Z" fill="#fff7cc" stroke="#f59e0b" stroke-width="0.5"/>`;
    })
    .join("");
}

const SPECIES_SVG_RENDERERS = {
  /* =========================================================================
   * ZONE 1: HOME PIER
   * ========================================================================= */

  // 1. Dockside Bluegill — deep compressed oval sunfish, blue-teal cheek, black ear flap, warm orange breast, vertical olive bars
  pier_bluegill(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M15 35 C18 22 33 13 55 13 C74 13 85 21 91 31 L95 34 L91 38 C85 48 73 55 54 55 C34 55 20 46 15 35 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#265d68", "#d99a1e")],
        ["35%", c("#3d8299", "#f8cb4c")],
        ["68%", c("#74a8a4", "#fde68a")],
        ["86%", c("#e89a38", "#f59e0b")],
        ["100%", c("#d96b27", "#c97414")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#4a7d82", "#eab308"), "0.95"],
        ["100%", c("#2c515c", "#9a5a0d"), "0.92"]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#142b36", "#5e3608");
    const svg =
      // Forked-rounded sunfish tail
      `<path d="M89 32 C97 24 106 18 111 19 C108 27 106 31 103 34 C106 38 108 42 111 50 C106 51 97 45 89 37 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M94 31 L107 24 M95 34 L104 34 M94 37 L107 45" stroke="${ink}" stroke-opacity="0.35" stroke-width="0.9"/>` +
      // Spiny anterior dorsal connected smoothly to rounded soft dorsal
      `<path d="M36 16 L41 8 L46 13 L51 7 L56 12 L61 8 L66 12 C73 10 81 13 84 21 L81 26 L36 19 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="77" cy="18" r="2.2" fill="${c("#14262e", "#6b3e0a")}" opacity="0.72"/>` +
      // Rounded anal fin
      `<path d="M62 52 C68 61 78 60 83 47 L79 44 L61 48 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Pelvic fin
      `<path d="M40 50 C43 59 51 60 56 54 L47 48 Z" fill="${c("#e89a38", "#fde047")}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped markings: vertical olive bars, blue gill cheek glow, top sheen
      `<g clip-path="url(#${u}c)">` +
        `<path d="M40 12 L38 42 M48 11 L46 44 M56 11 L55 45 M64 12 L63 44 M72 14 L71 42 M80 18 L79 40" stroke="${c("#1c444d", "#a16207")}" stroke-width="3.2" stroke-linecap="round" opacity="0.38"/>` +
        `<path d="M16 36 C21 31 28 31 35 37 C32 45 23 47 16 41 Z" fill="${c("#3b9ac9", "#fef08a")}" opacity="0.45"/>` +
        `<path d="M26 17 C44 13 66 14 82 21" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2.2" stroke-linecap="round"/>` +
      `</g>` +
      // Gill cover + iconic black opercular "bluegill" ear flap
      `<path d="M35 22 C39 29 39 38 33 44" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<ellipse cx="38.5" cy="31.5" rx="3.4" ry="2.5" fill="${c("#101b24", "#4d2c05")}" stroke="${c("#56b8d9", "#fde047")}" stroke-width="0.7"/>` +
      // Small pursed mouth
      `<path d="M15 35 C18 35.8 21 35.4 23 34" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      // Long pointed pectoral fin
      `<path d="M41 37 C50 35 58 39 61 44 C54 46 46 45 41 41 Z" fill="${c("#8ec4bd", "#fef08a")}" fill-opacity="0.82" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      // Eye
      _fishEye(25.5, 29, 3.6, c("#e8b948", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 2. Piling Crappie — deep compressed panfish, upturned mouth, concave forehead, tall symmetrical dorsal & anal fins, calico black speckles
  pier_crappie(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M13 33 C17 28 24 23 32 18 C43 13 58 13 73 19 C82 23 88 28 92 33 L95 35 L92 38 C87 45 77 53 60 55 C41 56 26 49 17 41 C14 38 12.5 35 13 33 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#4a5d42", "#b47b14")],
        ["32%", c("#9db08e", "#f7cc54")],
        ["66%", c("#d6dfd0", "#fef3c7")],
        ["100%", c("#eef2e8", "#fde68a")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#8da17c", "#eab308"), "0.9"],
        ["100%", c("#55664b", "#92520b"), "0.9"]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#232e1e", "#5c3508");
    const sp = c("#253022", "#7c470b");
    const svg =
      // Broad forked tail with calico speckles
      `<path d="M90 32 C98 24 106 18 112 20 C109 27 107 32 104 35 C107 39 109 44 112 51 C106 52 98 46 90 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle cx="101" cy="29" r="1.2" fill="${sp}" opacity="0.65"/><circle cx="104" cy="39" r="1.3" fill="${sp}" opacity="0.65"/><circle cx="99" cy="41" r="1.1" fill="${sp}" opacity="0.55"/>` +
      // Tall sweeping dorsal fin (signature crappie feature!)
      `<path d="M44 15 L49 8 L54 11 L59 6 C68 5 79 9 84 19 L79 25 L43 19 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="62" cy="12" r="1.4" fill="${sp}" opacity="0.7"/><circle cx="69" cy="11" r="1.3" fill="${sp}" opacity="0.7"/><circle cx="75" cy="15" r="1.5" fill="${sp}" opacity="0.7"/><circle cx="56" cy="14" r="1.2" fill="${sp}" opacity="0.65"/>` +
      // Tall matching rounded anal fin (nearly mirror of dorsal!)
      `<path d="M51 53 C56 62 72 64 82 50 L80 44 L51 49 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="63" cy="56" r="1.3" fill="${sp}" opacity="0.68"/><circle cx="70" cy="55" r="1.4" fill="${sp}" opacity="0.68"/><circle cx="76" cy="51" r="1.2" fill="${sp}" opacity="0.65"/>` +
      // Pelvic fin
      `<path d="M34 48 C37 56 44 57 48 53 L41 47 Z" fill="${c("#b4c2a6", "#fde68a")}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped calico mottling / dark olive-charcoal speckles
      `<g clip-path="url(#${u}c)">` +
        `<g fill="${sp}" opacity="0.62">` +
          `<ellipse cx="42" cy="21" rx="2.4" ry="1.8"/><ellipse cx="49" cy="25" rx="2.8" ry="2"/><ellipse cx="45" cy="31" rx="2.1" ry="1.6"/>` +
          `<ellipse cx="55" cy="19" rx="2.5" ry="1.9"/><ellipse cx="58" cy="28" rx="3.1" ry="2.2"/><ellipse cx="53" cy="36" rx="2.2" ry="1.5"/>` +
          `<ellipse cx="64" cy="22" rx="2.6" ry="2.1"/><ellipse cx="67" cy="31" rx="2.9" ry="2"/><ellipse cx="62" cy="39" rx="2.3" ry="1.7"/>` +
          `<ellipse cx="73" cy="25" rx="2.5" ry="1.9"/><ellipse cx="76" cy="34" rx="2.6" ry="1.8"/><ellipse cx="71" cy="42" rx="2.1" ry="1.6"/>` +
          `<ellipse cx="83" cy="30" rx="2.2" ry="1.7"/><ellipse cx="85" cy="37" rx="2.0" ry="1.5"/><ellipse cx="36" cy="26" rx="2.0" ry="1.5"/>` +
        `</g>` +
        `<path d="M27 21 C44 15 64 16 80 23" fill="none" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2" stroke-linecap="round"/>` +
      `</g>` +
      // Upturned crappie mouth & gill plate
      `<path d="M13 33 C17 34.5 21 37 24 37.5" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M33 23 C37 30 37 39 31 45" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Translucent pectoral fin
      `<path d="M38 38 C46 37 53 40 55 45 C49 46 42 45 38 42 Z" fill="${c("#c4d1b8", "#fef08a")}" fill-opacity="0.8" stroke="${ink}" stroke-width="1.2"/>` +
      _fishEye(24, 29, 3.6, c("#d4db9c", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 3. Cottage Bullfrog — authentic crouched American Bullfrog! Raised twin golden eyes, circular tympanum, folded muscular hind legs & splayed webbed toes
  pier_bullfrog(u, S) {
    const c = (a, b) => (S ? b : a);
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#3a7528", "#ca8a04")],
        ["45%", c("#66a840", "#facc15")],
        ["82%", c("#a8cf69", "#fef08a")],
        ["100%", c("#ece7b2", "#fffbeb")]
      ]) +
      _fishLg(`${u}l`, [
        ["0%", c("#4a8833", "#d99b18")],
        ["100%", c("#2c591d", "#92540a")]
      ]) +
      _fishLg(`${u}t`, [
        ["0%", c("#f4eea8", "#fffbeb")],
        ["100%", c("#d9cf7e", "#fde047")]
      ]);

    const ink = c("#1b3413", "#593408");
    const spot = c("#27501a", "#8a500c");
    const svg =
      // Far raised eye dome peeking over brow (gives iconic double-bumped frog silhouette!)
      `<circle cx="29.5" cy="21" r="4.6" fill="${c("#457d2c", "#ca8a04")}" stroke="${ink}" stroke-width="1.5"/>` +
      // Far front foot peeking out forward
      `<path d="M35 49 L24 55 L29 56.5 L33 54.5 L31 58.5 L36 58 L39 53 Z" fill="${c("#4d8231", "#ca8a04")}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Far hind webbed foot extending behind
      `<path d="M90 52 C99 51 107 53 111 58 C106 58.5 102 58 98 60.5 C94 59 90 58 86 56 Z" fill="${c("#427328", "#b4730c")}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main plump crouched amphibian torso & raised head
      `<path d="M16 35 C16 28 22 23 31 21 C35 16 43 16 47 21 C59 18 76 21 88 29 C97 35 101 44 96 51 C90 55 77 55 61 54 C46 53 33 50 23 45 C18 42 16 39 16 35 Z" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Creamy-yellow inflated bullfrog vocal throat sac
      `<path d="M19 39 C26 41.5 36 42 44 44 C41 49.5 30 50.5 22 45.5 C19 43.5 18.5 41 19 39 Z" fill="url(#${u}t)"/>` +
      // Mottled emerald/olive dorsal markings on back
      `<ellipse cx="57" cy="26" rx="5.5" ry="3.2" fill="${spot}" opacity="0.54"/>` +
      `<ellipse cx="71" cy="28" rx="6.2" ry="3.4" fill="${spot}" opacity="0.52"/>` +
      `<ellipse cx="63" cy="35" rx="4.5" ry="2.8" fill="${spot}" opacity="0.42"/>` +
      `<ellipse cx="83" cy="34" rx="4.8" ry="2.8" fill="${spot}" opacity="0.48"/>` +
      // Distinct circular bullfrog tympanum (ear drum) behind eye!
      `<circle cx="46.5" cy="31" r="4.6" fill="${c("#7c9646", "#e0a522")}" stroke="${ink}" stroke-width="1.3"/>` +
      `<circle cx="46.5" cy="31" r="2.4" fill="${c("#4f6b29", "#b37412")}" opacity="0.65"/>` +
      // Dorsolateral ridge fold curving over tympanum
      `<path d="M41 23 C48 22 53 26 54 33" fill="none" stroke="${c("#274d19", "#78440a")}" stroke-width="1.35" stroke-linecap="round"/>` +
      // Wide frog smile & nostril
      `<path d="M16.5 36 C25 38.5 34 38 41 36" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="22.5" cy="29.5" r="1.15" fill="${ink}"/>` +
      // Powerful folded hind leg (high bent knee + muscular thigh + webbed foot!)
      `<path d="M67 39 C76 31 92 32 98 42 C102 48 99 56 91 58 L67 59 C63 59 62 55 66 53 L83 50 C74 49 65 46 67 39 Z" fill="url(#${u}l)" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M77 37 L81 44 M85 38 L89 45" stroke="${ink}" stroke-opacity="0.45" stroke-width="1.65" stroke-linecap="round"/>` +
      // Foreleg braced down clearly separated from throat + splayed toes
      `<path d="M45 41 C47 47 46 53 43 59 L31 60 L36 56.5 L30 56 L37 52.5 C39 48 40 44 41 40 Z" fill="${c("#66a840", "#facc15")}" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      // Prominent raised bullfrog near eye dome & golden eye
      `<circle cx="36" cy="21.5" r="5.6" fill="${c("#569438", "#eab308")}" stroke="${ink}" stroke-width="1.6"/>` +
      _fishEye(35.5, 21.5, 4.1, c("#f2c94c", "#fffbeb"), ink) +
      // Subtle highlight along back
      `<path d="M52 22.5 C64 20.5 78 23 87 29" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.8" stroke-linecap="round"/>`;

    return { defs, body: svg };
  },

  // 4. Lantern Pier Koi — graceful tapering ornamental carp, Kohaku pearlescent cream-white with flowing vermilion-orange patches, barbels & butterfly fins
  pier_koi(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M14 35 C18 25 32 18 52 19 C71 20 84 26 93 33 L95 35 L93 37 C84 44 70 49 51 49 C32 49 18 44 14 35 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#fff7eb", "#fffbeb")],
        ["55%", c("#fffdf7", "#fde68a")],
        ["100%", c("#e8dfd2", "#eab308")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#fff7e8", "#fffbeb"), "0.92"],
        ["100%", c("#f7cfa0", "#f59e0b"), "0.85"]
      ]) +
      _fishLg(`${u}r`, [
        ["0%", c("#e8491d", "#ea580c")],
        ["100%", c("#f78131", "#f59e0b")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#4a2515", "#693807");
    const svg =
      // Long flowing butterfly caudal tail
      `<path d="M90 33 C98 22 108 15 115 18 C113 26 110 31 105 35 C110 39 113 44 115 52 C108 55 98 48 90 37 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M95 32 C103 26 108 23 112 22 M96 35 L107 35 M95 38 C103 44 108 47 112 48" fill="none" stroke="${c("#d97742", "#b45309")}" stroke-opacity="0.42" stroke-width="1"/>` +
      // Graceful long sweeping koi dorsal fin
      `<path d="M44 20 C52 10 68 9 78 21 L73 25 L43 22 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M51 19 L55 13 M59 19 L64 13 M67 21 L72 16" stroke="${c("#d97742", "#b45309")}" stroke-opacity="0.38" stroke-width="0.9"/>` +
      // Flowing anal & pelvic fins
      `<path d="M68 46 C73 56 81 56 85 45 L79 42 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="M45 47 C47 56 56 58 61 50 L53 45 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Delicate whiskers (barbels) at corner of mouth
      `<path d="M17 37 C13 40 10 42 8 45 M19 38 C16 42 15 45 14 48" fill="none" stroke="${c("#e86f34", "#d97706")}" stroke-width="1.35" stroke-linecap="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped Kohaku/Sanke red-orange flowing patches + tiny ink sumi accents
      `<g clip-path="url(#${u}c)">` +
        `<path d="M17 26 C24 21 33 21 37 26 C39 31 33 35 27 33 C22 32 19 30 17 26 Z" fill="url(#${u}r)"/>` +
        `<path d="M43 18 C52 16 64 18 68 26 C70 33 63 39 54 38 C46 37 40 30 43 18 Z" fill="url(#${u}r)"/>` +
        `<path d="M74 23 C82 22 90 28 91 36 C86 41 78 40 75 35 C72 30 72 26 74 23 Z" fill="url(#${u}r)"/>` +
        `<ellipse cx="42" cy="36" rx="3.2" ry="2.2" fill="${c("#241f21", "#78350f")}" opacity="0.82"/>` +
        `<ellipse cx="70" cy="24" rx="2.6" ry="1.9" fill="${c("#241f21", "#78350f")}" opacity="0.82"/>` +
        `<path d="M25 22 C44 18 65 20 82 27" fill="none" stroke="#ffffff" stroke-opacity="0.4" stroke-width="2" stroke-linecap="round"/>` +
      `</g>` +
      // Gill curve & downturned carp mouth
      `<path d="M33 24 C36 31 36 39 31 44" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>` +
      `<path d="M14 35 C17 36.2 20 36.5 22 35.5" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      // Wide flowing butterfly pectoral fin
      `<path d="M36 38 C45 37 56 42 58 51 C50 54 40 50 36 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="M39 40 L52 46 M39 43 L49 49" stroke="${c("#d97742", "#b45309")}" stroke-opacity="0.35" stroke-width="0.9"/>` +
      _fishEye(23.5, 30.5, 3.2, c("#f4b952", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 5. Golden Dock Carp — heavy-shouldered arched golden mirror carp; Shiny becomes a dazzling Platinum-Pearl Ogon Carp with rose-gold fins!
  pier_golden_carp(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M13 38 C16 26 28 16 49 15 C69 14 82 22 92 32 L95 35 L92 38 C83 48 68 53 49 53 C30 53 16 47 13 38 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#b87314", "#c4b59d")],
        ["28%", c("#f4bc33", "#fffdf7")],
        ["62%", c("#ffe27a", "#f8f4e8")],
        ["100%", c("#d98b1e", "#e5c88e")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#ffdc73", "#fff7d6")],
        ["100%", c("#c97316", "#d99b42")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#4d2c07", "#5c4a2e");
    const svg =
      // Broad golden forked-rounded tail
      `<path d="M90 32 C98 23 107 17 114 20 C111 28 109 32 106 35 C109 39 111 43 114 51 C107 53 98 47 90 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M95 32 L109 24 M96 35 L107 35 M95 38 L109 46" stroke="${ink}" stroke-opacity="0.35" stroke-width="1"/>` +
      // Long continuous carp dorsal fin along arched back
      `<path d="M39 17 C45 8 72 9 84 23 L80 28 L38 20 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M46 16 L49 11 M54 16 L57 11 M62 17 L66 12 M70 19 L74 15" stroke="${ink}" stroke-opacity="0.32" stroke-width="0.95"/>` +
      // Anal & pelvic fins
      `<path d="M68 49 C73 59 81 59 85 47 L79 44 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M44 50 C47 59 55 60 60 52 L52 47 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Fleshy carp barbels
      `<path d="M16 40 C12 42 9 45 8 48 M18 41 C16 44 15 47 15 50" fill="none" stroke="${c("#c47514", "#c9953c")}" stroke-width="1.6" stroke-linecap="round"/>` +
      // Main heavy body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.85" stroke-linejoin="round"/>` +
      // Clipped large golden carp scale arcs & dorsal luster
      `<g clip-path="url(#${u}c)">` +
        `<g fill="none" stroke="${c("#9c5b0b", "#b89b63")}" stroke-width="1.05" opacity="0.48">` +
          `<path d="M43 24 A5 5 0 0 1 43 32 M51 22 A5 5 0 0 1 51 30 M59 22 A5 5 0 0 1 59 30 M67 24 A5 5 0 0 1 67 32 M75 27 A5 5 0 0 1 75 35"/>` +
          `<path d="M47 29 A5 5 0 0 1 47 37 M55 28 A5 5 0 0 1 55 36 M63 28 A5 5 0 0 1 63 36 M71 30 A5 5 0 0 1 71 38 M79 32 A5 5 0 0 1 79 40"/>` +
          `<path d="M43 36 A5 5 0 0 1 43 44 M51 36 A5 5 0 0 1 51 44 M59 36 A5 5 0 0 1 59 44 M67 37 A5 5 0 0 1 67 45"/>` +
        `</g>` +
        `<path d="M24 21 C44 15 66 17 83 26" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2.4" stroke-linecap="round"/>` +
      `</g>` +
      // Gill plate & downturned lip
      `<path d="M34 23 C38 31 38 40 32 47" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M13 38 C16 39.5 20 39.5 22 38" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      // Rounded golden pectoral fin
      `<path d="M38 40 C47 39 55 43 57 49 C50 52 41 49 38 44 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      _fishEye(24, 32, 3.4, c("#fff099", "#93c5fd"), ink);

    return { defs, body: svg };
  },

  /* =========================================================================
   * ZONE 2: MISTY LAKE
   * ========================================================================= */

  // 6. Mist Yellow Perch — golden-yellow flanks, 6-7 dark triangular olive-brown vertical bars, TWO separate dorsal fins, bright orange-red lower fins!
  lake_perch(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M12 36 C17 26 30 18 50 18 C69 18 82 24 93 33 L95 35 L93 37 C82 44 68 48 49 48 C30 48 17 44 12 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#4a5d24", "#c28738")],
        ["32%", c("#bfa632", "#fff4c2")],
        ["68%", c("#ecc94b", "#ffe999")],
        ["100%", c("#f7ecc2", "#ffffff")]
      ]) +
      _fishLg(`${u}o`, [
        ["0%", c("#f28529", "#fb7185")],
        ["100%", c("#d94418", "#be123c")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#2a2610", "#593307");
    const svg =
      // Slightly forked amber-orange tail
      `<path d="M91 32 C98 25 106 20 112 22 C109 28 107 32 104 35 C107 38 109 42 112 48 C106 50 98 45 91 38 Z" fill="${c("#d4922a", "#f59e0b")}" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      // First spiny dorsal fin (distinctive arched spiky fin!)
      `<path d="M36 20 L40 10 L45 14 L49 8 L54 13 L58 10 L62 19 Z" fill="${c("#b59a38", "#eab308")}" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      `<circle cx="57" cy="15" r="1.8" fill="#1a1a10" opacity="0.72"/>` +
      // Second separate soft dorsal fin
      `<path d="M64 20 L68 12 C74 11 80 14 82 23 L78 26 L64 23 Z" fill="${c("#c4a83b", "#facc15")}" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Iconic bright red-orange anal & pelvic fins!
      `<path d="M67 45 C71 55 79 56 83 45 L77 42 Z" fill="url(#${u}o)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M40 46 C43 56 51 57 56 49 L48 45 Z" fill="url(#${u}o)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped 6 bold triangular dark olive-brown vertical saddle bars
      `<g clip-path="url(#${u}c)">` +
        `<g fill="${c("#323a14", "#7c470b")}" opacity="0.78">` +
          `<path d="M37 16 L43 16 L40 37 Z"/>` +
          `<path d="M46 16 L53 16 L49 41 Z"/>` +
          `<path d="M56 16 L63 16 L59 42 Z"/>` +
          `<path d="M66 17 L73 17 L69 40 Z"/>` +
          `<path d="M76 20 L82 20 L78 39 Z"/>` +
          `<path d="M84 24 L89 24 L86 38 Z"/>` +
        `</g>` +
        `<path d="M24 22 C43 18 65 19 82 27" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.8" stroke-linecap="round"/>` +
      `</g>` +
      // Gill cover with sharp perch preopercle & mouth
      `<path d="M32 23 C36 29 36 37 30 43" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M12 36 C16 37 21 37 24 35.5" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      // Bright amber-orange pectoral fin
      `<path d="M36 37 C45 36 52 39 54 44 C48 46 40 45 36 41 Z" fill="url(#${u}o)" fill-opacity="0.88" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      _fishEye(23, 30, 3.3, c("#f2cf4e", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 7. Rainbow Trout — streamlined salmonid torpedo, blue-green back, unmistakable rosy-pink lateral stripe, crisp black speckles on back/dorsal/tail, adipose fin!
  lake_trout(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M10 35 C15 26 28 20 50 20 C70 20 84 25 94 32 L96 34 L94 37 C84 44 69 48 49 48 C29 48 16 43 10 35 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#2e615c", "#b87b12")],
        ["32%", c("#5c9487", "#f5c438")],
        ["52%", c("#c8d6d2", "#fef08a")],
        ["100%", c("#f4f6f4", "#fffbeb")]
      ]) +
      _fishLg(`${u}p`, [
        ["0%", c("#ec6f8c", "#fb7185"), "0"],
        ["20%", c("#f06c8e", "#f472b6"), "0.82"],
        ["78%", c("#f48fa4", "#fda4af"), "0.75"],
        ["100%", c("#f48fa4", "#fda4af"), "0"]
      ], "0%", "0%", "100%", "0%") +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#1c3330", "#5e3608");
    const sp = c("#1b2a28", "#6e3c08");
    const svg =
      // Squared/slightly forked speckled salmonid tail
      `<path d="M92 31 C99 24 107 19 113 21 C111 28 110 32 108 34 C110 37 111 41 113 48 C107 50 99 45 92 38 Z" fill="${c("#7aa398", "#eab308")}" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      `<g fill="${sp}" opacity="0.72"><circle cx="101" cy="28" r="1"/><circle cx="106" cy="26" r="0.95"/><circle cx="103" cy="34" r="1"/><circle cx="106" cy="40" r="0.95"/><circle cx="101" cy="42" r="1"/></g>` +
      // Single mid-back dorsal fin with black spots
      `<path d="M47 21 L52 11 C59 10 65 13 67 22 Z" fill="${c("#759e93", "#eab308")}" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      `<g fill="${sp}" opacity="0.75"><circle cx="54" cy="15" r="1"/><circle cx="59" cy="14" r="0.95"/><circle cx="62" cy="18" r="0.95"/></g>` +
      // Signature trout ADIPOSE fin near tail!
      `<path d="M80 26 C83 21 87 22 88 28 Z" fill="${c("#689186", "#d97706")}" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      // Anal & pelvic fins (white-edged salmonid fins)
      `<path d="M72 44 C76 53 83 53 86 43 L80 41 Z" fill="${c("#c4a89e", "#fde047")}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      `<path d="M48 46 C51 54 57 55 61 48 L54 44 Z" fill="${c("#cfa8a0", "#fde047")}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped rosy rainbow stripe + crisp dorsal black speckles
      `<g clip-path="url(#${u}c)">` +
        `<path d="M22 33 C42 30 68 30 92 34 L92 39 C68 37 42 38 22 38 Z" fill="url(#${u}p)"/>` +
        `<ellipse cx="29" cy="35" rx="5.5" ry="3.2" fill="${c("#eb6b8b", "#fb7185")}" opacity="0.52"/>` +
        `<g fill="${sp}" opacity="0.78">` +
          `<circle cx="34" cy="24" r="1.05"/><circle cx="40" cy="22" r="1.1"/><circle cx="44" cy="27" r="0.95"/><circle cx="48" cy="23" r="1.1"/>` +
          `<circle cx="53" cy="26" r="1.05"/><circle cx="57" cy="22" r="1.1"/><circle cx="62" cy="27" r="1.0"/><circle cx="66" cy="23" r="1.05"/>` +
          `<circle cx="71" cy="28" r="1.0"/><circle cx="75" cy="25" r="1.05"/><circle cx="80" cy="29" r="0.95"/><circle cx="85" cy="31" r="1.0"/>` +
          `<circle cx="37" cy="29" r="0.9"/><circle cx="51" cy="30" r="0.9"/><circle cx="65" cy="31" r="0.95"/><circle cx="78" cy="33" r="0.9"/>` +
        `</g>` +
        `<path d="M24 23 C45 20 67 21 85 28" fill="none" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.8" stroke-linecap="round"/>` +
      `</g>` +
      // Mouth & gill curve
      `<path d="M10 35 C15 37 21 37 24 35.5" fill="none" stroke="${ink}" stroke-width="1.55" stroke-linecap="round"/>` +
      `<path d="M31 24 C34 30 34 38 29 44" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>` +
      // Pectoral fin
      `<path d="M35 39 C43 38 49 41 51 45 C45 47 38 46 35 42 Z" fill="${c("#d6b6aa", "#fde68a")}" fill-opacity="0.86" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      _fishEye(21, 30.5, 3.1, c("#e6d59c", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 8. Moss Largemouth — robust muscular predator bass, large jaw extending past eye, deeply notched spiny/soft dorsal, rich moss-olive back & broad jagged dark horizontal stripe!
  lake_largemouth(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M9 36 C13 28 24 20 44 19 C66 18 82 24 93 32 L95 35 L93 38 C82 46 66 51 45 51 C26 51 14 45 9 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#2e4d23", "#9c660e")],
        ["36%", c("#5f8c44", "#eab308")],
        ["70%", c("#9db87a", "#fde68a")],
        ["100%", c("#eef2e0", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#688c4a", "#d99b18")],
        ["100%", c("#3c5929", "#8a4d09")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#1b2e14", "#573207");
    const svg =
      // Broad muscular slightly-forked bass tail
      `<path d="M90 31 C98 24 107 19 113 21 C110 28 109 32 106 35 C109 38 110 42 113 49 C107 51 98 46 90 39 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      // Deeply notched bass dorsal fin (spiny front + rounded soft rear)
      `<path d="M39 20 L43 11 L48 15 L52 10 L57 14 L61 18 C65 12 75 11 81 21 L78 26 L38 22 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Anal & pelvic fins
      `<path d="M68 47 C72 56 80 56 84 46 L78 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M40 48 C43 56 50 57 54 50 L47 46 Z" fill="${c("#8fad6c", "#fde047")}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped signature broad jagged dark lateral bass stripe + dorsal moss mottling
      `<g clip-path="url(#${u}c)">` +
        `<path d="M26 32 L34 30 L41 34 L49 29 L57 34 L65 30 L73 34 L82 31 L91 34 L91 38 L81 36 L73 39 L65 35 L57 39 L49 35 L41 39 L33 36 L26 37 Z" fill="${c("#1e3616", "#734109")}" opacity="0.78"/>` +
        `<path d="M36 18 L40 24 M48 17 L52 24 M60 18 L63 25 M72 21 L74 27" stroke="${c("#1d3316", "#78440a")}" stroke-width="3.2" stroke-linecap="round" opacity="0.35"/>` +
        `<path d="M23 23 C43 19 65 20 82 27" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.9" stroke-linecap="round"/>` +
      `</g>` +
      // Iconic BIG largemouth jaw extending PAST the rear edge of the eye!
      `<path d="M9 36 C15 39 22 40 28 38.5" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linecap="round"/>` +
      `<path d="M10 38 C16 42 23 42 28 40" fill="none" stroke="${ink}" stroke-width="1.15" stroke-opacity="0.65" stroke-linecap="round"/>` +
      // Gill cover
      `<path d="M34 23 C38 30 38 39 32 45" fill="none" stroke="${ink}" stroke-width="1.45" stroke-linecap="round"/>` +
      // Pectoral fin
      `<path d="M38 39 C46 38 53 41 55 46 C49 48 41 47 38 43 Z" fill="${c("#97b572", "#fde68a")}" fill-opacity="0.88" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      _fishEye(21.5, 30.5, 3.2, c("#d4b44a", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 9. Glass Walleye — sleek cylindrical predator, conical snout, large glassy reflective milky-gold eye, 2 separate spiky/soft dorsals, iconic WHITE lower tail tip!
  lake_walleye(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M8 36 C15 27 29 22 50 22 C71 22 86 27 95 33 L97 35 L95 37 C85 43 70 46 49 46 C28 46 15 43 8 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#4a4a22", "#a36c0f")],
        ["38%", c("#9e9444", "#eab308")],
        ["72%", c("#d6c776", "#fde68a")],
        ["100%", c("#f4f0d8", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#b8a852", "#eab308")],
        ["100%", c("#6e652a", "#8a4d09")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#2a2612", "#593307");
    const svg =
      // Forked tail with iconic BRIGHT WHITE lower lobe tip!
      `<path d="M93 32 C100 25 108 20 114 22 C111 28 109 32 106 35 C109 38 111 42 114 48 C108 50 100 45 93 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      `<path d="M107 43 L113.5 47.5 C110 49.3 105 47.8 102 45 Z" fill="#ffffff" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>` +
      // First tall spiny dorsal with dark rear blotch
      `<path d="M35 23 L39 12 L44 15 L48 10 L53 14 L57 12 L61 22 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      `<ellipse cx="57" cy="18.5" rx="2.6" ry="2.2" fill="#18180e" opacity="0.78"/>` +
      // Second separate soft dorsal
      `<path d="M64 23 L68 14 C74 13 80 16 83 25 L79 27 L64 25 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Anal fin (white edge) & pelvic fin
      `<path d="M70 44 C74 53 81 53 85 43 L79 41 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      `<path d="M39 45 C42 53 49 54 53 47 L46 44 Z" fill="${c("#d4c678", "#fde047")}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped brassy olive saddle mottling
      `<g clip-path="url(#${u}c)">` +
        `<g fill="${c("#45421b", "#7c470b")}" opacity="0.46">` +
          `<path d="M38 20 L46 20 L43 34 L36 33 Z"/>` +
          `<path d="M52 20 L60 20 L57 35 L50 34 Z"/>` +
          `<path d="M66 21 L74 22 L71 36 L64 35 Z"/>` +
          `<path d="M79 24 L86 26 L83 36 L77 35 Z"/>` +
        `</g>` +
        `<path d="M22 25 C44 21 68 23 86 29" fill="none" stroke="#fffef2" stroke-opacity="0.34" stroke-width="1.8" stroke-linecap="round"/>` +
      `</g>` +
      // Toothed predator mouth & gill cover
      `<path d="M8 36 C14 38 21 38 25 36.5" fill="none" stroke="${ink}" stroke-width="1.55" stroke-linecap="round"/>` +
      `<path d="M31 25 C34 31 34 38 29 43" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Pectoral fin
      `<path d="M36 39 C44 38 50 40 52 44 C46 46 39 45 36 42 Z" fill="${c("#d8cb7e", "#fde68a")}" fill-opacity="0.86" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      // Signature large glassy milky-reflective "walleye" eye!
      `<circle cx="20.5" cy="30.5" r="4.1" fill="${c("#e8f4e8", "#ffffff")}" stroke="${ink}" stroke-width="1.1"/>` +
      `<circle cx="20.5" cy="30.5" r="2.7" fill="${c("#9eb8a8", "#fde047")}" opacity="0.85"/>` +
      `<circle cx="20.2" cy="30.5" r="1.5" fill="#182226"/>` +
      `<circle cx="19.1" cy="29.3" r="1.15" fill="#ffffff"/>`;

    return { defs, body: svg };
  },

  // 10. Phantom Muskie — long lean arrow-like pike body, concave duckbill snout with teeth, single dorsal & anal set FAR BACK, pointed deeply forked tail, bold vertical tiger bars!
  lake_muskie(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M4 33 C11 30.5 20 29.5 29 24.5 C44 22 69 22 86 27 L96 32 L97 35 L95 38 C84 43 66 46 43 45 C26 44 14 42 5 37.5 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#3a594b", "#9e6b10")],
        ["38%", c("#7ea38e", "#eab308")],
        ["74%", c("#c7ded0", "#fde68a")],
        ["100%", c("#f0f7f2", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#d47e5e", "#f59e0b")],
        ["100%", c("#944630", "#a8520b")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#182b22", "#573207");
    const svg =
      // Sharply pointed deeply forked muskie tail (reddish-tinted!)
      `<path d="M93 32 L116 17 L107 35 L116 53 L93 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      // Signature pike/muskie dorsal fin set FAR BACK near the tail!
      `<path d="M72 25 C77 14 86 14 90 27 L85 29 L71 27 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Matching anal fin set directly beneath dorsal near tail!
      `<path d="M73 42 C78 54 86 54 90 41 L84 39 L72 40 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Pelvic fin mid-belly
      `<path d="M50 43 C53 51 60 52 63 45 L56 42 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main arrow-like torpedo body + concave duckbill snout
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped bold vertical tiger/chevron bars
      `<g clip-path="url(#${u}c)">` +
        `<g stroke="${c("#213b2f", "#7a4609")}" stroke-width="2.7" stroke-linecap="round" opacity="0.68">` +
          `<path d="M35 22 L33 42 M42 22 L40 43 M49 22 L47 43 M56 22 L54 43 M63 23 L61 43 M70 24 L68 42 M77 26 L75 41 M84 28 L82 40"/>` +
        `</g>` +
        `<path d="M26 26 C46 23 68 24 86 29" fill="none" stroke="#ffffff" stroke-opacity="0.34" stroke-width="1.7" stroke-linecap="round"/>` +
      `</g>` +
      // Long duckbill mouth with sharp predator teeth
      `<path d="M5 35.5 C12 37 20 37.2 26 36" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M9 36 L10 38.2 M13 36.5 L14 38.7 M17 36.6 L18 38.8 M21 36.4 L22 38.4" stroke="#ffffff" stroke-width="1.05" stroke-linecap="round"/>` +
      // Gill cover
      `<path d="M30 25.5 C33 31 33 38 29 43" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Pectoral fin low on chest
      `<path d="M32 40 C40 40 46 42 48 47 C41 48 35 47 32 43 Z" fill="url(#${u}f)" fill-opacity="0.9" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      _fishEye(22, 30.5, 2.9, c("#ecd16a", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  /* =========================================================================
   * ZONE 3: AMBER RIVER
   * ========================================================================= */

  // 11. Current Dace — nimble slender stream minnow, blunt slightly overhanging snout, crisp dark lateral stripe through eye to deeply forked tail
  river_dace(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M12 35 C16 28 28 23 48 23 C68 23 82 28 93 33 L95 35 L93 37 C82 42 67 45 48 45 C29 45 16 41 12 35 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#4c6473", "#ad7814")],
        ["38%", c("#8da9ba", "#f4c842")],
        ["66%", c("#dce7ee", "#fef3c7")],
        ["100%", c("#f7fafc", "#fffbeb")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#1f3340", "#5c3508");
    const svg =
      // Nimble deeply forked minnow tail
      `<path d="M91 33 L112 21 L105 35 L112 49 L91 37 Z" fill="${c("#b8ccd8", "#fde047")}" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Single centered triangular dorsal fin
      `<path d="M47 24 L54 13 C59 13 64 17 65 25 Z" fill="${c("#a6bfce", "#facc15")}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Small anal & pelvic fins
      `<path d="M68 42 C72 50 78 50 81 41 L76 40 Z" fill="${c("#c4d6e0", "#fde68a")}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      `<path d="M46 44 C49 51 54 51 57 45 L51 43 Z" fill="${c("#d4e2ea", "#fef08a")}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      // Main slender minnow body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.65" stroke-linejoin="round"/>` +
      // Clipped signature blacknose dace horizontal dark lateral band + silver highlight
      `<g clip-path="url(#${u}c)">` +
        `<path d="M12 34 C32 32 66 32 94 34.5 L94 37.5 C66 36 32 36 12 37 Z" fill="${c("#273b47", "#7c470b")}" opacity="0.72"/>` +
        `<path d="M12 31.5 C34 29.5 66 30 93 33" fill="none" stroke="${c("#e8c88c", "#fff7cc")}" stroke-width="1.3" opacity="0.6"/>` +
        `<path d="M24 25.5 C44 23 66 24 84 29" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.5" stroke-linecap="round"/>` +
      `</g>` +
      // Slightly subterminal overhanging dace mouth & gill
      `<path d="M13 37 C17 37.5 20 37 22 36" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M31 27 C33 32 33 37 29 42" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>` +
      // Delicate pectoral fin
      `<path d="M34 39 C41 38 46 40 48 44 C43 45 37 44 34 41 Z" fill="${c("#d2e2eb", "#fef08a")}" fill-opacity="0.88" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>` +
      _fishEye(22, 32, 2.9, c("#dce8f0", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 12. Amber Smallmouth — "bronzeback" river bass, ruby-red eye, jaw ends BEFORE rear of eye, warm bronze-amber body with vertical dark bronze tiger bars & cheek stripes!
  river_smallmouth(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M11 36 C16 26 28 19 48 18 C68 18 82 24 93 32 L95 35 L93 38 C82 46 66 50 47 50 C28 50 15 44 11 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#5c4318", "#b88a32")],
        ["35%", c("#a87d32", "#fff2b8")],
        ["70%", c("#d9b462", "#fde68a")],
        ["100%", c("#f2e6c2", "#ffffff")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#bd9342", "#fde047")],
        ["100%", c("#6e501c", "#b45309")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#36260c", "#593207");
    const svg =
      // Broad muscular bronze tail
      `<path d="M90 31 C98 24 106 19 113 21 C110 28 109 32 106 35 C109 38 110 42 113 49 C106 51 98 46 90 39 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      // Shallowly notched smallmouth dorsal fin (connected!)
      `<path d="M39 19 L43 11 L48 14 L52 10 L57 14 L61 15 C66 11 75 11 81 21 L78 26 L38 21 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Anal & pelvic fins
      `<path d="M67 46 C71 55 79 56 84 46 L78 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M40 47 C43 56 50 57 54 49 L47 45 Z" fill="${c("#cfa858", "#fde047")}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped vertical dark bronze tiger bars + radiating cheek bars!
      `<g clip-path="url(#${u}c)">` +
        `<g stroke="${c("#4d3510", "#7c470b")}" stroke-width="3.2" stroke-linecap="round" opacity="0.58">` +
          `<path d="M40 18 L39 39 M48 18 L47 41 M56 18 L55 41 M64 19 L63 40 M72 21 L71 39 M80 24 L79 38"/>` +
        `</g>` +
        `<path d="M25 32 L33 34 M24 35 L32 39" stroke="${c("#4d3510", "#7c470b")}" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>` +
        `<path d="M24 22 C44 18 65 19 82 27" fill="none" stroke="#fff7dc" stroke-opacity="0.3" stroke-width="1.8" stroke-linecap="round"/>` +
      `</g>` +
      // Shorter smallmouth jaw (stops under/before eye!) & gill cover
      `<path d="M11 36 C15 37.8 19 38 22 36.8" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M33 23 C37 30 37 38 31 44" fill="none" stroke="${ink}" stroke-width="1.45" stroke-linecap="round"/>` +
      // Pectoral fin
      `<path d="M37 39 C45 38 52 40 54 45 C48 47 40 46 37 42 Z" fill="${c("#d4ae62", "#fde68a")}" fill-opacity="0.88" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      // Iconic RUBY-RED smallmouth bass eye!
      _fishEye(22.5, 30.5, 3.2, c("#dc4836", "#f97316"), ink);

    return { defs, body: svg };
  },

  // 13. Channel Whisker (Channel Catfish) — flattened broad head, sweeping long maxillary & chin barbels (whiskers!), tall sharp triangular dorsal, fleshy adipose fin, deeply forked tail, slate-blue-olive with scattered dark pepper spots!
  river_catfish(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M12 37 C14 31 23 25 38 23 C58 21 78 26 93 33 L95 35 L93 38 C79 44 60 47 39 47 C23 47 13 43 12 37 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#4a5159", "#a37014")],
        ["38%", c("#7a8288", "#eab308")],
        ["74%", c("#b8bec0", "#fde68a")],
        ["100%", c("#e5e6e0", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#8b9196", "#eab308")],
        ["100%", c("#555a60", "#8a4d09")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#23272b", "#593207");
    const barb = c("#3b3f45", "#92520b");
    const svg =
      // Deeply forked channel catfish tail!
      `<path d="M91 33 L114 20 L105 35 L114 50 L91 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      // Tall pointed spiny catfish dorsal fin
      `<path d="M38 24 L43 9 C48 11 52 17 53 24 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Signature fleshy ADIPOSE fin!
      `<path d="M74 27 C78 21 84 22 86 30 Z" fill="${c("#6f767d", "#d97706")}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Long rounded catfish anal fin
      `<path d="M58 45 C63 54 78 54 85 41 L78 39 L58 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Pelvic fin
      `<path d="M44 46 C46 53 52 54 55 47 L49 44 Z" fill="${c("#9fa5aa", "#fde047")}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Upper nasal barbel behind snout
      `<path d="M17 31 C13 26 9 23 6 22" fill="none" stroke="${barb}" stroke-width="1.45" stroke-linecap="round"/>` +
      // Main smooth scaleless catfish body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped channel catfish dark pepper spots + sleek metallic highlight
      `<g clip-path="url(#${u}c)">` +
        `<g fill="${c("#272c30", "#784209")}" opacity="0.65">` +
          `<circle cx="44" cy="30" r="1.25"/><circle cx="52" cy="34" r="1.35"/><circle cx="58" cy="28" r="1.2"/>` +
          `<circle cx="63" cy="36" r="1.3"/><circle cx="69" cy="31" r="1.25"/><circle cx="75" cy="36" r="1.15"/>` +
          `<circle cx="49" cy="39" r="1.1"/><circle cx="81" cy="34" r="1.1"/>` +
        `</g>` +
        `<path d="M22 28 C44 23 66 25 85 31" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2" stroke-linecap="round"/>` +
      `</g>` +
      // Wide flat catfish mouth & gill cover
      `<path d="M12 38 C17 39.5 22 39 25 37.5" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M31 26 C34 32 34 39 29 44" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>` +
      // Pointed pectoral fin spine
      `<path d="M33 41 C41 40 48 43 50 48 C43 49 36 47 33 44 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // ICONIC long sweeping maxillary & chin whiskers (barbels)!
      `<path d="M16 38 C10 38 6 42 5 48 M18 39.5 C12 42 10 47 11 53 M21 41 C18 45 18 50 20 54" fill="none" stroke="${barb}" stroke-width="1.6" stroke-linecap="round"/>` +
      _fishEye(22, 32, 2.5, c("#d4c88c", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 14. Copper Chinook (King Salmon) — powerful broad-shouldered salmonid, iconic hooked spawning kype jaw, burnished copper-crimson flanks, adipose fin, spots on back & BOTH lobes of squared-forked tail!
  river_salmon(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M8 34 C11 29 19 23 32 19 C49 16 69 18 85 26 L94 32 L96 35 L94 38 C83 45 66 49 46 49 C29 49 16 44 10 39 L15 37 L11 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#4a3a26", "#9e5f0d")],
        ["32%", c("#b85233", "#ea7e18")],
        ["68%", c("#e07c55", "#facc15")],
        ["100%", c("#d9b498", "#fef3c7")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#9e4a32", "#d97706")],
        ["100%", c("#5c2a1c", "#8a4208")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#2e1810", "#593006");
    const sp = c("#24140e", "#6e3808");
    const svg =
      // Broad squared-forked Chinook tail spotted on BOTH lobes!
      `<path d="M91 31 C99 23 108 18 114 20 C112 27 110 31 108 35 C110 39 112 43 114 50 C108 52 99 47 91 39 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<g fill="${sp}" opacity="0.72"><circle cx="101" cy="27" r="1.05"/><circle cx="106" cy="25" r="1"/><circle cx="104" cy="31" r="1"/><circle cx="104" cy="39" r="1"/><circle cx="107" cy="44" r="1"/><circle cx="101" cy="43" r="1.05"/></g>` +
      // Sturdy salmon dorsal fin
      `<path d="M46 19 L52 10 C59 9 66 13 68 21 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Signature adipose fin!
      `<path d="M80 25 C84 20 88 21 89 28 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      // Anal & pelvic fins
      `<path d="M70 44 C74 54 83 54 87 43 L80 41 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M47 47 C50 55 57 56 61 49 L54 45 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main powerful body with hooked kype snout
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped dark olive-bronze head wash + copper lateral flush + irregular dorsal spots
      `<g clip-path="url(#${u}c)">` +
        `<path d="M7 22 L32 22 C35 30 34 40 28 47 L7 47 Z" fill="${c("#4a422b", "#b47312")}" opacity="0.48"/>` +
        `<g fill="${sp}" opacity="0.72">` +
          `<circle cx="38" cy="23" r="1.15"/><circle cx="44" cy="21" r="1.2"/><circle cx="49" cy="25" r="1.1"/><circle cx="55" cy="21" r="1.2"/>` +
          `<circle cx="61" cy="24" r="1.15"/><circle cx="67" cy="22" r="1.15"/><circle cx="73" cy="26" r="1.1"/><circle cx="79" cy="28" r="1.05"/>` +
          `<circle cx="42" cy="28" r="1.0"/><circle cx="53" cy="29" r="1.05"/><circle cx="65" cy="29" r="1.0"/>` +
        `</g>` +
        `<path d="M24 22 C45 17 67 19 84 27" fill="none" stroke="#ffd8b8" stroke-opacity="0.34" stroke-width="2" stroke-linecap="round"/>` +
      `</g>` +
      // Hooked spawning kype jaw line & gill cover
      `<path d="M9 35.5 C15 37.5 21 38 25 36.5" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round"/>` +
      `<path d="M32 23 C35 30 35 38 30 45" fill="none" stroke="${ink}" stroke-width="1.45" stroke-linecap="round"/>` +
      // Pectoral fin
      `<path d="M35 39 C44 38 51 41 53 46 C46 48 39 47 35 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      _fishEye(21, 30, 3.0, c("#e6b960", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 15. Ancient Sturgeon — prehistoric armored giant! Long pointed shovel snout, 4 hanging underside barbels, diamond bony dorsal & lateral scutes, dorsal set far back, shark-like HETEROCERCAL tail (upper lobe much longer)!
  river_sturgeon(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M5 36 C11 32 19 29 29 26 C46 23 68 24 85 30 L96 34 L95 38 C82 42 64 43 43 43 C24 43 13 41 5 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#3e4a56", "#9c6d12")],
        ["42%", c("#6b7987", "#eab308")],
        ["78%", c("#a9b5be", "#fde68a")],
        ["100%", c("#dce3e6", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#768594", "#d99b18")],
        ["100%", c("#485460", "#8a4d09")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#1d262e", "#573207");
    const scute = c("#c8d3dc", "#fef08a");
    const svg =
      // Iconic shark-like HETEROCERCAL tail (long sweeping upper lobe, shorter lower lobe!)
      `<path d="M92 33 C101 24 109 15 116 14 C114 23 110 31 103 36 C106 40 107 44 106 49 C100 48 96 42 91 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      // Dorsal fin set far back near tail
      `<path d="M74 28 L80 18 C85 18 88 23 89 31 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Anal & pelvic fins set back
      `<path d="M74 40 C78 49 84 49 87 40 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      `<path d="M56 42 C59 49 65 49 68 42 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Four hanging sensory barbels under the shovel snout!
      `<path d="M14 39 L12 45 M17 40 L16 46 M20 40.5 L20 46" fill="none" stroke="${c("#9aa6b2", "#fde047")}" stroke-width="1.25" stroke-linecap="round"/>` +
      // Row of serrated bony DORSAL SCUTES (armor ridge along back!)
      `<path d="M31 26 L35 21 L39 25 L43 20 L47 24 L51 20 L55 24 L59 21 L63 25 L67 22 L71 26" fill="${scute}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      // Main armored torpedo body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped lateral row of diamond bony scutes + ventral highlight
      `<g clip-path="url(#${u}c)">` +
        `<g fill="${scute}" stroke="${ink}" stroke-width="0.8" opacity="0.88">` +
          `<polygon points="36,34 39,32 42,34 39,36"/>` +
          `<polygon points="44,34 47,32 50,34 47,36"/>` +
          `<polygon points="52,34 55,32 58,34 55,36"/>` +
          `<polygon points="60,34.5 63,32.5 66,34.5 63,36.5"/>` +
          `<polygon points="68,35 71,33 74,35 71,37"/>` +
          `<polygon points="76,35.5 79,33.5 82,35.5 79,37.5"/>` +
        `</g>` +
        `<path d="M22 29 C44 25 66 26 84 31" fill="none" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.6" stroke-linecap="round"/>` +
      `</g>` +
      // Underslung suction mouth & armored cheek plate
      `<path d="M18 40 C22 41 26 40.5 28 39" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M31 27 C34 32 34 38 30 42" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Broad sweeping pectoral fin (gliding plane!)
      `<path d="M33 40 C42 40 49 45 50 51 C42 52 35 48 33 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      _fishEye(22.5, 32, 2.3, c("#c8d6e0", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  /* =========================================================================
   * ZONE 4: SUNSET COAST
   * ========================================================================= */

  // 16. Tidal Mackerel — sleek hyper-streamlined fusiform torpedo, thin tail stalk with tiny dorsal/ventral FINLETS, crescent forked tail, metallic blue-green back with bold wavy dark navy tiger stripes (vermiculations) & mirror-silver belly!
  coast_mackerel(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M9 35 C15 26 30 21 52 21 C71 21 85 27 95 33 L97 35 L95 37 C85 43 71 46 51 46 C30 46 15 42 9 35 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#154c6b", "#9e6b0e")],
        ["32%", c("#2c8ba6", "#eab308")],
        ["54%", c("#c5dde8", "#fef08a")],
        ["100%", c("#f5f9fc", "#fffbeb")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#0f2b3d", "#593207");
    const finCol = c("#568ea6", "#eab308");
    const svg =
      // Razor-sharp deeply forked mackerel crescent tail
      `<path d="M94 34 L114 19 L106 35 L114 51 L94 36 Z" fill="${finCol}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Two small swept mackerel dorsal fins + iconic row of tiny FINLETS!
      `<path d="M40 22 L46 11 C50 12 54 16 55 22 Z" fill="${finCol}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      `<path d="M64 23 L68 16 C71 16 74 19 75 25 Z" fill="${finCol}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      `<path d="M78 26 L80 23 L81 27 M83 28 L85 25 L86 29 M88 30 L90 27 L91 31" fill="${finCol}" stroke="${ink}" stroke-width="1" stroke-linejoin="round"/>` +
      // Small anal fin + ventral finlets!
      `<path d="M66 44 L70 51 C73 50 75 47 76 43 Z" fill="${c("#8cb4c4", "#fde047")}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      `<path d="M79 42 L81 45 L82 41 M84 40 L86 43 L87 39 M89 39 L91 41 L92 38" fill="${c("#8cb4c4", "#fde047")}" stroke="${ink}" stroke-width="1" stroke-linejoin="round"/>` +
      // Pelvic fin
      `<path d="M39 44 C41 50 46 50 49 45 Z" fill="${c("#b4d0dc", "#fef08a")}" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      // Main sleek torpedo body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>` +
      // Clipped signature wavy dark navy tiger stripes (vermiculations) ONLY on upper half!
      `<g clip-path="url(#${u}c)">` +
        `<g fill="none" stroke="${c("#0d2c42", "#78440a")}" stroke-width="2.1" stroke-linecap="round" opacity="0.82">` +
          `<path d="M35 20 Q38 26 34 32"/>` +
          `<path d="M42 20 Q46 26 41 33"/>` +
          `<path d="M49 20 Q53 27 48 33"/>` +
          `<path d="M56 20 Q60 27 56 33"/>` +
          `<path d="M63 21 Q67 27 63 33"/>` +
          `<path d="M70 22 Q73 28 70 33"/>` +
          `<path d="M77 24 Q80 29 77 33"/>` +
          `<path d="M84 27 Q86 31 84 34"/>` +
        `</g>` +
        `<path d="M22 36 C44 37 68 37 90 36" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.8" stroke-linecap="round"/>` +
      `</g>` +
      // Mouth & gill curve
      `<path d="M9 35 C14 36.5 19 36.5 23 35.5" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M30 25 C33 31 33 38 28 43" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>` +
      // Swept pectoral fin
      `<path d="M34 37 C41 36 47 38 49 42 C43 43 37 42 34 40 Z" fill="${c("#9ec2d2", "#fde68a")}" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>` +
      _fishEye(20.5, 31.5, 3.0, c("#e6f2f8", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 17. Sandbar Flounder — iconic asymmetrical flatfish! Broad diamond-oval flat body, continuous fringed perimeter dorsal/anal fin ribbon, rounded fan tail, BOTH eyes migrated on upper eyed side, sandy mottled skin with ringed ocelli!
  coast_flounder(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M13 34 C20 22 38 14 59 15 C78 16 90 25 95 34 C90 43 78 52 59 53 C38 54 20 46 13 34 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#9e7c4c", "#c98b16")],
        ["50%", c("#c7a670", "#f7cc4c")],
        ["100%", c("#8c6c40", "#b37310")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#d9be8c", "#fde047"), "0.92"],
        ["100%", c("#9c7c4e", "#a16207"), "0.92"]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#3d2b14", "#5c3407");
    const spot = c("#5c4220", "#854d0e");
    const svg =
      // Continuous fringed flatfish dorsal & anal fin ribbon wrapping the whole diamond oval!
      `<path d="M22 25 C31 11 50 7 69 10 C82 12 91 20 96 29 L96 39 C91 48 82 56 69 58 C50 61 31 57 22 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Delicate radiating fin rays around the entire perimeter ribbon
      `<g stroke="${ink}" stroke-opacity="0.32" stroke-width="0.85">` +
        `<path d="M35 16 L33 11 M46 13 L45 8 M58 13 L58 8 M70 15 L72 10 M81 19 L84 15"/>` +
        `<path d="M35 52 L33 57 M46 55 L45 60 M58 55 L58 60 M70 53 L72 58 M81 49 L84 53"/>` +
      `</g>` +
      // Rounded fan-shaped flounder caudal tail
      `<path d="M93 30 C100 24 109 22 113 26 C115 31 115 37 113 42 C109 46 100 44 93 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      `<path d="M97 31 L110 28 M98 34 L111 34 M97 37 L110 40" stroke="${ink}" stroke-opacity="0.32" stroke-width="0.9"/>` +
      // Main diamond-oval flatfish body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped camouflaged sandy speckles + iconic ringed ocelli (eye-spots) + curved lateral line!
      `<g clip-path="url(#${u}c)">` +
        `<path d="M34 34 C41 28 49 28 54 34 L94 34" fill="none" stroke="${ink}" stroke-opacity="0.35" stroke-width="1.2" stroke-linecap="round"/>` +
        // Ringed ocelli (classic summer flounder markings)
        `<circle cx="52" cy="24" r="4.1" fill="${c("#e8d3a8", "#fef9c3")}" opacity="0.65"/><circle cx="52" cy="24" r="2.2" fill="${spot}" opacity="0.78"/>` +
        `<circle cx="67" cy="26" r="3.8" fill="${c("#e8d3a8", "#fef9c3")}" opacity="0.65"/><circle cx="67" cy="26" r="2.0" fill="${spot}" opacity="0.78"/>` +
        `<circle cx="55" cy="43" r="4.0" fill="${c("#e8d3a8", "#fef9c3")}" opacity="0.65"/><circle cx="55" cy="43" r="2.1" fill="${spot}" opacity="0.78"/>` +
        `<circle cx="71" cy="41" r="3.6" fill="${c("#e8d3a8", "#fef9c3")}" opacity="0.65"/><circle cx="71" cy="41" r="1.9" fill="${spot}" opacity="0.78"/>` +
        `<circle cx="82" cy="34" r="3.3" fill="${c("#e8d3a8", "#fef9c3")}" opacity="0.6"/><circle cx="82" cy="34" r="1.7" fill="${spot}" opacity="0.75"/>` +
        // Smaller sand speckles
        `<g fill="${spot}" opacity="0.52"><circle cx="40" cy="25" r="1.4"/><circle cx="43" cy="41" r="1.5"/><circle cx="61" cy="33" r="1.4"/><circle cx="76" cy="29" r="1.2"/><circle cx="78" cy="40" r="1.2"/><circle cx="48" cy="36" r="1.1"/></g>` +
      `</g>` +
      // Oblique twisted flatfish mouth & gill curve
      `<path d="M13 34 C17 36.5 21 37 24 35.5" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M33 25 C36 31 36 37 32 43" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>` +
      // Small pectoral fin on upper side
      `<path d="M38 35 C45 34 50 36 52 40 C46 42 40 41 38 38 Z" fill="${c("#d4b682", "#fde68a")}" fill-opacity="0.82" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>` +
      // ICONIC TWO EYES ON THE SAME UPPER SIDE!
      _fishEye(24, 26.5, 3.0, c("#f2d58a", "#fffbeb"), ink) +
      _fishEye(27.5, 32, 3.0, c("#f2d58a", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 18. Coral Red Snapper — stout sloping-forehead reef snapper, bright crimson-red iris, rich coral-vermilion fading to pearlescent pinkish-silver belly, continuous spiny-soft dorsal, long pointed pectoral, broad red emarginated tail!
  coast_snapper(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M11 36 C16 24 31 15 51 15 C70 15 83 23 92 32 L95 35 L92 38 C82 47 68 53 49 53 C30 53 16 46 11 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#b82924", "#c2690a")],
        ["38%", c("#e65045", "#f59e0b")],
        ["72%", c("#f79286", "#fde047")],
        ["100%", c("#fce3de", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#eb5c4d", "#f59e0b")],
        ["100%", c("#a62620", "#a15007")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#4a1210", "#5e3206");
    const svg =
      // Broad slightly emarginated red snapper tail
      `<path d="M90 31 L113 18 C110 26 108 31 106 35 C108 39 110 44 113 52 L90 39 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M95 32 L109 23 M96 35 L106 35 M95 38 L109 47" stroke="${ink}" stroke-opacity="0.3" stroke-width="0.95"/>` +
      // Continuous spiny-to-pointed-soft dorsal fin
      `<path d="M36 17 L41 8 L46 13 L51 7 L56 12 L61 8 L66 13 C73 10 81 13 84 23 L79 26 L36 20 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Pointed coral-red anal fin (signature red snapper pointed anal!)
      `<path d="M64 49 L76 61 C81 58 84 51 84 44 L77 43 L64 47 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Pelvic fin
      `<path d="M39 49 C42 58 50 59 54 52 L46 47 Z" fill="${c("#f28274", "#fde047")}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main stout body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped subtle reef-snapper scale sheen & arched lateral line
      `<g clip-path="url(#${u}c)">` +
        `<path d="M33 27 C48 21 67 22 86 33" fill="none" stroke="${c("#9e221d", "#924d0a")}" stroke-opacity="0.38" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M24 21 C43 16 65 17 82 25" fill="none" stroke="#ffd8d0" stroke-opacity="0.4" stroke-width="2.1" stroke-linecap="round"/>` +
        `<g fill="none" stroke="${c("#b8322a", "#b45309")}" stroke-width="0.9" opacity="0.26">` +
          `<path d="M46 26 A4 4 0 0 1 46 33 M54 25 A4 4 0 0 1 54 32 M62 26 A4 4 0 0 1 62 33 M70 28 A4 4 0 0 1 70 35"/>` +
          `<path d="M50 32 A4 4 0 0 1 50 39 M58 32 A4 4 0 0 1 58 39 M66 33 A4 4 0 0 1 66 40"/>` +
        `</g>` +
      `</g>` +
      // Triangular snapper jaw & gill cover
      `<path d="M11 36 C16 37.8 22 37.5 26 36" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M34 22 C37 30 37 39 31 45" fill="none" stroke="${ink}" stroke-width="1.45" stroke-linecap="round"/>` +
      // Long pointed falcate pectoral fin
      `<path d="M38 38 C48 36 58 40 62 46 C53 47 44 46 38 42 Z" fill="${c("#f58678", "#fde68a")}" fill-opacity="0.9" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      // Iconic BRIGHT RED iris!
      _fishEye(23.5, 29.5, 3.5, c("#ff3b30", "#fb923c"), ink);

    return { defs, body: svg };
  },

  // 19. Silver Barracuda — razor-long slender chrome predator, fierce protruding underslung lower jaw with sharp fangs, 2 widely spaced small dorsals, sharp forked dark-silver tail, upper chevron bars & rear dark ink blotches!
  coast_barracuda(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M4 34.5 C12 30 22 26.5 34 24.5 C51 22.5 73 23.5 90 29 L97 33.5 L97 36.5 C86 42 68 44.5 44 43.5 C25 43.5 12 41 3 38.5 L10 36.5 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#2e485c", "#9c6d12")],
        ["32%", c("#7697ad", "#eab308")],
        ["62%", c("#d9e7f0", "#fef08a")],
        ["100%", c("#f7fafc", "#fffbeb")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#162633", "#573207");
    const finCol = c("#668296", "#d99b18");
    const svg =
      // Sharply forked dark-tipped chrome tail
      `<path d="M94 32.5 L116 17 L107 35 L116 53 L94 37.5 Z" fill="${finCol}" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      // Two widely spaced barracuda dorsal fins!
      `<path d="M46 24.5 L51 13.5 C55 14 58 18 60 25 Z" fill="${finCol}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M74 26 L79 16 C84 16 87 21 88 29 Z" fill="${finCol}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Matching anal fin under second dorsal & mid pelvic fin
      `<path d="M74 41.5 L79 52.5 C84 51.5 87 46.5 88 40 Z" fill="${c("#96aebf", "#fde047")}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M44 42.5 C47 50 53 51 56 44.5 L50 41 Z" fill="${c("#b4c8d6", "#fef08a")}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Razor-slender chrome body with jutting lower jaw
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped upper steel chevron bars + iconic rear dark ink blotches!
      `<g clip-path="url(#${u}c)">` +
        `<g stroke="${c("#243b4d", "#7c470b")}" stroke-width="2.2" stroke-linecap="round" opacity="0.66">` +
          `<path d="M38 23.5 L36 33 M44 23.5 L42 33 M50 23.5 L48 33 M56 23.5 L54 33 M62 24 L60 33 M68 25 L66 33.5 M74 26 L72 34 M80 27.5 L78 34.5"/>` +
        `</g>` +
        `<g fill="${c("#1a2733", "#6e3c08")}" opacity="0.85">` +
          `<circle cx="67" cy="39" r="1.65"/><circle cx="74.5" cy="38" r="1.75"/><circle cx="81.5" cy="39" r="1.5"/>` +
        `</g>` +
        `<path d="M24 28 C46 25 68 26 86 30.5" fill="none" stroke="#ffffff" stroke-opacity="0.48" stroke-width="1.6" stroke-linecap="round"/>` +
      `</g>` +
      // Fierce underslung jaw with visible sharp white fangs!
      `<path d="M6 36 C13 37.5 19 37.8 26 36.4" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M8.5 36.4 L9.7 39.2 L11.2 36.7 M12.8 36.8 L14 39.6 L15.5 37 M17 37 L18.2 39.4 L19.6 36.9" fill="#ffffff" stroke="${ink}" stroke-width="0.35"/>` +
      // Gill cover
      `<path d="M31 26 C34 31.5 34 37.5 30 42" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Pectoral fin
      `<path d="M34 39 C41 38 47 40 49 44.5 C43 45.5 37 44.5 34 42 Z" fill="${c("#b4c8d6", "#fde68a")}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      _fishEye(22.5, 31, 3.0, c("#f0d878", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 20. Sunset Manta Ray — unmistakable soaring diamond-winged oceanic manta ray in dynamic 3/4 gliding profile! Twin forward cephalic horn lobes, sweeping sunset-amber & mahogany triangular pectoral wings, pale belly margin, long trailing whip tail!
  coast_manta(u, S) {
    const c = (a, b) => (S ? b : a);
    const defs =
      _fishLg(`${u}w`, [
        ["0%", c("#7a2c10", "#924d0a")],
        ["45%", c("#c95d28", "#eab308")],
        ["82%", c("#f29d52", "#fde047")],
        ["100%", c("#ffd199", "#fffbeb")]
      ], "0%", "0%", "100%", "100%") +
      _fishLg(`${u}u`, [
        ["0%", c("#ffe3bf", "#fffbeb")],
        ["100%", c("#f2b372", "#facc15")]
      ]) +
      _fishLg(`${u}s`, [
        ["0%", c("#ffbe73", "#fef08a"), "0.9"],
        ["100%", c("#e06e2b", "#f59e0b"), "0.15"]
      ]);

    const ink = c("#3b1507", "#593006");
    const svg =
      // Long graceful trailing whip tail streaming right!
      `<path d="M76 37 C89 39 101 41 115 38" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M76 37 C89 39 101 41 115 38" fill="none" stroke="${c("#b85422", "#eab308")}" stroke-width="1.2" stroke-linecap="round"/>` +
      // Small dorsal finlet at tail base
      `<path d="M73 34 L79 30 L81 36 Z" fill="${c("#8c3514", "#b45309")}" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      // Far (upper/dorsal) sweeping manta wing soaring up-back
      `<path d="M29 29 C40 16 53 7 68 5 C65 16 66 25 75 33 L42 35 Z" fill="${c("#8c3514", "#b45309")}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      // Lower/ventral pale underside peeking along leading edge
      `<path d="M18 35 C28 45 45 55 62 61 C56 50 56 42 64 38 Z" fill="url(#${u}u)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Main soaring dorsal body & near sweeping triangular wing
      `<path d="M19 31 C28 27 42 25 56 26 C66 27 74 31 80 36 C71 42 62 49 60 62 C47 56 34 47 21 38 C17 36 17 33 19 31 Z" fill="url(#${u}w)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Iconic twin forward-pointing cephalic horn lobes flanking the wide mouth!
      `<path d="M22 30 C15 26 9 25 6 27 C9 30 14 32 20 33 Z" fill="${c("#9e3e18", "#ca8a04")}" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      `<path d="M22 37 C15 38 9 40 7 43 C11 44 17 42 23 40 Z" fill="${c("#d97434", "#facc15")}" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>` +
      // Sunset-gold shoulder chevron blaze (iconic oceanic manta white/gold shoulder patches!)
      `<path d="M29 31 C36 27 44 26 51 28 C44 31 38 32 32 33 Z" fill="url(#${u}s)"/>` +
      `<path d="M35 39 C42 42 48 47 54 54 C46 49 40 44 34 41 Z" fill="url(#${u}s)" opacity="0.72"/>` +
      // Subtle gill slits on pale underside edge
      `<path d="M32 42 L34 45 M36 44 L38 47 M40 46 L42 49" stroke="${ink}" stroke-opacity="0.4" stroke-width="1.1" stroke-linecap="round"/>` +
      // Eye positioned cleanly on side of head behind upper cephalic lobe
      _fishEye(23, 30.5, 2.3, c("#ffd27d", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  /* =========================================================================
   * ZONE 5: DEEP HORIZON
   * ========================================================================= */

  // 21. Bluefin Runner (Atlantic Bluefin Tuna) — massive thick muscular torpedo tapering to slender keeled tail stalk, bright YELLOW-GOLD finlets top & bottom, sickle lunate crescent tail, deep midnight-cobalt back & gleaming silver belly!
  ocean_tuna(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M8 35 C15 22 32 15 53 16 C72 17 85 25 96 33 L98 35 L96 37 C85 45 71 51 52 51 C31 51 15 45 8 35 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#102752", "#8f5b0b")],
        ["34%", c("#2659a6", "#eab308")],
        ["58%", c("#b8d0e8", "#fef08a")],
        ["100%", c("#f2f7fc", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#2c5ea8", "#d99b18")],
        ["100%", c("#132b57", "#854808")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#0c1c38", "#573207");
    const gold = c("#f5c73b", "#fff3a6");
    const svg =
      // Powerful stiff sickle-shaped lunate crescent tail!
      `<path d="M95 33 C102 25 109 16 115 14 C112 24 109 30 106 35 C109 40 112 46 115 56 C109 54 102 45 95 37 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      // First low spiny dorsal + tall swept sickle second dorsal!
      `<path d="M36 18 L43 11 L52 16 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      `<path d="M56 17 L64 6 C68 8 69 15 68 21 Z" fill="${c("#e8b938", "#fde047")}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Signature row of bright YELLOW-GOLD dorsal finlets!
      `<path d="M71 21 L73 17 L75 22 M76 23 L78 19 L80 24 M81 26 L83 22 L85 27 M86 28 L88 25 L90 29 M91 31 L93 28 L94 31" fill="${gold}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>` +
      // Swept sickle anal fin + yellow ventral finlets!
      `<path d="M60 49 L67 60 C71 58 72 51 71 45 Z" fill="${c("#e8b938", "#fde047")}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M73 46 L75 50 L77 45 M78 44 L80 48 L82 43 M83 42 L85 45 L87 41 M88 40 L90 43 L92 39" fill="${gold}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>` +
      // Pelvic fin
      `<path d="M38 48 C41 55 47 56 50 50 L44 47 Z" fill="${c("#7aa0c4", "#fde68a")}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      // Main thick muscular fusiform torpedo body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped metallic cobalt iridescent flank sheen + subtle vertical silver-blue shimmer + caudal keel
      `<g clip-path="url(#${u}c)">` +
        `<path d="M22 24 C42 18 65 19 84 28" fill="none" stroke="#85c4ff" stroke-opacity="0.38" stroke-width="2.2" stroke-linecap="round"/>` +
        `<path d="M40 38 L42 46 M48 39 L50 47 M56 39 L58 47 M64 38 L66 46" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2" stroke-linecap="round"/>` +
      `</g>` +
      // Caudal keel ridge
      `<path d="M84 35 L95 35" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Mouth & gill curve
      `<path d="M8 35 C14 37 20 37 24 35.5" fill="none" stroke="${ink}" stroke-width="1.55" stroke-linecap="round"/>` +
      `<path d="M31 22 C35 30 35 39 29 46" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      // Long curved tuna pectoral fin
      `<path d="M36 37 C46 36 55 39 59 44 C51 45 42 44 36 41 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      _fishEye(21, 30.5, 3.2, c("#dcecf8", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 22. Horizon Swordfish — unmistakable broadbill swordfish! Long flat razor-sharp broadbill sword (~1/3 length!), tall rigid swept-back shark-like crescent dorsal fin, NO pelvic fins, massive lunate crescent tail, slate-indigo metallic body!
  ocean_swordfish(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M4 35 L33 31 C40 26 51 23 64 24 C78 25 89 29 98 34 L98 37 C88 42 75 45 58 45 C45 45 36 42 30 38 L22 38 L30 35.5 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#263b54", "#94610c")],
        ["38%", c("#55789c", "#eab308")],
        ["72%", c("#b4c9de", "#fde68a")],
        ["100%", c("#eef4fa", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#34506e", "#ca8a04")],
        ["100%", c("#1c2d40", "#7c470b")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#12202e", "#573207");
    const svg =
      // Massive stiff lunate swordfish crescent tail!
      `<path d="M96 34 C103 25 110 15 116 13 C112 24 110 31 106 35.5 C110 40 112 47 116 58 C110 56 103 46 96 37 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      // ICONIC tall rigid crescent first dorsal fin (high swept-back shark-like peak!)
      `<path d="M48 25 C50 15 56 7 64 5 C61 13 61 19 64 25 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round"/>` +
      // Tiny second dorsal & tiny second anal fin near tail
      `<path d="M84 29 L88 24 L90 31 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M72 42 L78 53 C81 51 82 46 81 41 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Main body + long flat razor-sharp broadbill sword!
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>` +
      // Clipped metallic sheen & silver flank edge
      `<g clip-path="url(#${u}c)">` +
        `<path d="M8 34 L34 32 C48 26 68 26 90 32" fill="none" stroke="#e0f0ff" stroke-opacity="0.45" stroke-width="1.6" stroke-linecap="round"/>` +
      `</g>` +
      // Caudal keel ridge & gill cover
      `<path d="M88 35.5 L96 35.5" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M44 27 C47 32 47 38 43 43" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Long stiff swept scythe-like pectoral fin (NO pelvic fins on real swordfish!)
      `<path d="M48 40 C55 41 62 47 64 55 C57 53 50 48 47 43 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      // Large fierce deep-sea swordfish eye!
      _fishEye(36.5, 32.5, 3.2, c("#8ec5eb", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 23. Abyssal Lantern (Deep-Sea Anglerfish) — bulbous dark violet-plum abyssal body, cavernous upturned jaw bristling with translucent needle fangs, arching bioluminescent illicium stalk with glowing cyan-gold lantern esca bulb!
  ocean_angler(u, S, sil) {
    const c = (a, b) => (S ? b : a);
    const body = "M23 36 C25 22 41 16 59 18 C75 20 86 27 93 36 L93 40 C86 48 74 54 57 55 C38 56 23 49 21 41 L32 39 L23 36 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#24173d", "#7c470b")],
        ["48%", c("#4a336e", "#d99b18")],
        ["100%", c("#1c1130", "#613507")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#684896", "#eab308")],
        ["100%", c("#2c1c47", "#78420a")]
      ]) +
      _fishRg(`${u}g`, [
        ["0%", c("#d9ffff", "#fffbeb"), "1"],
        ["35%", c("#56f0ff", "#fde047"), "0.75"],
        ["100%", c("#38bdf8", "#f59e0b"), "0"]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#120a21", "#4a2805");
    const lampCol = c("#72f7ff", "#fef08a");
    const svg =
      // Ragged abyssal tail fin
      `<path d="M90 35 C98 28 106 23 111 26 C108 31 112 34 109 38 C112 42 108 46 111 50 C105 53 97 47 90 41 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      // Ragged dorsal & anal fins set back
      `<path d="M64 20 C70 11 79 13 83 25 L76 26 L64 23 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M68 51 C73 59 81 58 84 47 L77 46 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Glowing bioluminescent aura around lantern esca (omitted in silhouette mode so silhouette stays razor crisp!)
      (sil ? "" : `<circle cx="15" cy="24" r="11" fill="url(#${u}g)"/>`) +
      // Iconic arching bioluminescent fishing rod stalk (illicium) + lantern bulb (esca)!
      `<path d="M40 20 C35 8 20 8 15 21" fill="none" stroke="${c("#8e6dc2", "#f59e0b")}" stroke-width="2.1" stroke-linecap="round"/>` +
      `<path d="M15 20 C18 20 19 25 15 28 C11 25 12 20 15 20 Z" fill="${lampCol}" stroke="${ink}" stroke-width="1.1"/>` +
      // Main bulbous abyssal body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.85" stroke-linejoin="round"/>` +
      // Clipped textured deep-sea skin lumps & subtle violet sheen
      `<g clip-path="url(#${u}c)">` +
        `<ellipse cx="52" cy="26" rx="16" ry="7" fill="${c("#7c59b0", "#fde047")}" opacity="0.22"/>` +
        `<circle cx="58" cy="36" r="2.2" fill="${c("#221438", "#613507")}" opacity="0.55"/>` +
        `<circle cx="67" cy="42" r="2.6" fill="${c("#221438", "#613507")}" opacity="0.55"/>` +
        `<circle cx="48" cy="45" r="2.0" fill="${c("#221438", "#613507")}" opacity="0.5"/>` +
        `<circle cx="74" cy="34" r="1.8" fill="${c("#221438", "#613507")}" opacity="0.5"/>` +
      `</g>` +
      // Cavernous open mouth dark interior + bristling translucent needle fangs!
      `<path d="M21 41 C28 38 35 37 41 42 C35 47 26 47 21 41 Z" fill="${c("#12091f", "#3d2004")}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<g fill="#f0f8ff" stroke="${ink}" stroke-width="0.55" stroke-linejoin="round">` +
        `<polygon points="24,41 26,35 27.8,41"/>` +
        `<polygon points="28,43 30.5,36.5 32,43"/>` +
        `<polygon points="33,44 35,38.5 36.8,44"/>` +
        `<polygon points="25,36.5 27.5,40.5 29.2,37"/>` +
        `<polygon points="31,37 33,41 34.8,37.8"/>` +
      `</g>` +
      // Stubby deep-sea pectoral fin
      `<path d="M51 39 C58 37 64 40 65 45 C59 47 53 45 51 42 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>` +
      // Pale eerie deep-sea eye!
      _fishEye(34.5, 31.5, 2.9, c("#d4f4ff", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 24. Cobalt Blue Marlin — regal pelagic billfish! Stout round spear bill, tall peaked electric cobalt dorsal fin sweeping along most of back as a ridge, slender pelvic fins, stiff deeply forked crescent tail, brilliant cobalt back with shimmering pale-cyan vertical stripes!
  ocean_marlin(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M6 34 L28 30 C36 24 49 21 65 22 C79 23 89 28 97 34 L97 37 C88 42 75 45 58 45 C42 45 32 42 25 37 L18 37 L25 35 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#0d3c85", "#945f0c")],
        ["38%", c("#2176d2", "#eab308")],
        ["68%", c("#a8d4f5", "#fde68a")],
        ["100%", c("#f0f8ff", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#1b62bd", "#d99b18")],
        ["100%", c("#0a2c61", "#7c470b")]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#092147", "#573207");
    const svg =
      // Powerful stiff forked marlin crescent tail
      `<path d="M95 34 C102 25 110 15 116 14 C112 24 110 31 106 35.5 C110 40 112 47 116 57 C110 55 102 46 95 37 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
      // ICONIC tall peaked cobalt marlin dorsal fin sweeping down as a long ridge along the back!
      `<path d="M39 24 C43 13 49 7 56 6 C56 13 60 18 68 19 C75 20 82 23 87 29 L81 30 L39 26 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M46 23 L50 11 M52 22 L55 12 M60 22 L62 18 M69 24 L71 20" stroke="${c("#74c0fc", "#fef08a")}" stroke-opacity="0.4" stroke-width="0.95"/>` +
      // Pointed anal fin + slender streaming marlin pelvic fins!
      `<path d="M71 42 L77 53 C81 51 82 46 81 41 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      `<path d="M44 43 C47 50 51 55 55 58 C51 53 49 48 48 43 Z" fill="${c("#4da3e8", "#fde047")}" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
      // Main sleek spear-billed marlin body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round"/>` +
      // Clipped shimmering electric pale-cyan vertical cobalt stripes!
      `<g clip-path="url(#${u}c)">` +
        `<g stroke="${c("#90e0ff", "#fffbeb")}" stroke-width="2" stroke-linecap="round" opacity="0.7">` +
          `<path d="M46 23 L45 38 M52 22 L51 39 M58 22 L57 39 M64 23 L63 39 M70 24 L69 38 M76 26 L75 38 M82 28 L81 37"/>` +
        `</g>` +
        `<path d="M12 33 L32 30 C46 24 66 24 88 30" fill="none" stroke="#b8ecff" stroke-opacity="0.4" stroke-width="1.6" stroke-linecap="round"/>` +
      `</g>` +
      // Gill cover
      `<path d="M40 25 C43 31 43 38 39 43" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      // Long stiff swept pectoral fin
      `<path d="M43 39 C51 40 59 45 62 52 C54 51 47 47 43 42 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>` +
      _fishEye(32.5, 31.5, 2.9, c("#a5e2ff", "#fffbeb"), ink);

    return { defs, body: svg };
  },

  // 25. Leviathan Eel — legendary sinuous deep-sea dragon-eel! Dramatic coiled S-wave serpentine body, fierce crested head with open fanged jaws & glowing amber eye, sweeping translucent emerald-teal dorsal & ventral fin crests, glowing bioluminescent photophores!
  ocean_leviathan(u, S) {
    const c = (a, b) => (S ? b : a);
    const body = "M8 31 C14 23 25 20 37 26 C48 31 55 43 66 44 C77 45 85 28 96 26 C104 25 110 29 115 34 C109 38 103 37 96 38 C85 40 77 54 64 53 C51 52 44 39 32 35 C23 32 16 36 10 37 L17 34 L8 31 Z";
    const defs =
      _fishLg(`${u}b`, [
        ["0%", c("#114a3f", "#94610c")],
        ["45%", c("#298a73", "#eab308")],
        ["82%", c("#63ccb0", "#fde047")],
        ["100%", c("#a8f0dc", "#fffbeb")]
      ]) +
      _fishLg(`${u}f`, [
        ["0%", c("#7ef5d6", "#fef08a"), "0.94"],
        ["100%", c("#196b59", "#a16207"), "0.88"]
      ]) +
      `<clipPath id="${u}c"><path d="${body}"/></clipPath>`;

    const ink = c("#092922", "#573207");
    const glow = c("#a6ffea", "#fffbeb");
    const svg =
      // Sweeping continuous bioluminescent dragon-eel dorsal crest ribbon running full S-wave length!
      `<path d="M18 24 L21 12 L27 17 L34 11 C44 17 51 29 63 32 C74 34 83 17 95 15 C105 14 112 22 117 34 C112 43 104 45 96 44 C85 43 76 60 63 59 C52 58 45 48 38 40 L45 36 C53 45 60 49 69 48 C79 47 86 33 96 32 C102 31 107 32 110 34 C105 28 99 24 93 25 C83 27 75 41 64 41 C53 40 46 28 35 23 C28 20 22 22 18 24 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` +
      // Delicate crest fin-ray spines
      `<g stroke="${ink}" stroke-opacity="0.36" stroke-width="0.95">` +
        `<path d="M26 21 L24 14 M33 22 L33 13 M46 30 L49 23 M59 38 L61 32 M77 36 L79 25 M90 27 L92 17 M102 27 L105 20"/>` +
      `</g>` +
      // Sinuous serpentine leviathan body
      `<path d="${body}" fill="url(#${u}b)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // Clipped glowing bioluminescent photophore spots + abyssal stripe
      `<g clip-path="url(#${u}c)">` +
        `<path d="M24 25 C35 25 45 36 56 44 C67 51 78 41 89 33 C97 29 104 30 112 34" fill="none" stroke="${c("#104036", "#7c470b")}" stroke-width="2.4" opacity="0.52"/>` +
        `<g fill="${glow}">` +
          `<circle cx="30" cy="29" r="1.55"/><circle cx="38" cy="33" r="1.5"/><circle cx="46" cy="39" r="1.55"/>` +
          `<circle cx="55" cy="46" r="1.6"/><circle cx="65" cy="48" r="1.55"/><circle cx="75" cy="44" r="1.5"/>` +
          `<circle cx="84" cy="37" r="1.45"/><circle cx="93" cy="33" r="1.35"/><circle cx="102" cy="33" r="1.15"/>` +
        `</g>` +
        `<path d="M17 26 C27 22 37 26 47 34" fill="none" stroke="#d9fff4" stroke-opacity="0.4" stroke-width="1.7" stroke-linecap="round"/>` +
      `</g>` +
      // Fierce open hooked dragon-eel jaws with gleaming fangs!
      `<path d="M9 32.5 C15 34.5 21 34.5 26 32.5" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round"/>` +
      `<path d="M11 33 L12.2 35.8 L13.8 33.4 M15.2 33.7 L16.4 36.4 L18 33.8 M19.5 33.6 L20.6 35.9 L22 33.4" fill="#ffffff" stroke="${ink}" stroke-width="0.35"/>` +
      // Swept pectoral dragon-fin
      `<path d="M28 35 C34 38 38 43 39 48 C33 47 29 43 28 38 Z" fill="url(#${u}f)" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>` +
      // Glowing amber-gold abyssal eye!
      _fishEye(19.5, 28, 3.0, c("#ffd166", "#ffffff"), ink);

    return { defs, body: svg, sparkles: [[14, 15, 3.8], [72, 16, 3.4], [98, 56, 3.0]] };
  }
};

function _fishModifierSparkles(pts, fill, stroke) {
  return pts
    .map(([x, y, r]) => {
      const i = (r * 0.26).toFixed(2);
      return `<path d="M${x} ${y - r} L${x + Number(i)} ${y - Number(i)} L${x + r} ${y} L${x + Number(i)} ${y + Number(i)} L${x} ${y + r} L${x - Number(i)} ${y + Number(i)} L${x - r} ${y} L${x - Number(i)} ${y - Number(i)} Z" fill="${fill}" stroke="${stroke}" stroke-width="0.55"/>`;
    })
    .join("");
}

function buildSpeciesFishSvg(species, { shiny = false, modifier = null, size = 64, silhouette = false } = {}) {
  const sp = species || (typeof FISH_SPECIES !== "undefined" && FISH_SPECIES[0]) || { id: "pier_bluegill" };
  const renderer = SPECIES_SVG_RENDERERS[sp.id];
  if (!renderer) return null;

  const isShiny = Boolean(shiny && !silhouette);
  const mod = !silhouette && typeof modifier === "string" ? modifier : null;
  const uid = `fs${++_fishSvgUid}_`;
  const rendered = renderer(uid, isShiny || mod === "golden", Boolean(silhouette));
  const { defs, body } = rendered;

  let extraDefs = "";
  let filterId = "";
  let groupTransform = "";
  let groupOpacity = "";
  let modOverlay = "";

  const defaultSparkles =
    sp.id === "ocean_angler"
      ? [[96, 14, 4.0], [28, 57, 3.3], [104, 55, 3.0]]
      : sp.id === "coast_manta"
        ? [[16, 15, 4.0], [96, 20, 3.5], [88, 55, 3.1]]
        : [[14, 15, 4.0], [96, 14, 3.4], [58, 59, 3.0]];
  const pts = rendered.sparkles || defaultSparkles;

  if (mod === "giant") {
    filterId = `${uid}mg`;
    extraDefs += `<filter id="${filterId}" x="-22%" y="-22%" width="144%" height="144%"><feDropShadow dx="0" dy="0" stdDeviation="2.8" flood-color="#ff9f43" flood-opacity="0.92"/></filter>`;
    groupTransform = ` transform="translate(60 34) scale(1.13) translate(-60 -34)"`;
    modOverlay = _fishModifierSparkles([[16, 12, 4.2], [103, 14, 3.5], [60, 60, 3.2]], "#fff4e6", "#ff9f43");
  } else if (mod === "golden") {
    filterId = `${uid}mg`;
    extraDefs += `<filter id="${filterId}" x="-22%" y="-22%" width="144%" height="144%"><feColorMatrix type="matrix" values="1.15 0.14 0 0 0.04  0.08 1.04 0 0 0.02  0 0 0.62 0 0  0 0 0 1 0"/><feDropShadow dx="0" dy="0" stdDeviation="3.0" flood-color="#ffd166" flood-opacity="0.96"/></filter>`;
    modOverlay = _fishModifierSparkles(pts, "#fffbeb", "#f59e0b");
  } else if (mod === "ghost") {
    filterId = `${uid}mg`;
    extraDefs += `<filter id="${filterId}" x="-22%" y="-22%" width="144%" height="144%"><feColorMatrix type="matrix" values="0.55 0.18 0.35 0 0.14  0.15 0.78 0.32 0 0.18  0.22 0.25 0.95 0 0.24  0 0 0 0.84 0"/><feDropShadow dx="0" dy="0" stdDeviation="3.2" flood-color="#a5f3fc" flood-opacity="0.92"/></filter>`;
    groupOpacity = ` opacity="0.82"`;
    modOverlay =
      `<circle cx="16" cy="18" r="2.4" fill="#cffafe" opacity="0.72"/>` +
      `<circle cx="101" cy="16" r="2.0" fill="#ddd6fe" opacity="0.75"/>` +
      `<circle cx="94" cy="54" r="1.7" fill="#a5f3fc" opacity="0.68"/>`;
  } else if (mod === "rainbow") {
    filterId = `${uid}mg`;
    extraDefs +=
      `<linearGradient id="${uid}rb" x1="0%" y1="0%" x2="100%" y2="100%">` +
        `<stop offset="0%" stop-color="#ff595e" stop-opacity="0.46"/>` +
        `<stop offset="22%" stop-color="#ffca3a" stop-opacity="0.42"/>` +
        `<stop offset="48%" stop-color="#8ac926" stop-opacity="0.40"/>` +
        `<stop offset="72%" stop-color="#1982c4" stop-opacity="0.44"/>` +
        `<stop offset="100%" stop-color="#c77dff" stop-opacity="0.48"/>` +
      `</linearGradient>` +
      `<filter id="${filterId}" x="-24%" y="-24%" width="148%" height="148%"><feColorMatrix type="saturate" values="1.45"/><feDropShadow dx="0" dy="0" stdDeviation="3.0" flood-color="#f472b6" flood-opacity="0.92"/></filter>`;
    modOverlay =
      `<ellipse cx="60" cy="34" rx="44" ry="22" fill="url(#${uid}rb)" style="mix-blend-mode:screen"/>` +
      _fishModifierSparkles([[14, 14, 4.3], [98, 13, 3.8], [56, 60, 3.4], [106, 48, 2.8]], "#ffffff", "#f472b6");
  } else if (mod === "prismatic") {
    filterId = `${uid}mg`;
    extraDefs +=
      `<linearGradient id="${uid}pr" x1="0%" y1="0%" x2="100%" y2="100%">` +
        `<stop offset="0%" stop-color="#67e8f9" stop-opacity="0.58"/>` +
        `<stop offset="33%" stop-color="#f0abfc" stop-opacity="0.52"/>` +
        `<stop offset="66%" stop-color="#fde047" stop-opacity="0.52"/>` +
        `<stop offset="100%" stop-color="#a5b4fc" stop-opacity="0.58"/>` +
      `</linearGradient>` +
      `<filter id="${filterId}" x="-26%" y="-26%" width="152%" height="152%"><feColorMatrix type="saturate" values="1.65"/><feDropShadow dx="0" dy="0" stdDeviation="3.4" flood-color="#c4b5fd" flood-opacity="0.98"/></filter>`;
    modOverlay =
      `<polygon points="60,4 106,34 60,64 14,34" fill="url(#${uid}pr)" opacity="0.34"/>` +
      `<polygon points="60,8 99,34 60,60 21,34" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="0.9"/>` +
      _fishModifierSparkles([[13, 14, 4.8], [104, 14, 4.2], [60, 7, 3.5], [18, 56, 3.4], [99, 55, 3.8]], "#ffffff", "#a78bfa");
  } else if (isShiny) {
    filterId = `${uid}glow`;
    extraDefs += `<filter id="${filterId}" x="-18%" y="-18%" width="136%" height="136%"><feDropShadow dx="0" dy="0" stdDeviation="2.6" flood-color="#ffd166" flood-opacity="0.92"/></filter>`;
  }

  const sparkleOverlay = isShiny && mod !== "golden"
    ? _fishSparkles(pts)
    : "";

  const filterAttr = filterId ? ` filter="url(#${filterId})"` : "";
  const w = Math.round(size);
  const h = Math.round((size * 68) / 120);

  return `<svg viewBox="0 0 120 68" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}${extraDefs}</defs><g${filterAttr}${groupTransform}${groupOpacity}>${body}</g>${sparkleOverlay}${modOverlay}</svg>`;
}
