#!/usr/bin/env node
/*
 * Zero-dependency checks for JARVIS Soundboard.
 * Run: npm test
 */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const core = require(path.join(root, "core.js"));
const source = JSON.parse(fs.readFileSync(path.join(root, "phrases.json"), "utf8"));
require(path.join(root, "data.js"));
const factoryPayload = globalThis.JARVIS_FACTORY;

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

const BANNED = ["something", "went", "wrong"].join(" ");
const EXPECTED_LINES_PER_STATE = 16;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function leafPaths() {
  return [
    ["greetings", null],
    ["status", null],
    ["alerts", "notice"],
    ["alerts", "warning"],
    ["alerts", "critical"],
    ["confirmations", null],
    ["completions", null],
    ["errors", null]
  ];
}

function eachExportLeaf(fn) {
  core.MODES.forEach((mode) => {
    core.STATE_IDS.forEach((state) => {
      leafPaths().forEach(([category, level]) => {
        const lines = level
          ? source.phrases[mode][state].alerts[level]
          : source.phrases[mode][state][category];
        fn({ mode, state, category, level, lines });
      });
    });
  });
}

function readProjectText(relativePath) {
  const full = path.join(root, relativePath);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
}

function walkTextFiles(dir, results) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules") return;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkTextFiles(full, results);
    } else if (/\.(html|css|js|cjs|mjs|json|md|ya?ml|svg|webmanifest)$/i.test(entry.name)) {
      results.push(full);
    }
  });
}

test("factory phrases.json has the exact format and 160 lines", () => {
  assert.equal(source.format, "jarvis-soundboard/v1");
  assert.deepEqual(source.modes, core.MODES);
  assert.deepEqual(source.states, core.STATE_IDS);
  assert.equal(source.lineCount, 160);

  const checked = core.validateImportedPlain(source);
  assert.equal(checked.ok, true, checked.error);
  assert.equal(checked.lineCount, 160);
});

test("every mode and state holds 16 lines across all eight leaf slots", () => {
  core.MODES.forEach((mode) => {
    core.STATE_IDS.forEach((state) => {
      let total = 0;
      leafPaths().forEach(([category, level]) => {
        const lines = level
          ? source.phrases[mode][state].alerts[level]
          : source.phrases[mode][state][category];
        assert.ok(Array.isArray(lines), `${mode}.${state} ${category}${level ? "." + level : ""} should be an array`);
        assert.equal(lines.length, 2, `${mode}.${state} ${category}${level ? "." + level : ""} should hold exactly 2 lines`);
        lines.forEach((line) => {
          assert.equal(typeof line, "string");
          assert.ok(line.trim().length > 0);
          assert.ok(line.length <= core.MAX_LINE_LENGTH);
        });
        total += lines.length;
      });
      assert.equal(total, EXPECTED_LINES_PER_STATE, `${mode}.${state} should total ${EXPECTED_LINES_PER_STATE} lines`);
    });
  });
});

test("all 160 factory lines are distinct", () => {
  const seen = new Map();
  eachExportLeaf(({ mode, state, category, level, lines }) => {
    lines.forEach((line) => {
      const folded = core.normalizeText(line).toLowerCase();
      const where = `${mode}.${state}.${category}${level ? "." + level : ""}`;
      assert.equal(seen.has(folded), false, `Duplicate line "${line}" in ${where} and ${seen.get(folded)}`);
      seen.set(folded, where);
    });
  });
  assert.equal(seen.size, 160);
});

test("data.js mirrors phrases.json exactly", () => {
  assert.ok(factoryPayload, "data.js should define JARVIS_FACTORY");
  assert.equal(factoryPayload.format, source.format);
  assert.equal(factoryPayload.generatedAt, source.generatedAt);
  assert.deepEqual(factoryPayload.modes, source.modes);
  assert.deepEqual(factoryPayload.states, source.states);
  assert.deepEqual(factoryPayload.categories, source.categories);
  assert.deepEqual(factoryPayload.alertLevels, source.alertLevels);
  assert.equal(factoryPayload.lineCount, source.lineCount);
  assert.deepEqual(factoryPayload.phrases, source.phrases);
});

