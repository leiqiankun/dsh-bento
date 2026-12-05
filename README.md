# dsh-bento

**English** · [简体中文](README.zh-CN.md)

[![license](https://img.shields.io/badge/license-MIT-4c6ef5.svg)](#license)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.1-4c6ef5.svg)](#compatibility)
[![platform](https://img.shields.io/badge/platform-web-4c6ef5.svg)](#)

A "bento box" panel for the DeepSeek Harness (DSH) Web GUI: it puts the current DSH runtime status, usage figures, a to-do list and a focus timer on one page — see how much you spent today and which model you are on, write down what is next, then start a pomodoro and get to work.

![dsh-bento](docs/preview.png)

## Features

### To-do

- One input line: type, press <kbd>Enter</kbd>, done. Press <kbd>Esc</kbd> to clear the box.
- A filter row above the list: **All / A / B / C / D**. Click a quadrant to see only those tasks; click **All** to bring everything back.
- Each quadrant has its own colour — **A** urgent & important, **B** important not urgent, **C** urgent not important, **D** neither — and the group headings wear it.
- With **All** selected a new task lands in **A**; with a quadrant selected it lands in that one.
- The list is grouped and sorted A → B → C → D, and inside a group in the order you typed them, oldest first.
- Click the letter badge on a task to cycle its quadrant; the list re-sorts itself.
- Tick a task off with its circle; completed tasks stay until you clear them.
- Hover a task to reveal the delete button — it stays out of the way otherwise.
- The header shows how many tasks are still open, and an empty state explains what to do when the list is fresh.
- Stored in `localStorage`, so it survives a refresh and a restart. Tasks written before quadrants existed are treated as **A**.

### DSH status

| Card | Content | Source |
|---|---|---|
| Tokens today | Total input / output tokens | `/api/dsh-usage/overview` |
| Cost today | Spend for the day and number of calls | Same |
| Cache hits | Tokens served from the prompt cache | Same |
| Balance | DeepSeek account balance | Same (`providers[].balance`) |
| Last 7 days | Bar chart, today highlighted, manual refresh | Same (`usage.days`) |
| System status | Current model, provider, skin, API health, date | Same + `/api/skin-center/v2/active` |

- Refreshes every 60 seconds; a failing endpoint shows "unavailable" instead of going blank.
- Every request is same-origin and read-only — a failure just degrades the card, it never blocks the panel from opening.
- Dates and figures follow the interface language, so `177.4万` becomes `1.77M` in English.

### Pomodoro

- 25-minute focus / 5-minute break with a ring progress indicator.
- Start / pause / reset / skip, plus a completed-round counter.
- A short chime when a round ends, with a "focus done, take 5" prompt.
- State lives in `localStorage`: refresh or navigate away and it is still there.

### Notes

- Autosaves to the local browser, with a character count and one-click clear.

### Language

- The panel follows your system language: on first load it picks one of **Chinese / English / Japanese** from `navigator.languages`, and falls back to English.
- It also honours the DSH host locale when one is configured, and switches live — no reload needed.
- Dates, numbers (`万` / `億` vs. `K` / `M`) and every label are translated, not just the headings.

### Appearance

- Uses DSH theme variables only (`--dsw-alias-*`), so light, dark and third-party skins all work.
- The sidebar icon is hand-drawn SVG and follows the selected state.

### Arrange it your way

Hover any card and two small buttons appear in its top-right corner: a handle to drag it and a cross to put it away.

![Rearranging the board](docs/preview-layout.png)

- Drag a card and drop it anywhere on the grid (a blue line shows where it will land) — the to-do list, the timer, the notes, the chart and the status card can all change places, and the four number cards can be dragged among themselves too.
- Cards keep their size: the number cards stay narrow, the rest stay wide, so nothing has to reflow into a different shape. Cards that end up sharing a row are stretched to the same height, so the row always has a clean bottom edge.
- Put a card away with the cross and it leaves the board; a small line at the bottom says **1 card hidden** and offers a chip to bring it back.
- The arrangement is saved in `localStorage`, so it is the same next time you open the panel. The panel title and date stay fixed at the top.

## Installation

### 1. From a local directory (development or personal use)

```sh
dsh plugin --profile <profile> add /path/to/dsh-bento
```

Or pick the directory under **Settings → Plugins → Add plugin** in the GUI.

### 2. From GitHub

```sh
dsh plugin --profile <profile> add github:leiqiankun/dsh-bento
```

### 3. From npm (once published)

```sh
dsh plugin --profile <profile> add dsh-bento
```

The host has to be restarted afterwards: for the CLI, start `dsh web` again; on the desktop app, quit the whole application and reopen it. Reloading the page is not enough — plugin packages are resolved at startup. After the restart, **Bento** shows up in the left sidebar, below *Task Board*.

## Data and privacy

The plugin does exactly two things:

1. Sends read-only requests to same-origin endpoints: `/api/dsh-usage/overview`, `/api/skin-center/v2/active`.
2. Stores four local preferences in the browser's `localStorage`: `dsh-bento:todos`, `dsh-bento:pomodoro`, `dsh-bento:note`, `dsh-bento:layout` (data under the older `dsh-dashboard:*` keys is read in automatically on first load).

No telemetry, no external network requests, no credentials read, nothing written to the DSH home directory.

## Compatibility

| Item | Requirement |
|---|---|
| DSH | `>=0.2.2-rc.1` |
| Platform | Web (`dsh.client.platform = "web"`) |
| Host half | None (empty `apply()`, rendering is entirely client-side) |
| Dependencies | React 18 only (provided by the DSH browser runtime) |

## Project layout

```
.
├── package.json           # manifest and dsh declarations (bundle patch + client)
├── cordis.patch.yml       # inserts one line to mount the package
├── index.js               # host half (empty)
├── client.js              # browser half: sidebar row + panel page
├── locale/{zh,en}.json    # title and description in the plugin list
├── icon.svg               # plugin icon
└── docs/
    ├── DETAIL.md          # plugin detail page document
    ├── preview.png        # screenshot
    └── preview-layout.png # screenshot: rearranging the cards
```

## Development

There is no build step: `client.js` is the final artifact. It registers itself through `window.__ModuleLoader__.load({ id, factory })` and pulls React from DSH's browser module table via `require('react')`.

```sh
node --check client.js
node --check index.js
```

With a local link install, editing `client.js` and reloading the page is enough — no reinstall needed.

## License

[MIT](LICENSE)
