/**
 * The 13 hard gates.
 *
 * Each gate is a pure function of the parsed JSON content object. Returns
 * `null` when the gate passes; returns a string error description when it
 * fails. Callers compose them via `runAllGates()` (below) to validate a
 * single page, or import individual gates to mix into custom pipelines.
 *
 * The schema is INTENTIONALLY GENERIC: it works for any premium pSEO
 * content type (travel guides, restaurant pages, product pages,
 * editorial features). The validator does not require any specific
 * domain shape; it requires the fields that distinguish premium
 * content from doorway content regardless of vertical.
 *
 * Schema (minimal):
 *   {
 *     title: string                              // <= 70 chars
 *     metaDescription: string                    // 130-165 chars
 *     h1: string
 *     subheading?: string
 *     about: string[]                            // 4-6 paragraphs, >= ABOUT_MIN_WORDS total
 *     faqs: { q: string; a: string }[]           // >= FAQ_MIN
 *     citations?: { id: string; text: string }[] // >= CITATIONS_MIN, each id resolves
 *     embeddedItems?: { id: string; ... }[]      // optional first-party media
 *     relatedLinks: { url: string; label: string }[]  // >= RELATED_MIN
 *     author: { name: string; url: string }
 *     lastUpdated: string                        // YYYY-MM-DD
 *   }
 */

import {
  PROSE_BLOCKLIST,
  HEADLINE_BLOCKLIST,
  SOLICIT_CRITICISM_PATTERNS,
} from "./marketing-blocklist.mjs";
import { wordCount, sumWordCount, collectAllStrings } from "./word-count.mjs";

export const DEFAULT_THRESHOLDS = {
  TITLE_MAX: 70,
  META_DESCRIPTION_MIN: 130,
  META_DESCRIPTION_MAX: 165,
  ABOUT_MIN_WORDS: 500,
  ABOUT_MIN_PARAGRAPHS: 4,
  FAQ_MIN: 5,
  FAQ_ANSWER_MIN_WORDS: 15,
  CITATIONS_MIN: 1,
  RELATED_MIN: 5,
};

/* ────────────────────────────────────────────────────────────────────
 * Individual gates
 * ──────────────────────────────────────────────────────────────────── */

export function gateTitle(d, t = DEFAULT_THRESHOLDS) {
  if (!d.title || typeof d.title !== "string") return "title missing";
  if (d.title.length > t.TITLE_MAX)
    return `title too long: ${d.title.length} > ${t.TITLE_MAX}`;
  return null;
}

export function gateMetaDescription(d, t = DEFAULT_THRESHOLDS) {
  const md = d.metaDescription;
  if (!md || typeof md !== "string") return "metaDescription missing";
  if (md.length < t.META_DESCRIPTION_MIN || md.length > t.META_DESCRIPTION_MAX)
    return `metaDescription length ${md.length}, must be ${t.META_DESCRIPTION_MIN}-${t.META_DESCRIPTION_MAX}`;
  return null;
}

export function gateH1(d) {
  if (!d.h1 || typeof d.h1 !== "string") return "h1 missing";
  return null;
}

export function gateAbout(d, t = DEFAULT_THRESHOLDS) {
  if (!Array.isArray(d.about) || d.about.length < t.ABOUT_MIN_PARAGRAPHS)
    return `about must be array of >= ${t.ABOUT_MIN_PARAGRAPHS} paragraphs`;
  const words = sumWordCount(d.about);
  if (words < t.ABOUT_MIN_WORDS)
    return `about word count ${words} < ${t.ABOUT_MIN_WORDS}`;
  return null;
}

export function gateFAQs(d, t = DEFAULT_THRESHOLDS) {
  if (!Array.isArray(d.faqs) || d.faqs.length < t.FAQ_MIN)
    return `faqs.length < ${t.FAQ_MIN} (got ${d.faqs?.length || 0})`;
  for (let i = 0; i < d.faqs.length; i++) {
    const f = d.faqs[i];
    if (!f.q || !f.a) return `faqs[${i}] missing q/a`;
    if (wordCount(f.a) < t.FAQ_ANSWER_MIN_WORDS)
      return `faqs[${i}].a too short (${wordCount(f.a)} words, need >= ${t.FAQ_ANSWER_MIN_WORDS})`;
  }
  return null;
}

export function gateCitations(d, t = DEFAULT_THRESHOLDS) {
  // Conditional gate. Citations are required ONLY when the page declares
  // first-party media via embeddedItems[]. If a page has no embedded
  // items (e.g. a pure editorial content page), citations is optional
  // and this gate is a no-op. When embeddedItems is non-empty, every
  // citation must resolve to one of those items by id.
  const itemIds = new Set(
    Array.isArray(d.embeddedItems) ? d.embeddedItems.map((e) => e.id) : [],
  );
  if (itemIds.size === 0) return null;

  if (!Array.isArray(d.citations) || d.citations.length < t.CITATIONS_MIN)
    return `citations.length < ${t.CITATIONS_MIN} when embeddedItems is non-empty`;

  for (let i = 0; i < d.citations.length; i++) {
    const c = d.citations[i];
    if (!c.id) return `citations[${i}].id missing`;
    if (!itemIds.has(c.id))
      return `citations[${i}].id "${c.id}" does not resolve in embeddedItems[]`;
  }
  return null;
}

