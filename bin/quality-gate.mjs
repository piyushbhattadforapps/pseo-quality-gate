#!/usr/bin/env node
/**
 * pseo-quality-gate CLI.
 *
 * Usage:
 *   pseo-quality-gate <file.json> [...]
 *   pseo-quality-gate --glob "content/**\/*.json"
 *   pseo-quality-gate --json file.json   (machine-readable output)
 *
 * Exit codes:
 *   0  all files pass every gate
 *   1  one or more files fail a gate
 *   2  usage error / unreadable input
 */

import fs from "fs";
import path from "path";
import { runAllGates } from "../lib/gates.mjs";

function listGlobSync(pattern) {
  // Tiny zero-dep glob for "dir/**/*.json" style patterns. Falls back
  // to literal-path matching for anything more elaborate.
  if (pattern.includes("**")) {
    const [base] = pattern.split("**");
    const ext = pattern.endsWith(".json") ? ".json" : "";
    const out = [];
    const walk = (dir) => {
      if (!fs.existsSync(dir)) return;
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.isFile() && (!ext || p.endsWith(ext))) out.push(p);
      }
    };
    walk(base.replace(/\/+$/, "") || ".");
    return out;
  }
  return [pattern];
}

function main() {
  const args = process.argv.slice(2);
  const wantJson = args.includes("--json");
  const stopOnFirst = args.includes("--fail-fast");
  const showHelp = args.includes("--help") || args.includes("-h");

  if (showHelp || args.length === 0) {
    console.error(`pseo-quality-gate

Usage:
  pseo-quality-gate <file.json> [...]      Validate one or more JSON files
  pseo-quality-gate --glob "<pattern>"     Validate files matching a glob
  pseo-quality-gate --json <file>          Output machine-readable JSON
  pseo-quality-gate --fail-fast <files>    Stop at first gate failure
  pseo-quality-gate --help                 Show this help

Exit code 0 = all pass, 1 = failures, 2 = usage error.

Docs: https://github.com/piyushbhattadforapps/pseo-quality-gate#readme
`);
    process.exit(args.length === 0 ? 2 : 0);
  }

  let files = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--glob") {
      i++;
      files.push(...listGlobSync(args[i]));
    } else if (a.startsWith("--")) {
      continue;
    } else {
      files.push(a);
    }
  }
  files = [...new Set(files)];

  if (files.length === 0) {
    console.error("No files supplied. See --help.");
    process.exit(2);
  }

  const results = [];
  for (const f of files) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(f, "utf8"));
    } catch (e) {
      results.push({ file: f, pass: false, errors: [{ gate: "json-parse", message: e.message }] });
      continue;
    }
    const r = runAllGates(data, { stopOnFirst });
    results.push({ file: f, ...r });
  }

  const failed = results.filter((r) => !r.pass).length;

  if (wantJson) {
    process.stdout.write(JSON.stringify({ results, failed }, null, 2) + "\n");
  } else {
    for (const r of results) {
      if (r.pass) {
        console.log(`PASS  ${r.file}`);
      } else {
        console.log(`FAIL  ${r.file}`);
        for (const e of r.errors) console.log(`        ${e.gate}: ${e.message}`);
      }
    }
    console.log(`\n${results.length - failed}/${results.length} files passed.`);
  }

  process.exit(failed === 0 ? 0 : 1);
}

main();
