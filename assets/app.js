/* Shared runtime — sidebar, theme, codeblock chrome, search, scroll-spy, video modal,
   problem bank, namaste grid. Loaded on every page. Each chunk no-ops if its DOM
   anchors aren't present, so pages only "activate" what they include. */

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

/* ============================== Store wrapper ============================== */
const Store = {
  k: (k) => "runtime:" + k,
  get(k, fallback) {
    try { const v = localStorage.getItem(this.k(k)); return v == null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(k, v) { try { localStorage.setItem(this.k(k), JSON.stringify(v)); } catch {} },
  del(k)   { try { localStorage.removeItem(this.k(k)); } catch {} },
};

/* ============================== Page-root + current page ============================== */
// ROOT is set on each page via <body data-root="" or "../"> so links resolve from any depth.
const ROOT = (document.body.dataset.root != null) ? document.body.dataset.root : "";
function resolvePage(page) {
  if (!page) return "";
  return ROOT + page;
}
function currentPageName() {
  const path = location.pathname.split("/").filter(Boolean).pop() || "index.html";
  return path;
}

/* ============================== Theme ============================== */
(function initTheme(){
  const root = document.documentElement;
  const saved = Store.get("theme", null);
  if (saved === "dark" || saved === "light") {
    root.dataset.theme = saved;
  } else if (matchMedia("(prefers-color-scheme: dark)").matches) {
    root.dataset.theme = "dark";
  }
})();
function bindTheme(){
  const btn = $("#themeBtn"); if (!btn) return;
  btn.addEventListener("click", () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark";
    Store.set("theme", r.dataset.theme);
  });
}

/* ============================== Sidebar ============================== */
function renderSidebar(){
  const nav = $("#nav"); if (!nav || typeof NAV === "undefined") return;
  const cur = currentPageName();
  const collapsedStore = new Set(Store.get("nav:collapsed", []));

  // Determine which group corresponds to the current page (expand it by default).
  const currentGroup = (NAV.find(g => g.page && g.page.split("/").pop() === cur) || {}).group;

  NAV.forEach((g, gi) => {
    const isCurrentGroup = g.group === currentGroup;
    const userCollapsed = collapsedStore.has(g.group);
    const collapsed = isCurrentGroup ? userCollapsed : (collapsedStore.has(g.group) || !userCollapsed && g.group !== currentGroup);
    // simpler: collapse by default if not the current group AND not explicitly expanded
    const expanded = isCurrentGroup
      ? !userCollapsed
      : Store.get("nav:expanded:" + g.group, false);

    const wrap = document.createElement("div");
    wrap.className = "navgroup" + (expanded ? "" : " collapsed");
    wrap.dataset.group = g.group;

    const items = g.items.map(it => {
      // Build a cross-page or in-page link.
      const isSamePage = g.page && g.page.split("/").pop() === cur;
      const href = isSamePage ? it.hash : (g.page ? resolvePage(g.page) + it.hash : it.hash);
      const target = (it.hash || "").replace(/^#/, "");
      return `<li><a href="${href}" data-target="${target}">${it.label}</a></li>`;
    }).join("");

    wrap.innerHTML = `
      <button class="grouphead" aria-expanded="${expanded}">
        <span><span class="gidx">${String(gi+1).padStart(2,"0")}</span>&nbsp;&nbsp;${g.group}</span>
        <span class="chev"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg></span>
      </button>
      <ul class="sublist">${items}</ul>`;

    wrap.querySelector(".grouphead").addEventListener("click", () => {
      wrap.classList.toggle("collapsed");
      const open = !wrap.classList.contains("collapsed");
      wrap.querySelector(".grouphead").setAttribute("aria-expanded", open);
      if (g.group === currentGroup) {
        if (open) collapsedStore.delete(g.group); else collapsedStore.add(g.group);
        Store.set("nav:collapsed", [...collapsedStore]);
      } else {
        Store.set("nav:expanded:" + g.group, open);
      }
    });
    nav.appendChild(wrap);
  });

  // Close mobile nav on link click.
  $$(".sublist a", nav).forEach(a => a.addEventListener("click", () => document.body.classList.remove("nav-open")));
}

/* ============================== Topbar search ============================== */
function bindSearch(){
  const search = $("#topSearch"); if (!search) return;
  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    $$(".navgroup").forEach(g => {
      let any = false;
      $$(".sublist a", g).forEach(a => {
        const hit = a.textContent.toLowerCase().includes(q);
        a.parentElement.style.display = hit ? "" : "none";
        if (hit) any = true;
      });
      g.style.display = any ? "" : "none";
    });
  });
}