export function gateRelatedLinks(d, t = DEFAULT_THRESHOLDS) {
  if (!Array.isArray(d.relatedLinks) || d.relatedLinks.length < t.RELATED_MIN)
    return `relatedLinks.length < ${t.RELATED_MIN}`;
  return null;
}

export function gateAuthor(d) {
  if (!d.author?.name || !d.author?.url) return "author.name and author.url required";
  return null;
}

export function gateLastUpdated(d) {
  if (!d.lastUpdated || !/^\d{4}-\d{2}-\d{2}$/.test(d.lastUpdated))
    return "lastUpdated must be YYYY-MM-DD";
  return null;
}

export function gateEmDashes(d) {
  // Em-dashes (U+2014) read as AI-generated to many human reviewers and
  // pattern-detection tools. Use commas, semicolons, colons, or
  // parentheses instead. Scans the entire object recursively.
  const all = collectAllStrings(d);
  let count = 0;
  for (const s of all) count += (s.match(/—/g) || []).length;
  if (count > 0) return `${count} em-dash(es) found; rule disallows them`;
  return null;
}

export function gateMarketingProse(d, opts = {}) {
  const blocklist = [...PROSE_BLOCKLIST, ...(opts.extraProseTerms || [])];
  const proseSources = [
    ...(d.about || []),
    ...(d.faqs || []).map((f) => `${f.q} ${f.a}`),
    ...(d.itinerary || []).flatMap((b) => [
      b.title,
      b.description,
      ...(b.stops || []).map((s) => s.details),
    ]),
    ...(d.creatorTips || []).map((t) => t.text),
  ].filter(Boolean);

  for (const term of blocklist) {
    const re = new RegExp(
      `\\b${term.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`,
      "i",
    );
    for (const s of proseSources) {
      if (re.test(s))
        return `marketing language "${term}" in prose: "${String(s).slice(0, 80)}..."`;
    }
  }
  return null;
}

export function gateMarketingHeadlines(d, opts = {}) {
  const blocklist = [...HEADLINE_BLOCKLIST, ...(opts.extraHeadlineTerms || [])];
  const headlines = [d.title, d.h1, d.subheading, d.metaDescription].filter(
    Boolean,
  );
  for (const term of blocklist) {
    const re = new RegExp(
      `\\b${term.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`,
      "i",
    );
    for (const s of headlines) {
      if (re.test(s))
        return `marketing language "${term}" in headline: "${s.slice(0, 80)}..."`;
    }
  }
  return null;
}

export function gateSolicitCriticism(d) {
  const all = collectAllStrings(d);
  for (const s of all) {
    for (const re of SOLICIT_CRITICISM_PATTERNS) {
      if (re.test(s))
        return `solicit-criticism phrase: "${s.slice(0, 80)}..."`;
    }
  }
  return null;
}

/* ────────────────────────────────────────────────────────────────────
 * Composition
 * ──────────────────────────────────────────────────────────────────── */

export const ALL_GATES = [
  ["title", gateTitle],
  ["metaDescription", gateMetaDescription],
  ["h1", gateH1],
  ["about", gateAbout],
  ["faqs", gateFAQs],
  ["citations", gateCitations],
  ["relatedLinks", gateRelatedLinks],
  ["author", gateAuthor],
  ["lastUpdated", gateLastUpdated],
  ["emDashes", gateEmDashes],
  ["marketingProse", gateMarketingProse],
  ["marketingHeadlines", gateMarketingHeadlines],
  ["solicitCriticism", gateSolicitCriticism],
];

/**
 * Run every gate against `data` and return a result object.
 *
 *   {
 *     pass: boolean,
 *     errors: { gate: string, message: string }[]
 *   }
 *
 * Caller can short-circuit after the first error (`{ stopOnFirst: true }`)
 * or run all gates for a complete failure report.
 */
export function runAllGates(data, options = {}) {
  const { thresholds = DEFAULT_THRESHOLDS, stopOnFirst = false, ...gateOpts } = options;
  const errors = [];
  for (const [name, fn] of ALL_GATES) {
    const msg = fn(data, name === "marketingProse" || name === "marketingHeadlines" ? gateOpts : thresholds);
    if (msg) {
      errors.push({ gate: name, message: msg });
      if (stopOnFirst) break;
    }
  }
  return { pass: errors.length === 0, errors };
}
