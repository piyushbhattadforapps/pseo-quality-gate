# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] — 2026-05-08

### Added

- Initial public release.
- Thirteen hard gates: `title`, `metaDescription`, `h1`, `about`, `faqs`,
  `citations`, `relatedLinks`, `author`, `lastUpdated`, `emDashes`,
  `marketingProse`, `marketingHeadlines`, `solicitCriticism`.
- CLI: `pseo-quality-gate <file.json> [...]` with `--glob`, `--json`,
  and `--fail-fast` options.
- Library exports: `runAllGates`, individual gate functions,
  `DEFAULT_THRESHOLDS`, `PROSE_BLOCKLIST`, `HEADLINE_BLOCKLIST`.
- Example pass and fail content payloads.
- Twelve regression tests via `node --test`.
- Zero npm dependencies.
