/**
 * Default marketing-language blocklist.
 *
 * These phrases consistently flag content as low-effort or AI-generated to
 * Google's helpful-content classifier. They appear in the "doorway page"
 * patterns that get classified out of the index during periodic quality
 * sweeps. Programmatic SEO operations that allow these terms in body
 * prose tend to be in the deindex bucket within 90 days of publication.
 *
 * The list is split into two tiers:
 *
 *  - PROSE_BLOCKLIST: phrases that should not appear in any of the
 *    page's authored prose (about, FAQ answers, itinerary descriptions,
 *    creator tips). These are the strongest "AI-slop" markers.
 *
 *  - HEADLINE_BLOCKLIST: phrases that should not appear in titles,
 *    H1, meta description, or subheadings. Stricter set.
 *
 * Both lists are exported as plain arrays so callers can extend or
 * override them. The default validator merges any user-provided list
 * with the defaults (it does NOT replace them, by design).
 */

export const PROSE_BLOCKLIST = [
  "amazing",
  "breathtaking",
  "stunning",
  "must-visit",
  "must visit",
  "must-see",
  "must see",
  "perfect for everyone",
  "hidden gem",
  "top destination",
  "ultimate guide",
  "complete guide",
  "world-class",
  "world class",
  "in this article we will",
  "in this guide we will",
  "let's dive in",
  "without further ado",
  "look no further",
  "you've come to the right place",
  "we've got you covered",
];

export const HEADLINE_BLOCKLIST = [
  "ultimate guide",
  "complete guide",
  "everything you need to know",
  "must-visit",
  "must visit",
  "best ever",
  "world-class",
  "world class",
];

/**
 * Solicit-criticism phrases. Common at the end of AI-drafted launch
 * copy ("happy to hear what's wrong", "roast it"). Reads as fake
 * humility and undersells the content. Flag everywhere.
 */
export const SOLICIT_CRITICISM_PATTERNS = [
  /\broast it\b/i,
  /\btell me what\W*s wrong\b/i,
  /\bhappy to hear what\W*s off\b/i,
  /\blet me know how it could be improved\b/i,
  /\bwould love your feedback on this\b/i,
];
