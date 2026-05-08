# The 13 Hard Gates

Every gate is a pure function of the parsed JSON content object. Each returns `null` on pass or a string error message on fail. The gates run in `runAllGates()` and either short-circuit at the first failure (`stopOnFirst: true`) or collect all errors for a complete report.

## Why these specific gates?

The gates are derived from observed patterns in programmatic SEO operations that survive Google's helpful-content classifier versus those that get classified out. The pattern across the deindex bucket is consistent: pages that fail any one of these gates rank fine in week 1, then drop out of the index between weeks 4 and 12 as the quality classifier catches up.

The gates are necessary, not sufficient. Passing every gate does not guarantee ranking; failing any of them is a strong predictor of eventual deindexation.

## A live page that passes every gate

For a concrete example of a production page built to pass every gate in this list, see [bestroadtrip.com/day-trip/italy/florence/pisa-day-trip](https://bestroadtrip.com/day-trip/italy/florence/pisa-day-trip). The page underlying that URL was the original validation case for this library. It clears all thirteen gates: 611-word `about` section across 6 paragraphs, 7 FAQ items each with multi-sentence answers, 3 creator citations resolving to first-party media, 5 internal related links, named-author byline, ISO-formatted last-updated date, no em-dashes anywhere, no marketing language in prose or headlines.

## Gate-by-gate reference

### 1. `title` — length ≤ 70 characters

Beyond 70 characters Google truncates in SERP. The truncation point itself isn't a ranking signal, but a title built to be truncated is one that wasn't written with the SERP user in mind.

### 2. `metaDescription` — length 130-165 characters

Below 130, the description is too thin to communicate page intent and Google often rewrites it from page content. Above 165, truncated. Both are mild signals that the description wasn't human-edited.

### 3. `h1` — present

A page without a coherent H1 is a structural smell. Modern frameworks make this easy to forget; the gate catches the omission.

### 4. `about` — ≥ 4 paragraphs, ≥ 500 words

The 500-word floor is the most-cited threshold in the helpful-content classifier reverse-engineering literature (Detailed/Glen Allsopp 2024, multiple Reddit pSEO threads). Below that, content reads as thin even when each sentence is fine. The 4-paragraph floor enforces structural variety; a single 500-word paragraph reads as wall-of-text.

### 5. `faqs` — ≥ 5 items, each answer ≥ 15 words

FAQ sections both add content depth and qualify for rich-snippet treatment via FAQPage schema. Below 5 items, the section reads as token-checking. Below 15 words per answer, individual answers read as filler.

### 6. `citations` — ≥ 1 with valid reference (conditional)

This gate fires only when the page declares first-party media via `embeddedItems[]`. When present, every citation must resolve by id to one of those items. The gate enforces the "data-anchored content" pattern: claims that reference verifiable first-party sources versus claims that don't.

When the page has no embedded items (pure editorial content, no first-party media), the gate is a no-op.

### 7. `relatedLinks` — ≥ 5 items

Internal linking discipline. Pages with fewer than 5 contextual internal links are typically orphan-shaped and don't pass authority through their corner of the site graph.

### 8. `author` — name and url present

The Authority anchor of E-E-A-T. A page without a clearly attributed author reads as machine-generated, especially in the AI-overview era where Google highlights author cards in some SERP types.

### 9. `lastUpdated` — YYYY-MM-DD format

Recency signal. Strict format because most CMS exports get this wrong; rejecting "yesterday" or "2 days ago" prevents a class of date-rendering bugs.

### 10. `emDashes` — zero anywhere

Em-dashes (U+2014) read as machine-generated to many human reviewers. They are also the single most-cited stylistic marker in AI-content detection rules. The gate scans the entire JSON recursively. Substitute commas, semicolons, colons, parentheses, or sentence breaks.

This gate is opinionated. If your editorial style requires em-dashes, override it via `runAllGates(data, { skipGates: ["emDashes"] })`.

### 11. `marketingProse` — no blocklisted terms in body content

Phrases like "amazing", "breathtaking", "must-visit", "hidden gem", "ultimate guide", and similar are the strongest "AI-slop" signals in the helpful-content classifier. The full default list is in `lib/marketing-blocklist.mjs` under `PROSE_BLOCKLIST`.

The gate scans `about[]`, `faqs[].q` and `faqs[].a`, `itinerary[].title/description/stops[].details`, and `creatorTips[].text` if those fields are present. It does not scan headlines (those have a separate stricter list) or captions (which often come from third-party creators verbatim and are not authored).

### 12. `marketingHeadlines` — no blocklisted terms in title/h1/subheading/metaDescription

Stricter list than prose. The default `HEADLINE_BLOCKLIST` includes "ultimate guide", "complete guide", "everything you need to know", "best ever", and similar SEO-clickbait phrases. These are the most common automated content patterns and the easiest to detect.

### 13. `solicitCriticism` — no fake-humility closers anywhere

"roast it", "happy to hear what's wrong", "let me know how it could be improved" — patterns common in AI-drafted launch copy that read as fake humility and undersell the content. Scanned across the whole JSON.

## Configuring thresholds

```js
import { runAllGates, DEFAULT_THRESHOLDS } from "pseo-quality-gate";

const r = runAllGates(data, {
  thresholds: {
    ...DEFAULT_THRESHOLDS,
    ABOUT_MIN_WORDS: 750,    // stricter
    FAQ_MIN: 7,
  },
  extraProseTerms: ["unrivaled", "world-renowned"],  // add to default blocklist
});
```

## When a gate is wrong for your content

Some content types legitimately violate these gates. A breaking-news page may have <500 words. A glossary page may have no FAQs. The right move is to skip the specific gate, not to lower its threshold to zero.

Future versions of this library may expose a `skipGates` option for this case. For now, run individual gates rather than `runAllGates()`.
