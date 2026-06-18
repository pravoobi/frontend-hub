# frontend-hub

A static, single-page-per-topic reference for **JavaScript fundamentals, OOP, advanced JS, ECMAScript features, React, Redux**, plus an interview problem bank with a sandboxed code playground. No build step — pure HTML/CSS/JS hosted on GitHub Pages.

**Live site:** https://pravoobi.github.io/frontend-hub/

## Tracks

| # | Track | Page |
|---|---|---|
| 01 | Fundamentals — execution context, hoisting, scope/closures, `this`, coercion, event loop | [`pages/fundamentals.html`](./pages/fundamentals.html) |
| 02 | Object-oriented JS — prototypes, classes, composition | [`pages/oop.html`](./pages/oop.html) |
| 03 | Advanced JS — promises, generators, functional, modules | [`pages/advanced.html`](./pages/advanced.html) |
| 04 | ECMAScript features — ES2015 → ES2025 | [`pages/ecmascript.html`](./pages/ecmascript.html) |
| 05 | React — components, hooks, effects, memo, context, Fiber | [`pages/react.html`](./pages/react.html) |
| 06 | Redux — principles, classic store, RTK, async thunks, React-Redux | [`pages/redux.html`](./pages/redux.html) |
| 07 | Playground — sandboxed JS + React/JSX editor | [`pages/playground.html`](./pages/playground.html) |
| 08 | Interview prep — 99 problems with clickable starters | [`pages/interview.html`](./pages/interview.html) |
| — | Namaste JavaScript digest — 25-episode companion | [`pages/namaste.html`](./pages/namaste.html) |

## Features

- **Sandboxed playground** with two modes (JS / React JSX) — runs in an iframe, captures `console.*` and errors, persists code per language
- **99 interview problems** across machine coding, React, UI, JS polyfills and DSA — every card is clickable and loads a scaffold straight into the playground
- **Interactive visualizers** on the Fundamentals page — event loop, closure scope chain, `this`-binding flowchart, hoisting two-phase, prototype chain
- **localStorage persistence** — theme, sidebar collapse state, problem completion, playground code (per language)
- **No backend, no build** — open `index.html` in a browser, or visit the deployed site

## Project layout

```
.
├── index.html              landing page (hero + 9 track cards)
├── pages/                  one HTML per track
├── assets/
│   ├── styles.css          all CSS
│   ├── data.js             NAV, PROBLEMS, ROUNDS, VIDEOS, NAMASTE_EPISODES
│   ├── app.js              sidebar, theme, codeblock chrome, video modal, problem bank
│   ├── visualizers.js      hero terminal, closure, this-binding, event-loop
│   ├── playground.js       sandboxed runner (JS + React/JSX)
│   └── starters.js         37 per-problem scaffolds + generic fallback
└── namaste-javascript-notes.pdf
```

## Adding a track

1. Copy any file from `pages/` as a template
2. Add a group to `NAV` in `assets/data.js` with the page path and section anchors
3. Drop a card in `index.html`'s `.trackgrid`

## Adding a problem

Append to the `PROBLEMS` array in `assets/data.js`. Optionally add a `STARTERS[key] = { lang, code }` entry in `assets/starters.js` for a tailored scaffold — otherwise the generic skeleton is used.

## License

MIT