/* ============================== Mobile nav ============================== */
function bindMobileNav(){
  const btn = $("#menuBtn"), scrim = $("#scrim");
  if (btn)   btn.addEventListener("click", () => document.body.classList.toggle("nav-open"));
  if (scrim) scrim.addEventListener("click", () => document.body.classList.remove("nav-open"));
}

/* ============================== Codeblock chrome (Try + Copy + Prism) ============================== */
function decorateCodeblocks(){
  $$(".codeblock").forEach(block => {
    if (block.dataset.decorated) return;
    block.dataset.decorated = "1";

    const fname = block.dataset.file || "snippet.js";
    let code = block.querySelector("pre > code") || block.querySelector("code");
    if (!code) return;
    const raw = code.textContent;

    // Ensure code is inside a <pre> with the right language class.
    let pre = code.parentElement && code.parentElement.tagName === "PRE" ? code.parentElement : null;
    if (!pre) {
      pre = document.createElement("pre");
      pre.className = code.className || "language-javascript";
      const clone = code.cloneNode(true);
      pre.appendChild(clone);
      code = clone;
    }
    if (!pre.className.includes("language-")) pre.className = "language-javascript";
    if (!code.className.includes("language-")) code.className = "language-javascript";

    const head = document.createElement("div");
    head.className = "chead";
    head.innerHTML = `<span class="fname">${escapeHtml(fname)}</span>
      <div class="btns">
        <button class="trybtn" type="button" title="Open this snippet in the playground">Try ▸</button>
        <button class="copybtn" type="button" title="Copy to clipboard">Copy</button>
      </div>`;

    // Replace the block's contents with head + pre.
    block.innerHTML = "";
    block.appendChild(head);
    block.appendChild(pre);

    head.querySelector(".copybtn").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(raw); } catch {}
      const b = e.currentTarget;
      b.textContent = "Copied ✓"; b.classList.add("done");
      setTimeout(() => { b.textContent = "Copy"; b.classList.remove("done"); }, 1400);
    });
    head.querySelector(".trybtn").addEventListener("click", () => {
      // Auto-detect React vs JS by snippet content.
      const looksReact = /<[A-Z]\w*[\s/>]|<\/?[a-z]+\s*[^>]*>|\buseState\b|\buseEffect\b/.test(raw);
      const lang = looksReact ? "react" : "js";
      Store.set("play:incoming", { code: raw, fname, lang });
      const playgroundUrl = resolvePage("pages/playground.html");
      if (currentPageName() === "playground.html" && window.__loadIntoPlayground) {
        window.__loadIntoPlayground(raw, fname, lang);
      } else {
        location.href = playgroundUrl;
      }
    });
  });

  if (window.Prism) Prism.highlightAll();
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

/* ============================== Scroll spy ============================== */
function bindScrollSpy(){
  const links = {};
  $$(".sublist a").forEach(a => {
    const t = a.dataset.target;
    if (t && a.getAttribute("href").startsWith("#")) links[t] = a;
  });
  if (!Object.keys(links).length) return;
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        const id = en.target.id;
        $$(".sublist a.active").forEach(a => a.classList.remove("active"));
        if (links[id]) links[id].classList.add("active");
      }
    });
  }, { rootMargin: "-20% 0px -70% 0px", threshold: 0 });
  $$("main .section[id]").forEach(s => spy.observe(s));
}

