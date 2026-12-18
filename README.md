# JARVIS Soundboard

![JARVIS Soundboard app icon](assets/app-icon-128.png)

**Every status phrase and spoken line JARVIS uses, in one local-first board.**
Five motion states, NORMAL and EVIL modes, browser speech previews, in-place editing, local persistence, and a verified `phrases.json` export for JARVIS to import as its spoken vocabulary.

**Live app:** <https://sergioman570.github.io/jarvis-soundboard/>  
**Repository:** <https://github.com/sergioman570/jarvis-soundboard>

![JARVIS Soundboard](assets/social-preview.png)

## Open the board

No build step, no dependencies, no account.

- **Live:** open <https://sergioman570.github.io/jarvis-soundboard/> in Safari, Chrome, Edge, or Firefox. HTTPS also enables speech previews, the offline app shell, and installation where the browser offers it.
- **Local file:** open [`index.html`](index.html) directly.
- **Local server:** run `npm start` (or `python3 -m http.server 4173 --bind 127.0.0.1`) and open <http://localhost:4173/>.

Speech previews use the browser's `speechSynthesis` engine and the voices installed on your Mac. If the browser exposes no speech engine, the board says so plainly and keeps every other feature working. Serving over `http://localhost` or `https://` also enables the optional offline app shell; opening `index.html` directly still works offline.

![JARVIS Soundboard board](assets/app-preview.jpg)

## What is on the board

### The phrase library

- **160 curated lines**: 2 modes × 5 motion states × 8 phrase slots × 2 lines per slot.
- **Modes:** `NORMAL` and `EVIL` — NORMAL is precise, calm, and a little dry; EVIL keeps the precision and drops the warmth. Mode changes the hero core light from cyan to white.
- **Motion states:** Idle, Listening, Thinking, Speaking, and Working. Each state has its own animated reactor behaviour and a plain description of what the vocabulary is for.
- **Sections in every state and mode:** Greetings, Status reports, Alerts (Notice, Warning, Critical), Confirmations, Completions, and Honest errors.

| Section | Lines per state + mode | Lines per mode | Lines on the board |
| --- | ---: | ---: | ---: |
| Greetings | 2 | 10 | 20 |
| Status reports | 2 | 10 | 20 |
| Alerts · Notice | 2 | 10 | 20 |
| Alerts · Warning | 2 | 10 | 20 |
| Alerts · Critical | 2 | 10 | 20 |
| Confirmations | 2 | 10 | 20 |
| Completions | 2 | 10 | 20 |
| Honest errors | 2 | 10 | 20 |
| **Total** | **16** | **80** | **160** |

Every state and mode has all eight slots filled. Every error line names a specific failure and a next step; the board never falls back on a vague apology. The house-law guard rejects the banned three-word filler at add time, edit time, and import time. The check is built at runtime so the wording does not live in the source or the vocabulary.

### Editing and ownership

- **Edit in place:** every line is a live text field. Changes save automatically to this browser's `localStorage` under `jarvis-soundboard:v1`.
- **Commit behaviour:** `Enter` commits an edit; `Esc` restores the wording it had when you focused it; `Ctrl`/`Cmd` + `Enter` commits and previews the line; `Shift` + `Enter` inserts a line break that is normalized to a space when committed.
- **Empty-line guard:** leaving a line empty restores the previous wording with a specific notice instead of saving a silent blank.
- **Add a line:** each section and alert severity has its own inline composer. `Enter` adds the line and opens a fresh composer for the next one; `Esc` cancels. New lines are marked `SAM`. A live house-law warning appears before you submit a vague line, and identical lines in the same section are rejected.
- **Restore or delete:** edited factory lines show a **Restore** button for their original wording. Lines added by Sam or brought in by an import are marked `SAM` or `IMPORTED` and can be deleted.
- **Undo action:** deleting a line, importing a library, or restoring the factory library puts an **Undo** button in the toast for 12–14 seconds. Undoing a delete puts the line back at its original position with its original ID and origin, switches back to its mode and state if needed, and focuses it. Undoing an import or factory reset restores the board snapshot from before the action; any edits made during that toast window are replaced.
- **Restore factory library:** returns all 160 lines to factory wording after a confirmation dialog. Mode, motion state, voice, rate, and pitch preferences are kept.
- **Counts that keep up:** per-state counts, the board total, section counts, and the coverage chip update immediately after adds, deletes, edits, imports, and restores.

