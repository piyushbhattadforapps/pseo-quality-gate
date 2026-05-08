# Why pSEO Quality Matters

Programmatic SEO operations that ship at scale (>100 pages from a single template) face a specific Google failure mode: the helpful-content classifier waits two to twelve weeks before applying a site-wide quality verdict, and once it triggers, the entire programmatic surface drops out of the index together. Individual page recovery after a site-level demotion takes months and sometimes never happens.

The pattern is widely documented:

- The Detailed.com 2024 audit of 23 large affiliate sites found that 17 had lost 60-95% of organic traffic within 90 days of a major Google update, and the surviving 6 had measurably stricter content quality controls in place pre-update.
- Glen Allsopp's pSEO retrospectives consistently identify the same prefix patterns in deindexed sites: missing author attribution, marketing-language headlines, generic prose that swaps proper nouns to fit different pages.
- The /r/SEO and /r/Affiliatemarketing threads that catalog deindexed domains repeat the same story: pages that ranked fine in week 1, then disappeared in weeks 4-12 once the classifier processed enough crawl data.

The standard response is to write better content. The hard part is enforcing "better" mechanically before pages ship, at the scale where humans cannot review every page individually.

## The framework here

This package provides 13 hard gates that approximate the helpful-content classifier's filter from the public side. The gates are necessary, not sufficient. Passing every gate does not guarantee ranking. Failing any gate is a strong predictor of eventual deindexation.

The gates are derived from observation, not from any privileged source. Anyone running pSEO at scale can derive the same gates by comparing their indexed-and-ranking pages against their deindexed-or-supplemental pages. The 13 here are the most consistent signals across sites and time.

## What's not in scope

Things this package deliberately does not attempt:

- **Content generation.** This is a validator, not a writer. The validator fires on the output of whatever generation pipeline you use (human, LLM, hybrid).
- **Backlink quality scoring.** Off-page signals are out of scope; the gates here are page-level only.
- **Specific schema.org validation.** A separate concern; use Google's Rich Results Test or Schema.org's official validator for that.
- **Crawl budget analysis.** Larger ops should layer that on top of these gates, not into them.

## What this package does well

- Every gate is deterministic, fast, and dependency-free. A site of 1,500 pages validates in under 10 seconds.
- The gates are configurable. Override thresholds where your content type legitimately differs from the defaults.
- The marketing-language blocklist is a starting point, not a closed set. Extend it with the patterns specific to your editorial voice.

## Honest limits

- These gates do not replace human review. Sample 10-20 pages randomly per batch and read them end to end. Most "passing" content with subtle issues only catches the eye on actual reading.
- The gates are biased toward the specific failure modes of large-scale programmatic content. They are too strict for some legitimate content types (breaking news, glossary entries, single-purpose conversion pages) and too loose for others (deeply technical reference documentation that needs domain expertise to validate).
- The em-dash gate is opinionated. If your editorial style uses em-dashes deliberately, skip that specific gate.

## Further reading

- *Detailed*, "The state of programmatic SEO 2024" — empirical analysis of 23 affiliate sites pre/post Google updates
- Glen Allsopp's pSEO write-ups on Detailed and his newsletter
- The /r/SEO discussion threads on the September 2023 Helpful Content Update for live examples of deindex patterns
- The methodology paper at [bestroadtrip.com/research/creator-road-trip-data-2026](https://bestroadtrip.com/research/creator-road-trip-data-2026), which documents the 1,400-creator dataset and the page-generation pipeline these gates were originally written to validate

This package distills the pattern into deterministic checks. It does not replace strategy.
