/**
 * Word counting utilities. Plain whitespace tokenization is good enough
 * for SEO content gates; we don't need linguistic tokenization (which
 * would over-count things like "don't" as two words anyway).
 */

export function wordCount(s) {
  if (typeof s !== "string") return 0;
  return s.trim().split(/\s+/).filter(Boolean).length;
}

export function sumWordCount(arr) {
  if (!Array.isArray(arr)) return 0;
  return arr.reduce((s, x) => s + wordCount(x), 0);
}

/**
 * Walks an arbitrarily nested object and returns every string value as
 * a flat array. Useful for site-wide checks that don't care about
 * structure (em-dash detection, blocklist scans).
 */
export function collectAllStrings(obj, out = []) {
  if (typeof obj === "string") out.push(obj);
  else if (Array.isArray(obj)) for (const v of obj) collectAllStrings(v, out);
  else if (obj && typeof obj === "object")
    for (const v of Object.values(obj)) collectAllStrings(v, out);
  return out;
}