test("the house-law phrase is absent from every project text file", () => {
  const files = [];
  walkTextFiles(root, files);
  assert.ok(files.length > 5, "expected project text files to scan");
  files.forEach((file) => {
    const text = fs.readFileSync(file, "utf8");
    assert.equal(text.toLowerCase().includes(BANNED), false, `House-law phrase found in ${path.relative(root, file)}`);
  });
});

test("banned-phrase detection survives casing, punctuation, and spacing", () => {
  assert.equal(core.containsBannedPhrase(["Something,", "went", "wrong."].join(" ")), true);
  assert.equal(core.containsBannedPhrase("SOMETHING   WENT\nWRONG"), true);
  assert.equal(core.containsBannedPhrase("Something else went sideways."), false);
  assert.equal(core.containsBannedPhrase(core.normalizeText(source.phrases.NORMAL.idle.greetings[0])), false);
});

test("factory library is complete and passes the audit", () => {
  const library = core.createFactoryLibrary(source.phrases);
  const audit = core.computeAudit(library, core.getFactoryTextMap(library));
  assert.equal(audit.totalLines, 160);
  assert.equal(audit.leafSlots, 80);
  assert.equal(audit.filledSlots, 80);
  assert.equal(audit.gaps.length, 0);
  assert.equal(audit.policyViolations.length, 0);
  assert.equal(audit.origins.factory, 160);
  assert.equal(audit.origins.sam, 0);
  assert.equal(audit.origins.import, 0);
  assert.equal(audit.editedFactory, 0);
  assert.equal(audit.missingFactory, 0);
  core.MODES.forEach((mode) => {
    core.STATE_IDS.forEach((state) => {
      assert.equal(audit.byModeState[mode][state].count, EXPECTED_LINES_PER_STATE);
      assert.equal(audit.byModeState[mode][state].filled, 8);
    });
  });
});

test("factory export is deterministic with a supplied timestamp", () => {
  const library = core.createFactoryLibrary(source.phrases);
  const exported = core.exportPlain(library, { generatedAt: "2026-01-01T00:00:00.000Z" });
  assert.equal(exported.format, core.FORMAT);
  assert.equal(exported.generatedAt, "2026-01-01T00:00:00.000Z");
  assert.equal(exported.lineCount, 160);
  assert.deepEqual(exported.phrases, source.phrases);
  assert.equal(core.isFactoryLibrary(library, core.createFactoryLibrary(source.phrases)), true);
});

test("import validation fills missing category keys with empty arrays", () => {
  const partial = {
    format: core.FORMAT,
    phrases: {}
  };
  core.MODES.forEach((mode) => {
    partial.phrases[mode] = {};
    core.STATE_IDS.forEach((state) => {
      partial.phrases[mode][state] = {};
    });
  });
  partial.phrases.NORMAL.idle.greetings = ["  One   spaced\nline.  "];
  const checked = core.validateImportedPlain(partial);
  assert.equal(checked.ok, true, checked.error);
  assert.equal(checked.lineCount, 1);
  assert.deepEqual(checked.plain.NORMAL.idle.greetings, ["One spaced line."]);
  assert.deepEqual(checked.plain.NORMAL.idle.alerts.notice, []);
  assert.deepEqual(checked.plain.NORMAL.idle.errors, []);
});

