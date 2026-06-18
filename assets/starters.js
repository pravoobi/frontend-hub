/* Per-problem starter scaffolds for the playground.
   Each entry: { lang: "js"|"react", code: "..." }.
   Problems without an explicit starter fall back to defaultStarter() below. */

const STARTERS = {

  /* ================================================================
     JS round — polyfills, utilities, patterns
     ================================================================ */

  "j-promise-all": { lang: "js", code:
`// Implement Promise.all
// Resolves with array of values (in order) when ALL settle.
// Rejects on the FIRST rejection.

function promiseAll(promises) {
  // TODO
}

// Tests
promiseAll([1, Promise.resolve(2), 3])
  .then(r => console.log("ok:", r))            // [1, 2, 3]
  .catch(e => console.error("fail:", e));

promiseAll([1, Promise.reject(new Error("boom")), Promise.resolve(3)])
  .then(r => console.log("ok:", r))
  .catch(e => console.error("rejected:", e.message)); // "boom"
` },

  "j-promise-as": { lang: "js", code:
`// Implement Promise.allSettled
// Waits for all to settle; returns [{status, value | reason}, ...].

function promiseAllSettled(promises) {
  // TODO
}

promiseAllSettled([1, Promise.reject(new Error("x")), Promise.resolve(2)])
  .then(rows => console.log(rows));
// expected:
// [ { status: "fulfilled", value: 1 },
//   { status: "rejected",  reason: Error("x") },
//   { status: "fulfilled", value: 2 } ]
` },

  "j-promise-race": { lang: "js", code:
`// Implement Promise.race and Promise.any.
//  race: settles with the first to settle (fulfilled OR rejected).
//  any:  settles with the first to FULFILL; if all reject, throws AggregateError.

function promiseRace(promises) {
  // TODO
}

function promiseAny(promises) {
  // TODO
}

// Tests
promiseRace([
  new Promise(r => setTimeout(() => r("a"), 100)),
  new Promise(r => setTimeout(() => r("b"), 50)),
]).then(v => console.log("race:", v));   // "b"

promiseAny([
  Promise.reject("x"),
  Promise.resolve("y"),
  Promise.resolve("z"),
]).then(v => console.log("any:", v));    // "y"
` },

  "j-debounce": { lang: "js", code:
`// Implement debounce and throttle.
//  debounce — fires once after \`wait\` ms of silence.
//  throttle — fires at most once per \`wait\` ms.

function debounce(fn, wait) {
  // TODO
}

function throttle(fn, wait) {
  // TODO
}

// Test debounce — only the last call should print
const d = debounce(x => console.log("d:", x), 200);
d(1); d(2); d(3);
// expected: "d: 3" after ~200ms

// Test throttle — first call fires, mid calls are dropped
const t = throttle(x => console.log("t:", x), 100);
let i = 0;
const id = setInterval(() => { t(++i); if (i >= 6) clearInterval(id); }, 30);
// expected: "t: 1", then ~every 100ms after.
` },

  "j-deepclone": { lang: "js", code:
`// Implement deepClone.
// Handle: nested objects/arrays, Date, Map/Set, circular references.

function deepClone(value, seen = new WeakMap()) {
  // TODO
}

// Tests
const orig = { a: 1, b: [1, 2, { c: 3 }], d: new Date() };
orig.self = orig;  // cycle

const copy = deepClone(orig);
copy.b[2].c = 999;

console.log("orig still 3?", orig.b[2].c === 3);
console.log("copy is 999?",   copy.b[2].c === 999);
console.log("cycle kept?",    copy.self === copy);
console.log("Date kept?",     copy.d instanceof Date);
` },

  "j-map": { lang: "js", code:
`// Polyfill Array.prototype.map and Array.prototype.filter.
// Spec hint: skip holes (\`in\` check), pass (element, index, array) to callback.

Array.prototype.myMap = function(fn, thisArg) {
  // TODO
};

Array.prototype.myFilter = function(fn, thisArg) {
  // TODO
};

console.log([1, 2, 3].myMap(x => x * 2));       // [2, 4, 6]
console.log([1, 2, 3, 4].myFilter(x => x % 2)); // [1, 3]

const sparse = [1, , 3];        // hole at index 1
console.log(sparse.myMap(x => x * 10));        // [10, <1 empty>, 30]
` },

  "j-bind": { lang: "js", code:
`// Polyfill Function.prototype.bind.
// Should:
//  - return a new function with \`this\` pre-bound
//  - support partial args
//  - still work when called with \`new\`

Function.prototype.myBind = function(ctx, ...preset) {
  // TODO
};

function greet(greeting, name) {
  return greeting + ", " + name + " — this=" + JSON.stringify(this);
}

const helloAda = greet.myBind({ id: 1 }, "Hello");
console.log(helloAda("Ada"));       // "Hello, Ada — this={\\"id\\":1}"

// Bonus: with new
function Cls(a, b) { this.a = a; this.b = b; }
const Bound = Cls.myBind(null, 1);
console.log(new Bound(2));          // Cls { a: 1, b: 2 }
` },

  "j-call": { lang: "js", code:
`// Polyfill call and apply (without using the built-ins).
// Hint: temporarily attach the function to ctx as a property, then call, then delete.

Function.prototype.myCall = function(ctx, ...args) {
  // TODO
};

Function.prototype.myApply = function(ctx, args = []) {
  // TODO
};

function add(a, b) { return this.base + a + b; }
console.log(add.myCall({ base: 10 }, 1, 2));     // 13
console.log(add.myApply({ base: 100 }, [1, 2])); // 103
` },

  "j-emitter": { lang: "js", code:
`// Implement a simple event emitter (pub/sub).
//  on(name, fn)    — subscribe
//  off(name, fn)   — unsubscribe
//  emit(name,...a) — notify all listeners
//  once(name, fn)  — auto-unsubscribe after first fire

class Emitter {
  constructor() {
    // TODO
  }
  on(name, fn)   { /* TODO */ }
  off(name, fn)  { /* TODO */ }
  emit(name, ...args) { /* TODO */ }
  once(name, fn) { /* TODO */ }
}

const e = new Emitter();
const a = (x) => console.log("a:", x);
const b = (x) => console.log("b:", x);
e.on("data", a);
e.on("data", b);
e.emit("data", 1);          // a: 1, b: 1
e.off("data", a);
e.emit("data", 2);          // b: 2
e.once("hello", (n) => console.log("once:", n));
e.emit("hello", "world");   // once: world
e.emit("hello", "again");   // (nothing)
` },

  "j-retry": { lang: "js", code:
`// Retry a promise-returning function with exponential backoff.
//  retry(fn, { times, delay, factor })
//  - resolves on first success
//  - rejects with the last error if all attempts fail

async function retry(fn, { times = 3, delay = 100, factor = 2 } = {}) {
  // TODO
}

let n = 0;
const flaky = () => {
  if (++n < 3) return Promise.reject(new Error("attempt " + n + " failed"));
  return Promise.resolve("done at attempt " + n);
};

retry(flaky, { times: 5, delay: 80 })
  .then(v => console.log("ok:", v))            // "ok: done at attempt 3"
  .catch(e => console.error("fail:", e.message));
` },

  "j-curry": { lang: "js", code:
`// Implement curry — curry(fn)(a)(b)(c) === fn(a, b, c).
// Bonus: also accept partial groups, e.g. curry(fn)(a, b)(c).

function curry(fn) {
  // TODO
}

const add3 = (a, b, c) => a + b + c;
const c = curry(add3);
console.log(c(1)(2)(3));    // 6
console.log(c(1, 2)(3));    // 6
console.log(c(1)(2, 3));    // 6
console.log(c(1, 2, 3));    // 6
` },

  "j-compose": { lang: "js", code:
`// Implement compose (right-to-left) and pipe (left-to-right).

function compose(...fns) {
  // TODO
}

function pipe(...fns) {
  // TODO
}

const inc = x => x + 1;
const dbl = x => x * 2;

console.log(compose(inc, dbl)(3));  // inc(dbl(3)) = 7
console.log(pipe(inc, dbl)(3));     // dbl(inc(3)) = 8
` },

  "j-memoize": { lang: "js", code:
`// Implement memoize — cache the function's results by its arguments.

function memoize(fn) {
  // TODO  (hint: JSON.stringify the args for the cache key)
}

let calls = 0;
const slow = memoize((n) => { calls++; return n * 2; });

console.log(slow(5), slow(5), slow(5));    // 10 10 10
console.log("calls:", calls);              // 1
` },

  "j-chunk": { lang: "js", code:
`// Implement chunk, flatten, groupBy.

function chunk(arr, size) {
  // TODO
}

function flatten(arr, depth = Infinity) {
  // TODO
}

function groupBy(arr, key) {
  // TODO  (key can be a string or a function)
}

console.log(chunk([1, 2, 3, 4, 5], 2));                   // [[1,2],[3,4],[5]]
console.log(flatten([1, [2, [3, [4]]]]));                 // [1, 2, 3, 4]
console.log(groupBy([1.1, 1.5, 2.2, 2.9], Math.floor));   // { 1: [1.1, 1.5], 2: [2.2, 2.9] }
` },

  "j-once": { lang: "js", code:
`// Implement once — the function only runs the first time.
// Subsequent calls return the cached result.

function once(fn) {
  // TODO
}

let n = 0;
const init = once(() => ++n);
console.log(init(), init(), init());   // 1 1 1
console.log("n =", n);                 // 1
` },

  "j-pool": { lang: "js", code:
`// Async pool — run \`worker\` over \`items\` with at most \`limit\` concurrent.
// Return results in input order.

async function asyncPool(limit, items, worker) {
  // TODO
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const start = Date.now();

asyncPool(2, [1, 2, 3, 4, 5, 6], async (n) => {
  await sleep(100);
  return n * 10;
}).then(r => console.log("results:", r, "elapsed:", Date.now() - start, "ms"));
// expected: [10,20,30,40,50,60] in ~300ms (3 batches of 2)
` },

  "j-timeout": { lang: "js", code:
`// Wrap a promise with a timeout — reject if it doesn't settle in time.

function withTimeout(promise, ms) {
  // TODO
}

const slow = new Promise(r => setTimeout(() => r("done"), 500));

withTimeout(slow, 100)
  .then(v => console.log("ok:", v))
  .catch(e => console.error("timeout:", e.message));
// expected: "timeout: ..." after ~100ms
` },

  "j-interval": { lang: "js", code:
`// setInterval implemented via setTimeout.
// Drift-free: each tick schedules the next.
// Returns a cancel function.

function setIntervalX(fn, ms) {
  // TODO
}

let n = 0;
const cancel = setIntervalX(() => {
  console.log("tick", ++n);
  if (n >= 3) cancel();
}, 200);
` },

  "j-cancel": { lang: "js", code:
`// Fetch wrapper with timeout + AbortController.
// On timeout, abort the underlying fetch.

async function fetchWithTimeout(url, { timeout = 3000, ...rest } = {}) {
  // TODO
}

fetchWithTimeout("https://example.com", { timeout: 100 })
  .then(r => console.log("status:", r.status))
  .catch(e => console.error("err:", e.message));   // expect "err: ..." (aborted or network)
` },

  "j-stringify": { lang: "js", code:
`// Implement a subset of JSON.stringify.
// Handle: string, number, boolean, null, arrays, plain objects.
// undefined values inside objects should be dropped; inside arrays become "null".

function myStringify(value) {
  // TODO
}

console.log(myStringify({ a: 1, b: "hi", c: [true, null], d: undefined }));
// expected: '{"a":1,"b":"hi","c":[true,null]}'

console.log(myStringify([1, undefined, 3]));
// expected: '[1,null,3]'
` },

  "j-virtual-dom": { lang: "js", code:
`// A tiny virtual DOM: h() to build vnodes, render() to mount.
// No diff — just full render; good enough for the basics.

function h(tag, props, ...children) {
  // TODO — return { tag, props: props || {}, children: children.flat() }
}

function render(vnode, root) {
  // TODO — convert vnode tree to real DOM and append.
}

const tree = h("div", { class: "app" },
  h("h2", null, "Tiny VDOM"),
  h("ul", null, ...["alpha", "beta", "gamma"].map(x => h("li", null, x)))
);

document.body.innerHTML = "";
render(tree, document.body);
console.log(document.body.innerHTML);
` },

  "j-observable": { lang: "js", code:
`// Implement a signal — { get, set, subscribe }.
// subscribe returns an unsubscribe function.

function signal(initial) {
  // TODO
}

const count = signal(0);
const unsub = count.subscribe((v) => console.log("count:", v));

count.set(1);    // count: 1
count.set(2);    // count: 2
unsub();
count.set(3);    // (no log)
console.log("final get:", count.get());   // 3
` },

  /* ================================================================
     React round
     ================================================================ */

  "r-todo": { lang: "react", code:
`function todoReducer(state, action) {
  switch (action.type) {
    case "add":    /* TODO */ return state;
    case "toggle": /* TODO */ return state;
    case "remove": /* TODO */ return state;
    default: return state;
  }
}

function App() {
  const [todos, dispatch] = useReducer(todoReducer, []);
  const [text, setText] = useState("");

  // TODO: load from localStorage on mount, save on change

  return (
    <div style={{ fontFamily: "system-ui", padding: 16, maxWidth: 420 }}>
      <h3>Todos</h3>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        dispatch({ type: "add", text });
        setText("");
      }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a todo" />
        <button type="submit" style={{ marginLeft: 6 }}>add</button>
      </form>

      <ul style={{ paddingLeft: 18 }}>
        {todos.map(t => (
          <li key={t.id}>
            <label style={{ textDecoration: t.done ? "line-through" : "none" }}>
              <input
                type="checkbox"
                checked={!!t.done}
                onChange={() => dispatch({ type: "toggle", id: t.id })}
              />{" "}
              {t.text}
            </label>
            <button onClick={() => dispatch({ type: "remove", id: t.id })}
                    style={{ marginLeft: 8 }}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
` },

  "r-typeahead": { lang: "react", code:
`const data = ["apple","apricot","banana","blueberry","cherry","date","elderberry","fig","grape","kiwi","lemon","mango","melon","orange","pear","plum"];

function App() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const results = data.filter(x => x.startsWith(query.toLowerCase())).slice(0, 6);

  // TODO: debounce the filter so it doesn't run on every keystroke
  // TODO: arrow-key navigation (set \`active\` index)
  // TODO: Enter selects, Escape closes

  return (
    <div style={{ fontFamily: "system-ui", padding: 16, position: "relative" }}>
      <h3>Autocomplete</h3>
      <input
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        placeholder="type a fruit"
        style={{ width: 240, padding: 6 }}
      />
      {open && results.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0, border: "1px solid #ddd", width: 240, marginTop: 2 }}>
          {results.map((r, i) => (
            <li key={r}
                onClick={() => { setQuery(r); setOpen(false); }}
                style={{ padding: 6, background: i === active ? "#eef" : "transparent", cursor: "pointer" }}>
              {r}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
` },

  "r-infinite": { lang: "react", code:
`function App() {
  const [items, setItems] = useState(() => Array.from({ length: 20 }, (_, i) => i + 1));
  const loader = useRef(null);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setItems(prev => [
          ...prev,
          ...Array.from({ length: 20 }, (_, i) => prev.length + i + 1),
        ]);
      }
    });
    if (loader.current) io.observe(loader.current);
    return () => io.disconnect();
  }, []);

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h3>Infinite scroll ({items.length})</h3>
      <ul style={{ paddingLeft: 18 }}>
        {items.map(i => <li key={i}>Item #{i}</li>)}
      </ul>
      <div ref={loader} style={{ padding: 16, textAlign: "center", color: "#888" }}>↓ load more</div>
    </div>
  );
}
` },

  "r-modal": { lang: "react", code:
`function Modal({ open, onClose, title, children }) {
  // TODO: focus trap, ESC handling, scroll-lock
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div onClick={onClose}
         style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)",
                  display: "grid", placeItems: "center", zIndex: 1000 }}>
      <div onClick={(e) => e.stopPropagation()}
           role="dialog" aria-modal="true" aria-label={title}
           style={{ background: "#fff", padding: 20, borderRadius: 8, minWidth: 280 }}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        {children}
        <button onClick={onClose} style={{ marginTop: 12 }}>close</button>
      </div>
    </div>
  );
}

function App() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <button onClick={() => setOpen(true)}>open modal</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Hello">
        <p>Press <b>ESC</b> or click the backdrop to close.</p>
      </Modal>
    </div>
  );
}
` },

  "r-form": { lang: "react", code:
`function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", role: "" });
  const [errors, setErrors] = useState({});

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  // TODO: validate the current step before advancing
  function validateStep() {
    const e = {};
    if (step === 0 && !form.name) e.name = "name required";
    if (step === 1 && !/.+@.+/.test(form.email)) e.email = "email looks off";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const steps = [
    <label key="n">Name <input value={form.name} onChange={update("name")} /> <span style={{ color: "red" }}>{errors.name}</span></label>,
    <label key="e">Email <input value={form.email} onChange={update("email")} /> <span style={{ color: "red" }}>{errors.email}</span></label>,
    <label key="r">Role <input value={form.role} onChange={update("role")} /></label>,
    <pre key="s" style={{ background: "#f5f3ec", padding: 8 }}>{JSON.stringify(form, null, 2)}</pre>,
  ];

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h3>Step {step + 1} of {steps.length}</h3>
      <div>{steps[step]}</div>
      <div style={{ marginTop: 12 }}>
        <button disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}>back</button>
        <button disabled={step === steps.length - 1}
                onClick={() => { if (validateStep()) setStep(s => Math.min(steps.length - 1, s + 1)); }}
                style={{ marginLeft: 8 }}>next</button>
      </div>
    </div>
  );
}
` },

  "r-table": { lang: "react", code:
`const rows = [
  { id: 1, name: "Ada",  role: "engineer", age: 31 },
  { id: 2, name: "Bob",  role: "design",   age: 27 },
  { id: 3, name: "Cara", role: "engineer", age: 35 },
  { id: 4, name: "Dan",  role: "product",  age: 29 },
  { id: 5, name: "Eve",  role: "engineer", age: 24 },
];

function App() {
  const [sort, setSort] = useState({ key: "name", dir: 1 });
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const PAGE = 3;

  const view = useMemo(() => {
    const f = rows.filter(r => r.name.toLowerCase().includes(filter.toLowerCase()));
    return [...f].sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : -1) * sort.dir);
  }, [filter, sort]);

  const paged = view.slice(page * PAGE, page * PAGE + PAGE);
  const toggleSort = (key) => setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 }));

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <input placeholder="filter by name" value={filter}
             onChange={(e) => { setFilter(e.target.value); setPage(0); }} />
      <table border="1" cellPadding="6" style={{ marginTop: 12, borderCollapse: "collapse" }}>
        <thead><tr>
          {["name","role","age"].map(k => (
            <th key={k} onClick={() => toggleSort(k)} style={{ cursor: "pointer", userSelect: "none" }}>
              {k} {sort.key === k ? (sort.dir > 0 ? "▲" : "▼") : ""}
            </th>
          ))}
        </tr></thead>
        <tbody>{paged.map(r => (
          <tr key={r.id}><td>{r.name}</td><td>{r.role}</td><td>{r.age}</td></tr>
        ))}</tbody>
      </table>
      <div style={{ marginTop: 8 }}>
        <button disabled={page === 0} onClick={() => setPage(p => p - 1)}>prev</button>
        <span style={{ margin: "0 8px" }}>page {page + 1} / {Math.max(1, Math.ceil(view.length / PAGE))}</span>
        <button disabled={(page + 1) * PAGE >= view.length} onClick={() => setPage(p => p + 1)}>next</button>
      </div>
    </div>
  );
}
` },

  "r-counter": { lang: "react", code:
`const CounterCtx = createContext(null);

function CounterProvider({ children }) {
  const [counts, setCounts] = useState({ a: 0, b: 0, c: 0 });
  const inc = useCallback((k) => setCounts(p => ({ ...p, [k]: p[k] + 1 })), []);
  const value = useMemo(() => ({ counts, inc }), [counts, inc]);
  return <CounterCtx.Provider value={value}>{children}</CounterCtx.Provider>;
}

function Counter({ id }) {
  const { counts, inc } = useContext(CounterCtx);
  return (
    <button onClick={() => inc(id)} style={{ padding: "8px 14px" }}>
      {id}: <b>{counts[id]}</b>
    </button>
  );
}

function App() {
  return (
    <CounterProvider>
      <div style={{ fontFamily: "system-ui", padding: 16, display: "flex", gap: 8 }}>
        <Counter id="a" /><Counter id="b" /><Counter id="c" />
      </div>
    </CounterProvider>
  );
}
` },

  "r-timer": { lang: "react", code:
`// Custom hook
function useInterval(fn, ms) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; }, [fn]);
  useEffect(() => {
    if (ms == null) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [ms]);
}

function App() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(25 * 60);

  useInterval(() => setSeconds(s => Math.max(0, s - 1)), running ? 1000 : null);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div style={{ fontFamily: "system-ui", padding: 16, textAlign: "center" }}>
      <h2 style={{ fontSize: 64, fontVariantNumeric: "tabular-nums", margin: "0 0 12px" }}>
        {mm}:{ss}
      </h2>
      <button onClick={() => setRunning(r => !r)}>{running ? "pause" : "start"}</button>
      <button onClick={() => { setRunning(false); setSeconds(25 * 60); }} style={{ marginLeft: 8 }}>
        reset
      </button>
    </div>
  );
}
` },

  "r-dnd": { lang: "react", code:
`function App() {
  const [items, setItems] = useState(["alpha", "beta", "gamma", "delta"]);
  const [dragging, setDragging] = useState(null);

  const onDragStart = (i) => setDragging(i);
  const onDragOver = (i) => (e) => {
    e.preventDefault();
    if (dragging === null || dragging === i) return;
    setItems(prev => {
      const next = [...prev];
      const [moved] = next.splice(dragging, 1);
      next.splice(i, 0, moved);
      return next;
    });
    setDragging(i);
  };

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h3>Drag to reorder</h3>
      <ul style={{ padding: 0, listStyle: "none", maxWidth: 240 }}>
        {items.map((it, i) => (
          <li key={it}
              draggable
              onDragStart={() => onDragStart(i)}
              onDragOver={onDragOver(i)}
              onDragEnd={() => setDragging(null)}
              style={{
                padding: 10, margin: 4, background: "#eee", borderRadius: 6,
                cursor: "grab", opacity: dragging === i ? 0.4 : 1,
              }}>
            ☰ {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
` },

  "r-redux-cart": { lang: "react", code:
`// Mini-Redux via useReducer + Context (same shape as RTK).
const CartCtx = createContext(null);

const products = [
  { id: 1, name: "Shoes", price: 50 },
  { id: 2, name: "Hat",   price: 20 },
  { id: 3, name: "Bag",   price: 35 },
];

function cartReducer(state, action) {
  switch (action.type) {
    case "cart/add":
      return { ...state, [action.id]: (state[action.id] || 0) + 1 };
    case "cart/setQty":
      if (action.qty <= 0) { const { [action.id]: _, ...rest } = state; return rest; }
      return { ...state, [action.id]: action.qty };
    case "cart/clear":
      return {};
    default: return state;
  }
}

function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, {});
  const value = useMemo(() => ({ cart, dispatch }), [cart]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

const useSelect = (sel) => sel(useContext(CartCtx).cart);
const useDispatch = () => useContext(CartCtx).dispatch;

function ProductList() {
  const dispatch = useDispatch();
  return (
    <ul style={{ paddingLeft: 18 }}>{products.map(p => (
      <li key={p.id}>
        {p.name} (\${p.price})
        <button onClick={() => dispatch({ type: "cart/add", id: p.id })} style={{ marginLeft: 8 }}>add</button>
      </li>
    ))}</ul>
  );
}

function CartView() {
  const cart = useSelect(c => c);
  const dispatch = useDispatch();
  const total = useSelect(c =>
    Object.entries(c).reduce((s, [id, q]) => s + products.find(p => p.id == id).price * q, 0)
  );

  return (
    <div>
      <h4>Cart</h4>
      {Object.entries(cart).length === 0 && <p>empty</p>}
      {Object.entries(cart).map(([id, q]) => {
        const p = products.find(p => p.id == id);
        return (
          <div key={id}>
            {p.name} × {q}
            <button onClick={() => dispatch({ type: "cart/setQty", id: +id, qty: q - 1 })}>-</button>
            <button onClick={() => dispatch({ type: "cart/setQty", id: +id, qty: q + 1 })}>+</button>
          </div>
        );
      })}
      <p><b>Total: \${total}</b></p>
      <button onClick={() => dispatch({ type: "cart/clear" })}>clear cart</button>
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <div style={{ fontFamily: "system-ui", padding: 16 }}>
        <h3>Products</h3>
        <ProductList />
        <CartView />
      </div>
    </CartProvider>
  );
}
` },

  "r-async-thunk": { lang: "react", code:
`function App() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setStatus("loading"); setError(null);
    try {
      // Mock API — randomly fails so you can test error UX
      await new Promise(r => setTimeout(r, 500));
      if (Math.random() < 0.3) throw new Error("network blip");
      setUsers([{ id: 1, name: "Ada" }, { id: 2, name: "Lin" }, { id: 3, name: "Mei" }]);
      setStatus("ready");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h3>Users <button onClick={load} style={{ marginLeft: 8 }}>reload</button></h3>
      {status === "loading" && <p>loading…</p>}
      {status === "error"   && <p style={{ color: "red" }}>Error: {error}</p>}
      {status === "ready"   && <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>}
    </div>
  );
}
` },

  "r-error": { lang: "react", code:
`// Class-based error boundary (only class components can catch render errors).
class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  reset = () => this.setState({ error: null });
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 16, background: "#fee", color: "#900", borderRadius: 8 }}>
          <p><b>Something broke:</b> {this.state.error.message}</p>
          <button onClick={this.reset}>try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Buggy() {
  const [count, setCount] = useState(0);
  if (count >= 3) throw new Error("crashed at " + count);
  return (
    <button onClick={() => setCount(c => c + 1)}>
      clicked {count} (3 throws)
    </button>
  );
}

function App() {
  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <ErrorBoundary>
        <Buggy />
      </ErrorBoundary>
    </div>
  );
}
` },

  "r-lazy": { lang: "react", code:
`// Simulated lazy load — pretend Settings.jsx takes 1.5s to fetch.
const SlowPanel = lazy(() =>
  new Promise(resolve =>
    setTimeout(() => resolve({
      default: function SlowPanel() {
        return (
          <div style={{ padding: 12, background: "#efe", borderRadius: 6 }}>
            Loaded after a delay!
          </div>
        );
      },
    }), 1500)
  )
);

function App() {
  const [show, setShow] = useState(false);
  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <button onClick={() => setShow(true)}>load slow panel</button>
      {show && (
        <Suspense fallback={<p style={{ marginTop: 12 }}>loading panel…</p>}>
          <SlowPanel />
        </Suspense>
      )}
    </div>
  );
}
` },

  "r-virtual": { lang: "react", code:
`// Virtualised list — render only the rows that are visible.
const ROW_H = 30;
const TOTAL = 10000;

function App() {
  const [scroll, setScroll] = useState(0);
  const containerH = 300;

  const first = Math.floor(scroll / ROW_H);
  const visible = Math.ceil(containerH / ROW_H) + 2;

  const rows = [];
  for (let i = first; i < Math.min(TOTAL, first + visible); i++) {
    rows.push(
      <div key={i} style={{
        position: "absolute", top: i * ROW_H, height: ROW_H,
        lineHeight: ROW_H + "px", padding: "0 12px",
        borderBottom: "1px solid #eee", left: 0, right: 0,
      }}>Row #{i + 1}</div>
    );
  }

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <p>{TOTAL.toLocaleString()} rows, only ~{visible} mounted</p>
      <div onScroll={(e) => setScroll(e.target.scrollTop)}
           style={{ height: containerH, overflow: "auto", border: "1px solid #ccc",
                    position: "relative" }}>
        <div style={{ height: TOTAL * ROW_H, position: "relative" }}>{rows}</div>
      </div>
    </div>
  );
}
` },

  "r-tictactoe": { lang: "react", code:
`function calculateWinner(squares) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
  }
  return null;
}

function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [step, setStep] = useState(0);
  const current = history[step];
  const winner = calculateWinner(current);
  const next = step % 2 === 0 ? "X" : "O";

  function play(i) {
    if (current[i] || winner) return;
    const board = current.slice();
    board[i] = next;
    const newHist = history.slice(0, step + 1).concat([board]);
    setHistory(newHist);
    setStep(newHist.length - 1);
  }

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h3>{winner ? "Winner: " + winner : "Next: " + next}</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 60px)", gap: 4 }}>
        {current.map((v, i) => (
          <button key={i} onClick={() => play(i)}
                  style={{ height: 60, fontSize: 24 }}>{v}</button>
        ))}
      </div>
      <h4 style={{ marginTop: 16 }}>history</h4>
      <ol>
        {history.map((_, i) => (
          <li key={i}>
            <button onClick={() => setStep(i)} style={{ fontWeight: step === i ? 700 : 400 }}>
              {i === 0 ? "start" : "move " + i}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
` },

};

/* Build a generic starter for problems without an explicit STARTERS entry. */
function defaultStarter(problem) {
  const camel = (problem.t || "solve")
    .replace(/[^A-Za-z0-9]+(.)/g, (_, c) => c.toUpperCase())
    .replace(/[^A-Za-z0-9]/g, "")           // strip any leftover punctuation
    .replace(/^[0-9]+/, "")                  // identifiers can't start with a digit
    .replace(/^./, c => c.toLowerCase()) || "solve";
  // Round → default lang
  const lang = (problem.round === "react" || problem.round === "machine" || problem.round === "ui") ? "react" : "js";

  if (lang === "react") {
    return {
      lang: "react",
      code:
`// ${problem.t}
// ${problem.d}

function App() {
  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h2>${problem.t}</h2>
      <p style={{ color: "#555" }}>${problem.d}</p>
      {/* TODO: implement */}
    </div>
  );
}
`,
    };
  }

  // DSA / JS fallback
  return {
    lang: "js",
    code:
`// ${problem.t}
// ${problem.d}

function ${camel}(/* args */) {
  // TODO
}

// Test
// console.log(${camel}(...));
`,
  };
}

function getStarter(problem) {
  return STARTERS[problem.key] || defaultStarter(problem);
}
