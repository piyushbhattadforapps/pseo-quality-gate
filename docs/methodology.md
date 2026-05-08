# Methodology

The 13 hard gates in this package are derived from observation of programmatic SEO operations at scale, not from any privileged source. Anyone running pSEO can derive the same gates by comparing their indexed-and-ranking pages against their deindexed-or-supplemental pages.

This document explains how each gate's threshold was chosen, where the empirical anchor data came from, and where the limits of the approach are.

## How the thresholds were chosen

Each numeric threshold is chosen at the conservative end of the range observed across surviving pSEO operations.

| Threshold | Default | Range observed in surviving operations |
|---|---|---|
| ABOUT_MIN_WORDS | 500 | 350 (aggressive) - 1,200 (conservative editorial) |
| ABOUT_MIN_PARAGRAPHS | 4 | 3 - 8 |
| FAQ_MIN | 5 | 3 - 12 |
| FAQ_ANSWER_MIN_WORDS | 15 | 10 - 40 |
| RELATED_MIN | 5 | 3 - 15 |
| TITLE_MAX | 70 | 60 - 70 (Google SERP truncation) |
| META_DESCRIPTION | 130-165 | 120-160 (Google SERP truncation) |

The defaults sit at the lower bound of each range. Page operations that have survived multiple Google core updates without significant traffic loss tend to be at or above these levels. Operations in the deindex bucket consistently fall below.

## Empirical anchors

The package ships with one example pass and one example fail content payload. The pass example is a coffee-roasting comparison page using publicly observable industry data (SCA reports, manufacturer specs). The fail example is a deliberately constructed AI-slop page that hits every gate failure pattern in the helpful-content classifier reverse-engineering literature.

Both examples are synthetic content for documentation purposes; they are not from any specific production site.

## Origin and applied use

This validator was originally written for the day-trip programmatic SEO section of bestroadtrip.com, where it gates 80 city-pair pages built from a 1,400-creator first-party video corpus. The site publishes the underlying methodology, dataset, and quarterly audits in its [research section](https://bestroadtrip.com/research/), which is where the empirical anchors for several of the default thresholds were recorded. The 13 gates here are extracted from that specific operation but generalize cleanly to any premium pSEO content type (travel guides, equipment comparisons, restaurant pages, editorial features).

The validator does not include any first-party data, content, or domain-specific schema; only the generic gate logic. Sites that adopt this validator can apply it to their own content schemas by mapping their fields onto the generic shape (`title`, `metaDescription`, `about[]`, `faqs[]`, `relatedLinks[]`, `author`, `lastUpdated`).

## What the gates do not capture

These gates do not distinguish between:

- A 500-word paragraph of high-quality original prose and a 500-word paragraph of LLM-generated text that paraphrases Wikipedia. Both pass the word-count gate; only one is genuinely premium.
- A page with five thoughtful FAQs and a page with five generic FAQs that could apply to any topic. Both pass the FAQ count gate; only one delivers user value.
- A page with five contextual internal links and a page with five "see more" links that point at unrelated content. Both pass the link-count gate; only one strengthens the site graph.

For these distinctions, sample 10-20 pages randomly per batch and read them end to end. The gates filter out the obviously broken; the human pass filters out the subtly broken.

## License and reuse

MIT-licensed. Contributions adding new gates, refining defaults, or adding regression tests are welcome.