test("import validation ignores unknown keys and alert levels", () => {
  const raw = clone(source);
  raw.extra = true;
  raw.phrases.NORMAL.idle.extraCategory = ["Ignored"];
  raw.phrases.NORMAL.idle.alerts.severe = ["Ignored"];
  raw.phrases.NORMAL.idle.greetings.push("A clean additional line.");
  const checked = core.validateImportedPlain(raw);
  assert.equal(checked.ok, true, checked.error);
  assert.equal(checked.lineCount, 161);
  assert.equal(Object.prototype.hasOwnProperty.call(checked.plain.NORMAL.idle, "extraCategory"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(checked.plain.NORMAL.idle.alerts, "severe"), false);
});

test("import validation reports specific failures", () => {
  const cases = [
    {
      mutate: (raw) => { raw.format = "other/v9"; },
      expect: /Unsupported format/
    },
    {
      mutate: (raw) => { delete raw.format; },
      expect: /missing "format"/
    },
    {
      mutate: (raw) => { delete raw.phrases; },
      expect: /missing "phrases"/
    },
    {
      mutate: (raw) => { delete raw.phrases.EVIL; },
      expect: /phrases\.EVIL is missing/
    },
    {
      mutate: (raw) => { delete raw.phrases.NORMAL.thinking; },
      expect: /phrases\.NORMAL\.thinking is missing/
    },
    {
      mutate: (raw) => { raw.phrases.NORMAL.idle.greetings = "not an array"; },
      expect: /phrases\.NORMAL\.idle\.greetings must be an array/
    },
    {
      mutate: (raw) => { raw.phrases.NORMAL.idle.greetings[0] = 42; },
      expect: /phrases\.NORMAL\.idle\.greetings\[0\] must be a string/
    },
    {
      mutate: (raw) => { raw.phrases.NORMAL.idle.greetings[0] = "   "; },
      expect: /phrases\.NORMAL\.idle\.greetings\[0\] is empty/
    },
    {
      mutate: (raw) => { raw.phrases.NORMAL.idle.greetings[0] = "x".repeat(core.MAX_LINE_LENGTH + 5); },
      expect: /limit is 320/
    },
    {
      mutate: (raw) => { raw.phrases.NORMAL.idle.greetings[0] = ["Something,", "went", "wrong."].join(" "); },
      expect: /house law/
    },
    {
      mutate: (raw) => { raw.phrases.EVIL.working.alerts = []; },
      expect: /phrases\.EVIL\.working\.alerts must be an object/
    },
    {
      mutate: (raw) => { raw.phrases.EVIL.working.alerts.critical = "none"; },
      expect: /phrases\.EVIL\.working\.alerts\.critical must be an array/
    }
  ];
  cases.forEach(({ mutate, expect }, index) => {
    const raw = clone(source);
    mutate(raw);
    const checked = core.validateImportedPlain(raw);
    assert.equal(checked.ok, false, `case ${index} should fail`);
    assert.match(checked.error, expect, `case ${index}: ${checked.error}`);
  });
});

test("import rejects more than 5,000 lines with a specific error", () => {
  const raw = {
    format: core.FORMAT,
    phrases: {}
  };
  core.MODES.forEach((mode) => {
    raw.phrases[mode] = {};
    core.STATE_IDS.forEach((state) => {
      raw.phrases[mode][state] = {};
    });
  });
  raw.phrases.NORMAL.idle.greetings = Array.from({ length: core.MAX_IMPORT_LINES + 1 }, (_, i) => "Line " + (i + 1) + ".");
  const checked = core.validateImportedPlain(raw);
  assert.equal(checked.ok, false);
  assert.match(checked.error, /more than 5000 lines/);
});

test("in-place edits, custom additions, duplicate guard, delete, and restore work", () => {
  const library = core.createFactoryLibrary(source.phrases);
  const first = library.NORMAL.idle.greetings[0];

  const updated = core.updateSpokenLine(library, first.id, "  Standing by,   Sam.  All systems are quiet.  ");
  assert.equal(updated.ok, true);
  assert.equal(updated.line.text, "Standing by, Sam. All systems are quiet.");
  assert.equal(updated.context.mode, "NORMAL");
  assert.equal(updated.context.state, "idle");

  assert.equal(core.isFactoryLibrary(library, core.createFactoryLibrary(source.phrases)), true, "normalized factory text still counts as factory wording");

  const realEdit = core.updateSpokenLine(library, first.id, "Standing by, Sam. The board is clear and the room is quiet.");
  assert.equal(realEdit.ok, true);
  assert.equal(core.isFactoryLibrary(library, core.createFactoryLibrary(source.phrases)), false);

  const auditEdited = core.computeAudit(library, core.getFactoryTextMap(core.createFactoryLibrary(source.phrases)));
  assert.equal(auditEdited.editedFactory, 1);
  assert.equal(auditEdited.totalLines, 160);

  const restored = core.restoreFactoryLine(library, core.createFactoryLibrary(source.phrases), first.id);
  assert.equal(restored.ok, true);
  assert.equal(restored.text, first.text);
  assert.equal(restored.line.origin, "factory");
  assert.equal(core.isFactoryLibrary(library, core.createFactoryLibrary(source.phrases)), true);

  const added = core.addSpokenLine(library, "EVIL", "working", "greetings", null, "Working. Your request is being processed, eventually.");
  assert.equal(added.ok, true, added.error);
  assert.equal(added.line.origin, "sam");
  assert.match(added.line.id, /^sam:/);
  assert.equal(library.EVIL.working.greetings.length, 3);

  const duplicate = core.addSpokenLine(library, "EVIL", "working", "greetings", null, "  working.   Your request is being processed, eventually. ");
  assert.equal(duplicate.ok, false);
  assert.match(duplicate.error, /already exists/);

  const empty = core.addSpokenLine(library, "EVIL", "working", "greetings", null, "   ");
  assert.equal(empty.ok, false);
  assert.match(empty.error, /empty/);

  const banned = core.addSpokenLine(library, "EVIL", "working", "greetings", null, ["Something", "went", "wrong", "with the queue."].join(" "));
  assert.equal(banned.ok, false);
  assert.match(banned.error, /house law/);

  const exported = core.exportPlain(library, { generatedAt: "2026-02-02T00:00:00.000Z" });
  assert.equal(exported.lineCount, 161);
  assert.ok(exported.phrases.EVIL.working.greetings.includes("Working. Your request is being processed, eventually."));
  const reimported = core.validateImportedPlain(exported);
  assert.equal(reimported.ok, true, reimported.error);
  assert.equal(reimported.lineCount, 161);

  const importedLibrary = core.workingFromPlain(reimported.plain, "import");
  assert.ok(importedLibrary.EVIL.working.greetings.every((line) => line.origin === "import"));
  assert.equal(core.countLines(importedLibrary), 161);

  const removed = core.deleteLine(library, added.line.id);
  assert.ok(removed);
  assert.equal(library.EVIL.working.greetings.length, 2);
  assert.equal(core.isFactoryLibrary(library, core.createFactoryLibrary(source.phrases)), true);

  const undo = core.insertSpokenLine(library, removed.mode, removed.state, removed.category, removed.level, removed.line, removed.index);
  assert.equal(undo.ok, true, undo.error);
  assert.equal(library.EVIL.working.greetings.length, 3);
  assert.equal(library.EVIL.working.greetings[removed.index].id, added.line.id);
  assert.equal(library.EVIL.working.greetings[removed.index].origin, "sam");

  const duplicateUndo = core.insertSpokenLine(library, "EVIL", "working", "greetings", null, library.EVIL.working.greetings[removed.index], 0);
  assert.equal(duplicateUndo.ok, false);
  assert.match(duplicateUndo.error, /already on the board/);

  const removedAgain = core.deleteLine(library, added.line.id);
  assert.ok(removedAgain);
  assert.equal(core.isFactoryLibrary(library, core.createFactoryLibrary(source.phrases)), true);

  const factoryLine = library.NORMAL.idle.greetings[0];
  const removedFactory = core.deleteLine(library, factoryLine.id);
  assert.equal(removedFactory.category, "greetings");
  const factoryUndo = core.insertSpokenLine(library, removedFactory.mode, removedFactory.state, removedFactory.category, removedFactory.level, removedFactory.line, removedFactory.index);
  assert.equal(factoryUndo.ok, true, factoryUndo.error);
  assert.equal(factoryUndo.line.origin, "factory");
  assert.equal(factoryUndo.line.text, factoryLine.text);
  assert.equal(core.isFactoryLibrary(library, core.createFactoryLibrary(source.phrases)), true);
});

test("working-library validation accepts saved state and rejects corruption specifically", () => {
  const library = core.createFactoryLibrary(source.phrases);
  const good = core.validateWorkingLibrary(clone(library));
  assert.equal(good.ok, true, good.error);

  const missing = clone(library);
  delete missing.EVIL;
  const missingResult = core.validateWorkingLibrary(missing);
  assert.equal(missingResult.ok, false);
  assert.match(missingResult.error, /missing mode "EVIL"/);

  const badOrigin = clone(library);
  badOrigin.NORMAL.idle.greetings[0].origin = "mystery";
  const originResult = core.validateWorkingLibrary(badOrigin);
  assert.equal(originResult.ok, false);
  assert.match(originResult.error, /origin must be factory, import, or sam/);

  const duplicateId = clone(library);
  duplicateId.NORMAL.idle.greetings[1].id = duplicateId.NORMAL.idle.greetings[0].id;
  const duplicateResult = core.validateWorkingLibrary(duplicateId);
  assert.equal(duplicateResult.ok, false);
  assert.match(duplicateResult.error, /duplicates an earlier line id/);

  const badText = clone(library);
  badText.NORMAL.idle.greetings[0].text = " ";
  const textResult = core.validateWorkingLibrary(badText);
  assert.equal(textResult.ok, false);
  assert.match(textResult.error, /is empty/);

  const notArray = clone(library);
  notArray.NORMAL.idle.status = {};
  const arrayResult = core.validateWorkingLibrary(notArray);
  assert.equal(arrayResult.ok, false);
  assert.match(arrayResult.error, /no line array/);
});

test("audit finds empty slots, policy issues, edits, and missing factory lines", () => {
  const factory = core.createFactoryLibrary(source.phrases);
  const library = clone(factory);
  library.NORMAL.idle.greetings = [];
  library.EVIL.thinking.errors[0].text = ["Something", "went", "wrong."].join(" ");
  library.EVIL.thinking.errors[1].text = "x".repeat(core.MAX_LINE_LENGTH + 2);
  library.NORMAL.speaking.confirmations[0].text = "Understood. I will say it differently.";
  library.NORMAL.working.completions.splice(0, 1);

  const audit = core.computeAudit(library, core.getFactoryTextMap(factory));
  assert.equal(audit.gaps.length, 1);
  assert.equal(audit.gaps[0].mode, "NORMAL");
  assert.equal(audit.gaps[0].state, "idle");
  assert.equal(audit.gaps[0].path, "greetings");
  assert.equal(audit.filledSlots, 79);
  assert.equal(audit.policyViolations.length, 2);
  assert.equal(audit.totalLines, 157);
  assert.equal(audit.editedFactory, 3);
  assert.equal(audit.missingFactory, 3);
});

test("index.html exposes every element id the app looks up", () => {
  const html = readProjectText("index.html");
  const app = readProjectText("app.js");
  const ids = new Set();
  const re = /byId\("([^"]+)"\)/g;
  let match;
  while ((match = re.exec(app)) !== null) {
    ids.add(match[1]);
  }
  assert.ok(ids.size > 30, "expected the app to cache many static elements");
  ids.forEach((id) => {
    assert.ok(html.includes('id="' + id + '"'), `index.html is missing id="${id}"`);
  });
  ["data.js", "core.js", "app.js"].forEach((script) => {
    assert.ok(html.includes('<script src="' + script + '"></script>'), `index.html should load ${script}`);
  });
  assert.equal(/<script[^>]+src="https?:/i.test(html), false, "the app should not require external scripts");
  assert.equal(/<link[^>]+href="https?:/i.test(html), false, "the app should not require external styles or fonts");
});

test("brand palette, required copy, and local-first signals are in the styling", () => {
  const css = readProjectText("styles.css");
  ["#0A1628", "#112240", "#00CFFF", "#F4F8FF"].forEach((hex) => {
    assert.ok(css.toUpperCase().includes(hex), `styles.css should contain ${hex}`);
  });
  assert.ok(css.includes("prefers-reduced-motion"), "styles.css should respect reduced motion");
  assert.ok(css.includes("@media"), "styles.css should be responsive");
  const html = readProjectText("index.html");
  assert.ok(html.includes("speechSynthesis"), "the voice deck should name the speech engine");
  assert.ok(html.includes('id="auditDialog"'));
  assert.ok(html.includes('id="paletteDialog"'));
});

test("index.html has unique ids and no third-party resources", () => {
  const html = readProjectText("index.html");
  const ids = [];
  const re = /\bid="([^"]+)"/g;
  let match;
  while ((match = re.exec(html)) !== null) ids.push(match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual(duplicates, [], "duplicate ids: " + duplicates.join(", "));
  assert.ok(html.includes('<link rel="manifest" href="manifest.webmanifest">'));
  assert.ok(html.includes('<link rel="apple-touch-icon" href="assets/apple-touch-icon.png" sizes="180x180">'));
  assert.ok(html.includes('<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">'));
  assert.equal(/(?:src|href)="https?:\/\//i.test(html), false, "index.html should load no remote assets");
});

test("web app manifest, icons, and offline shell are wired up", () => {
  const manifest = JSON.parse(readProjectText("manifest.webmanifest"));
  assert.equal(manifest.name, "JARVIS Soundboard");
  assert.equal(manifest.short_name, "JARVIS Board");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.background_color.toUpperCase(), "#0A1628");
  assert.equal(manifest.theme_color.toUpperCase(), "#0A1628");
  assert.equal(manifest.start_url, "./index.html");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 5, "manifest should declare standard and maskable icons");
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"), "manifest needs at least one maskable icon");
  assert.ok(manifest.icons.some((icon) => icon.sizes === "192x192" && icon.purpose === "any"));
  assert.ok(manifest.icons.some((icon) => icon.sizes === "512x512" && icon.purpose === "maskable"));

  manifest.icons.forEach((icon) => {
    const full = path.join(root, icon.src);
    assert.ok(fs.existsSync(full), `manifest icon missing: ${icon.src}`);
    assert.ok(fs.statSync(full).size > 300, `manifest icon looks empty: ${icon.src}`);
  });

  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  [
    "assets/app-icon.png",
    "assets/app-icon-128.png",
    "assets/icon-192.png",
    "assets/icon-512.png",
    "assets/icon-maskable-192.png",
    "assets/icon-maskable-512.png",
    "assets/apple-touch-icon.png",
    "assets/favicon-32.png",
    "assets/social-preview.png"
  ].forEach((relative) => {
    const bytes = fs.readFileSync(path.join(root, relative));
    assert.ok(bytes.subarray(0, 8).equals(pngSignature), `${relative} should be a real PNG`);
  });
  const jpegBytes = fs.readFileSync(path.join(root, "assets/app-preview.jpg"));
  assert.equal(jpegBytes[0], 0xff);
  assert.equal(jpegBytes[1], 0xd8);

  const sw = readProjectText("sw.js");
  ["install", "activate", "fetch", "caches.open", "caches.match", "./index.html", "./phrases.json", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/icon-maskable-512.png", "./assets/apple-touch-icon.png"].forEach((token) => {
    assert.ok(sw.includes(token), `sw.js should contain ${token}`);
  });

  const shellMatch = /const APP_SHELL = \[([\s\S]*?)\];/.exec(sw);
  assert.ok(shellMatch, "sw.js should declare APP_SHELL");
  const shellPaths = [...shellMatch[1].matchAll(/"(\.\/[^"]*)"/g)].map((m) => m[1]);
  assert.ok(shellPaths.length >= 10);
  shellPaths.forEach((shellPath) => {
    if (shellPath === "./") return;
    const full = path.join(root, shellPath.replace(/^\.\//, ""));
    assert.ok(fs.existsSync(full), `offline shell asset missing: ${shellPath}`);
  });

  const app = readProjectText("app.js");
  assert.ok(app.includes('navigator.serviceWorker.register("sw.js")'));
  assert.ok(readProjectText("index.html").includes('<img class="brand-icon" src="assets/app-icon.png" width="46" height="46"'));
  assert.ok(readProjectText("index.html").includes('<img class="guide-icon" src="assets/app-icon.png" width="72" height="72"'));
  assert.ok(readProjectText("README.md").includes('![JARVIS Soundboard app icon](assets/app-icon-128.png)'));
  assert.ok(fs.existsSync(path.join(root, "assets/social-preview.png")));
  assert.ok(fs.existsSync(path.join(root, "assets/app-icon.png")));
  assert.ok(fs.statSync(path.join(root, "assets/social-preview.png")).size > 10000);
});

test("README documents the run steps, export format, and limits", () => {
  const readme = readProjectText("README.md");
  [
    "npm start",
    "npm test",
    "npm run build:data",
    "jarvis-soundboard/v1",
    "jarvis-soundboard:v1",
    "speechSynthesis",
    "prefers-reduced-motion",
    "phrases[mode][state]",
    "assets/app-preview.jpg",
    "assets/social-preview.png",
    "160 curated lines",
    "Import replaces the board rather than merging it",
    "Preview the whole state",
    "Undo action",
    "Quick guide",
    "app-icon-128.png"
  ].forEach((token) => {
    assert.ok(readme.includes(token), `README.md should mention ${token}`);
  });
});

let failures = 0;
for (const item of tests) {
  try {
    item.fn();
    console.log("PASS  " + item.name);
  } catch (error) {
    failures += 1;
    console.error("FAIL  " + item.name);
    console.error("      " + (error && error.stack ? error.stack.split("\n").slice(0, 4).join("\n      ") : error));
  }
}
console.log("\n" + (tests.length - failures) + "/" + tests.length + " checks passed.");
if (failures) process.exit(1);
