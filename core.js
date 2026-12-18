/*
 * JARVIS Soundboard core.
 * Pure data rules shared by the browser app, the build script, and the tests.
 * No DOM, no storage, no speech: those live in app.js.
 */
(function (root, factory) {
  const core = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = core;
  }
  root.JarvisCore = core;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const FORMAT = "jarvis-soundboard/v1";
  const STORAGE_KEY = "jarvis-soundboard:v1";
  const MODES = ["NORMAL", "EVIL"];
  const STATES = [
    { id: "idle", label: "Idle" },
    { id: "listening", label: "Listening" },
    { id: "thinking", label: "Thinking" },
    { id: "speaking", label: "Speaking" },
    { id: "working", label: "Working" }
  ];
  const STATE_IDS = STATES.map(function (state) { return state.id; });
  const CATEGORIES = ["greetings", "status", "alerts", "confirmations", "completions", "errors"];
  const ARRAY_CATEGORIES = ["greetings", "status", "confirmations", "completions", "errors"];
  const ALERT_LEVELS = ["notice", "warning", "critical"];
  const ORIGINS = ["factory", "import", "sam"];
  const MAX_LINE_LENGTH = 320;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const MAX_IMPORT_LINES = 5000;

  // Built at runtime so the house-law wording never lives in the source or the library.
  const HOUSE_LAW_PHRASE = ["something", "went", "wrong"].join(" ");
  let customCounter = 0;

  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function normalizeText(value) {
    return String(value).replace(/\s+/g, " ").trim();
  }

  function containsBannedPhrase(value) {
    const flattened = normalizeText(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    return (" " + flattened + " ").indexOf(" " + HOUSE_LAW_PHRASE + " ") !== -1;
  }

  function checkLineText(raw, location) {
    const where = location || "Line";
    if (typeof raw !== "string") {
      return { ok: false, error: where + " must be a string." };
    }
    const text = normalizeText(raw);
    if (!text) {
      return { ok: false, error: where + " is empty. Every spoken line needs wording." };
    }
    if (text.length > MAX_LINE_LENGTH) {
      return {
        ok: false,
        error: where + " is " + text.length + " characters; the limit is " + MAX_LINE_LENGTH + "."
      };
    }
    if (containsBannedPhrase(text)) {
      return {
        ok: false,
        error: where + " uses a vague all-purpose phrase banned by house law. Name the failure and the next step."
      };
    }
    return { ok: true, text: text };
  }

  function describe(value) {
    if (typeof value === "string") {
      const clipped = value.length > 48 ? value.slice(0, 45) + "..." : value;
      return JSON.stringify(clipped);
    }
    if (value === null) return "null";
    if (Array.isArray(value)) return "an array";
    return typeof value;
  }

  function leafPath(category, level) {
    return category === "alerts" ? "alerts." + level : category;
  }

  function emptyStateBlock() {
    return {
      greetings: [],
      status: [],
      alerts: { notice: [], warning: [], critical: [] },
      confirmations: [],
      completions: [],
      errors: []
    };
  }

  function emptyPlain() {
    const phrases = {};
    MODES.forEach(function (mode) {
      phrases[mode] = {};
      STATE_IDS.forEach(function (state) {
        phrases[mode][state] = {
          greetings: [],
          status: [],
          alerts: { notice: [], warning: [], critical: [] },
          confirmations: [],
          completions: [],
          errors: []
        };
      });
    });
    return phrases;
  }

  function validateArray(value, location, target, budget) {
    if (!Array.isArray(value)) {
      return location + " must be an array of strings.";
    }
    for (let i = 0; i < value.length; i += 1) {
      const itemLocation = location + "[" + i + "]";
      if (typeof value[i] !== "string") {
        return itemLocation + " must be a string.";
      }
      const checked = checkLineText(value[i], itemLocation);
      if (!checked.ok) return checked.error;
      budget.count += 1;
      if (budget.count > MAX_IMPORT_LINES) {
        return "The file holds more than " + MAX_IMPORT_LINES + " lines. Split it into smaller libraries.";
      }
      target.push(checked.text);
    }
    return null;
  }

  /**
   * Validate and normalize a phrases.json payload.
   * Missing category keys are treated as empty; present keys with the wrong shape are errors.
   */
  function validateImportedPlain(raw) {
    if (!isPlainObject(raw)) {
      return { ok: false, error: "The file must contain a JSON object at the top level." };
    }
    if (raw.format === undefined) {
      return { ok: false, error: 'The file is missing "format". Expected "' + FORMAT + '".' };
    }
    if (raw.format !== FORMAT) {
      return {
        ok: false,
        error: 'Unsupported format "' + describe(raw.format).replace(/^"|"$/g, "") + '". Expected "' + FORMAT + '".'
      };
    }
    if (!isPlainObject(raw.phrases)) {
      return {
        ok: false,
        error: raw.phrases === undefined
          ? 'The file is missing "phrases".'
          : '"phrases" must be an object keyed by mode.'
      };
    }

    const plain = emptyPlain();
    const budget = { count: 0 };

    for (let m = 0; m < MODES.length; m += 1) {
      const mode = MODES[m];
      const modeBlock = raw.phrases[mode];
      if (modeBlock === undefined) {
        return { ok: false, error: "phrases." + mode + " is missing." };
      }
      if (!isPlainObject(modeBlock)) {
        return { ok: false, error: "phrases." + mode + " must be an object keyed by state." };
      }

      for (let s = 0; s < STATE_IDS.length; s += 1) {
        const state = STATE_IDS[s];
        const stateBlock = modeBlock[state];
        if (stateBlock === undefined) {
          return { ok: false, error: "phrases." + mode + "." + state + " is missing." };
        }
        if (!isPlainObject(stateBlock)) {
          return { ok: false, error: "phrases." + mode + "." + state + " must be an object." };
        }

        for (let c = 0; c < ARRAY_CATEGORIES.length; c += 1) {
          const category = ARRAY_CATEGORIES[c];
          const value = stateBlock[category];
          if (value === undefined) continue;
          const location = "phrases." + mode + "." + state + "." + category;
          const error = validateArray(value, location, plain[mode][state][category], budget);
          if (error) return { ok: false, error: error };
        }

        if (stateBlock.alerts !== undefined) {
          const alerts = stateBlock.alerts;
          if (!isPlainObject(alerts)) {
            return {
              ok: false,
              error: "phrases." + mode + "." + state + ".alerts must be an object with notice, warning, and critical arrays."
            };
          }
          for (let l = 0; l < ALERT_LEVELS.length; l += 1) {
            const level = ALERT_LEVELS[l];
            const value = alerts[level];
            if (value === undefined) continue;
            const location = "phrases." + mode + "." + state + ".alerts." + level;
            const error = validateArray(value, location, plain[mode][state].alerts[level], budget);
            if (error) return { ok: false, error: error };
          }
        }
      }
    }

    return { ok: true, plain: plain, lineCount: budget.count };
  }

  function lineObject(id, text, origin) {
    return { id: id, text: normalizeText(text), origin: origin };
  }

  function workingFromPlain(plain, origin) {
    const imported = origin !== "factory";
    const prefix = imported ? "import" : "factory";
    const lineOrigin = imported ? "import" : "factory";
    const library = {};

    MODES.forEach(function (mode) {
      library[mode] = {};
      STATE_IDS.forEach(function (state) {
        const source = plain && plain[mode] && plain[mode][state] ? plain[mode][state] : {};
        library[mode][state] = emptyStateBlock();

        ARRAY_CATEGORIES.forEach(function (category) {
          const list = Array.isArray(source[category]) ? source[category] : [];
          library[mode][state][category] = list
            .map(function (text, index) {
              return lineObject(
                prefix + ":" + mode + ":" + state + ":" + category + ":" + (index + 1),
                text,
                lineOrigin
              );
            })
            .filter(function (line) { return line.text.length > 0; });
        });

        const alerts = isPlainObject(source.alerts) ? source.alerts : {};
        ALERT_LEVELS.forEach(function (level) {
          const list = Array.isArray(alerts[level]) ? alerts[level] : [];
          library[mode][state].alerts[level] = list
            .map(function (text, index) {
              return lineObject(
                prefix + ":" + mode + ":" + state + ":alerts." + level + ":" + (index + 1),
                text,
                lineOrigin
              );
            })
            .filter(function (line) { return line.text.length > 0; });
        });
      });
    });

    return library;
  }

  function createFactoryLibrary(factoryPlain) {
    return workingFromPlain(factoryPlain, "factory");
  }

  function eachLeaf(library, callback) {
    MODES.forEach(function (mode) {
      if (!isPlainObject(library) || !isPlainObject(library[mode])) return;
      STATE_IDS.forEach(function (state) {
        const stateBlock = library[mode][state];
        if (!isPlainObject(stateBlock)) return;
        ARRAY_CATEGORIES.forEach(function (category) {
          if (Array.isArray(stateBlock[category])) {
            callback({ mode: mode, state: state, category: category, level: null, lines: stateBlock[category] });
          }
        });
        if (isPlainObject(stateBlock.alerts)) {
          ALERT_LEVELS.forEach(function (level) {
            if (Array.isArray(stateBlock.alerts[level])) {
              callback({ mode: mode, state: state, category: "alerts", level: level, lines: stateBlock.alerts[level] });
            }
          });
        }
      });
    });
  }

  function countLines(library, mode, state) {
    let total = 0;
    eachLeaf(library, function (leaf) {
      if (mode && leaf.mode !== mode) return;
      if (state && leaf.state !== state) return;
      total += leaf.lines.length;
    });
    return total;
  }

  function getLeaf(library, mode, state, category, level) {
    if (!isPlainObject(library) || MODES.indexOf(mode) === -1 || STATE_IDS.indexOf(state) === -1) {
      return null;
    }
    const stateBlock = library[mode] && library[mode][state];
    if (!isPlainObject(stateBlock)) return null;
    if (category === "alerts") {
      if (ALERT_LEVELS.indexOf(level) === -1) return null;
      if (!isPlainObject(stateBlock.alerts)) return null;
      return Array.isArray(stateBlock.alerts[level]) ? stateBlock.alerts[level] : null;
    }
    if (ARRAY_CATEGORIES.indexOf(category) === -1) return null;
    return Array.isArray(stateBlock[category]) ? stateBlock[category] : null;
  }

  function findLineContext(library, lineId) {
    let found = null;
    eachLeaf(library, function (leaf) {
      if (found) return;
      for (let i = 0; i < leaf.lines.length; i += 1) {
        if (leaf.lines[i] && leaf.lines[i].id === lineId) {
          found = {
            mode: leaf.mode,
            state: leaf.state,
            category: leaf.category,
            level: leaf.level,
            index: i,
            line: leaf.lines[i],
            lines: leaf.lines
          };
          return;
        }
      }
    });
    return found;
  }

  function createCustomId(prefix) {
    customCounter += 1;
    const stamp = Date.now().toString(36);
    const random = Math.random().toString(36).slice(2, 6);
    return (prefix || "sam") + ":" + stamp + ":" + customCounter.toString(36) + ":" + random;
  }

  function addSpokenLine(library, mode, state, category, level, rawText) {
    const lines = getLeaf(library, mode, state, category, level);
    if (!lines) {
      return { ok: false, error: "That phrase slot does not exist in the current library." };
    }
    const checked = checkLineText(rawText, "New line");
    if (!checked.ok) return checked;
    const folded = checked.text.toLowerCase();
    for (let i = 0; i < lines.length; i += 1) {
      if (normalizeText(lines[i].text).toLowerCase() === folded) {
        return { ok: false, error: "That line already exists in this section. Edit the existing line or write a distinct one." };
      }
    }
    const line = lineObject(createCustomId("sam"), checked.text, "sam");
    lines.push(line);
    return { ok: true, line: line, text: checked.text };
  }

  function updateSpokenLine(library, lineId, rawText) {
    const context = findLineContext(library, lineId);
    if (!context) return { ok: false, error: "That line is no longer in the library." };
    const checked = checkLineText(rawText, "Line");
    if (!checked.ok) return checked;
    context.line.text = checked.text;
    return { ok: true, line: context.line, text: checked.text, context: context };
  }

  function deleteLine(library, lineId) {
    const context = findLineContext(library, lineId);
    if (!context) return null;
    context.lines.splice(context.index, 1);
    return context;
  }

  function insertSpokenLine(library, mode, state, category, level, rawLine, index) {
    const lines = getLeaf(library, mode, state, category, level);
    if (!lines) {
      return { ok: false, error: "That phrase slot no longer exists in the library." };
    }
    if (!isPlainObject(rawLine) || typeof rawLine.id !== "string" || !rawLine.id.trim()) {
      return { ok: false, error: "The line to restore is missing a valid id." };
    }
    if (ORIGINS.indexOf(rawLine.origin) === -1) {
      return { ok: false, error: "The line to restore has an unknown origin." };
    }
    if (findLineContext(library, rawLine.id)) {
      return { ok: false, error: "A line with that id is already on the board." };
    }
    const checked = checkLineText(rawLine.text, "Line");
    if (!checked.ok) return { ok: false, error: checked.error };
    const position = Number.isInteger(index) ? Math.max(0, Math.min(lines.length, index)) : lines.length;
    const inserted = lineObject(rawLine.id, checked.text, rawLine.origin);
    lines.splice(position, 0, inserted);
    return { ok: true, line: inserted };
  }

  function restoreFactoryLine(library, factoryLibrary, lineId) {
    const context = findLineContext(library, lineId);
    if (!context) return { ok: false, error: "That line is no longer in the library." };
    const factoryContext = findLineContext(factoryLibrary, lineId);
    if (!factoryContext || factoryContext.line.origin !== "factory") {
      return { ok: false, error: "This line has no factory wording to restore." };
    }
    context.line.text = factoryContext.line.text;
    context.line.origin = "factory";
    return { ok: true, line: context.line, text: context.line.text, context: context };
  }

  function getFactoryTextMap(factoryLibrary) {
    const map = new Map();
    eachLeaf(factoryLibrary, function (leaf) {
      leaf.lines.forEach(function (line) {
        map.set(line.id, line.text);
      });
    });
    return map;
  }

  function getSectionDefinition(category, level) {
    if (category === "alerts") {
      return { category: "alerts", level: level, key: "alerts." + level };
    }
    return { category: category, level: null, key: category };
  }

  function exportPlain(library, options) {
    const settings = options || {};
    const phrases = {};
    let total = 0;

    MODES.forEach(function (mode) {
      phrases[mode] = {};
      STATE_IDS.forEach(function (state) {
        phrases[mode][state] = {
          greetings: [],
          status: [],
          alerts: { notice: [], warning: [], critical: [] },
          confirmations: [],
          completions: [],
          errors: []
        };

        ARRAY_CATEGORIES.forEach(function (category) {
          const lines = getLeaf(library, mode, state, category, null) || [];
          lines.forEach(function (line) {
            const text = normalizeText(line.text);
            if (!text) return;
            phrases[mode][state][category].push(text);
            total += 1;
          });
        });

        ALERT_LEVELS.forEach(function (level) {
          const lines = getLeaf(library, mode, state, "alerts", level) || [];
          lines.forEach(function (line) {
            const text = normalizeText(line.text);
            if (!text) return;
            phrases[mode][state].alerts[level].push(text);
            total += 1;
          });
        });
      });
    });

    return {
      format: FORMAT,
      generatedAt: settings.generatedAt || new Date().toISOString(),
      modes: MODES.slice(),
      states: STATE_IDS.slice(),
      categories: CATEGORIES.slice(),
      alertLevels: ALERT_LEVELS.slice(),
      lineCount: total,
      phrases: phrases
    };
  }

  function isFactoryLibrary(library, factoryLibrary) {
    const a = exportPlain(library, { generatedAt: "fixed" });
    const b = exportPlain(factoryLibrary, { generatedAt: "fixed" });
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function validateWorkingLibrary(raw) {
    if (!isPlainObject(raw)) {
      return { ok: false, error: "Saved library is not an object." };
    }
    const library = {};
    const seenIds = new Set();
    let total = 0;

    for (let m = 0; m < MODES.length; m += 1) {
      const mode = MODES[m];
      if (!isPlainObject(raw[mode])) {
        return { ok: false, error: 'Saved library is missing mode "' + mode + '".' };
      }
      library[mode] = {};
      for (let s = 0; s < STATE_IDS.length; s += 1) {
        const state = STATE_IDS[s];
        const rawState = raw[mode][state];
        if (!isPlainObject(rawState)) {
          return { ok: false, error: "Saved library is missing phrases." + mode + "." + state + "." };
        }
        library[mode][state] = emptyStateBlock();

        for (let c = 0; c < ARRAY_CATEGORIES.length; c += 1) {
          const category = ARRAY_CATEGORIES[c];
          const rawLines = rawState[category];
          if (!Array.isArray(rawLines)) {
            return { ok: false, error: "Saved library has no line array at " + mode + "." + state + "." + category + "." };
          }
          const error = collectWorkingLines(rawLines, "saved " + mode + "." + state + "." + category, library[mode][state][category], seenIds);
          if (error) return { ok: false, error: error };
          total += rawLines.length;
        }

        if (!isPlainObject(rawState.alerts)) {
          return { ok: false, error: "Saved library has no alerts block at " + mode + "." + state + "." };
        }
        for (let l = 0; l < ALERT_LEVELS.length; l += 1) {
          const level = ALERT_LEVELS[l];
          const rawLines = rawState.alerts[level];
          if (!Array.isArray(rawLines)) {
            return { ok: false, error: "Saved library has no alert array at " + mode + "." + state + ".alerts." + level + "." };
          }
          const error = collectWorkingLines(rawLines, "saved " + mode + "." + state + ".alerts." + level, library[mode][state].alerts[level], seenIds);
          if (error) return { ok: false, error: error };
          total += rawLines.length;
        }
      }
    }

    if (total > MAX_IMPORT_LINES) {
      return { ok: false, error: "Saved library holds more than " + MAX_IMPORT_LINES + " lines." };
    }

    return { ok: true, library: library };
  }

  function collectWorkingLines(rawLines, location, target, seenIds) {
    for (let i = 0; i < rawLines.length; i += 1) {
      const rawLine = rawLines[i];
      const at = location + "[" + i + "]";
      if (!isPlainObject(rawLine)) {
        return at + " is not a line object.";
      }
      if (typeof rawLine.id !== "string" || !rawLine.id.trim()) {
        return at + ".id must be a non-empty string.";
      }
      if (seenIds.has(rawLine.id)) {
        return at + ".id duplicates an earlier line id.";
      }
      if (ORIGINS.indexOf(rawLine.origin) === -1) {
        return at + ".origin must be factory, import, or sam.";
      }
      const checked = checkLineText(rawLine.text, at + ".text");
      if (!checked.ok) return checked.error;
      seenIds.add(rawLine.id);
      target.push(lineObject(rawLine.id, checked.text, rawLine.origin));
    }
    return null;
  }

  function computeAudit(library, factoryTextMap) {
    const audit = {
      totalLines: 0,
      leafSlots: 0,
      filledSlots: 0,
      gaps: [],
      policyViolations: [],
      origins: { factory: 0, import: 0, sam: 0 },
      editedFactory: 0,
      missingFactory: 0,
      byModeState: {}
    };
    const seenFactoryIds = new Set();

    MODES.forEach(function (mode) {
      audit.byModeState[mode] = {};
      STATE_IDS.forEach(function (state) {
        const blockAudit = { count: 0, leaves: 0, filled: 0, gaps: [] };
        audit.byModeState[mode][state] = blockAudit;

        const leafList = [];
        ARRAY_CATEGORIES.forEach(function (category) {
          leafList.push({ category: category, level: null });
        });
        ALERT_LEVELS.forEach(function (level) {
          leafList.push({ category: "alerts", level: level });
        });

        leafList.forEach(function (leaf) {
          const lines = getLeaf(library, mode, state, leaf.category, leaf.level) || [];
          const path = leafPath(leaf.category, leaf.level);
          audit.leafSlots += 1;
          blockAudit.leaves += 1;
          if (lines.length > 0) {
            audit.filledSlots += 1;
            blockAudit.filled += 1;
          } else {
            const gap = { mode: mode, state: state, category: leaf.category, level: leaf.level, path: path };
            audit.gaps.push(gap);
            blockAudit.gaps.push(path);
          }
          blockAudit.count += lines.length;
          audit.totalLines += lines.length;

          lines.forEach(function (line, index) {
            if (line && ORIGINS.indexOf(line.origin) !== -1) {
              audit.origins[line.origin] += 1;
            }
            const checked = checkLineText(line ? line.text : "", mode + " " + state + " " + path + " line " + (index + 1));
            if (!checked.ok) {
              audit.policyViolations.push({
                lineId: line && line.id ? line.id : "(missing id)",
                mode: mode,
                state: state,
                path: path,
                issue: checked.error
              });
            }
            if (factoryTextMap && line) {
              if (factoryTextMap.has(line.id)) {
                seenFactoryIds.add(line.id);
                if (normalizeText(line.text) !== normalizeText(factoryTextMap.get(line.id))) {
                  audit.editedFactory += 1;
                }
              }
            }
          });
        });
      });
    });

    if (factoryTextMap) {
      factoryTextMap.forEach(function (_text, id) {
        if (!seenFactoryIds.has(id)) audit.missingFactory += 1;
      });
    }

    return audit;
  }

  return {
    FORMAT: FORMAT,
    STORAGE_KEY: STORAGE_KEY,
    MODES: MODES,
    STATES: STATES,
    STATE_IDS: STATE_IDS,
    CATEGORIES: CATEGORIES,
    ARRAY_CATEGORIES: ARRAY_CATEGORIES,
    ALERT_LEVELS: ALERT_LEVELS,
    ORIGINS: ORIGINS,
    MAX_LINE_LENGTH: MAX_LINE_LENGTH,
    MAX_IMPORT_BYTES: MAX_IMPORT_BYTES,
    MAX_IMPORT_LINES: MAX_IMPORT_LINES,
    isPlainObject: isPlainObject,
    normalizeText: normalizeText,
    containsBannedPhrase: containsBannedPhrase,
    checkLineText: checkLineText,
    validateImportedPlain: validateImportedPlain,
    workingFromPlain: workingFromPlain,
    createFactoryLibrary: createFactoryLibrary,
    eachLeaf: eachLeaf,
    countLines: countLines,
    getLeaf: getLeaf,
    findLineContext: findLineContext,
    addSpokenLine: addSpokenLine,
    updateSpokenLine: updateSpokenLine,
    deleteLine: deleteLine,
    insertSpokenLine: insertSpokenLine,
    restoreFactoryLine: restoreFactoryLine,
    getFactoryTextMap: getFactoryTextMap,
    getSectionDefinition: getSectionDefinition,
    exportPlain: exportPlain,
    isFactoryLibrary: isFactoryLibrary,
    validateWorkingLibrary: validateWorkingLibrary,
    computeAudit: computeAudit
  };
});