### Voice deck and previews

- **Every line has a Play button.** Clicking it speaks the line through `speechSynthesis`; clicking again or clicking **Stop** cancels. The now-playing strip shows the active line.
- **Preview the whole state:** the Play button beside **Search all lines** queues all lines in the selected state in section order (16 on a factory board), shows `QUEUE 2 / 16` in the now-playing strip, and stops when the state ends or when you click Stop / the queue button again.
- **Preview a whole section:** the small Play button beside each section heading (and each alert severity) queues every line in that slot, advances automatically, shows `QUEUE 2 / 5` in the now-playing strip, and stops when the section ends or when you click Stop / the queue button again.
- **Test voice:** the **Test voice** button previews the first line in the selected state so you can audition a voice without scrolling.
- **Voice selection:** English voices are grouped by language and sorted; a British English voice (Daniel, Oliver, Arthur, then other English voices) is preferred automatically when available. **Browser default** is always an option and is persisted like any other choice. The voice list comes from the browser and operating system.
- **Delivery controls:** Rate (`0.60×`–`1.30×`, default `0.94×`) and Pitch (`0.50`–`1.20`, default `0.82`) are saved with your other preferences.
- **Specific speech failures:** blocked audio, a missing voice, a missing language, no speech engine, a failed engine, a network-only voice, a busy audio device, missing audio hardware, and text-too-long each have their own message. Cancelled previews reset cleanly.
- **No speech engine?** Play buttons and the voice select disable with an honest note; everything else still works.

### Search, audit, and keyboard flow

- **Search palette:** `Cmd` + `K` (or `Ctrl` + `K`), or `/` when you are not typing, opens a cross-library search over both modes, all five states, all sections, and all 160 lines. An empty query shows the current state first. Results are ranked by text match, then context, and capped at 80 with a count of all matches.
- **Palette keys:** `↑`/`↓` move, `Home`/`End` jump, `Enter` opens the active result in the board, `Esc` closes. Each result also has a Play button that closes search, jumps to the line, and previews it immediately.
- **Motion-state tabs:** arrow keys, `Home`, and `End` move between states with a roving tab stop.
- **Library audit:** the coverage chip (`80/80` on a factory board) opens a dialog with four summary tiles, a per-mode/state table, line origins, empty-slot gaps, and house-law/limit checks. Deleting one line from a two-line slot leaves coverage at `80/80`; deleting the second line produces a visible `79/80` gap until the slot is refilled or the factory library is restored.
- **Quick guide:** the **Quick guide** button in the site footer opens an in-app walkthrough with the app icon picture, five operating steps, and the keyboard map.
- **No horizontal overflow** at phone width (`393px`), and all animation and smooth scrolling respect `prefers-reduced-motion`.

### Import, export, and reset

- **Download phrases.json:** builds the full vocabulary from the current board — including Sam's edits, additions, and imports — and hands a file named `phrases.json` to the browser for download.
- **Copy JSON:** copies the same payload to the clipboard so you can paste it into `phrases.json` yourself.
- **Import:** reads a `.json` file up to 2 MB and 5,000 lines. The file is validated completely before anything is replaced; after validation you see a confirmation with the file name and line count. Imported lines are marked `IMPORTED` and can be deleted individually or replaced by restoring the factory library.
- **Specific import errors:** validation names the exact path and index, for example `phrases.NORMAL.idle.greetings[2]` or `phrases.EVIL.working.alerts.critical`. Missing modes and states are errors; missing categories and alert levels become empty arrays; unknown keys and unknown alert levels are ignored. JSON syntax errors report the browser message with line and column when available.
- **Reset factory library:** guarded by a confirmation dialog; a toast tells you when the board already matches the factory library.

### Offline, privacy, and install metadata

