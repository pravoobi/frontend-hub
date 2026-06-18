/* Interactive visualizers. Each block no-ops if its root element isn't on the page. */

/* ---------- Hero terminal typewriter ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const body = document.querySelector("#termBody");
  if (!body) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lines = [
    {h:'<span class="cl-key">const</span> <span class="cl-fn">stack</span> = [<span class="cl-str">"sync"</span>];'},
    {h:'<span class="cl-fn">setTimeout</span>(() =&gt; log(<span class="cl-str">"macro"</span>), <span class="cl-num">0</span>);'},
    {h:'<span class="cl-fn">Promise</span>.resolve().then(() =&gt; log(<span class="cl-str">"micro"</span>));'},
    {h:'<span class="cl-com">// drains micro before macro →</span>'},
    {o:'sync  micro  macro'},
  ];
  if (reduce) {
    body.innerHTML = lines.map(l => `<div class="line ${l.o?'out':''}">${l.h || l.o}</div>`).join("");
    return;
  }
  let i = 0;
  function next() {
    if (i >= lines.length) return;
    const l = lines[i++];
    const div = document.createElement("div");
    div.className = "line" + (l.o ? " out" : "");
    div.innerHTML = (l.h || l.o) + (i < lines.length ? '' : ' <span class="caret"></span>');
    body.appendChild(div);
    setTimeout(next, l.o ? 200 : 520);
  }
  next();
});

/* ---------- Closure visualizer ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const val = document.querySelector("#cvVal");
  if (!val) return;
  const out = document.querySelector("#cvOut");
  const note = document.querySelector("#cvNote");
  const incBtn = document.querySelector("#cvInc");
  const getBtn = document.querySelector("#cvGet");
  const resetBtn = document.querySelector("#cvReset");
  let count = 0;
  function log(line){
    const span = document.createElement("span");
    span.className = "o"; span.textContent = "› " + line;
    out.appendChild(span);
    out.scrollTop = out.scrollHeight;
  }
  function bump(){ val.classList.remove("bump"); void val.offsetWidth; val.classList.add("bump"); }
  function fire(fn){
    document.querySelectorAll(".cv-fn").forEach(el => el.classList.remove("fired"));
    const el = document.querySelector(`.cv-fn[data-fn="${fn}"]`);
    if (el) { el.classList.add("fired"); setTimeout(() => el.classList.remove("fired"), 700); }
  }
  incBtn.addEventListener("click", () => {
    count++; val.textContent = count; bump(); fire("inc");
    log(`c.inc() → count is now ${count}`);
    note.innerHTML = `<b>inc()</b> looked up <code>count</code> via its scope chain — found it in <code>counter()</code>'s closed-over context, incremented to <b>${count}</b>.`;
  });
  getBtn.addEventListener("click", () => {
    fire("get");
    log(`c.get() returned ${count}`);
    note.innerHTML = `<b>get()</b> read <code>count</code> from the same captured scope: <b>${count}</b>. Each instance of <code>counter()</code> would own a fresh <code>count</code>.`;
  });
  resetBtn.addEventListener("click", () => {
    count = 0; val.textContent = "0"; out.innerHTML = "";
    note.innerHTML = `<b>Why this matters:</b> <code>counter()</code> has long returned, yet <code>count</code> is still alive — kept by the closure over <code>inc</code>/<code>get</code>. Hit a button to step through.`;
  });
});

/* ---------- this-binding flowchart ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const exWrap = document.querySelector("#tvExamples");
  if (!exWrap) return;
  const note = document.querySelector("#tvNote");
  const EXPLAIN = {
    new:      { label:'<code>new User("Ada")</code>',
                txt: "Called with <b>new</b>. The engine creates a fresh object and binds <b>this</b> to it before running the constructor body. Wins over every other rule." },
    explicit: { label:'<code>greet.call({ name: \"Lin\" })</code>',
                txt: 'An <b>explicit</b> binding via <code>.call</code> / <code>.apply</code> / <code>.bind</code>. The first argument becomes <b>this</b> — here <code>{name:"Lin"}</code>. Wins unless <code>new</code> is also used.' },
    implicit: { label:'<code>user.greet()</code>',
                txt: "Called as a <b>method</b> — the object before the dot is the implicit <b>this</b>. The dot wires it up just for this call." },
    arrow:    { label:'<code>const fn = () =&gt; this.x</code>',
                txt: "<b>Arrow functions don't have their own this.</b> They capture the surrounding lexical <b>this</b> at definition time. <code>.call</code> on an arrow can't reassign it." },
    default:  { label:'<code>const fn = user.greet; fn()</code>',
                txt: "A <b>plain call</b> — no <code>new</code>, no <code>.call</code>, no object. In strict mode <b>this</b> is <code>undefined</code>; in sloppy mode it falls back to the global object. This is the classic 'lost <b>this</b>' bug." },
  };
  function light(rule){
    document.querySelectorAll(".tv-branch").forEach(b => b.classList.toggle("lit", b.dataset.rule === rule));
    document.querySelectorAll(".tv-ex").forEach(b => b.classList.toggle("on", b.dataset.rule === rule));
    const info = EXPLAIN[rule];
    if (info) note.innerHTML = `<b>${rule.toUpperCase()} binding</b> · ${info.label}<br><br>${info.txt}`;
  }
  document.querySelectorAll(".tv-ex").forEach(btn => btn.addEventListener("click", () => light(btn.dataset.rule)));
});

/* ---------- Event loop visualizer ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const elStack = document.querySelector("#elStack");
  if (!elStack) return;
  const elApi = document.querySelector("#elApi");
  const elMicro = document.querySelector("#elMicro");
  const elMacro = document.querySelector("#elMacro");
  const elNote = document.querySelector("#elNote");
  const elOut = document.querySelector("#elOut");
  const elBar = document.querySelector("#elBar");

  const F = [
    { note:'Script starts. The <b>global execution context</b> is pushed onto the call stack.', stack:["main()"], api:[], micro:[], macro:[], out:[] },
    { note:'<code>console.log("start")</code> is pushed onto the stack and runs.', stack:["main()",'log("start")'], api:[], micro:[], macro:[], out:[] },
    { note:'It prints, then pops off. Output so far: <b>start</b>.', stack:["main()"], api:[], micro:[], macro:[], out:["start"] },
    { note:'<code>setTimeout(cb, 0)</code> hands its callback to a <b>Web API</b> (the timer) and returns immediately.', stack:["main()","setTimeout(cb1,0)"], api:["⏲ timer → cb1"], micro:[], macro:[], out:["start"] },
    { note:'setTimeout pops. The timer runs <b>off the main thread</b>.', stack:["main()"], api:["⏲ timer → cb1"], micro:[], macro:[], out:["start"] },
    { note:'<code>Promise.resolve().then(cb2)</code> — the promise is already resolved, so <b>cb2 is queued as a microtask</b>.', stack:["main()","Promise.then(cb2)"], api:["⏲ timer → cb1"], micro:["cb2 → log(promise)"], macro:[], out:["start"] },
    { note:'The 0ms timer expires; the runtime moves <b>cb1 to the macrotask queue</b>.', stack:["main()"], api:[], micro:["cb2 → log(promise)"], macro:["cb1 → log(timeout)"], out:["start"] },
    { note:'<code>console.log("end")</code> runs. Output: <b>start, end</b>.', stack:["main()",'log("end")'], api:[], micro:["cb2 → log(promise)"], macro:["cb1 → log(timeout)"], out:["start","end"] },
    { note:'The global context finishes and the <b>call stack is now empty</b>.', stack:[], api:[], micro:["cb2 → log(promise)"], macro:["cb1 → log(timeout)"], out:["start","end"] },
    { note:'Event loop check: stack empty → <b>drain ALL microtasks first</b>. cb2 runs.', stack:["cb2"], api:[], micro:[], macro:["cb1 → log(timeout)"], out:["start","end"] },
    { note:'cb2 prints. Output: <b>start, end, promise</b>. Microtask queue empty.', stack:[], api:[], micro:[], macro:["cb1 → log(timeout)"], out:["start","end","promise"] },
    { note:'Only now does the loop take <b>one macrotask</b>: cb1 runs.', stack:["cb1"], api:[], micro:[], macro:[], out:["start","end","promise"] },
    { note:'cb1 prints. <b>Final order: start, end, promise, timeout.</b> Microtasks always win.', stack:[], api:[], micro:[], macro:[], out:["start","end","promise","timeout"] },
  ];
  let step = 0, timer = null;
  function fill(el, arr){ el.innerHTML = arr.map(x => `<div class="chip-el">${x}</div>`).join(""); }
  function render(){
    const f = F[step];
    fill(elStack, f.stack); fill(elApi, f.api); fill(elMicro, f.micro); fill(elMacro, f.macro);
    elNote.innerHTML = f.note;
    elOut.innerHTML = f.out.map(o => `<span class="o">› ${o}</span>`).join("<br>");
    elBar.style.width = (step/(F.length-1))*100 + "%";
  }
  function nextStep(){ if (step < F.length-1) { step++; render(); } else stopAuto(); }
  function reset(){
    stopAuto(); step = 0;
    [elStack,elApi,elMicro,elMacro,elOut].forEach(e => e.innerHTML = "");
    elNote.innerHTML = 'Press <b>Step ▸</b> to walk through the program below, frame by frame.';
    elBar.style.width = "0%";
  }
  function stopAuto(){ if (timer) { clearInterval(timer); timer = null; document.querySelector("#elAuto").textContent = "Auto-play"; } }
  document.querySelector("#elNext").addEventListener("click", () => { stopAuto(); nextStep(); });
  document.querySelector("#elReset").addEventListener("click", reset);
  document.querySelector("#elAuto").addEventListener("click", () => {
    if (timer) { stopAuto(); return; }
    if (step >= F.length-1) reset();
    document.querySelector("#elAuto").textContent = "Pause";
    timer = setInterval(() => { if (step >= F.length-1) stopAuto(); else nextStep(); }, 1500);
  });
});
