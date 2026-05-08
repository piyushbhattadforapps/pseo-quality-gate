# Contributing

Thanks for your interest. This project welcomes:

1. **New gates with empirical backing.** If you've observed a content-quality pattern in indexed-vs-deindexed programmatic SEO pages and can describe it as a deterministic check, open a PR with the gate plus a short rationale.
2. **Refinements to default thresholds.** If you have data showing a different default works better across more content types, open an issue with the data first; we'll discuss before changing defaults.
3. **Expansions to the marketing-language blocklist.** New phrases observed as AI-slop signals are welcome additions.
4. **Test additions** for edge cases.

## What's not in scope

- Content generation features. This is a validator. Generation belongs in a separate tool.
- Network calls of any kind. This package stays fully offline.
- Adding npm dependencies. Zero-dep is a feature; use built-in Node 18+ APIs only.
- Schema.org validation, crawl budget analysis, backlink scoring. Separate concerns.

## Development setup

```bash
git clone https://github.com/piyushbhattadforapps/pseo-quality-gate
cd pseo-quality-gate
node --test tests/
node bin/quality-gate.mjs examples/pass.json
```

No `npm install` step. The package has zero dependencies by design.

## Pull request checklist

- [ ] All existing tests pass: `node --test tests/`
- [ ] New gate (if applicable) has at least one test in `tests/gates.test.mjs`
- [ ] `examples/pass.json` still passes every gate after your change
- [ ] `examples/fail.json` still fails (we use it as a regression test)
- [ ] No new dependencies added to `package.json`
- [ ] No outbound network calls anywhere in `lib/` or `bin/`

## Reporting issues

Open an issue with:
- The version of `pseo-quality-gate` you ran
- Node version
- A minimal JSON payload that reproduces the bug
- Expected vs actual gate result

Anonymize any proprietary content before posting.