- **Local-first:** no account, no telemetry, no analytics, and no third-party requests. The only stored data is the board payload in `localStorage` (`jarvis-soundboard:v1`).
- **Storage that cannot be written:** the board keeps working for the session and says so specifically; exporting `phrases.json` preserves your work until storage is available again.
- **PWA shell:** `manifest.webmanifest` and `sw.js` provide a standalone installable app shell with standard icons (`assets/icon-192.png`, `assets/icon-512.png`, `assets/app-icon.svg`), maskable icons (`assets/icon-maskable-192.png`, `assets/icon-maskable-512.png`), an Apple touch icon (`assets/apple-touch-icon.png`), and a 32 px favicon PNG. The service worker uses a network-first strategy with a cache fallback, so online visits get the latest files and offline visits still open the board. Registration is skipped on `file://`, where the app already opens without a network.
- **Install app:** Chromium browsers that offer installation raise an **Install app** button in the top bar. Safari and Firefox use their own Share / Install controls and keep the button hidden.
- **App artwork:** [`assets/social-preview.png`](assets/social-preview.png) (1200×630), [`assets/app-icon.png`](assets/app-icon.png) (512×512), [`assets/app-icon-128.png`](assets/app-icon-128.png) (README icon), and their editable SVG sources are included for the repository and social preview. The header of the board itself shows the app icon picture beside the wordmark.

## `phrases.json` export format

```json
{
  "format": "jarvis-soundboard/v1",
  "generatedAt": "2026-12-18T04:10:00.000Z",
  "modes": ["NORMAL", "EVIL"],
  "states": ["idle", "listening", "thinking", "speaking", "working"],
  "categories": ["greetings", "status", "alerts", "confirmations", "completions", "errors"],
  "alertLevels": ["notice", "warning", "critical"],
  "lineCount": 160,
  "phrases": {
    "NORMAL": {
      "idle": {
        "greetings": ["Standing by, Sam. All systems are quiet."],
        "status": ["No active tasks. Power draw is low and the board is clear."],
        "alerts": {
          "notice": ["A background process finished while you were away."],
          "warning": ["The last background scan took longer than expected."],
          "critical": ["The battery is below ten percent. Connect power now."]
        },
        "confirmations": ["Noted. I will stay on standby."],
        "completions": ["Standby checklist is complete. Everything is accounted for."],
        "errors": ["I cannot read the input device while the system is asleep."]
      }
    }
  }
}
```

The example is abbreviated; a real export always writes all five states under both modes with all eight slots.

### Shape for JARVIS

- `phrases[mode][state][category]` is an array of plain spoken strings for `greetings`, `status`, `confirmations`, `completions`, and `errors`.
- `phrases[mode][state].alerts.notice`, `.alerts.warning`, and `.alerts.critical` are arrays of plain spoken strings, lowest severity to highest.
- `mode` is `NORMAL` or `EVIL`; `state` is `idle`, `listening`, `thinking`, `speaking`, or `working`.
- `generatedAt` is an ISO 8601 timestamp; `lineCount` is the total number of spoken strings in the file.
- Text is already normalized to single spaces and trimmed; each line is 1–320 characters and passes house law.
- The app treats a missing category or alert level as an empty array, ignores unknown keys, and rejects a file whose `format` is not `jarvis-soundboard/v1`, whose modes/states are missing, or whose line values have the wrong type, are empty, are too long, or violate house law.

A minimal JARVIS-side importer:

```js
async function loadJarvisVocabulary(url) {
  const vocabulary = await (await fetch(url)).json();
  if (vocabulary.format !== "jarvis-soundboard/v1") {
    throw new Error("Unsupported vocabulary format: " + vocabulary.format);
  }
  return {
    generatedAt: vocabulary.generatedAt,
    lineCount: vocabulary.lineCount,
    lines: vocabulary.phrases
  };
}
```

The factory baseline is the [`phrases.json`](phrases.json) at the repository root. The app's **Download phrases.json** button always exports the current board, including local edits.

## Local persistence

The board saves one payload under `localStorage` key `jarvis-soundboard:v1`:

```json
{
  "version": 1,
  "savedAt": "2026-12-18T04:10:00.000Z",
  "library": {
    "NORMAL": {
      "idle": {
        "greetings": [
          {
            "id": "factory:NORMAL:idle:greetings:1",
            "text": "Standing by, Sam. All systems are quiet.",
            "origin": "factory"
          }
        ]
      }
    }
  },
  "ui": {
    "mode": "NORMAL",
    "state": "idle",
    "voiceURI": "voice-daniel",
    "rate": 0.94,
    "pitch": 0.82
  }
}
```

- `origin` is `factory`, `import`, or `sam`.
- Factory line IDs are stable (`factory:...`) so Restore can find the original wording; imported IDs use an `import:...` prefix; Sam's lines use `sam:...`.
- A corrupt or unsupported save falls back to the factory library and says exactly why in a toast. Saved edits that fail shape validation are replaced by the factory payload only after being validated as unreadable.
- If browser storage is full or blocked, export `phrases.json` before closing the tab.

