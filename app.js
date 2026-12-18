/*
 * JARVIS Soundboard application.
 * Local-first phrase library: edit, preview, import, export, search, audit.
 */
(function () {
  "use strict";

  const core = window.JarvisCore;
  const factoryPayload = window.JARVIS_FACTORY;

  function byId(id) {
    return document.getElementById(id);
  }

  const dom = {
    app: byId("app"),
    heroCore: byId("heroCore"),
    stateCode: byId("stateCode"),
    stateTitle: byId("stateTitle"),
    stateBlurb: byId("stateBlurb"),
    modeChip: byId("modeChip"),
    stateCount: byId("stateCount"),
    totalCount: byId("totalCount"),
    saveDot: byId("saveDot"),
    saveLabel: byId("saveLabel"),
    modeNormal: byId("modeNormal"),
    modeEvil: byId("modeEvil"),
    installBtn: byId("installBtn"),
    importBtn: byId("importBtn"),
    copyBtn: byId("copyBtn"),
    exportBtn: byId("exportBtn"),
    fileInput: byId("fileInput"),
    sections: byId("sections"),
    boardPanel: byId("boardPanel"),
    boardTitle: byId("boardTitle"),
    boardModeLabel: byId("boardModeLabel"),
    boardSummary: byId("boardSummary"),
    paletteOpenBtn: byId("paletteOpenBtn"),
    paletteKbd: byId("paletteKbd"),
    formatLabel: byId("formatLabel"),
    libraryStateLabel: byId("libraryStateLabel"),
    siteYear: byId("siteYear"),
    voiceSelect: byId("voiceSelect"),
    rateInput: byId("rateInput"),
    rateOut: byId("rateOut"),
    pitchInput: byId("pitchInput"),
    pitchOut: byId("pitchOut"),
    speechNote: byId("speechNote"),
    nowPlaying: byId("nowPlaying"),
    nowLabel: byId("nowLabel"),
    nowText: byId("nowText"),
    stopSpeechBtn: byId("stopSpeechBtn"),
    testVoiceBtn: byId("testVoiceBtn"),
    previewStateBtn: byId("previewStateBtn"),
    stateList: byId("stateList"),
    auditBtn: byId("auditBtn"),
    auditChip: byId("auditChip"),
    resetBtn: byId("resetBtn"),
    confirmDialog: byId("confirmDialog"),
    confirmEyebrow: byId("confirmEyebrow"),
    confirmTitle: byId("confirmTitle"),
    confirmBody: byId("confirmBody"),
    confirmCancelBtn: byId("confirmCancelBtn"),
    confirmAcceptBtn: byId("confirmAcceptBtn"),
    paletteDialog: byId("paletteDialog"),
    paletteInput: byId("paletteInput"),
    paletteCloseBtn: byId("paletteCloseBtn"),
    paletteCount: byId("paletteCount"),
    paletteResults: byId("paletteResults"),
    paletteScope: byId("paletteScope"),
    paletteAnnounce: byId("paletteAnnounce"),
    auditDialog: byId("auditDialog"),
    auditCloseBtn: byId("auditCloseBtn"),
    auditDoneBtn: byId("auditDoneBtn"),
    auditSummary: byId("auditSummary"),
    auditDetails: byId("auditDetails"),
    toast: byId("toast"),
    toastIcon: byId("toastIcon"),
    toastTitle: byId("toastTitle"),
    toastDetail: byId("toastDetail"),
    toastCloseBtn: byId("toastCloseBtn"),
    toastActionBtn: byId("toastActionBtn"),
    guideOpenBtn: byId("guideOpenBtn"),
    guideDialog: byId("guideDialog"),
    guideCloseBtn: byId("guideCloseBtn"),
    guideDoneBtn: byId("guideDoneBtn")
  };

  if (!core || !factoryPayload || !factoryPayload.phrases) {
    if (dom.sections) {
      dom.sections.textContent = "The factory library could not load. Make sure data.js and core.js sit beside index.html, then reload.";
    }
    return;
  }

  const FACTORY_PLAIN = factoryPayload.phrases;
  const FACTORY_LIBRARY = core.createFactoryLibrary(FACTORY_PLAIN);
  const FACTORY_TEXT_MAP = core.getFactoryTextMap(FACTORY_LIBRARY);
  const DEFAULT_VOICE_VALUE = "__default__";
  const PALETTE_LIMIT = 80;
  const DEFAULT_UI = Object.freeze({
    mode: "NORMAL",
    state: "idle",
    voiceURI: "",
    rate: 0.94,
    pitch: 0.82
  });

  const STATE_LABEL = {};
  core.STATES.forEach(function (state) {
    STATE_LABEL[state.id] = state.label;
  });

  const STATE_META = {
    idle: {
      code: "01",
      railNote: "Standing by",
      blurb: "Low draw, open senses, nothing left unattended. Idle lines keep watch when no task owns the room."
    },
    listening: {
      code: "02",
      railNote: "Microphone open",
      blurb: "Microphone open, gain steady, no guessing. Listening lines acknowledge input and name audio problems plainly."
    },
    thinking: {
      code: "03",
      railNote: "Weighing options",
      blurb: "Weighing evidence, testing assumptions, choosing the next move. Thinking lines stay precise even when the answer takes longer."
    },
    speaking: {
      code: "04",
      railNote: "Voice channel live",
      blurb: "Voice channel live, one line at a time. Speaking lines stay measured and leave room for the reply."
    },
    working: {
      code: "05",
      railNote: "Execution in motion",
      blurb: "Execution in motion, every step accounted for. Working lines report progress, blockers, and verified completions."
    }
  };

  const SECTION_DEFS = [
    {
      key: "greetings",
      index: "01",
      title: "Greetings",
      hint: "Opening lines when JARVIS enters this state.",
      addLabel: "Add greeting"
    },
    {
      key: "status",
      index: "02",
      title: "Status reports",
      hint: "Calm, factual state of play.",
      addLabel: "Add status"
    },
    {
      key: "alerts",
      index: "03",
      title: "Alerts",
      hint: "Three severities. State the condition, then the next move.",
      levels: [
        { key: "notice", label: "Notice", hint: "Low urgency. Worth knowing.", addLabel: "Add notice" },
        { key: "warning", label: "Warning", hint: "Needs attention soon.", addLabel: "Add warning" },
        { key: "critical", label: "Critical", hint: "Act now.", addLabel: "Add critical" }
      ]
    },
    {
      key: "confirmations",
      index: "04",
      title: "Confirmations",
      hint: "Short acknowledgements. No padding.",
      addLabel: "Add confirmation"
    },
    {
      key: "completions",
      index: "05",
      title: "Completions",
      hint: "Closed work, stated as finished and verified.",
      addLabel: "Add completion"
    },
    {
      key: "errors",
      index: "06",
      title: "Honest errors",
      hint: "Plain, specific, and useful. Name the failure and the next step.",
      addLabel: "Add error"
    }
  ];

  const SECTION_ALIASES = {
    greetings: "greeting hello welcome opening",
    status: "status report progress state",
    alerts: "alert severity notice warning critical",
    confirmations: "confirmation confirm acknowledge acknowledgement ack",
    completions: "completion complete done finished",
    errors: "error failure fail problem"
  };

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13l10-6.5-10-6.5z" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    restore: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 5.5v4h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M9 7V5h6v2M7 7l.8 12h8.4L17 7M10 10.5v5M14 10.5v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const IS_MAC = /Mac|iPhone|iPad|iPod/i.test(String(navigator.platform || navigator.userAgent || ""));
  const SHORTCUT_LABEL = IS_MAC ? "⌘K" : "Ctrl K";

  let library = deepClone(FACTORY_LIBRARY);
  let ui = Object.assign({}, DEFAULT_UI);
  let storageAvailable = true;
  let needsFactorySave = false;
  let startupNotice = null;
  let saveTimer = null;
  let saveFailureToastShown = false;
  let toastTimer = null;
  let toastAction = null;
  let currentRows = new Map();
  let composerState = null;
  let confirmCallback = null;
  let lastFocusedBeforeDialog = null;

  let synth = null;
  let speechSupported = false;
  let voices = [];
  let activeSpeech = null;
  let speechQueue = null;
  let speechRequestToken = 0;

  let searchIndex = [];
  let paletteResults = [];
  let paletteActiveIndex = 0;

  let resizeTimer = null;
  let deferredInstallPrompt = null;

  /* ---------- Small helpers ---------- */

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function pad2(number) {
    return String(number).padStart(2, "0");
  }

  function truncate(text, limit) {
    const clean = String(text || "");
    if (clean.length <= limit) return clean;
    return clean.slice(0, Math.max(0, limit - 1)).trimEnd() + "…";
  }

  function pluralize(count, singular, plural) {
    return count === 1 ? singular : (plural || singular + "s");
  }

  function clamp(number, min, max) {
    return Math.min(max, Math.max(min, number));
  }

  function round2(number) {
    return Math.round(number * 100) / 100;
  }

  function modeName(mode) {
    return mode === "EVIL" ? "Evil" : "Normal";
  }

  function sectionLabel(category, level) {
    if (category === "alerts") {
      const alertsDef = SECTION_DEFS.find(function (def) { return def.key === "alerts"; });
      const found = alertsDef && alertsDef.levels ? alertsDef.levels.find(function (item) { return item.key === level; }) : null;
      return found ? "Alerts · " + found.label : "Alerts";
    }
    const def = SECTION_DEFS.find(function (item) { return item.key === category; });
    return def ? def.title : String(category || "Lines");
  }

  function displayValue(value) {
    if (typeof value === "string") return JSON.stringify(truncate(value, 44));
    if (value === null) return "null";
    if (Array.isArray(value)) return "an array";
    return typeof value;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " bytes";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function formatJsonParseError(error, text) {
    const message = error && error.message ? error.message : "the browser rejected the JSON";
    if (/\bline\s+\d+/i.test(message) || /\bcolumn\s+\d+/i.test(message)) return message;
    const match = /position\s+(\d+)/i.exec(message);
    if (match) {
      const position = Number(match[1]);
      if (Number.isFinite(position)) {
        const before = String(text || "").slice(0, position);
        const line = before.split(/\r?\n/).length;
        const lastBreak = before.lastIndexOf("\n");
        const column = position - lastBreak;
        return message + " (line " + line + ", column " + column + ")";
      }
    }
    return message;
  }

  function autoGrow(element) {
    if (!element) return;
    element.style.height = "auto";
    const next = Math.min(Math.max(element.scrollHeight, 30), 240);
    element.style.height = next + "px";
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function focusElement(element, options) {
    if (!element || typeof element.focus !== "function") return;
    try {
      element.focus(options || {});
    } catch (error) {
      element.focus();
    }
  }

  /* ---------- Toast ---------- */

  function hideToast() {
    if (!dom.toast) return;
    window.clearTimeout(toastTimer);
    toastTimer = null;
    toastAction = null;
    if (dom.toastActionBtn) {
      dom.toastActionBtn.hidden = true;
      dom.toastActionBtn.textContent = "";
      dom.toastActionBtn.removeAttribute("aria-label");
    }
    dom.toast.hidden = true;
  }

  function showToast(title, detail, kind, duration, action) {
    if (!dom.toast) return;
    const tone = kind || "info";
    toastAction = action && typeof action.onClick === "function" ? action : null;
    dom.toastTitle.textContent = title || "";
    if (detail) {
      dom.toastDetail.textContent = detail;
      dom.toastDetail.hidden = false;
    } else {
      dom.toastDetail.textContent = "";
      dom.toastDetail.hidden = true;
    }
    if (dom.toastActionBtn) {
      if (toastAction) {
        dom.toastActionBtn.textContent = toastAction.label || "Undo";
        dom.toastActionBtn.hidden = false;
        dom.toastActionBtn.setAttribute("aria-label", (toastAction.label || "Undo") + ": " + (title || "notification"));
      } else {
        dom.toastActionBtn.hidden = true;
        dom.toastActionBtn.textContent = "";
        dom.toastActionBtn.removeAttribute("aria-label");
      }
    }
    dom.toastIcon.textContent = tone === "error" ? "!" : (tone === "success" ? "✓" : "i");
    dom.toast.dataset.kind = tone;
    dom.toast.setAttribute("role", tone === "error" ? "alert" : "status");
    dom.toast.setAttribute("aria-live", tone === "error" ? "assertive" : "polite");
    dom.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideToast, duration || (toastAction ? 12000 : (tone === "error" ? 9000 : 4800)));
  }

  /* ---------- Confirm dialog ---------- */

  function openDialog(dialog) {
    if (!dialog) return;
    if (dialog.open) return;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialog, value) {
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === "function") {
      dialog.close(value);
    } else {
      dialog.removeAttribute("open");
    }
  }

  function openConfirm(options) {
    const settings = options || {};
    const fallbackMessage = (settings.title || "Confirm action") + "\n\n" + (settings.body || "");
    if (!dom.confirmDialog || typeof dom.confirmDialog.showModal !== "function") {
      if (window.confirm(fallbackMessage) && typeof settings.onConfirm === "function") {
        settings.onConfirm();
      }
      return;
    }
    if (dom.confirmDialog.open) return;
    lastFocusedBeforeDialog = document.activeElement;
    dom.confirmEyebrow.textContent = settings.eyebrow || "CONFIRM ACTION";
    dom.confirmTitle.textContent = settings.title || "Confirm action";
    dom.confirmBody.textContent = settings.body || "";
    dom.confirmAcceptBtn.textContent = settings.acceptLabel || "Confirm";
    confirmCallback = typeof settings.onConfirm === "function" ? settings.onConfirm : null;
    dom.confirmDialog.showModal();
    focusElement(dom.confirmCancelBtn);
  }

  function closeConfirm(result) {
    const callback = result === "confirm" ? confirmCallback : null;
    confirmCallback = null;
    closeDialog(dom.confirmDialog, result || "cancel");
    if (callback) callback();
  }

  /* ---------- Initial state and local persistence ---------- */

  function sanitizeUi(raw) {
    const clean = Object.assign({}, DEFAULT_UI);
    if (!raw || typeof raw !== "object") return clean;
    if (core.MODES.indexOf(raw.mode) !== -1) clean.mode = raw.mode;
    if (core.STATE_IDS.indexOf(raw.state) !== -1) clean.state = raw.state;
    if (typeof raw.voiceURI === "string") clean.voiceURI = raw.voiceURI;
    if (typeof raw.rate === "number" && Number.isFinite(raw.rate)) {
      clean.rate = round2(clamp(raw.rate, 0.6, 1.3));
    }
    if (typeof raw.pitch === "number" && Number.isFinite(raw.pitch)) {
      clean.pitch = round2(clamp(raw.pitch, 0.5, 1.2));
    }
    return clean;
  }

  function loadInitialState() {
    let rawStored = null;
    try {
      rawStored = window.localStorage.getItem(core.STORAGE_KEY);
    } catch (error) {
      storageAvailable = false;
      startupNotice = {
        kind: "info",
        title: "Local storage is blocked",
        detail: "Edits will last for this session only. Export phrases.json to keep them."
      };
      return;
    }

    if (!rawStored) return;

    let payload;
    try {
      payload = JSON.parse(rawStored);
    } catch (error) {
      startupNotice = {
        kind: "error",
        title: "Saved edits could not be read",
        detail: "The stored library is not valid JSON: " + formatJsonParseError(error, rawStored) + ". The factory library is loaded instead."
      };
      needsFactorySave = true;
      return;
    }

    if (!core.isPlainObject(payload)) {
      startupNotice = {
        kind: "error",
        title: "Saved edits could not be read",
        detail: "The stored library is not an object. The factory library is loaded instead."
      };
      needsFactorySave = true;
      return;
    }

    if (payload.version !== 1) {
      startupNotice = {
        kind: "error",
        title: "Saved edits use another version",
        detail: "Stored version: " + displayValue(payload.version) + ". This board reads version 1. The factory library is loaded instead."
      };
      needsFactorySave = true;
      return;
    }

    const checked = core.validateWorkingLibrary(payload.library);
    if (!checked.ok) {
      startupNotice = {
        kind: "error",
        title: "Saved edits failed validation",
        detail: checked.error + " The factory library is loaded instead."
      };
      needsFactorySave = true;
      return;
    }

    library = checked.library;
    ui = sanitizeUi(payload.ui);
  }

  function setSaveStatus(kind, text) {
    if (!dom.saveDot || !dom.saveLabel) return;
    dom.saveDot.dataset.status = kind;
    dom.saveLabel.textContent = text;
  }

  function saveNow(options) {
    const settings = options || {};
    window.clearTimeout(saveTimer);
    saveTimer = null;

    if (!storageAvailable) {
      setSaveStatus("session", "Session only");
      return false;
    }

    const checked = core.validateWorkingLibrary(library);
    if (!checked.ok) {
      if (settings.soft) return false;
      setSaveStatus("failed", "Save failed");
      showToast("Local save skipped", "The board holds an invalid line: " + checked.error, "error");
      return false;
    }

    try {
      const payload = {
        version: 1,
        savedAt: new Date().toISOString(),
        library: library,
        ui: ui
      };
      window.localStorage.setItem(core.STORAGE_KEY, JSON.stringify(payload));
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setSaveStatus("saved", "Saved locally · " + time);
      saveFailureToastShown = false;
      return true;
    } catch (error) {
      const name = error && error.name ? error.name : "";
      const quota = name === "QuotaExceededError" || (error && (error.code === 22 || error.code === 1014));
      const denied = name === "SecurityError" || name === "InvalidAccessError";
      if (denied) storageAvailable = false;
      setSaveStatus(denied ? "session" : "failed", denied ? "Session only" : "Save failed");
      if (!settings.soft || !saveFailureToastShown) {
        showToast(
          denied ? "Local storage is blocked" : "Local save failed",
          denied
            ? "The browser refused local storage. Edits will last for this session only; export phrases.json to keep them."
            : (quota
              ? "Browser storage is full. Export phrases.json to keep your edits, then clear old site data."
              : "The browser refused the write: " + (error && error.message ? error.message : "unknown reason") + ". Export phrases.json to keep your edits."),
          "error"
        );
        saveFailureToastShown = true;
      }
      return false;
    }
  }

  function scheduleSave(delay) {
    if (!storageAvailable) {
      setSaveStatus("session", "Session only");
      return;
    }
    window.clearTimeout(saveTimer);
    setSaveStatus("saving", "Saving…");
    saveTimer = window.setTimeout(function () {
      saveTimer = null;
      saveNow({ soft: true });
    }, delay || 350);
  }

  /* ---------- Browser speech preview ---------- */

  function pickPreferredVoice(list) {
    const britishNames = ["Daniel", "Oliver", "Arthur", "Google UK English Male"];
    const fallbackNames = ["Alex", "Microsoft Ryan", "Microsoft George", "Google US English", "Rishi", "Fred"];

    function byName(names) {
      for (let i = 0; i < names.length; i += 1) {
        const wanted = names[i].toLowerCase();
        const found = list.find(function (voice) {
          return String(voice.name || "").toLowerCase().indexOf(wanted) !== -1;
        });
        if (found) return found;
      }
      return null;
    }

    const britishNamed = byName(britishNames);
    if (britishNamed) return britishNamed;
    const british = list.find(function (voice) {
      return /^en[-_]GB/i.test(String(voice.lang || ""));
    });
    if (british) return british;
    const fallbackNamed = byName(fallbackNames);
    if (fallbackNamed) return fallbackNamed;
    return list[0] || null;
  }

  function updateSpeechPrefsControls() {
    if (!dom.rateInput || !dom.pitchInput) return;
    dom.rateInput.value = ui.rate.toFixed(2);
    dom.pitchInput.value = ui.pitch.toFixed(2);
    dom.rateOut.textContent = ui.rate.toFixed(2) + "×";
    dom.pitchOut.textContent = ui.pitch.toFixed(2);
  }

  function updateSpeechNote() {
    if (!dom.speechNote) return;
    if (!speechSupported) {
      dom.speechNote.textContent = "This browser does not expose speechSynthesis. Open the board in Safari, Chrome, or Edge to hear previews.";
      return;
    }
    if (!voices.length) {
      dom.speechNote.textContent = "No system voices are loaded yet. Play will try the browser default; install a voice in System Settings if it stays silent.";
      return;
    }
    const englishCount = voices.filter(function (voice) {
      return /^en(?:[-_]|$)/i.test(String(voice.lang || ""));
    }).length;
    let countText;
    if (englishCount === voices.length) {
      countText = voices.length + " English " + pluralize(voices.length, "voice") + " loaded";
    } else if (englishCount > 0) {
      countText = englishCount + " English " + pluralize(englishCount, "voice") + " available";
    } else {
      countText = voices.length + " " + pluralize(voices.length, "voice") + " loaded, with no English voice found";
    }
    const selected = voices.find(function (voice) {
      return voice.voiceURI === ui.voiceURI;
    });
    const selectedText = selected ? selected.name + " · " + selected.lang : "Browser default";
    dom.speechNote.textContent = countText + ". Selected: " + selectedText + ". Previews use this browser's speech engine.";
  }

  function loadVoices() {
    if (!synth) return;
    let all = [];
    try {
      all = synth.getVoices() || [];
    } catch (error) {
      all = [];
    }
    const english = all.filter(function (voice) {
      return /^en(?:[-_]|$)/i.test(String(voice.lang || ""));
    });
    const source = english.length ? english : all;
    voices = source.slice().sort(function (a, b) {
      return String(a.lang || "").localeCompare(String(b.lang || "")) || String(a.name || "").localeCompare(String(b.name || ""));
    });

    dom.voiceSelect.replaceChildren();
    const defaultOption = document.createElement("option");
    defaultOption.value = DEFAULT_VOICE_VALUE;
    defaultOption.textContent = "Browser default";
    dom.voiceSelect.appendChild(defaultOption);

    if (voices.length) {
      const groups = new Map();
      voices.forEach(function (voice) {
        const lang = voice.lang || "Unknown language";
        if (!groups.has(lang)) groups.set(lang, []);
        groups.get(lang).push(voice);
      });
      groups.forEach(function (list, lang) {
        const group = document.createElement("optgroup");
        group.label = lang;
        list.forEach(function (voice) {
          const option = document.createElement("option");
          option.value = voice.voiceURI;
          option.textContent = voice.name + (voice.default ? " · system default" : "");
          group.appendChild(option);
        });
        dom.voiceSelect.appendChild(group);
      });
    }

    const previous = ui.voiceURI;
    let selected = DEFAULT_VOICE_VALUE;
    if (previous === DEFAULT_VOICE_VALUE) {
      selected = DEFAULT_VOICE_VALUE;
    } else if (previous && voices.some(function (voice) { return voice.voiceURI === previous; })) {
      selected = previous;
    } else if (voices.length) {
      const preferred = pickPreferredVoice(voices);
      selected = preferred ? preferred.voiceURI : voices[0].voiceURI;
      ui.voiceURI = selected;
    }

    dom.voiceSelect.value = selected;
    dom.voiceSelect.disabled = voices.length === 0;
    updateSpeechNote();
  }

  function initSpeech() {
    speechSupported = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
    updateSpeechPrefsControls();
    if (!speechSupported) {
      synth = null;
      dom.voiceSelect.replaceChildren();
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "Speech preview unavailable";
      dom.voiceSelect.appendChild(option);
      dom.voiceSelect.disabled = true;
      dom.rateInput.disabled = true;
      dom.pitchInput.disabled = true;
      updateSpeechNote();
      return;
    }

    synth = window.speechSynthesis;
    dom.voiceSelect.disabled = false;
    dom.rateInput.disabled = false;
    dom.pitchInput.disabled = false;
    loadVoices();
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", loadVoices);
    } else {
      synth.onvoiceschanged = loadVoices;
    }
    window.setTimeout(loadVoices, 300);
    window.setTimeout(loadVoices, 1100);
  }

  function describeSpeechError(code) {
    switch (code) {
      case "not-allowed":
        return "The browser blocked audio playback. Click Play again and allow audio for this page.";
      case "voice-unavailable":
        return "The selected voice is unavailable. Choose another voice in the Voice deck, or switch to Browser default.";
      case "language-unavailable":
        return "No installed voice supports the selected language. Choose another voice in the Voice deck.";
      case "synthesis-unavailable":
        return "The browser reports that no speech engine is available. Open the board in Safari, Chrome, or Edge.";
      case "synthesis-failed":
        return "The browser's speech engine failed before finishing the line. Try another voice or reload the page.";
      case "network":
        return "The selected voice needs a network connection and could not reach it. Choose a local voice in the Voice deck.";
      case "audio-busy":
        return "The audio output device is busy. Close anything else using it and try again.";
      case "audio-hardware":
        return "No usable audio output device was found. Connect or enable speakers and try again.";
      case "text-too-long":
        return "The browser says this line is too long for its speech engine. Shorten the line and try again.";
      case "canceled":
      case "interrupted":
        return "The preview was interrupted.";
      default:
        return "The browser reported " + (code ? '"' + code + '"' : "an unknown speech error") + ". Try another voice or reload the page.";
    }
  }

  function syncPlayingUI() {
    const active = activeSpeech;
    currentRows.forEach(function (entry) {
      const playing = !!active && active.lineId === entry.line.id;
      entry.playBtn.classList.toggle("is-playing", playing);
      entry.playBtn.setAttribute("aria-pressed", String(playing));
      if (speechSupported) {
        const preview = truncate(core.normalizeText(entry.line.text) || "empty line", 72);
        entry.playBtn.setAttribute("aria-label", (playing ? "Stop preview: " : "Preview: ") + preview);
        entry.playBtn.title = playing ? "Stop preview" : "Preview with browser speech";
      }
    });

    const queueButtons = Array.from(dom.sections.querySelectorAll(".preview-all-btn"));
    if (dom.previewStateBtn) queueButtons.push(dom.previewStateBtn);
    queueButtons.forEach(function (button) {
      const playing = !!(active && active.queueKey && active.queueKey === button.dataset.queueKey);
      button.classList.toggle("is-playing", playing);
      button.setAttribute("aria-pressed", String(playing));
      if (button.dataset.baseTitle) {
        button.title = playing ? "Stop previewing this section" : button.dataset.baseTitle;
      }
    });

    if (active) {
      const focusWasTest = document.activeElement === dom.testVoiceBtn;
      dom.nowPlaying.classList.add("is-active");
      dom.nowLabel.textContent = active.queueKey
        ? "QUEUE " + (active.queueIndex + 1) + " / " + active.queueLength
        : (active.started ? "PREVIEWING" : "STARTING");
      dom.nowText.textContent = active.text;
      dom.nowText.title = active.text;
      dom.stopSpeechBtn.hidden = false;
      dom.testVoiceBtn.hidden = true;
      if (focusWasTest) focusElement(dom.stopSpeechBtn, { preventScroll: true });
    } else {
      const focusWasStop = document.activeElement === dom.stopSpeechBtn;
      dom.nowPlaying.classList.remove("is-active");
      dom.nowLabel.textContent = "PREVIEW";
      dom.nowText.textContent = speechSupported
        ? "Select Play beside any line to hear it."
        : "Speech preview is unavailable in this browser.";
      dom.nowText.removeAttribute("title");
      dom.stopSpeechBtn.hidden = true;
      dom.testVoiceBtn.hidden = !speechSupported;
      if (focusWasStop && speechSupported) focusElement(dom.testVoiceBtn, { preventScroll: true });
    }
  }

  function stopSpeech() {
    speechRequestToken += 1;
    if (synth) {
      try {
        synth.cancel();
      } catch (error) {
        /* Nothing to stop. */
      }
    }
    activeSpeech = null;
    speechQueue = null;
    syncPlayingUI();
  }

  function startSpeechUtterance(line, queue, token, cancelFirst) {
    if (!synth) return;
    const checked = core.checkLineText(line ? line.text : "", "Line");
    if (!checked.ok) {
      activeSpeech = null;
      speechQueue = null;
      syncPlayingUI();
      showToast("Preview queue stopped", checked.error, "error");
      return;
    }
    const text = checked.text;

    if (cancelFirst && (synth.speaking || synth.pending)) {
      try {
        synth.cancel();
      } catch (error) {
        /* Ignore cancel failures; the new utterance reports its own. */
      }
    }

    let utterance;
    try {
      utterance = new window.SpeechSynthesisUtterance(text);
    } catch (error) {
      activeSpeech = null;
      speechQueue = null;
      syncPlayingUI();
      showToast("Speech preview failed", "The browser could not create a speech utterance: " + (error && error.message ? error.message : "unknown reason") + ".", "error");
      return;
    }

    let selected = null;
    if (ui.voiceURI && ui.voiceURI !== DEFAULT_VOICE_VALUE) {
      let liveVoices = [];
      try {
        liveVoices = synth.getVoices() || [];
      } catch (error) {
        liveVoices = [];
      }
      const pool = liveVoices.length ? liveVoices : voices;
      selected = pool.find(function (voice) { return voice.voiceURI === ui.voiceURI; }) || null;
    }
    if (selected) {
      utterance.voice = selected;
      utterance.lang = selected.lang || "en-US";
    } else {
      utterance.lang = "en-US";
    }
    utterance.rate = ui.rate;
    utterance.pitch = ui.pitch;
    utterance.volume = 1;

    activeSpeech = {
      token: token,
      lineId: line.id,
      text: text,
      started: false,
      queueKey: queue ? queue.key : null,
      queueIndex: queue ? queue.index : null,
      queueLength: queue ? queue.lines.length : 0
    };

    utterance.onstart = function () {
      if (!activeSpeech || activeSpeech.token !== token) return;
      activeSpeech.started = true;
      syncPlayingUI();
    };
    utterance.onend = function () {
      if (!activeSpeech || activeSpeech.token !== token) return;
      if (queue && queue.index + 1 < queue.lines.length) {
        queue.index += 1;
        startSpeechUtterance(queue.lines[queue.index], queue, token, false);
        return;
      }
      activeSpeech = null;
      speechQueue = null;
      syncPlayingUI();
    };
    utterance.onerror = function (event) {
      if (!activeSpeech || activeSpeech.token !== token) return;
      const code = event && event.error ? event.error : "";
      activeSpeech = null;
      speechQueue = null;
      syncPlayingUI();
      if (code === "canceled" || code === "interrupted") return;
      showToast("Speech preview failed", describeSpeechError(code), "error");
    };

    syncPlayingUI();

    window.setTimeout(function () {
      if (token !== speechRequestToken) return;
      if (!activeSpeech || activeSpeech.token !== token) return;
      try {
        if (synth.paused && typeof synth.resume === "function") synth.resume();
        synth.speak(utterance);
      } catch (error) {
        if (!activeSpeech || activeSpeech.token !== token) return;
        activeSpeech = null;
        speechQueue = null;
        syncPlayingUI();
        showToast("Speech preview failed", "The browser rejected the speech request: " + (error && error.message ? error.message : "unknown reason") + ".", "error");
      }
    }, 45);
  }

  function speakLine(line) {
    if (!speechSupported || !synth) {
      showToast("Speech preview unavailable", "This browser does not expose speechSynthesis. Open the board in Safari, Chrome, or Edge to hear previews.", "error");
      return;
    }
    const checked = core.checkLineText(line ? line.text : "", "Line");
    if (!checked.ok) {
      showToast("Line not previewed", checked.error, "error");
      return;
    }
    const token = ++speechRequestToken;
    speechQueue = null;
    if (synth.speaking || synth.pending) {
      try {
        synth.cancel();
      } catch (error) {
        /* Ignore cancel failures; the new utterance reports its own. */
      }
    }
    startSpeechUtterance(line, null, token, false);
  }

  function speakQueue(key, lines) {
    if (!speechSupported || !synth) {
      showToast("Speech preview unavailable", "This browser does not expose speechSynthesis. Open the board in Safari, Chrome, or Edge to hear previews.", "error");
      return;
    }
    if (activeSpeech && activeSpeech.queueKey === key) {
      stopSpeech();
      return;
    }
    const valid = [];
    (lines || []).forEach(function (line) {
      if (line && core.checkLineText(line.text, "Line").ok) valid.push(line);
    });
    if (!valid.length) {
      showToast("Nothing to preview", "This section has no valid lines yet. Add a line or repair the empty one.", "info");
      return;
    }
    const token = ++speechRequestToken;
    speechQueue = null;
    if (synth.speaking || synth.pending) {
      try {
        synth.cancel();
      } catch (error) {
        /* Ignore cancel failures; the new queue reports its own. */
      }
    }
    const queue = { key: key, lines: valid, index: 0 };
    speechQueue = queue;
    startSpeechUtterance(valid[0], queue, token, false);
  }

  function stateQueueKey() {
    return ui.mode + ":" + ui.state + ":*:";
  }

  function collectLinesForState(mode, state) {
    const lines = [];
    SECTION_DEFS.forEach(function (def) {
      if (def.key === "alerts") {
        def.levels.forEach(function (levelDef) {
          const list = core.getLeaf(library, mode, state, "alerts", levelDef.key) || [];
          list.forEach(function (line) { lines.push(line); });
        });
      } else {
        const list = core.getLeaf(library, mode, state, def.key, null) || [];
        list.forEach(function (line) { lines.push(line); });
      }
    });
    return lines;
  }

  function speakStateQueue() {
    const lines = collectLinesForState(ui.mode, ui.state);
    if (!lines.length) {
      showToast("Nothing to preview", "This state has no lines yet. Add one or switch motion states.", "info");
      return;
    }
    speakQueue(stateQueueKey(), lines);
  }

  function updateStatePreviewButton(lineCount) {
    const button = dom.previewStateBtn;
    if (!button) return;
    const key = stateQueueKey();
    button.dataset.queueKey = key;
    let baseTitle;
    if (!speechSupported) {
      baseTitle = "Speech preview is unavailable in this browser.";
    } else if (!lineCount) {
      baseTitle = "No lines to preview in " + STATE_LABEL[ui.state];
    } else {
      baseTitle = "Preview all " + lineCount + " " + pluralize(lineCount, "line") + " in " + STATE_LABEL[ui.state];
    }
    button.dataset.baseTitle = baseTitle;
    button.setAttribute("aria-label", baseTitle);
    const queuePlaying = !!(activeSpeech && activeSpeech.queueKey === key);
    button.title = queuePlaying ? "Stop previewing this section" : baseTitle;
    button.disabled = !speechSupported || lineCount === 0;
  }

  function toggleLineSpeech(entry) {
    if (!entry) return;
    if (!speechSupported) {
      showToast("Speech preview unavailable", "This browser does not expose speechSynthesis. Open the board in Safari, Chrome, or Edge to hear previews.", "error");
      return;
    }
    if (activeSpeech && activeSpeech.lineId === entry.line.id) {
      stopSpeech();
    } else {
      speakLine(entry.line);
    }
  }

  function pickTestLine() {
    const firstInState = [];
    SECTION_DEFS.forEach(function (def) {
      if (def.key === "alerts") {
        def.levels.forEach(function (levelDef) {
          const lines = core.getLeaf(library, ui.mode, ui.state, "alerts", levelDef.key) || [];
          if (lines.length && !firstInState.length) firstInState.push(lines[0]);
        });
      } else {
        const lines = core.getLeaf(library, ui.mode, ui.state, def.key, null) || [];
        if (lines.length && !firstInState.length) firstInState.push(lines[0]);
      }
    });
    if (firstInState.length) return firstInState[0];

    for (let m = 0; m < core.MODES.length; m += 1) {
      for (let s = 0; s < core.STATE_IDS.length; s += 1) {
        const mode = core.MODES[m];
        const state = core.STATE_IDS[s];
        for (let d = 0; d < SECTION_DEFS.length; d += 1) {
          const def = SECTION_DEFS[d];
          if (def.key === "alerts") {
            for (let l = 0; l < def.levels.length; l += 1) {
              const lines = core.getLeaf(library, mode, state, "alerts", def.levels[l].key) || [];
              if (lines.length) return lines[0];
            }
          } else {
            const lines = core.getLeaf(library, mode, state, def.key, null) || [];
            if (lines.length) return lines[0];
          }
        }
      }
    }
    return null;
  }

  function testVoice() {
    if (!speechSupported) {
      showToast("Speech preview unavailable", "This browser does not expose speechSynthesis. Open the board in Safari, Chrome, or Edge to hear previews.", "error");
      return;
    }
    const line = pickTestLine();
    if (!line) {
      showToast("No line to test", "This board has no spoken lines yet. Add one on the board or import phrases.json.", "info");
      return;
    }
    speakLine(line);
  }

  /* ---------- Line row rendering and editing ---------- */

  function updateRowPresentation(entry) {
    const line = entry.line;
    const row = entry.row;
    const rawValue = entry.textarea.value;
    const length = rawValue.length;
    entry.countEl.textContent = length + " / " + core.MAX_LINE_LENGTH;
    row.classList.toggle("is-near-limit", length >= Math.round(core.MAX_LINE_LENGTH * 0.9));

    const factoryText = FACTORY_TEXT_MAP.get(line.id);
    const isFactoryOrigin = line.origin === "factory";
    const editedFactory = isFactoryOrigin && factoryText !== undefined && core.normalizeText(line.text) !== core.normalizeText(factoryText);

    let badgeText = "";
    let badgeClass = "";
    if (line.origin === "sam") {
      badgeText = "SAM";
      badgeClass = "badge-sam";
    } else if (line.origin === "import") {
      badgeText = "IMPORTED";
      badgeClass = "badge-import";
    } else if (editedFactory) {
      badgeText = "EDITED";
      badgeClass = "badge-edited";
    }
    entry.badge.textContent = badgeText;
    entry.badge.className = "line-badge" + (badgeClass ? " " + badgeClass : "");
    entry.badge.hidden = !badgeText;

    if (isFactoryOrigin) {
      if (editedFactory) {
        entry.actionBtn.hidden = false;
        entry.actionBtn.dataset.action = "restore";
        entry.actionBtn.title = "Restore factory wording";
        entry.actionBtn.setAttribute("aria-label", "Restore factory wording for line " + (entry.index + 1) + " in " + entry.sectionTitle);
      } else {
        entry.actionBtn.hidden = true;
        delete entry.actionBtn.dataset.action;
        entry.actionBtn.removeAttribute("aria-label");
        entry.actionBtn.removeAttribute("title");
      }
    } else {
      entry.actionBtn.hidden = false;
      entry.actionBtn.dataset.action = "delete";
      const kind = line.origin === "sam" ? "custom" : "imported";
      entry.actionBtn.title = "Delete this " + kind + " line";
      entry.actionBtn.setAttribute("aria-label", "Delete " + kind + " line " + (entry.index + 1) + " in " + entry.sectionTitle);
    }

    if (!speechSupported) {
      entry.playBtn.setAttribute("aria-label", "Speech preview unavailable for line " + (entry.index + 1));
      entry.playBtn.title = "Speech preview is unavailable in this browser.";
    }
  }

  function createLineRow(line, lineIndex, sectionTitle) {
    const row = document.createElement("li");
    row.className = "line-row";
    row.dataset.lineId = line.id;

    const number = document.createElement("span");
    number.className = "line-num";
    number.textContent = pad2(lineIndex + 1);
    number.setAttribute("aria-hidden", "true");

    const body = document.createElement("div");
    body.className = "line-body";

    const textarea = document.createElement("textarea");
    textarea.className = "line-input";
    textarea.value = line.text;
    textarea.rows = 1;
    textarea.maxLength = core.MAX_LINE_LENGTH;
    textarea.spellcheck = true;
    textarea.dataset.lineId = line.id;
    textarea.setAttribute("aria-label", sectionTitle + " line " + (lineIndex + 1) + " of " + STATE_LABEL[ui.state] + " in " + modeName(ui.mode) + " mode");
    textarea.title = "Edit in place. Enter commits; Esc restores the previous wording.";

    const meta = document.createElement("div");
    meta.className = "line-meta";
    const badge = document.createElement("span");
    badge.className = "line-badge";
    badge.hidden = true;
    const countEl = document.createElement("span");
    countEl.className = "line-count";
    countEl.setAttribute("aria-hidden", "true");
    meta.append(badge, countEl);
    body.append(textarea, meta);

    const actions = document.createElement("div");
    actions.className = "line-actions";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "icon-btn play-btn";
    playBtn.setAttribute("aria-pressed", "false");
    playBtn.innerHTML = '<span class="icon icon-play">' + ICONS.play + '</span><span class="icon icon-stop">' + ICONS.stop + '</span>';
    if (!speechSupported) {
      playBtn.disabled = true;
      playBtn.title = "Speech preview is unavailable in this browser.";
    } else {
      playBtn.title = "Preview with browser speech";
    }

    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.className = "icon-btn line-action-btn";
    actionBtn.hidden = true;
    actionBtn.innerHTML = '<span class="icon icon-restore">' + ICONS.restore + '</span><span class="icon icon-trash">' + ICONS.trash + '</span>';

    actions.append(playBtn, actionBtn);
    row.append(number, body, actions);

    const entry = {
      row: row,
      textarea: textarea,
      playBtn: playBtn,
      actionBtn: actionBtn,
      badge: badge,
      countEl: countEl,
      line: line,
      index: lineIndex,
      before: line.text,
      sectionTitle: sectionTitle
    };
    currentRows.set(line.id, entry);
    updateRowPresentation(entry);
    return row;
  }

  function createLineGroup(lines, category, level, sectionTitle) {
    const group = document.createElement("div");
    group.className = "line-group";
    group.dataset.category = category;
    if (level) group.dataset.level = level;

    if (lines.length) {
      const list = document.createElement("ol");
      list.className = "line-list";
      lines.forEach(function (line, index) {
        list.appendChild(createLineRow(line, index, sectionTitle));
      });
      group.appendChild(list);
    } else {
      const empty = document.createElement("p");
      empty.className = "empty-slot";
      empty.textContent = "No lines in this slot yet. Add one in JARVIS's voice, or import a fuller phrases.json.";
      group.appendChild(empty);
    }
    return group;
  }

  function createAddButton(label, category, level, ariaLabel) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "add-btn";
    button.dataset.addCategory = category;
    if (level) button.dataset.addLevel = level;
    button.setAttribute("aria-label", ariaLabel);
    button.innerHTML = '<span class="icon">' + ICONS.plus + "</span>";
    const text = document.createElement("span");
    text.textContent = label;
    button.appendChild(text);
    return button;
  }

  function createPreviewAllButton(lines, category, level, label) {
    const queueKey = ui.mode + ":" + ui.state + ":" + category + ":" + (level || "");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-btn preview-all-btn";
    button.dataset.queueKey = queueKey;
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = '<span class="icon icon-play">' + ICONS.play + '</span><span class="icon icon-stop">' + ICONS.stop + '</span>';
    let baseTitle;
    if (!speechSupported) {
      baseTitle = "Speech preview is unavailable in this browser.";
      button.disabled = true;
    } else if (!lines.length) {
      baseTitle = "No lines to preview in " + label;
      button.disabled = true;
    } else {
      baseTitle = "Preview all " + lines.length + " " + pluralize(lines.length, "line") + " in " + label;
    }
    button.dataset.baseTitle = baseTitle;
    button.title = baseTitle;
    button.setAttribute("aria-label", baseTitle);
    return button;
  }

  function createPhraseSection(def) {
    const lines = core.getLeaf(library, ui.mode, ui.state, def.key, null) || [];
    const section = document.createElement("section");
    section.className = "phrase-section";
    section.dataset.section = def.key;
    section.setAttribute("aria-labelledby", "section-title-" + def.key);

    const head = document.createElement("div");
    head.className = "section-head";
    const heading = document.createElement("div");
    heading.className = "section-heading";
    const titleLine = document.createElement("div");
    titleLine.className = "section-title-line";

    const index = document.createElement("span");
    index.className = "section-index";
    index.textContent = def.index;
    index.setAttribute("aria-hidden", "true");

    const title = document.createElement("h4");
    title.className = "section-title";
    title.id = "section-title-" + def.key;
    title.textContent = def.title;

    const count = document.createElement("span");
    count.className = "section-count";
    count.textContent = lines.length + " " + pluralize(lines.length, "line");

    titleLine.append(index, title, count);
    const hint = document.createElement("p");
    hint.className = "section-hint";
    hint.textContent = def.hint;
    heading.append(titleLine, hint);

    const previewBtn = createPreviewAllButton(lines, def.key, null, def.title);
    const addBtn = createAddButton(
      def.addLabel,
      def.key,
      null,
      "Add a line to " + def.title + " for " + STATE_LABEL[ui.state] + " in " + modeName(ui.mode) + " mode"
    );
    const actions = document.createElement("div");
    actions.className = "section-actions";
    actions.append(previewBtn, addBtn);
    head.append(heading, actions);

    const group = createLineGroup(lines, def.key, null, def.title);
    section.append(head, group);
    return section;
  }

  function createAlertsSection(def) {
    const section = document.createElement("section");
    section.className = "phrase-section";
    section.dataset.section = "alerts";
    section.setAttribute("aria-labelledby", "section-title-alerts");

    let total = 0;
    def.levels.forEach(function (levelDef) {
      total += (core.getLeaf(library, ui.mode, ui.state, "alerts", levelDef.key) || []).length;
    });

    const head = document.createElement("div");
    head.className = "section-head";
    const heading = document.createElement("div");
    heading.className = "section-heading";
    const titleLine = document.createElement("div");
    titleLine.className = "section-title-line";

    const index = document.createElement("span");
    index.className = "section-index";
    index.textContent = def.index;
    index.setAttribute("aria-hidden", "true");

    const title = document.createElement("h4");
    title.className = "section-title";
    title.id = "section-title-alerts";
    title.textContent = def.title;

    const count = document.createElement("span");
    count.className = "section-count";
    count.textContent = total + " " + pluralize(total, "line") + " · 3 severities";

    titleLine.append(index, title, count);
    const hint = document.createElement("p");
    hint.className = "section-hint";
    hint.textContent = def.hint;
    heading.append(titleLine, hint);
    head.append(heading);

    const groups = document.createElement("div");
    groups.className = "alert-groups";

    def.levels.forEach(function (levelDef) {
      const lines = core.getLeaf(library, ui.mode, ui.state, "alerts", levelDef.key) || [];
      const wrap = document.createElement("div");
      wrap.className = "alert-group";
      wrap.dataset.level = levelDef.key;
      wrap.setAttribute("role", "group");
      wrap.setAttribute("aria-labelledby", "alert-title-" + levelDef.key);

      const alertHead = document.createElement("div");
      alertHead.className = "alert-head";
      const titleWrap = document.createElement("div");
      titleWrap.className = "alert-title-wrap";

      const dot = document.createElement("span");
      dot.className = "severity-dot";
      dot.setAttribute("aria-hidden", "true");

      const alertTitle = document.createElement("h5");
      alertTitle.className = "alert-title";
      alertTitle.id = "alert-title-" + levelDef.key;
      alertTitle.textContent = levelDef.label;

      const alertHint = document.createElement("span");
      alertHint.className = "alert-hint";
      alertHint.textContent = levelDef.hint;

      const alertCount = document.createElement("span");
      alertCount.className = "alert-count";
      alertCount.textContent = lines.length + " " + pluralize(lines.length, "line");

      titleWrap.append(dot, alertTitle, alertHint, alertCount);
      const previewBtn = createPreviewAllButton(lines, "alerts", levelDef.key, "Alerts " + levelDef.label);
      const addBtn = createAddButton(
        levelDef.addLabel,
        "alerts",
        levelDef.key,
        "Add a " + levelDef.label.toLowerCase() + " alert for " + STATE_LABEL[ui.state] + " in " + modeName(ui.mode) + " mode"
      );
      const actions = document.createElement("div");
      actions.className = "section-actions";
      actions.append(previewBtn, addBtn);
      alertHead.append(titleWrap, actions);

      const group = createLineGroup(lines, "alerts", levelDef.key, "Alerts " + levelDef.label);
      wrap.append(alertHead, group);
      groups.appendChild(wrap);
    });

    section.append(head, groups);
    return section;
  }

  function renderBoard() {
    currentRows = new Map();
    composerState = null;
    const fragment = document.createDocumentFragment();
    SECTION_DEFS.forEach(function (def) {
      if (def.key === "alerts") {
        fragment.appendChild(createAlertsSection(def));
      } else {
        fragment.appendChild(createPhraseSection(def));
      }
    });
    dom.sections.replaceChildren(fragment);
    dom.sections.querySelectorAll(".line-input").forEach(autoGrow);
    syncPlayingUI();
  }

  function updateChrome() {
    const meta = STATE_META[ui.state];
    const stateText = STATE_LABEL[ui.state];
    const stateTotal = core.countLines(library, ui.mode, ui.state);
    const boardTotal = core.countLines(library);

    dom.app.dataset.mode = ui.mode;
    dom.app.dataset.state = ui.state;
    dom.heroCore.dataset.state = ui.state;

    dom.stateCode.textContent = meta.code;
    dom.stateTitle.textContent = stateText;
    dom.stateBlurb.textContent = meta.blurb;
    dom.modeChip.textContent = ui.mode;
    dom.modeChip.dataset.mode = ui.mode;

    const normalActive = ui.mode === "NORMAL";
    dom.modeNormal.classList.toggle("is-active", normalActive);
    dom.modeNormal.setAttribute("aria-pressed", String(normalActive));
    dom.modeEvil.classList.toggle("is-active", !normalActive);
    dom.modeEvil.setAttribute("aria-pressed", String(!normalActive));

    dom.boardModeLabel.textContent = ui.mode;
    dom.boardTitle.textContent = stateText + " lines";
    dom.stateCount.textContent = String(stateTotal);
    dom.totalCount.textContent = String(boardTotal);
    dom.boardSummary.textContent = stateTotal + " " + pluralize(stateTotal, "line") + " · 6 sections · " + modeName(ui.mode) + " mode";
    dom.boardPanel.setAttribute("aria-labelledby", "state-tab-" + ui.state);
    updateStatePreviewButton(stateTotal);

    const audit = core.computeAudit(library, FACTORY_TEXT_MAP);
    dom.auditChip.textContent = audit.filledSlots + "/" + audit.leafSlots;
    const needsAttention = audit.gaps.length > 0 || audit.policyViolations.length > 0;
    dom.auditChip.classList.toggle("is-warn", needsAttention);
    dom.auditBtn.title = audit.filledSlots + " of " + audit.leafSlots + " slots filled · " + audit.totalLines + " lines · " + audit.policyViolations.length + " policy " + pluralize(audit.policyViolations.length, "issue") + ".";

    const factoryActive = core.isFactoryLibrary(library, FACTORY_LIBRARY);
    dom.libraryStateLabel.textContent = factoryActive ? "Factory library" : "Local edits included";
    dom.formatLabel.textContent = core.FORMAT;
    if (dom.siteYear) dom.siteYear.textContent = String(new Date().getFullYear());
  }

  function renderStateRail() {
    const fragment = document.createDocumentFragment();
    core.STATES.forEach(function (state) {
      const meta = STATE_META[state.id];
      const selected = state.id === ui.state;
      const count = core.countLines(library, ui.mode, state.id);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "state-btn" + (selected ? " is-active" : "");
      button.id = "state-tab-" + state.id;
      button.dataset.state = state.id;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(selected));
      button.setAttribute("aria-controls", "boardPanel");
      button.setAttribute("aria-label", state.label + ", " + count + " " + pluralize(count, "line") + " in " + modeName(ui.mode) + " mode");
      button.tabIndex = selected ? 0 : -1;

      const head = document.createElement("span");
      head.className = "state-btn-head";
      const code = document.createElement("span");
      code.className = "state-code";
      code.textContent = meta.code;
      code.setAttribute("aria-hidden", "true");
      const countChip = document.createElement("span");
      countChip.className = "state-count";
      countChip.textContent = String(count);
      countChip.setAttribute("aria-hidden", "true");
      head.append(code, countChip);

      const name = document.createElement("span");
      name.className = "state-name";
      name.textContent = state.label;
      const note = document.createElement("span");
      note.className = "state-note";
      note.textContent = meta.railNote;
      button.append(head, name, note);
      fragment.appendChild(button);
    });
    dom.stateList.replaceChildren(fragment);
  }

  function renderAll() {
    updateChrome();
    renderStateRail();
    renderBoard();
  }

  function setMode(mode) {
    if (core.MODES.indexOf(mode) === -1 || mode === ui.mode) return;
    stopSpeech({ silent: true });
    ui.mode = mode;
    saveNow();
    renderAll();
  }

  function setState(stateId) {
    if (core.STATE_IDS.indexOf(stateId) === -1 || stateId === ui.state) return;
    stopSpeech({ silent: true });
    ui.state = stateId;
    saveNow();
    renderAll();
    if (window.matchMedia && window.matchMedia("(max-width: 860px)").matches) {
      const top = dom.boardPanel.getBoundingClientRect().top + window.scrollY - 16;
      window.scrollTo({ top: top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }

  /* ---------- Inline line editing ---------- */

  function commitLineEdit(entry, options) {
    const settings = options || {};
    const before = typeof entry.before === "string" ? entry.before : entry.line.text;
    const raw = entry.textarea.value;
    const checked = core.checkLineText(raw, "Line");

    if (!checked.ok) {
      const beforeChecked = core.checkLineText(before, "Line");
      const restored = beforeChecked.ok ? beforeChecked.text : core.normalizeText(before);
      entry.line.text = restored;
      entry.textarea.value = restored;
      entry.before = restored;
      autoGrow(entry.textarea);
      updateRowPresentation(entry);
      if (!settings.silent) {
        if (!core.normalizeText(raw)) {
          showToast("Empty line restored", "Every spoken line needs wording. The previous text is back.", "info");
        } else {
          showToast("Edit not saved", checked.error, "error");
        }
      }
    } else {
      entry.line.text = checked.text;
      if (entry.textarea.value !== checked.text) entry.textarea.value = checked.text;
      entry.before = checked.text;
      autoGrow(entry.textarea);
      updateRowPresentation(entry);
    }

    entry.row.classList.remove("is-editing");
    if (!settings.noSave) saveNow({ soft: !!settings.soft });
    updateChrome();
    syncPlayingUI();
  }

  function handleSectionsInput(event) {
    const target = event.target;
    const textarea = target && target.closest ? target.closest(".line-input") : null;
    if (!textarea) return;
    const entry = currentRows.get(textarea.dataset.lineId);
    if (!entry) return;
    entry.line.text = textarea.value;
    autoGrow(textarea);
    updateRowPresentation(entry);
    scheduleSave();
  }

  function handleSectionsFocusIn(event) {
    const target = event.target;
    const textarea = target && target.closest ? target.closest(".line-input") : null;
    if (!textarea) return;
    const entry = currentRows.get(textarea.dataset.lineId);
    if (!entry) return;
    entry.before = entry.line.text;
    entry.row.classList.add("is-editing");
  }

  function handleSectionsFocusOut(event) {
    const target = event.target;
    const textarea = target && target.closest ? target.closest(".line-input") : null;
    if (!textarea) return;
    const entry = currentRows.get(textarea.dataset.lineId);
    if (!entry) return;
    commitLineEdit(entry, { silent: false });
  }

  function handleSectionsKeyDown(event) {
    const target = event.target;
    const textarea = target && target.closest ? target.closest(".line-input") : null;
    if (!textarea) return;
    const entry = currentRows.get(textarea.dataset.lineId);
    if (!entry) return;

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      const restored = typeof entry.before === "string" ? entry.before : entry.line.text;
      entry.textarea.value = restored;
      entry.line.text = restored;
      autoGrow(entry.textarea);
      updateRowPresentation(entry);
      entry.textarea.blur();
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (event.metaKey || event.ctrlKey) {
        const lineId = entry.line.id;
        commitLineEdit(entry, { silent: false, noSave: false });
        entry.textarea.blur();
        window.setTimeout(function () {
          const fresh = currentRows.get(lineId);
          if (fresh && !fresh.playBtn.disabled) {
            focusElement(fresh.playBtn, { preventScroll: true });
            speakLine(fresh.line);
          }
        }, 0);
      } else {
        entry.textarea.blur();
      }
    }
  }

  /* ---------- Inline composer ---------- */

  function findLineGroup(category, level) {
    const groups = dom.sections.querySelectorAll(".line-group");
    for (let i = 0; i < groups.length; i += 1) {
      if (groups[i].dataset.category === category && (groups[i].dataset.level || null) === (level || null)) {
        return groups[i];
      }
    }
    return null;
  }

  function findAddButton(category, level) {
    if (!dom.sections) return null;
    const buttons = dom.sections.querySelectorAll(".add-btn");
    for (let i = 0; i < buttons.length; i += 1) {
      if (buttons[i].dataset.addCategory === category && (buttons[i].dataset.addLevel || null) === (level || null)) {
        return buttons[i];
      }
    }
    return null;
  }

  function closeComposer(focusTrigger) {
    if (!composerState) return;
    const state = composerState;
    composerState = null;
    if (state.form && state.form.isConnected) state.form.remove();
    if (focusTrigger && state.trigger && state.trigger.isConnected) {
      focusElement(state.trigger);
    }
  }

  function openComposer(category, level, triggerButton) {
    const normalizedLevel = level || null;
    const group = findLineGroup(category, normalizedLevel);
    if (!group) return;

    if (composerState && composerState.form && composerState.form.isConnected) {
      if (composerState.category === category && composerState.level === normalizedLevel) {
        focusElement(composerState.input);
        return;
      }
      const previous = composerState;
      composerState = null;
      previous.form.remove();
    }

    const stateText = STATE_LABEL[ui.state];
    const label = sectionLabel(category, normalizedLevel);
    const slug = category + (normalizedLevel ? "-" + normalizedLevel : "");
    const inputId = "composer-input-" + slug;
    const hintId = "composer-hint-" + slug;

    const form = document.createElement("form");
    form.className = "line-composer";
    form.noValidate = true;
    form.dataset.category = category;
    if (normalizedLevel) form.dataset.level = normalizedLevel;

    const labelEl = document.createElement("label");
    labelEl.className = "sr-only";
    labelEl.htmlFor = inputId;
    labelEl.textContent = "New line for " + label + " in " + stateText + " " + modeName(ui.mode) + " mode";

    const input = document.createElement("textarea");
    input.id = inputId;
    input.className = "composer-input";
    input.rows = 1;
    input.maxLength = core.MAX_LINE_LENGTH;
    input.spellcheck = true;
    input.placeholder = "Write a new line in JARVIS's voice…";
    input.setAttribute("aria-describedby", hintId);

    const foot = document.createElement("div");
    foot.className = "composer-foot";
    const hint = document.createElement("span");
    hint.className = "composer-hint";
    hint.id = hintId;
    hint.setAttribute("aria-live", "polite");
    const hintText = document.createElement("span");
    hintText.className = "composer-hint-text";
    hintText.textContent = "Enter adds · Esc cancels";
    const count = document.createElement("span");
    count.className = "composer-count";
    count.textContent = "0 / " + core.MAX_LINE_LENGTH;
    hint.append(hintText, count);

    const actions = document.createElement("div");
    actions.className = "composer-actions";
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn btn-quiet btn-small composer-cancel";
    cancelBtn.textContent = "Cancel";
    const addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.className = "btn btn-primary btn-small composer-add";
    addBtn.textContent = "Add line";
    addBtn.disabled = true;
    actions.append(cancelBtn, addBtn);
    foot.append(hint, actions);
    form.append(labelEl, input, foot);
    group.appendChild(form);

    composerState = {
      form: form,
      input: input,
      addBtn: addBtn,
      countEl: count,
      hintText: hintText,
      category: category,
      level: normalizedLevel,
      trigger: triggerButton || findAddButton(category, normalizedLevel)
    };

    function updateComposer() {
      autoGrow(input);
      const length = input.value.length;
      const banned = core.containsBannedPhrase(input.value);
      count.textContent = length + " / " + core.MAX_LINE_LENGTH;
      hint.classList.toggle("is-warning", banned);
      hintText.textContent = banned
        ? "House-law phrase detected. Name the failure and the next step."
        : "Enter adds · Esc cancels";
      addBtn.disabled = core.normalizeText(input.value).length === 0 || banned;
    }

    function submitComposer() {
      if (!composerState) return;
      const current = composerState;
      const result = core.addSpokenLine(library, ui.mode, ui.state, category, normalizedLevel, input.value);
      if (!result.ok) {
        showToast("Line not added", result.error, "error");
        focusElement(input);
        return;
      }
      saveNow();
      showToast("Line added", "Saved to " + label + " · " + ui.mode + " / " + stateText + ".", "success");
      renderAll();
      const nextTrigger = findAddButton(category, normalizedLevel);
      openComposer(category, normalizedLevel, nextTrigger);
    }

    input.addEventListener("input", updateComposer);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeComposer(true);
      } else if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        submitComposer();
      }
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitComposer();
    });
    cancelBtn.addEventListener("click", function () {
      closeComposer(true);
    });

    updateComposer();
    focusElement(input);
  }

  /* ---------- Line actions ---------- */

  function undoBoardSnapshot(snapshot, message, detail) {
    if (!snapshot) return;
    stopSpeech();
    library = deepClone(snapshot);
    saveNow();
    renderAll();
    showToast(message, detail, "success");
  }

  function restoreDeletedLine(context) {
    const result = core.insertSpokenLine(library, context.mode, context.state, context.category, context.level, context.line, context.index);
    if (!result.ok) {
      showToast("Undo failed", result.error, "error");
      return;
    }
    stopSpeech();
    saveNow();
    ui.mode = context.mode;
    ui.state = context.state;
    renderAll();
    jumpToLine(context.mode, context.state, result.line.id, false);
    showToast(
      "Line restored",
      "Put back in " + sectionLabel(context.category, context.level) + " · " + context.mode + " / " + STATE_LABEL[context.state] + ".",
      "success"
    );
  }

  function handleLineAction(button) {
    const row = button.closest ? button.closest(".line-row") : null;
    if (!row) return;
    const entry = currentRows.get(row.dataset.lineId);
    if (!entry) return;
    const action = button.dataset.action;

    if (action === "restore") {
      const result = core.restoreFactoryLine(library, FACTORY_LIBRARY, entry.line.id);
      if (!result.ok) {
        showToast("Wording not restored", result.error, "error");
        return;
      }
      entry.textarea.value = result.text;
      entry.before = result.text;
      autoGrow(entry.textarea);
      updateRowPresentation(entry);
      saveNow();
      updateChrome();
      syncPlayingUI();
      showToast("Factory wording restored", truncate(result.text, 92), "success");
      return;
    }

    if (action === "delete") {
      const context = core.findLineContext(library, entry.line.id);
      if (!context) return;
      if (activeSpeech) stopSpeech({ silent: true });
      const removed = core.deleteLine(library, entry.line.id);
      if (!removed) return;
      const undoContext = {
        mode: removed.mode,
        state: removed.state,
        category: removed.category,
        level: removed.level,
        index: removed.index,
        line: deepClone(removed.line)
      };
      saveNow();
      renderAll();
      showToast(
        "Line deleted",
        "Removed from " + sectionLabel(removed.category, removed.level) + " · " + removed.mode + " / " + STATE_LABEL[removed.state] + ".",
        "success",
        12000,
        { label: "Undo", onClick: function () { restoreDeletedLine(undoContext); } }
      );
      const trigger = findAddButton(removed.category, removed.level);
      if (trigger) focusElement(trigger, { preventScroll: true });
    }
  }

  function handleSectionsClick(event) {
    const target = event.target;
    if (!target || !target.closest) return;

    const previewAllBtn = target.closest(".preview-all-btn");
    if (previewAllBtn) {
      const parts = String(previewAllBtn.dataset.queueKey || "").split(":");
      if (parts.length === 4) {
        const lines = core.getLeaf(library, parts[0], parts[1], parts[2], parts[3] || null) || [];
        speakQueue(previewAllBtn.dataset.queueKey, lines);
      }
      return;
    }

    const addBtn = target.closest("[data-add-category]");
    if (addBtn) {
      event.preventDefault();
      openComposer(addBtn.dataset.addCategory, addBtn.dataset.addLevel || null, addBtn);
      return;
    }

    const playBtn = target.closest(".play-btn");
    if (playBtn) {
      const row = playBtn.closest(".line-row");
      if (!row) return;
      const entry = currentRows.get(row.dataset.lineId);
      if (entry) toggleLineSpeech(entry);
      return;
    }

    const actionBtn = target.closest(".line-action-btn");
    if (actionBtn) {
      handleLineAction(actionBtn);
    }
  }

  /* ---------- Export, copy, import, reset ---------- */

  function validatedExportPayload() {
    const checked = core.validateWorkingLibrary(library);
    if (!checked.ok) {
      showToast("Export stopped", checked.error, "error");
      return null;
    }
    return core.exportPlain(checked.library);
  }

  function downloadExport() {
    const payload = validatedExportPayload();
    if (!payload) return;
    try {
      const text = JSON.stringify(payload, null, 2) + "\n";
      const blob = new Blob([text], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "phrases.json";
      anchor.rel = "noopener";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      showToast("Export ready", "phrases.json was built with " + payload.lineCount + " lines and handed to the browser. Check your Downloads folder for the file.", "success");
    } catch (error) {
      showToast("Export failed", "The browser could not build phrases.json: " + (error && error.message ? error.message : "unknown reason") + ".", "error");
    }
  }

  async function copyExport() {
    const payload = validatedExportPayload();
    if (!payload) return;
    const text = JSON.stringify(payload, null, 2) + "\n";
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      showToast("Clipboard unavailable", "This browser does not expose the clipboard API here. Use Download phrases.json instead.", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("phrases.json copied", payload.lineCount + " lines copied as JSON. Paste them into a file named phrases.json.", "success");
    } catch (error) {
      showToast("Clipboard blocked", "The browser refused clipboard access: " + (error && error.message ? error.message : "permission denied") + ". Use Download phrases.json instead.", "error");
    }
  }

  async function handleFileSelected(event) {
    const input = event.target;
    const file = input && input.files && input.files[0];
    if (input) input.value = "";
    if (!file) return;

    if (file.size > core.MAX_IMPORT_BYTES) {
      showToast("Import rejected", "The file is " + formatBytes(file.size) + "; the limit is 2 MB.", "error");
      return;
    }

    let text;
    try {
      text = await file.text();
    } catch (error) {
      showToast("Import failed", "The browser could not read " + file.name + ": " + (error && error.message ? error.message : "unknown read error") + ".", "error");
      return;
    }

    let raw;
    try {
      raw = JSON.parse(text);
    } catch (error) {
      showToast("Import rejected", file.name + " is not valid JSON: " + formatJsonParseError(error, text) + ".", "error");
      return;
    }

    const checked = core.validateImportedPlain(raw);
    if (!checked.ok) {
      showToast("Import rejected", checked.error, "error");
      return;
    }

    const lineCount = checked.lineCount;
    openConfirm({
      eyebrow: "IMPORT LIBRARY",
      title: "Replace the current board?",
      body: "Importing " + file.name + " brings in " + lineCount + " " + pluralize(lineCount, "line") + " across both modes. It replaces the current board, including any lines you edited, added, or imported earlier.",
      acceptLabel: "Import " + lineCount + " " + pluralize(lineCount, "line"),
      onConfirm: function () {
        const previousSnapshot = deepClone(library);
        const previousCount = core.countLines(previousSnapshot);
        stopSpeech();
        library = core.workingFromPlain(checked.plain, "import");
        saveNow();
        renderAll();
        showToast(
          "Library imported",
          file.name + " replaced the board with " + lineCount + " " + pluralize(lineCount, "line") + ". Imported lines are marked IMPORTED.",
          "success",
          14000,
          {
            label: "Undo",
            onClick: function () {
              undoBoardSnapshot(previousSnapshot, "Import undone", "The board is back to the " + previousCount + " " + pluralize(previousCount, "line") + " it held before importing " + file.name + ".");
            }
          }
        );
      }
    });
  }

  function requestReset() {
    if (core.isFactoryLibrary(library, FACTORY_LIBRARY)) {
      showToast("Factory library already active", "Every line matches the original wording and count. Nothing was replaced.", "info");
      return;
    }
    openConfirm({
      eyebrow: "RESTORE FACTORY",
      title: "Restore the factory library?",
      body: "This returns all " + core.countLines(FACTORY_LIBRARY) + " lines to their original wording and removes lines you added or imported. Mode, motion state, and voice preferences are kept.",
      acceptLabel: "Restore factory library",
      onConfirm: function () {
        const previousSnapshot = deepClone(library);
        const previousCount = core.countLines(previousSnapshot);
        stopSpeech();
        library = deepClone(FACTORY_LIBRARY);
        saveNow();
        renderAll();
        showToast(
          "Factory library restored",
          "All " + core.countLines(FACTORY_LIBRARY) + " lines are back to their original wording. Voice and mode preferences were kept.",
          "success",
          14000,
          {
            label: "Undo",
            onClick: function () {
              undoBoardSnapshot(previousSnapshot, "Restore undone", "The board is back to the " + previousCount + " " + pluralize(previousCount, "line") + " it held before the factory reset.");
            }
          }
        );
      }
    });
  }

  /* ---------- Quick guide ---------- */

  function openGuide() {
    if (!dom.guideDialog) return;
    openDialog(dom.guideDialog);
    const card = dom.guideDialog.querySelector(".dialog-card");
    if (card) card.scrollTop = 0;
    focusElement(dom.guideCloseBtn);
  }

  /* ---------- Coverage audit ---------- */

  function renderAudit(audit) {
    const summary = document.createDocumentFragment();
    const tiles = [
      { label: "Slot coverage", value: audit.filledSlots + "/" + audit.leafSlots, ok: audit.gaps.length === 0, warn: audit.gaps.length > 0 },
      { label: "Spoken lines", value: String(audit.totalLines), ok: false, warn: false },
      { label: "Policy issues", value: String(audit.policyViolations.length), ok: audit.policyViolations.length === 0, warn: audit.policyViolations.length > 0 },
      { label: "Added / imported", value: String(audit.origins.sam + audit.origins.import), ok: false, warn: false }
    ];
    tiles.forEach(function (tile) {
      const el = document.createElement("div");
      el.className = "audit-tile" + (tile.ok ? " is-ok" : "") + (tile.warn ? " is-warn" : "");
      const label = document.createElement("span");
      label.className = "audit-tile-label";
      label.textContent = tile.label;
      const value = document.createElement("span");
      value.className = "audit-tile-value";
      value.textContent = tile.value;
      el.append(label, value);
      summary.appendChild(el);
    });
    dom.auditSummary.replaceChildren(summary);

    const details = document.createDocumentFragment();

    const tableWrap = document.createElement("div");
    tableWrap.className = "audit-table-wrap";
    const table = document.createElement("table");
    table.className = "audit-table";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["Mode", "State", "Lines", "Slots filled", "Gaps"].forEach(function (label) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    const tbody = document.createElement("tbody");
    core.MODES.forEach(function (mode) {
      core.STATE_IDS.forEach(function (state) {
        const stats = audit.byModeState[mode][state];
        const row = document.createElement("tr");
        const modeCell = document.createElement("td");
        modeCell.textContent = mode;
        const stateCell = document.createElement("td");
        stateCell.textContent = STATE_LABEL[state];
        const countCell = document.createElement("td");
        countCell.className = "num";
        countCell.textContent = String(stats.count);
        const filledCell = document.createElement("td");
        filledCell.className = stats.filled === stats.leaves ? "is-ok" : "is-warn";
        filledCell.textContent = stats.filled + " / " + stats.leaves;
        const gapCell = document.createElement("td");
        gapCell.className = stats.gaps.length === 0 ? "is-ok" : "is-warn";
        gapCell.textContent = stats.gaps.length === 0 ? "None" : String(stats.gaps.length);
        row.append(modeCell, stateCell, countCell, filledCell, gapCell);
        tbody.appendChild(row);
      });
    });
    table.append(thead, tbody);
    tableWrap.appendChild(table);
    details.appendChild(tableWrap);

    const originBlock = document.createElement("div");
    originBlock.className = "audit-block";
    const originHead = document.createElement("p");
    originHead.className = "audit-subhead";
    originHead.textContent = "Line origins";
    const originLine = document.createElement("p");
    originLine.className = "audit-origin-line";
    originLine.textContent = [
      "Factory lines: " + audit.origins.factory + " remaining · " + audit.editedFactory + " edited with factory IDs",
      "Sam additions: " + audit.origins.sam,
      "Imported lines: " + audit.origins.import,
      "Removed factory lines: " + audit.missingFactory
    ].join("\n");
    originBlock.append(originHead, originLine);
    details.appendChild(originBlock);

    const coverageBlock = document.createElement("div");
    coverageBlock.className = "audit-block";
    const coverageHead = document.createElement("p");
    coverageHead.className = "audit-subhead";
    coverageHead.textContent = "Coverage";
    const coverageNote = document.createElement("p");
    coverageNote.className = "audit-note";
    if (audit.gaps.length === 0) {
      coverageNote.textContent = "No gaps. All " + audit.leafSlots + " mode, state, and section slots hold at least one line.";
      coverageBlock.append(coverageHead, coverageNote);
    } else {
      coverageNote.textContent = audit.gaps.length + " empty " + pluralize(audit.gaps.length, "slot") + " out of " + audit.leafSlots + ". JARVIS will receive empty arrays for these until a line is added.";
      const gapList = document.createElement("ul");
      gapList.className = "audit-list";
      audit.gaps.forEach(function (gap) {
        const item = document.createElement("li");
        item.textContent = gap.mode + " · " + STATE_LABEL[gap.state] + " · " + sectionLabel(gap.category, gap.level);
        gapList.appendChild(item);
      });
      coverageBlock.append(coverageHead, coverageNote, gapList);
    }
    details.appendChild(coverageBlock);

    const policyBlock = document.createElement("div");
    policyBlock.className = "audit-block";
    const policyHead = document.createElement("p");
    policyHead.className = "audit-subhead";
    policyHead.textContent = "House law and limits";
    const policyNote = document.createElement("p");
    policyNote.className = "audit-note";
    if (audit.policyViolations.length === 0) {
      policyNote.textContent = "All lines pass: non-empty, under " + core.MAX_LINE_LENGTH + " characters, and free of the vague all-purpose phrase banned by house law.";
      policyBlock.append(policyHead, policyNote);
    } else {
      policyNote.textContent = audit.policyViolations.length + " " + pluralize(audit.policyViolations.length, "line") + " need attention before export.";
      const list = document.createElement("ul");
      list.className = "audit-list";
      audit.policyViolations.forEach(function (violation) {
        const item = document.createElement("li");
        item.textContent = violation.issue;
        list.appendChild(item);
      });
      policyBlock.append(policyHead, policyNote, list);
    }
    details.appendChild(policyBlock);

    dom.auditDetails.replaceChildren(details);
  }

  function openAudit() {
    if (!dom.auditDialog) return;
    const audit = core.computeAudit(library, FACTORY_TEXT_MAP);
    renderAudit(audit);
    openDialog(dom.auditDialog);
    const card = dom.auditDialog.querySelector(".dialog-card");
    if (card) card.scrollTop = 0;
    focusElement(dom.auditCloseBtn);
  }

  /* ---------- Search palette ---------- */

  function addSearchItem(items, line, meta) {
    const text = core.normalizeText(line.text);
    if (!text) return;
    const contextLabel = STATE_LABEL[meta.state] + " · " + meta.sectionLabel;
    const haystack = [
      text,
      meta.mode,
      meta.state,
      STATE_LABEL[meta.state],
      meta.sectionLabel,
      meta.levelLabel || "",
      SECTION_ALIASES[meta.category] || ""
    ].join(" ").toLowerCase();
    items.push({
      lineId: line.id,
      text: text,
      textLower: text.toLowerCase(),
      mode: meta.mode,
      state: meta.state,
      category: meta.category,
      level: meta.level || null,
      sectionLabel: meta.sectionLabel,
      contextLabel: contextLabel,
      contextLower: (meta.mode + " " + contextLabel + " " + meta.sectionLabel).toLowerCase(),
      haystack: haystack,
      order: meta.order
    });
  }

  function buildSearchIndex() {
    const items = [];
    let order = 0;
    core.MODES.forEach(function (mode) {
      core.STATE_IDS.forEach(function (state) {
        SECTION_DEFS.forEach(function (def) {
          if (def.key === "alerts") {
            def.levels.forEach(function (levelDef) {
              const lines = core.getLeaf(library, mode, state, "alerts", levelDef.key) || [];
              lines.forEach(function (line) {
                addSearchItem(items, line, {
                  mode: mode,
                  state: state,
                  category: "alerts",
                  level: levelDef.key,
                  levelLabel: levelDef.label,
                  sectionLabel: "Alerts · " + levelDef.label,
                  order: order
                });
                order += 1;
              });
            });
          } else {
            const lines = core.getLeaf(library, mode, state, def.key, null) || [];
            lines.forEach(function (line) {
              addSearchItem(items, line, {
                mode: mode,
                state: state,
                category: def.key,
                level: null,
                sectionLabel: def.title,
                order: order
              });
              order += 1;
            });
          }
        });
      });
    });
    return items;
  }

  function createPaletteRow(item, index) {
    const row = document.createElement("div");
    row.className = "palette-result";
    row.dataset.index = String(index);
    row.setAttribute("role", "listitem");

    const mainBtn = document.createElement("button");
    mainBtn.type = "button";
    mainBtn.className = "result-main";
    mainBtn.tabIndex = -1;
    mainBtn.dataset.resultAction = "open";
    mainBtn.dataset.index = String(index);
    mainBtn.setAttribute("aria-label", "Open in board: " + item.mode + ", " + item.contextLabel + ": " + truncate(item.text, 110));

    const context = document.createElement("span");
    context.className = "result-context";
    const modeSpan = document.createElement("span");
    modeSpan.className = "result-mode";
    modeSpan.dataset.mode = item.mode;
    modeSpan.textContent = item.mode;
    const sepOne = document.createElement("span");
    sepOne.className = "result-sep";
    sepOne.textContent = "·";
    sepOne.setAttribute("aria-hidden", "true");
    const stateSpan = document.createElement("span");
    stateSpan.textContent = STATE_LABEL[item.state];
    const sepTwo = document.createElement("span");
    sepTwo.className = "result-sep";
    sepTwo.textContent = "·";
    sepTwo.setAttribute("aria-hidden", "true");
    const sectionSpan = document.createElement("span");
    sectionSpan.textContent = item.sectionLabel;
    context.append(modeSpan, sepOne, stateSpan, sepTwo, sectionSpan);

    const text = document.createElement("span");
    text.className = "result-text";
    text.textContent = item.text;
    mainBtn.append(context, text);

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "icon-btn result-play";
    playBtn.tabIndex = -1;
    playBtn.dataset.resultAction = "play";
    playBtn.dataset.index = String(index);
    playBtn.innerHTML = '<span class="icon">' + ICONS.play + "</span>";
    if (!speechSupported) {
      playBtn.disabled = true;
      playBtn.setAttribute("aria-label", "Speech preview unavailable: " + truncate(item.text, 80));
      playBtn.title = "Speech preview is unavailable in this browser.";
    } else {
      playBtn.setAttribute("aria-label", "Preview: " + truncate(item.text, 90));
      playBtn.title = "Preview this line";
    }

    row.append(mainBtn, playBtn);
    return row;
  }

  function setPaletteActive(index, options) {
    if (!paletteResults.length) return;
    const settings = options || {};
    const total = paletteResults.length;
    const next = ((index % total) + total) % total;
    paletteActiveIndex = next;
    const rows = dom.paletteResults.querySelectorAll(".palette-result");
    rows.forEach(function (row, rowIndex) {
      row.classList.toggle("is-active", rowIndex === next);
    });
    const activeRow = rows[next];
    if (activeRow && settings.scroll !== false) {
      activeRow.scrollIntoView({ block: "nearest" });
    }
    if (settings.announce !== false) {
      const item = paletteResults[next];
      dom.paletteAnnounce.textContent = "Result " + (next + 1) + " of " + total + ": " + item.mode + ", " + item.contextLabel + ": " + item.text;
    }
  }

  function renderPaletteResults() {
    const raw = dom.paletteInput.value;
    const query = core.normalizeText(raw).toLowerCase();
    const tokens = query.split(/\s+/).filter(Boolean);
    const isSearching = tokens.length > 0;
    let matched = [];

    if (!isSearching) {
      matched = searchIndex.filter(function (item) {
        return item.mode === ui.mode && item.state === ui.state;
      });
      dom.paletteCount.textContent = matched.length + " " + pluralize(matched.length, "line") + " in " + STATE_LABEL[ui.state] + " · " + ui.mode;
      dom.paletteScope.textContent = "CURRENT STATE · TYPE TO SEARCH ALL " + searchIndex.length + " LINES";
    } else {
      const scored = [];
      searchIndex.forEach(function (item) {
        for (let i = 0; i < tokens.length; i += 1) {
          if (item.haystack.indexOf(tokens[i]) === -1) return;
        }
        let score = 0;
        if (item.textLower.indexOf(query) !== -1) score += 12;
        let textHits = 0;
        tokens.forEach(function (token) {
          if (item.textLower.indexOf(token) !== -1) textHits += 1;
        });
        score += textHits * 3;
        if (textHits === tokens.length) score += 3;
        if (item.contextLower.indexOf(query) !== -1) score += 2;
        scored.push({ item: item, score: score, order: item.order });
      });
      scored.sort(function (a, b) {
        return b.score - a.score || a.order - b.order;
      });
      matched = scored.map(function (entry) { return entry.item; });
      dom.paletteCount.textContent = matched.length + " " + pluralize(matched.length, "match", "matches") + " across " + searchIndex.length + " lines" + (matched.length > PALETTE_LIMIT ? " · showing first " + PALETTE_LIMIT : "");
      dom.paletteScope.textContent = "ALL MODES · ALL STATES" + (matched.length > PALETTE_LIMIT ? " · REFINE TO SEE MORE" : "");
    }

    paletteResults = matched.slice(0, PALETTE_LIMIT);
    paletteActiveIndex = 0;
    dom.paletteResults.replaceChildren();
    dom.paletteAnnounce.textContent = "";

    if (!paletteResults.length) {
      const empty = document.createElement("div");
      empty.className = "palette-empty";
      const title = document.createElement("p");
      title.className = "palette-empty-title";
      const hint = document.createElement("p");
      hint.className = "palette-empty-hint";
      if (isSearching) {
        title.textContent = "No lines match \u201c" + truncate(core.normalizeText(raw), 48) + "\u201d.";
        hint.textContent = "Try a state, mode, section, or a word from the line. Search covers both modes and all " + searchIndex.length + " lines.";
      } else {
        title.textContent = "No lines in " + STATE_LABEL[ui.state] + " yet.";
        hint.textContent = "Add a line in the board, or type above to search all " + searchIndex.length + " lines in both modes.";
      }
      empty.append(title, hint);
      dom.paletteResults.appendChild(empty);
      dom.paletteAnnounce.textContent = title.textContent;
      return;
    }

    const fragment = document.createDocumentFragment();
    paletteResults.forEach(function (item, index) {
      fragment.appendChild(createPaletteRow(item, index));
    });
    dom.paletteResults.replaceChildren(fragment);
    setPaletteActive(0, { announce: false, scroll: false });
  }

  function openPalette() {
    if (!dom.paletteDialog) return;
    searchIndex = buildSearchIndex();
    dom.paletteInput.value = "";
    dom.paletteAnnounce.textContent = "";
    openDialog(dom.paletteDialog);
    renderPaletteResults();
    dom.paletteInput.focus();
    dom.paletteInput.select();
  }

  function closePalette() {
    if (!dom.paletteDialog) return;
    closeDialog(dom.paletteDialog, "dismiss");
    paletteResults = [];
    paletteActiveIndex = 0;
    dom.paletteResults.replaceChildren();
    dom.paletteAnnounce.textContent = "";
  }

  function jumpToLine(mode, state, lineId, shouldPlay) {
    if (core.MODES.indexOf(mode) === -1 || core.STATE_IDS.indexOf(state) === -1) return;
    if (ui.mode !== mode || ui.state !== state) {
      stopSpeech({ silent: true });
      ui.mode = mode;
      ui.state = state;
      saveNow();
      renderAll();
    }
    const entry = currentRows.get(lineId);
    if (!entry) {
      showToast("Line no longer present", "The library changed since the search index was built. Search again to find its replacement.", "info");
      return;
    }
    entry.row.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
    entry.row.classList.remove("is-target");
    void entry.row.offsetWidth;
    entry.row.classList.add("is-target");
    window.setTimeout(function () {
      if (entry.row && entry.row.isConnected) entry.row.classList.remove("is-target");
    }, 1750);

    if (shouldPlay) {
      focusElement(entry.playBtn, { preventScroll: true });
      speakLine(entry.line);
    } else {
      focusElement(entry.textarea, { preventScroll: true });
      const length = entry.textarea.value.length;
      try {
        entry.textarea.setSelectionRange(length, length);
      } catch (error) {
        /* Some browsers restrict selection on transformed elements. */
      }
    }
  }

  function choosePaletteResult(index, shouldPlay) {
    const item = paletteResults[index];
    if (!item) return;
    closePalette();
    jumpToLine(item.mode, item.state, item.lineId, shouldPlay);
  }

  function handlePaletteResultsClick(event) {
    const target = event.target;
    if (!target || !target.closest) return;
    const button = target.closest("[data-result-action]");
    if (!button) return;
    const index = Number(button.dataset.index);
    if (!Number.isInteger(index)) return;
    event.preventDefault();
    if (button.dataset.resultAction === "play") {
      choosePaletteResult(index, true);
    } else {
      choosePaletteResult(index, false);
    }
  }

  /* ---------- Event binding ---------- */

  function bindEvents() {
    dom.modeNormal.addEventListener("click", function () { setMode("NORMAL"); });
    dom.modeEvil.addEventListener("click", function () { setMode("EVIL"); });

    dom.stateList.addEventListener("click", function (event) {
      const target = event.target;
      const button = target && target.closest ? target.closest(".state-btn") : null;
      if (!button) return;
      setState(button.dataset.state);
    });

    dom.stateList.addEventListener("keydown", function (event) {
      const target = event.target;
      const button = target && target.closest ? target.closest(".state-btn") : null;
      if (!button) return;
      let nextIndex = null;
      const currentIndex = core.STATE_IDS.indexOf(button.dataset.state);
      if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (currentIndex + 1) % core.STATE_IDS.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + core.STATE_IDS.length) % core.STATE_IDS.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = core.STATE_IDS.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      const nextState = core.STATE_IDS[nextIndex];
      setState(nextState);
      const nextTab = byId("state-tab-" + nextState);
      if (nextTab) focusElement(nextTab);
    });

    dom.sections.addEventListener("click", handleSectionsClick);
    dom.sections.addEventListener("input", handleSectionsInput);
    dom.sections.addEventListener("focusin", handleSectionsFocusIn);
    dom.sections.addEventListener("focusout", handleSectionsFocusOut);
    dom.sections.addEventListener("keydown", handleSectionsKeyDown);

    dom.exportBtn.addEventListener("click", downloadExport);
    dom.copyBtn.addEventListener("click", copyExport);
    dom.importBtn.addEventListener("click", function () {
      if (dom.fileInput) dom.fileInput.click();
    });
    dom.fileInput.addEventListener("change", handleFileSelected);
    dom.resetBtn.addEventListener("click", requestReset);
    dom.auditBtn.addEventListener("click", openAudit);
    dom.auditCloseBtn.addEventListener("click", function () { closeDialog(dom.auditDialog, "close"); });
    dom.auditDoneBtn.addEventListener("click", function () { closeDialog(dom.auditDialog, "close"); });
    dom.auditDialog.addEventListener("click", function (event) {
      if (event.target === dom.auditDialog) closeDialog(dom.auditDialog, "backdrop");
    });

    dom.confirmCancelBtn.addEventListener("click", function () { closeConfirm("cancel"); });
    dom.confirmAcceptBtn.addEventListener("click", function () { closeConfirm("confirm"); });
    dom.confirmDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeConfirm("cancel");
    });
    dom.confirmDialog.addEventListener("click", function (event) {
      if (event.target === dom.confirmDialog) closeConfirm("cancel");
    });

    dom.paletteOpenBtn.addEventListener("click", openPalette);
    dom.paletteCloseBtn.addEventListener("click", closePalette);
    dom.paletteDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closePalette();
    });
    dom.paletteDialog.addEventListener("click", function (event) {
      if (event.target === dom.paletteDialog) closePalette();
    });
    dom.paletteInput.addEventListener("input", renderPaletteResults);
    dom.paletteInput.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setPaletteActive(paletteActiveIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setPaletteActive(paletteActiveIndex - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        setPaletteActive(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setPaletteActive(paletteResults.length - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (paletteResults.length) choosePaletteResult(paletteActiveIndex, false);
      }
    });
    dom.paletteResults.addEventListener("click", handlePaletteResultsClick);

    dom.stopSpeechBtn.addEventListener("click", function () { stopSpeech(); });
    dom.testVoiceBtn.addEventListener("click", testVoice);
    dom.voiceSelect.addEventListener("change", function () {
      ui.voiceURI = dom.voiceSelect.value || DEFAULT_VOICE_VALUE;
      if (activeSpeech) stopSpeech({ silent: true });
      saveNow();
      updateSpeechNote();
    });
    dom.rateInput.addEventListener("input", function () {
      const value = parseFloat(dom.rateInput.value);
      if (!Number.isFinite(value)) return;
      ui.rate = round2(clamp(value, 0.6, 1.3));
      dom.rateOut.textContent = ui.rate.toFixed(2) + "×";
      scheduleSave();
    });
    dom.rateInput.addEventListener("change", function () {
      saveNow();
    });
    dom.pitchInput.addEventListener("input", function () {
      const value = parseFloat(dom.pitchInput.value);
      if (!Number.isFinite(value)) return;
      ui.pitch = round2(clamp(value, 0.5, 1.2));
      dom.pitchOut.textContent = ui.pitch.toFixed(2);
      scheduleSave();
    });
    dom.pitchInput.addEventListener("change", function () {
      saveNow();
    });

    dom.toastCloseBtn.addEventListener("click", hideToast);
    dom.toastActionBtn.addEventListener("click", function () {
      const action = toastAction;
      hideToast();
      if (action && typeof action.onClick === "function") action.onClick();
    });
    dom.previewStateBtn.addEventListener("click", speakStateQueue);
    dom.guideOpenBtn.addEventListener("click", openGuide);
    dom.guideCloseBtn.addEventListener("click", function () { closeDialog(dom.guideDialog, "close"); });
    dom.guideDoneBtn.addEventListener("click", function () { closeDialog(dom.guideDialog, "close"); });
    dom.guideDialog.addEventListener("click", function (event) {
      if (event.target === dom.guideDialog) closeDialog(dom.guideDialog, "backdrop");
    });

    document.addEventListener("keydown", function (event) {
      const key = String(event.key || "").toLowerCase();
      const modified = event.metaKey || event.ctrlKey;
      if (modified && key === "k") {
        event.preventDefault();
        if (dom.paletteDialog && dom.paletteDialog.open) {
          dom.paletteInput.focus();
          dom.paletteInput.select();
        } else {
          const openDialogEl = document.querySelector("dialog[open]");
          if (!openDialogEl) openPalette();
        }
        return;
      }
      if (event.key === "/" && !modified && !event.altKey && !event.shiftKey) {
        const target = event.target;
        const tag = target && target.tagName ? target.tagName.toLowerCase() : "";
        const editing = tag === "input" || tag === "textarea" || tag === "select" || (target && target.isContentEditable);
        if (editing) return;
        if (document.querySelector("dialog[open]")) return;
        event.preventDefault();
        openPalette();
      }
    });

    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        dom.sections.querySelectorAll(".line-input, .composer-input").forEach(autoGrow);
      }, 120);
    });

    window.addEventListener("beforeunload", function () {
      window.clearTimeout(saveTimer);
      saveTimer = null;
      if (storageAvailable) {
        try {
          const checked = core.validateWorkingLibrary(library);
          if (checked.ok) {
            window.localStorage.setItem(core.STORAGE_KEY, JSON.stringify({
              version: 1,
              savedAt: new Date().toISOString(),
              library: library,
              ui: ui
            }));
          }
        } catch (error) {
          /* The next load will report storage problems. */
        }
      }
      stopSpeech({ silent: true });
    });
  }

  function applyStartupUi() {
    if (dom.paletteKbd) dom.paletteKbd.textContent = SHORTCUT_LABEL;
    if (dom.paletteOpenBtn) dom.paletteOpenBtn.title = "Search every spoken line (" + (IS_MAC ? "⌘K" : "Ctrl K") + ")";
    if (dom.siteYear) dom.siteYear.textContent = String(new Date().getFullYear());
    if (dom.formatLabel) dom.formatLabel.textContent = core.FORMAT;
  }

  function setupInstallPrompt() {
    window.addEventListener("beforeinstallprompt", function (event) {
      event.preventDefault();
      deferredInstallPrompt = event;
      if (dom.installBtn) dom.installBtn.hidden = false;
    });
    window.addEventListener("appinstalled", function () {
      deferredInstallPrompt = null;
      if (dom.installBtn) dom.installBtn.hidden = true;
    });
    if (!dom.installBtn) return;
    dom.installBtn.addEventListener("click", async function () {
      if (!deferredInstallPrompt) {
        showToast("Install prompt unavailable", "Use the browser's Install app or Add to Dock control in the address bar or Share menu.", "info");
        dom.installBtn.hidden = true;
        return;
      }
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      dom.installBtn.hidden = true;
      try {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === "accepted") {
          showToast("Installing JARVIS Soundboard", "The browser is adding the board as an app. Open it from Applications, Launchpad, or your dock.", "success");
        } else {
          showToast("Install dismissed", "No app was added. The board stays available in this tab.", "info");
        }
      } catch (error) {
        showToast("Install prompt failed", "The browser rejected the install prompt: " + (error && error.message ? error.message : "unknown reason") + ".", "error");
      }
    });
  }

  function registerOfflineShell() {
    if (!("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;
    const register = function () {
      navigator.serviceWorker.register("sw.js").catch(function () {
        /* Offline caching is an enhancement; the board works without it. */
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }

  function init() {
    applyStartupUi();
    loadInitialState();
    initSpeech();
    bindEvents();
    renderAll();

    if (!storageAvailable) {
      setSaveStatus("session", "Session only");
    } else if (needsFactorySave) {
      saveNow({ soft: true });
    } else {
      setSaveStatus("saved", "Saved locally");
    }

    if (startupNotice) {
      showToast(startupNotice.title, startupNotice.detail, startupNotice.kind, 10000);
      startupNotice = null;
    }
    setupInstallPrompt();
    registerOfflineShell();
  }

  init();
})();