/* ============================== Problem bank ============================== */
function renderProblemBank(){
  const grid = $("#problemGrid"); if (!grid || typeof PROBLEMS === "undefined") return;
  const fbar = $("#filterbar"), countEl = $("#problemCount");
  let activeRound = Store.get("round", "all");
  if (!ROUNDS.some(r => r.key === activeRound)) activeRound = "all";
  const done = new Set(Store.get("done", []));

  ROUNDS.forEach(r => {
    const c = document.createElement("button");
    c.className = "chip" + (r.key === activeRound ? " on" : "");
    c.textContent = r.label; c.dataset.round = r.key;
    c.addEventListener("click", () => {
      activeRound = r.key;
      Store.set("round", activeRound);
      $$(".chip", fbar).forEach(x => x.classList.toggle("on", x.dataset.round === r.key));
      render();
    });
    fbar.appendChild(c);
  });
  const diffLabel = { easy:"Easy", med:"Medium", hard:"Hard" };

  function render(){
    const list = PROBLEMS.filter(p => activeRound === "all" || p.round === activeRound);
    const doneCount = list.filter(p => done.has(p.key)).length;
    countEl.innerHTML = `<b>${doneCount}</b> / ${list.length} done in <b>${activeRound === "all" ? "all rounds" : ROUNDS.find(r=>r.key===activeRound).label}</b> — click any card to practice in the playground.`;
    grid.innerHTML = list.map(p => `
      <div class="card practice${done.has(p.key) ? " done" : ""}" data-key="${p.key}" tabindex="0" role="button" aria-label="Practice: ${escapeHtml(p.t)}">
        <div class="ctop">
          <span class="pill ${p.diff}">${diffLabel[p.diff]}</span>
          <button class="doneBtn${done.has(p.key) ? " on" : ""}" data-key="${p.key}" type="button">
            ${done.has(p.key) ? "✓ done" : "mark done"}
          </button>
        </div>
        <h4>${escapeHtml(p.t)}</h4>
        <p>${escapeHtml(p.d)}</p>
        <div class="tags">${p.tags.map(t => `<span>#${t}</span>`).join("")}</div>
        <div class="practice-cta">Practice ▸</div>
      </div>`).join("");

    $$(".doneBtn", grid).forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const key = btn.dataset.key;
        if (done.has(key)) done.delete(key); else done.add(key);
        Store.set("done", [...done]);
        render();
      });
    });

    // Whole-card click → load starter in playground.
    $$(".card.practice", grid).forEach(card => {
      const open = () => openProblemInPlayground(card.dataset.key);
      card.addEventListener("click", (e) => {
        if (e.target.closest(".doneBtn")) return;        // mark-done isn't a practice click
        open();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
    });
  }
  render();
}

/* Look up a starter for a problem and hand it off to the playground. */
function openProblemInPlayground(key){
  const p = (typeof PROBLEMS !== "undefined") && PROBLEMS.find(x => x.key === key);
  if (!p) return;
  // STARTERS / getStarter come from assets/starters.js
  const starter = (typeof getStarter === "function") ? getStarter(p)
                : { lang: (p.round === "react" ? "react" : "js"), code: `// ${p.t}\n// ${p.d}\n\n// TODO: implement\n` };
  Store.set("play:incoming", {
    code: starter.code,
    fname: p.t,
    lang: starter.lang,
    problemKey: p.key,
  });
  const url = resolvePage("pages/playground.html");
  if (currentPageName() === "playground.html" && window.__loadIntoPlayground) {
    window.__loadIntoPlayground(starter.code, p.t, starter.lang);
  } else {
    location.href = url;
  }
}

/* ============================== Video grid + modal ============================== */
function renderVideos(){
  const grid = $("#videoGrid"); if (!grid || typeof VIDEOS === "undefined") return;
  const modal = $("#vmodal"), frame = $("#vframe"), close = $("#vclose");

  function open(id){
    if (!modal || !frame) return;
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function shut(){
    if (!modal || !frame) return;
    frame.src = "";
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
  if (close) close.addEventListener("click", shut);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) shut(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) shut();
  });

  grid.innerHTML = VIDEOS.map((v, i) => {
    const hasId = !!v.id;
    const href = hasId ? "#" : `https://www.youtube.com/results?search_query=${encodeURIComponent(v.q)}`;
    const target = hasId ? "" : 'target="_blank" rel="noopener"';
    return `
      <a class="vcard" ${target} href="${href}" data-i="${i}" data-id="${v.id || ""}">
        <div class="vthumb">
          <span class="yt">▶ YOUTUBE</span>
          <span class="play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
          <span class="dur">${escapeHtml(v.dur)}</span>
        </div>
        <div class="vmeta"><div class="vt">${escapeHtml(v.t)}</div><div class="vc">${escapeHtml(v.c)}</div></div>
      </a>`;
  }).join("");

  $$(".vcard", grid).forEach(card => {
    card.addEventListener("click", (e) => {
      const id = card.dataset.id;
      if (id) { e.preventDefault(); open(id); }
    });
  });
}

/* ============================== Namaste episode grid ============================== */
function renderNamaste(){
  const list = $("#njsList"); if (!list || typeof NAMASTE_EPISODES === "undefined") return;
  list.innerHTML = NAMASTE_EPISODES.map(e => `
    <div class="njs-card">
      <span class="ep">Episode ${e.n}</span>
      <h4>${escapeHtml(e.t)}</h4>
      <p>${escapeHtml(e.take)}</p>
      <a class="jump" href="${resolvePage(e.jump)}">↳ jump to deep dive</a>
    </div>`).join("");
}

/* ============================== Boot ============================== */
document.addEventListener("DOMContentLoaded", () => {
  renderSidebar();
  bindSearch();
  bindTheme();
  bindMobileNav();
  decorateCodeblocks();
  renderProblemBank();
  renderVideos();
  renderNamaste();
  // Scroll spy after everything else has rendered.
  setTimeout(bindScrollSpy, 50);
});
