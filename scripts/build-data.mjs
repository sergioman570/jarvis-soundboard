#!/usr/bin/env node
/*
 * Generate data.js from the canonical phrases.json so the board works from file://
 * without fetch(). Run: npm run build:data
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const core = require("../core.js");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = join(root, "phrases.json");
const outputPath = join(root, "data.js");

const raw = await readFile(sourcePath, "utf8");
let parsed;
try {
  parsed = JSON.parse(raw);
} catch (error) {
  console.error(`phrases.json is not valid JSON: ${error.message}`);
  process.exit(1);
}

const checked = core.validateImportedPlain(parsed);
if (!checked.ok) {
  console.error(`phrases.json failed validation: ${checked.error}`);
  process.exit(1);
}

const normalized = {
  format: core.FORMAT,
  generatedAt: parsed.generatedAt || new Date().toISOString(),
  modes: core.MODES.slice(),
  states: core.STATE_IDS.slice(),
  categories: core.CATEGORIES.slice(),
  alertLevels: core.ALERT_LEVELS.slice(),
  lineCount: checked.lineCount,
  phrases: checked.plain
};

if (parsed.lineCount !== undefined && parsed.lineCount !== checked.lineCount) {
  console.error(`phrases.json lineCount says ${parsed.lineCount}, but the lines total ${checked.lineCount}.`);
  process.exit(1);
}

const output = [
  "/* Generated from phrases.json by scripts/build-data.mjs. Do not edit by hand. */",
  "(function (root) {",
  "  root.JARVIS_FACTORY = " + JSON.stringify(normalized, null, 2).replace(/\n/g, "\n  ") + ";",
  "})(typeof window !== \"undefined\" ? window : globalThis);",
  ""
].join("\n");

await writeFile(outputPath, output, "utf8");
console.log(`Wrote data.js from phrases.json: ${checked.lineCount} lines, ${core.MODES.length} modes, ${core.STATE_IDS.length} states.`);