## Keyboard and accessibility

| Where | Keys | Action |
| --- | --- | --- |
| Anywhere | `Cmd`/`Ctrl` + `K`, or `/` when not typing | Open the search palette |
| Search palette | `↑`, `↓`, `Home`, `End`, `Enter`, `Esc` | Move, jump, open the active result, close |
| Line editor | `Enter`, `Esc`, `Ctrl`/`Cmd` + `Enter`, `Shift` + `Enter` | Commit, revert, commit and preview, soft line break |
| Composer | `Enter`, `Esc`, `Shift` + `Enter` | Add and reopen a fresh composer, cancel, soft line break |
| State tabs | `↑`, `↓`, `←`, `→`, `Home`, `End` | Move between motion states |
| Dialogs | `Esc` | Close the confirm, search, or audit dialog |

The board uses semantic tabs, a skip link, labelled controls, `aria-pressed` on playback and queue buttons, live regions for toasts and queue/preview state, visible focus rings, and reduced-motion fallbacks. The contrast palette is limited to the brand colours: navy `#0A1628`, panel `#112240`, cyan `#00CFFF`, and white `#F4F8FF` (plus alpha variants).

## Project layout

```text
.
├── index.html                  # App shell and dialogs
├── styles.css                  # Brand tokens, reactor motion, responsive layout
├── app.js                      # Editing, speech, search, audit, import/export, PWA registration
├── core.js                     # Pure validation, library, export, and audit rules
├── data.js                     # Generated browser copy of phrases.json
├── phrases.json                # Canonical factory vocabulary
├── favicon.svg                # Browser icon
├── manifest.webmanifest        # Install metadata
├── sw.js                       # Optional offline shell (network-first)
├── scripts/build-data.mjs      # Regenerates data.js from phrases.json
├── tests/verify.cjs            # Zero-dependency verification suite
├── .github/workflows/verify.yml # CI: rebuild check + tests
└── assets/
    ├── app-icon.svg / .png / -128.png
    ├── icon-192.png / icon-512.png
    ├── icon-maskable.svg / -192.png / -512.png
    ├── apple-touch-icon.png
    ├── favicon-32.png
    ├── app-preview.jpg
    └── social-preview.svg / .png
```

## Development

```bash
npm test             # 20 checks: schema, counts, house law, edits, import/export, audit, PWA assets, docs
npm run build:data   # Regenerate data.js from phrases.json
npm start            # Serve the board at http://localhost:4173/
```

No npm dependencies are installed or required. CI runs the data rebuild check and the same test suite on every push and pull request.

### How it was checked

- Every rule in `core.js` is covered by `tests/verify.cjs`: 160-line inventory, uniqueness, factory/import/edit/delete/restore paths, exact validation errors, working-state validation, gap detection, house-law scanning of every text file, and asset/manifest/shell checks.
- The interactive flows were exercised in the desktop and phone browser views: mode and state switching, search and jump, in-place edit and persistence across reload, add and delete, restore and factory reset dialogs, copy and download payloads, import confirmation and rejection, audit empty-slot detection, and the speech-disabled fallback.
- Speech playback, queue playback, cancel, error handling, voice selection, rate/pitch persistence, and **Test voice** were exercised against a local `speechSynthesis` test harness. The shipped app has no mock and uses the browser's real engine.

## Limits and deliberate choices

- Speech voices belong to the browser and operating system; availability and quality vary by device. Very old browsers without `speechSynthesis` get the disabled voice deck and a plain note.
- Local storage is per browser profile. There is no server-side sync and no account; export `phrases.json` to move the vocabulary between browsers or give it to JARVIS.
- Import replaces the board rather than merging it. The confirmation states the line count and that local edits will be replaced; export first if you want a copy.
- The PWA offline cache requires `http://` or `https://`; direct `file://` use is already offline and works without registration.
- Motion-state and mode keys are an internal vocabulary convention; JARVIS should map its own runtime states onto `idle`, `listening`, `thinking`, `speaking`, and `working` when importing.
- Lines are literal spoken strings without placeholders. If JARVIS needs runtime values, add complete variants or extend the import layer; the board keeps every line as plain text ready for speech.

Repository: <https://github.com/sergioman570/jarvis-soundboard>
