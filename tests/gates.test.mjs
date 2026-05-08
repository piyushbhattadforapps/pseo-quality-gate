import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  runAllGates,
  gateTitle,
  gateMetaDescription,
  gateAbout,
  gateFAQs,
  gateEmDashes,
  gateMarketingProse,
  gateMarketingHeadlines,
  gateLastUpdated,
  gateAuthor,
  DEFAULT_THRESHOLDS,
} from "../lib/gates.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "..");

test("examples/pass.json passes every gate", () => {
  const d = JSON.parse(fs.readFileSync(path.join(REPO, "examples", "pass.json"), "utf8"));
  const r = runAllGates(d);
  assert.equal(r.pass, true, JSON.stringify(r.errors, null, 2));
});

test("examples/fail.json fails", () => {
  const d = JSON.parse(fs.readFileSync(path.join(REPO, "examples", "fail.json"), "utf8"));
  const r = runAllGates(d);
  assert.equal(r.pass, false);
  assert.ok(r.errors.length >= 5, `expected many failures, got ${r.errors.length}`);
});

test("gateTitle: catches over-long title", () => {
  const long = "x".repeat(80);
  assert.match(gateTitle({ title: long }) || "", /too long/);
  assert.equal(gateTitle({ title: "ok title" }), null);
});

test("gateMetaDescription: rejects short and long", () => {
  assert.match(gateMetaDescription({ metaDescription: "too short" }) || "", /length/);
  assert.match(gateMetaDescription({ metaDescription: "x".repeat(200) }) || "", /length/);
  assert.equal(gateMetaDescription({ metaDescription: "x".repeat(150) }), null);
});

test("gateAbout: enforces word count and paragraph count", () => {
  assert.match(gateAbout({ about: ["short"] }) || "", /paragraphs/);
  // 4 paragraphs but under word floor
  const short4 = ["a b c", "d e f", "g h i", "j k l"];
  assert.match(gateAbout({ about: short4 }) || "", /word count/);
});

test("gateFAQs: enforces minimum count and answer length", () => {
  assert.match(gateFAQs({ faqs: [] }) || "", /< 5/);
  const five = Array.from({ length: 5 }, (_, i) => ({ q: `Q${i}?`, a: "x" }));
  assert.match(gateFAQs({ faqs: five }) || "", /too short/);
});

test("gateEmDashes: detects em-dashes anywhere", () => {
  assert.match(gateEmDashes({ a: "this — has one" }) || "", /em-dash/);
  assert.match(gateEmDashes({ nested: { deep: ["item — bad"] } }) || "", /em-dash/);
  assert.equal(gateEmDashes({ clean: "no fancy punctuation here" }), null);
});

test("gateMarketingProse: catches blocklisted terms in about", () => {
  const d = { about: ["This is an amazing place to visit, truly."] };
  assert.match(gateMarketingProse(d) || "", /amazing/);
});

test("gateMarketingHeadlines: catches headline blocklist terms", () => {
  const d = { title: "The Ultimate Guide to Coffee" };
  assert.match(gateMarketingHeadlines(d) || "", /ultimate guide/);
});

test("gateLastUpdated: enforces YYYY-MM-DD", () => {
  assert.match(gateLastUpdated({ lastUpdated: "yesterday" }) || "", /YYYY-MM-DD/);
  assert.equal(gateLastUpdated({ lastUpdated: "2026-05-08" }), null);
});

test("gateAuthor: requires both name and url", () => {
  assert.match(gateAuthor({ author: { name: "" } }) || "", /author/);
  assert.equal(gateAuthor({ author: { name: "X", url: "https://x" } }), null);
});

test("DEFAULT_THRESHOLDS is exported and reasonable", () => {
  assert.ok(DEFAULT_THRESHOLDS.ABOUT_MIN_WORDS >= 200);
  assert.ok(DEFAULT_THRESHOLDS.FAQ_MIN >= 3);
});
