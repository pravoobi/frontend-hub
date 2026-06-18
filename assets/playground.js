/* Two-mode playground — plain JS or React/JSX. No-ops if #pgEdit isn't on the page. */

document.addEventListener("DOMContentLoaded", () => {
  const edit = document.querySelector("#pgEdit");
  if (!edit) return;
  const runBtn = document.querySelector("#pgRun");
  const resetBtn = document.querySelector("#pgReset");
  const clearBtn = document.querySelector("#pgClear");
  const fullBtn = document.querySelector("#pgFull");
  const exSel = document.querySelector("#pgExamples");
  const langSel = document.querySelector("#pgLang");
  const fnameEl = document.querySelector("#pgFname");
  const previewWrap = document.querySelector("#pgPreviewWrap");
  const consoleArea = document.querySelector("#pgConsole");
  const playgroundEl = document.querySelector(".playground");

  const STARTER_JS = `// Welcome to the JS playground! Press Run ▸ (or Ctrl/Cmd + Enter).
console.log("hello from the playground");

const nums = [1, 2, 3, 4, 5];
const doubled = nums.map(n => n * 2);
console.log("doubled:", doubled);

// Event-loop classic — micro before macro:
console.log("start");
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("end");
`;

  const STARTER_REACT = `// React mode — write a component named App and it auto-mounts to #root.
// Hooks (useState, useEffect, ...) are pre-imported. JSX is transpiled by Babel.

function App() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h2>React is alive 🎉</h2>
      <p>Counter: <b>{count}</b></p>
      <button onClick={() => setCount(c => c + 1)}>+1</button>
      <button onClick={() => setCount(0)} style={{ marginLeft: 8 }}>reset</button>
    </div>
  );
}
`;

  const EXAMPLES_JS = [
    { label: "Hello world", code: STARTER_JS },
    { label: "Closure counter", code:
`function counter(){
  let n = 0;
  return { inc: () => ++n, get: () => n };
}
const c = counter();
c.inc(); c.inc(); c.inc();
console.log("count:", c.get());          // 3
console.log("private?", typeof c.n);     // undefined
` },
    { label: "Event-loop order", code:
`console.log("1 — sync");
setTimeout(() => console.log("4 — timeout (macrotask)"), 0);
Promise.resolve().then(() => console.log("3 — promise (microtask)"));
console.log("2 — sync");
` },
    { label: "Prototype chain walk", code:
`function Dog(name){ this.name = name; }
Dog.prototype.bark = function(){ return this.name + ": woof"; };
const rex = new Dog("Rex");
console.log(rex.bark());
console.log("own?", rex.hasOwnProperty("name"), rex.hasOwnProperty("bark"));
console.log("proto === Dog.prototype:", Object.getPrototypeOf(rex) === Dog.prototype);
` },
    { label: "Promise.all polyfill", code:
`function promiseAll(promises){
  return new Promise((resolve, reject) => {
    const out = []; let done = 0;
    if (promises.length === 0) return resolve(out);
    promises.forEach((p, i) => {
      Promise.resolve(p).then(v => {
        out[i] = v;
        if (++done === promises.length) resolve(out);
      }, reject);
    });
  });
}
promiseAll([1, Promise.resolve(2), 3]).then(r => console.log("got:", r));
` },
    { label: "debounce in action", code:
`function debounce(fn, wait){
  let t;
  return function(...args){
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
}
const log = debounce((x) => console.log("ran with", x), 200);
log(1); log(2); log(3);
` },
    { label: "ES2025 — iterator helpers", code:
`const r = [1,2,3,4,5,6,7,8].values().filter(x => x % 2 === 0).take(2).toArray();
console.log(r);

const a = new Set([1,2,3,4]);
const b = new Set([3,4,5,6]);
console.log("union", [...a.union(b)]);
console.log("intersect", [...a.intersection(b)]);
` },
  ];

  const EXAMPLES_REACT = [
    { label: "Counter (useState)", code: STARTER_REACT },
    { label: "Todo list with reducer", code:
`function reducer(state, action) {
  switch (action.type) {
    case "add":    return [...state, { id: Date.now(), text: action.text, done: false }];
    case "toggle": return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t);
    case "remove": return state.filter(t => t.id !== action.id);
    default: return state;
  }
}
function App() {
  const [todos, dispatch] = useReducer(reducer, [
    { id: 1, text: "Try React mode", done: true },
    { id: 2, text: "Write a todo app", done: false },
  ]);
  const [text, setText] = useState("");
  return (
    <div style={{ fontFamily: "system-ui", padding: 16, maxWidth: 420 }}>
      <h3>Todos</h3>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) { dispatch({ type: "add", text }); setText(""); }
      }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a todo" />
        <button type="submit">add</button>
      </form>
      <ul style={{ paddingLeft: 18 }}>
        {todos.map(t => (
          <li key={t.id}>
            <label style={{ textDecoration: t.done ? "line-through" : "none" }}>
              <input type="checkbox" checked={t.done}
                     onChange={() => dispatch({ type: "toggle", id: t.id })} /> {t.text}
            </label>
            <button onClick={() => dispatch({ type: "remove", id: t.id })} style={{ marginLeft: 8 }}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
` },
    { label: "useEffect — clock with cleanup", code:
`function App() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div style={{ fontFamily: "system-ui", padding: 16, textAlign: "center" }}>
      <h2 style={{ fontVariantNumeric: "tabular-nums" }}>{now.toLocaleTimeString()}</h2>
      <p>Open the React DevTools — note the effect runs once.</p>
    </div>
  );
}
` },
    { label: "Custom hook — useToggle", code:
`function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn(v => !v), []);
  return [on, toggle];
}
function App() {
  const [dark, toggle] = useToggle(false);
  const style = {
    fontFamily: "system-ui", padding: 24,
    background: dark ? "#0e0d12" : "#fff", color: dark ? "#f3f1ea" : "#17161a",
    minHeight: "100%",
  };
  return (
    <div style={style}>
      <h3>Custom hook — useToggle</h3>
      <button onClick={toggle}>{dark ? "light mode" : "dark mode"}</button>
    </div>
  );
}
` },
    { label: "Controlled form", code:
`function App() {
  const [form, setForm] = useState({ name: "", email: "", role: "dev" });
  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); console.log("submitted:", form); }}
          style={{ fontFamily: "system-ui", padding: 16, display: "grid", gap: 8, maxWidth: 320 }}>
      <label>Name <input value={form.name} onChange={update("name")} /></label>
      <label>Email <input type="email" value={form.email} onChange={update("email")} /></label>
      <label>Role
        <select value={form.role} onChange={update("role")}>
          <option value="dev">developer</option>
          <option value="pm">product</option>
          <option value="design">design</option>
        </select>
      </label>
      <button type="submit">submit (logs to console)</button>
      <pre style={{ background:"#f5f3ec", padding:8, borderRadius:6 }}>{JSON.stringify(form, null, 2)}</pre>
    </form>
  );
}
` },
    { label: "Star rating (machine coding)", code:
`function Stars({ value, onChange, max = 5 }) {
  const [hover, setHover] = useState(0);
  const lit = hover || value;
  return (
    <div role="radiogroup" aria-label="rating" style={{ fontSize: 28, cursor: "pointer" }}>
      {Array.from({ length: max }, (_, i) => i + 1).map(n => (
        <span key={n}
              role="radio" aria-checked={value === n}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onClick={() => onChange(n)}>
          {n <= lit ? "★" : "☆"}
        </span>
      ))}
    </div>
  );
}
function App() {
  const [rating, setRating] = useState(3);
  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h3>Rate this</h3>
      <Stars value={rating} onChange={setRating} />
      <p>Current: <b>{rating}</b> / 5</p>
    </div>
  );
}
` },
    { label: "Redux-style store (useReducer + Context)", code:
`const StoreCtx = createContext(null);
function reducer(state, action) {
  switch (action.type) {
    case "counter/inc": return { ...state, count: state.count + 1 };
    case "counter/add": return { ...state, count: state.count + action.payload };
    case "user/setName": return { ...state, name: action.payload };
    default: return state;
  }
}
function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { count: 0, name: "Ada" });
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
const useSelector = (sel) => sel(useContext(StoreCtx).state);
const useDispatch = () => useContext(StoreCtx).dispatch;

function Counter() {
  const count = useSelector(s => s.count);
  const dispatch = useDispatch();
  return (
    <div style={{ marginBottom: 12 }}>
      <h3>Count: {count}</h3>
      <button onClick={() => dispatch({ type: "counter/inc" })}>+1</button>
      <button onClick={() => dispatch({ type: "counter/add", payload: 5 })}
              style={{ marginLeft: 8 }}>+5</button>
    </div>
  );
}
function NameEditor() {
  const name = useSelector(s => s.name);
  const dispatch = useDispatch();
  return (
    <div>
      <h3>Name: {name}</h3>
      <input value={name}
             onChange={(e) => dispatch({ type: "user/setName", payload: e.target.value })} />
    </div>
  );
}
function App() {
  return (
    <StoreProvider>
      <div style={{ fontFamily: "system-ui", padding: 16 }}>
        <Counter />
        <NameEditor />
      </div>
    </StoreProvider>
  );
}
` },
  ];

  /* ---------- state ---------- */
  // Migrate any pre-React-mode user code into play:code:js.
  const legacy = Store.get("play:code", null);
  if (legacy && !Store.get("play:code:js", null)) {
    Store.set("play:code:js", legacy);
    Store.del("play:code");
  }

  let currentLang = Store.get("play:lang", "js");
  if (currentLang !== "js" && currentLang !== "react") currentLang = "js";
  langSel.value = currentLang;

  function starterFor(lang){ return lang === "react" ? STARTER_REACT : STARTER_JS; }
  function examplesFor(lang){ return lang === "react" ? EXAMPLES_REACT : EXAMPLES_JS; }
  function fnameFor(lang){ return lang === "react" ? "App.jsx" : "playground.js"; }

  function populateExamples(){
    while (exSel.options.length > 1) exSel.remove(1);
    examplesFor(currentLang).forEach((ex, i) => {
      const opt = document.createElement("option");
      opt.value = String(i); opt.textContent = ex.label;
      exSel.appendChild(opt);
    });
  }

  function applyMode(){
    edit.value = Store.get("play:code:" + currentLang, starterFor(currentLang));
    fnameEl.textContent = fnameFor(currentLang);
    populateExamples();
    previewWrap.classList.remove("on");
    previewWrap.innerHTML = "";
    consoleArea.innerHTML = '<div class="placeholder">› ' + (currentLang === "react" ? "React (JSX)" : "JS") + ' mode — press Run ▸.</div>';
  }
  applyMode();

  // Pick up snippets sent from any "Try ▸" or problem-card click on other pages.
  const incoming = Store.get("play:incoming", null);
  if (incoming && incoming.code) {
    // Honour explicit lang from the handoff; fall back to a heuristic.
    let want = incoming.lang;
    if (want !== "js" && want !== "react") {
      want = /<[A-Z]\w*[\s/>]|<\/?[a-z]+\s*[^>]*>|\buseState\b|\buseEffect\b/.test(incoming.code) ? "react" : "js";
    }
    if (want !== currentLang) {
      currentLang = want; langSel.value = want; Store.set("play:lang", want);
      applyMode();
    }
    edit.value = incoming.code;
    Store.set("play:code:" + currentLang, incoming.code);
    consoleArea.innerHTML = `<div class="placeholder">› loaded <b>${escapeForOut(incoming.fname || "snippet")}</b> — press Run ▸ (or Ctrl+Enter).</div>`;
    Store.del("play:incoming");
  }

  langSel.addEventListener("change", () => {
    Store.set("play:code:" + currentLang, edit.value);
    currentLang = langSel.value;
    Store.set("play:lang", currentLang);
    applyMode();
  });

  let saveT;
  edit.addEventListener("input", () => {
    clearTimeout(saveT);
    saveT = setTimeout(() => Store.set("play:code:" + currentLang, edit.value), 250);
  });
  edit.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const s = edit.selectionStart, end = edit.selectionEnd;
      edit.value = edit.value.slice(0, s) + "  " + edit.value.slice(end);
      edit.selectionStart = edit.selectionEnd = s + 2;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); }
  });

  /* ---------- console ---------- */
  function escapeForOut(s){
    return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function render(rows){
    if (!rows.length) {
      consoleArea.innerHTML = '<div class="placeholder">› (no console output)</div>';
      return;
    }
    consoleArea.innerHTML = rows.map(r => `<div class="row ${r.lvl}">${escapeForOut(r.msg)}</div>`).join("");
    consoleArea.scrollTop = consoleArea.scrollHeight;
  }

  /* ---------- iframe builders ---------- */
  function bootstrap(channel){
    return `(function(){
      var rows = [];
      function fmt(v){
        if (v && v.$$typeof) return "<ReactElement>";
        if (v instanceof Error) return v.stack || (v.name + ": " + v.message);
        if (typeof v === "function") return (v.toString().split("\\n")[0] || "function") + " ...";
        if (typeof v === "object" && v !== null){
          try { return JSON.stringify(v, null, 2); } catch { return String(v); }
        }
        return v === undefined ? "undefined" : String(v);
      }
      function push(lvl, args){
        rows.push({ lvl: lvl, msg: Array.prototype.map.call(args, fmt).join(" ") });
        parent.postMessage({ ch: ${JSON.stringify(channel)}, rows: rows }, "*");
      }
      console.log = function(){ push("log", arguments); };
      console.info = function(){ push("info", arguments); };
      console.warn = function(){ push("warn", arguments); };
      console.error = function(){ push("error", arguments); };
      window.onerror = function(msg, src, ln, col, err){
        push("error", [err ? (err.stack || err.message) : msg]);
      };
      window.addEventListener("unhandledrejection", function(e){
        push("error", ["Unhandled rejection: " + (e.reason && (e.reason.stack || e.reason.message) || String(e.reason))]);
      });
    })();`;
  }

  function buildJsHtml(code, channel){
    const safe = code.replace(/<\/script>/gi, "<\\/script>");
    return `<!doctype html><html><body><script>
${bootstrap(channel)}
try { (function(){
${safe}
})(); } catch(e){ console.error(e && (e.stack || e.message) || String(e)); }
<\/script></body></html>`;
  }

  function buildReactHtml(code, channel){
    const safe = code.replace(/<\/script>/gi, "<\\/script>");
    return `<!doctype html><html><head><meta charset="utf-8"/>
<style>
  html,body{margin:0;background:#fff;color:#17161a;font-family:system-ui,sans-serif}
  .pg-loading{font-family:system-ui;padding:14px;color:#6E6B66;font-size:13px}
</style>
</head><body>
<div id="root"><div class="pg-loading">⏳ loading React + Babel from CDN…</div></div>
<script>${bootstrap(channel)}<\/script>
<script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"><\/script>
<script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"><\/script>
<script src="https://unpkg.com/@babel/standalone@7/babel.min.js"><\/script>
<script type="text/babel" data-presets="react,env">
try {
  const { useState, useEffect, useRef, useMemo, useCallback, useReducer, useContext,
          createContext, Fragment, Suspense, lazy, memo, createElement } = React;
${safe}
  if (typeof App !== "undefined") {
    const node = document.getElementById("root");
    node.innerHTML = "";
    ReactDOM.createRoot(node).render(<App />);
  } else {
    document.getElementById("root").innerHTML =
      '<div class="pg-loading">Define a component named <b>App</b> to mount it here.</div>';
  }
} catch (e) {
  console.error(e && (e.stack || e.message) || String(e));
  document.getElementById("root").innerHTML =
    '<pre style="font-family:monospace;color:#a8330f;padding:14px;white-space:pre-wrap;margin:0">' +
    (e && (e.stack || e.message) || String(e)).replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c])) +
    '</pre>';
}
<\/script>
</body></html>`;
  }

  /* ---------- run ---------- */
  let pendingId = 0;
  let currentFrame = null;
  function run(){
    const code = edit.value;
    consoleArea.innerHTML = '<div class="placeholder">› running…</div>';
    const myId = ++pendingId;
    const channel = "pg_" + myId;
    const isReact = currentLang === "react";

    if (currentFrame && currentFrame.parentNode) currentFrame.parentNode.removeChild(currentFrame);
    previewWrap.innerHTML = "";

    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");

    if (isReact) {
      previewWrap.classList.add("on");
      frame.style.width = "100%"; frame.style.height = "100%";
      previewWrap.appendChild(frame);
    } else {
      previewWrap.classList.remove("on");
      frame.style.display = "none";
      document.body.appendChild(frame);
    }
    currentFrame = frame;
    frame.srcdoc = isReact ? buildReactHtml(code, channel) : buildJsHtml(code, channel);

    function onMsg(e){
      const d = e.data; if (!d || d.ch !== channel) return;
      if (myId !== pendingId) return;
      render(d.rows);
    }
    window.addEventListener("message", onMsg);

    setTimeout(() => {
      window.removeEventListener("message", onMsg);
      if (!isReact && currentFrame === frame && document.body.contains(frame)) {
        frame.remove(); currentFrame = null;
      }
    }, isReact ? 60000 : 12000);
  }

  runBtn.addEventListener("click", run);
  clearBtn.addEventListener("click", () => {
    consoleArea.innerHTML = '<div class="placeholder">› cleared.</div>';
  });

  /* ---------- full-screen toggle ---------- */
  function setFull(on){
    playgroundEl.classList.toggle("full", on);
    document.body.classList.toggle("pg-full", on);
    if (fullBtn) fullBtn.textContent = on ? "Collapse ⛯" : "Expand ⛶";
    if (on) edit.focus();
  }
  if (fullBtn) fullBtn.addEventListener("click", () => setFull(!playgroundEl.classList.contains("full")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && playgroundEl.classList.contains("full")) setFull(false);
  });
  resetBtn.addEventListener("click", () => {
    if (!confirm("Reset to the default " + (currentLang === "react" ? "React" : "JS") + " starter?")) return;
    const s = starterFor(currentLang);
    edit.value = s; Store.set("play:code:" + currentLang, s);
  });
  exSel.addEventListener("change", () => {
    const idx = exSel.value;
    if (idx === "") return;
    const ex = examplesFor(currentLang)[Number(idx)];
    if (!ex) return;
    edit.value = ex.code;
    Store.set("play:code:" + currentLang, ex.code);
    exSel.value = "";
    consoleArea.innerHTML = '<div class="placeholder">› example loaded — press Run ▸.</div>';
  });

  // Public hook for in-page "Try ▸" buttons / problem-card clicks when already
  // on the playground page. `lang` may be "js" | "react"; if omitted, we sniff.
  window.__loadIntoPlayground = function(code, fname, lang){
    let want = lang;
    if (want !== "js" && want !== "react") {
      want = /<[A-Z]\w*[\s/>]|<\/?[a-z]+\s*[^>]*>|\buseState\b|\buseEffect\b/.test(code) ? "react" : "js";
    }
    if (want !== currentLang) {
      Store.set("play:code:" + currentLang, edit.value);
      currentLang = want; langSel.value = want; Store.set("play:lang", want);
      applyMode();
    }
    edit.value = code;
    Store.set("play:code:" + currentLang, code);
    consoleArea.innerHTML = `<div class="placeholder">› loaded <b>${escapeForOut(fname || "snippet")}</b> — press Run ▸ (or Ctrl+Enter).</div>`;
    edit.focus();
  };
});
