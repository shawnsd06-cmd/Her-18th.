/* ===== enhance.js: extra effects & designs (loads after script.js) ===== */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ic = id => `<svg class="ic" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const rnd = (a, b) => a + Math.random() * (b - a);
const safe = (name, fn) => { try { fn(); } catch (e) { console.warn("enhance:", name, e); } };

/* ---------- 1. tap sparkles, cursor trail ---------- */
function burst(x, y, n = 8, kinds = ["heart", "spark2", "flower", "sparkle"]) {
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i"); e.className = "fx"; e.innerHTML = ic(kinds[i % kinds.length]);
    const a = rnd(0, 6.28), d = rnd(30, 95);
    e.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 30}px;font-size:${rnd(10, 22)}px;color:${["#ec8fb0", "#f6b3ca", "#e4789f", "#ffc86e"][i % 4]}`;
    document.body.appendChild(e); setTimeout(() => e.remove(), 1100);
  }
}
const burstAt = el => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 16); };
safe("tap", () => {
  document.addEventListener("pointerdown", e => burst(e.clientX, e.clientY, 6), { passive: true });
  let last = 0;
  document.addEventListener("pointermove", e => { if (e.pointerType === "touch" || performance.now() - last < 90) return; last = performance.now(); burst(e.clientX, e.clientY, 1, ["sparkle", "spark2"]); }, { passive: true });
  $("#open-gift")?.addEventListener("click", e => burstAt(e.currentTarget));
});

/* ---------- 2. photocards: design + tappable viewer ---------- */
safe("photos", () => {
  // Little note on the back of each photo (edit these!)
  const notes = ["Softest, pero 'wag niyong subukan", "Kindest, Caring, and most understanding syempre", "pinaka Genuine sa lahat", "sooo sweet for being emphatic, 'wag ka magbago. <3", "and last, Loveliest, and most prettiest sa buong mundooooo <3"];
  const tapes = ["#f6bdd1", "#cfe5d4", "#f9e3a8", "#d7c8f0", "#bfe0f2"];
  const stick = ["heart", "flower", "spark2", "heart", "sparkle"];
  const cards = $$(".photo-card");
  cards.forEach((c, i) => {
    c.classList.add("pc"); c.style.setProperty("--tape", tapes[i % 5]);
    c.insertAdjacentHTML("afterbegin", `<span class="pc-tape"></span><span class="pc-sticker">${ic(stick[i % 5])}</span><span class="pc-corner"></span>`);
    c.tabIndex = 0; c.setAttribute("role", "button"); c.setAttribute("aria-label", "Open photo " + (i + 1));
  });
  const pv = document.createElement("div"); pv.id = "pv";
  pv.innerHTML = `<div class="pv-bg"></div><button class="pv-x" aria-label="Close">&times;</button><button class="pv-nav pv-prev" aria-label="Previous">&lsaquo;</button><button class="pv-nav pv-next" aria-label="Next">&rsaquo;</button>
  <div class="pv-card"><span class="pv-tape"></span><span class="pv-sticker"></span><div class="pv-inner">
  <div class="pv-face pv-front"><img alt=""><div class="pv-cap"></div><div class="pv-hint">tap the photo to flip</div></div>
  <div class="pv-face pv-back"><span class="pv-no"></span><h4></h4><p></p><span style="color:#e4789f;font-size:24px">${ic("heart")}</span></div></div></div><div class="pv-count"></div>`;
  document.body.appendChild(pv);
  const card = pv.querySelector(".pv-card"); let cur = 0;
  const cap = i => cards[i].querySelector("figcaption")?.textContent.trim() || "";
  function show(i, dir) {
    cur = (i + cards.length) % cards.length; card.classList.remove("flip", "in-l", "in-r");
    pv.querySelector("img").src = cards[cur].querySelector("img").src;
    pv.querySelector(".pv-cap").textContent = cap(cur);
    pv.querySelector(".pv-back h4").textContent = cap(cur);
    pv.querySelector(".pv-back p").textContent = notes[cur % notes.length];
    pv.querySelector(".pv-no").textContent = "FROM THE ALBUM · NO. " + (cur + 1);
    pv.querySelector(".pv-sticker").innerHTML = ic(stick[cur % 5]);
    pv.querySelector(".pv-count").textContent = (cur + 1) + " / " + cards.length;
    if (dir) { void card.offsetWidth; card.classList.add(dir > 0 ? "in-l" : "in-r"); }
  }
  const open = i => { show(i); pv.classList.add("on"); card.animate([{ transform: "scale(.5) rotate(-8deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.2,.9,.2,1)" }); };
  const close = () => pv.classList.remove("on");
  cards.forEach((c, i) => { c.addEventListener("click", () => open(i)); c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } }); });
  pv.querySelector(".pv-bg").addEventListener("click", close); pv.querySelector(".pv-x").addEventListener("click", close);
  pv.querySelector(".pv-prev").addEventListener("click", () => show(cur - 1, -1)); pv.querySelector(".pv-next").addEventListener("click", () => show(cur + 1, 1));
  let sx = null;
  card.addEventListener("pointerdown", e => { sx = e.clientX; });
  card.addEventListener("pointerup", e => {
    if (sx === null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else { card.classList.toggle("flip"); burst(e.clientX, e.clientY, 10); }
  });
  document.addEventListener("keydown", e => { if (!pv.classList.contains("on")) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") show(cur - 1, -1); if (e.key === "ArrowRight") show(cur + 1, 1); });
});

/* ---------- 3. music upgrades ---------- */
safe("music", () => {
  const player = $(".player"), audio = $("#birthday-audio"); if (!player || !audio) return;
  const slides = $$(".slide"), dots = $$("#car-dots button"), play = $("#play-button");
  const viz = document.createElement("div"); viz.className = "viz"; viz.innerHTML = "<i></i>".repeat(30);
  $("#track-info").before(viz); const bars = [...viz.children];
  const ex = document.createElement("div"); ex.className = "extras";
  ex.innerHTML = `<button id="rep">repeat song</button><label>vol <input type="range" id="vol" min="0" max="100" value="80" aria-label="Volume"></label>`;
  $(".controls").after(ex);
  const rep = $("#rep"); rep.onclick = () => { audio.loop = !audio.loop; rep.classList.toggle("on", audio.loop); };
  audio.volume = .8; $("#vol").oninput = e => { audio.volume = e.target.value / 100; };
  const tc = x => x.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  const pl = document.createElement("div"); pl.className = "pl";
  slides.forEach((s, i) => {
    const t = s.querySelector(".vinyl-label span")?.textContent || "", a = s.querySelector(".vinyl-label small")?.textContent || "";
    const b = document.createElement("button");
    b.innerHTML = `<b>${i + 1}</b><span>${tc(t)}<small>${tc(a)}</small></span><div class="eqm"><i></i><i></i><i></i></div>`;
    b.onclick = () => { dots[i].click(); if (audio.paused) play.click(); };
    pl.appendChild(b);
  });
  ex.after(pl);
  const idx = () => Math.max(0, slides.findIndex(s => s.classList.contains("active")));
  let notesT = null;
  function sync() {
    const on = !audio.paused, i = idx();
    player.classList.toggle("on", on);
    [...pl.children].forEach((b, k) => { b.classList.toggle("cur", k === i); b.classList.toggle("pl-on", on); });
    player.style.setProperty("--glow", getComputedStyle(slides[i]).getPropertyValue("--l2").trim() || "#f4c7d8");
    bars.forEach((b, k) => { b.style.height = on ? (6 + Math.abs(Math.sin(Date.now() / 260 + k * .7)) * 30 * (.4 + Math.random() * .6)) + "px" : "5px"; });
  }
  setInterval(sync, 180);
  function floatNotes() {
    if (audio.paused) return; const r = $(".record-stage")?.getBoundingClientRect(); if (!r || !r.width) return;
    burst(r.left + r.width * rnd(.3, .8), r.top + r.height * .4, 1, ["note"]);
  }
  audio.addEventListener("play", () => { notesT = setInterval(floatNotes, 700); });
  ["pause", "ended"].forEach(ev => audio.addEventListener(ev, () => clearInterval(notesT)));
});

/* ---------- 4. a prettier bouquet ---------- */
safe("bouquet", () => {
  const holder = $(".bouquet"); if (!holder) return;
  const BX = 170, BY = 262, D = a => a * Math.PI / 180;
  const rr = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join("");
  const mk = {
    peony: c => `<g stroke="#c4476f" stroke-opacity=".35" stroke-width="1.2"><g fill="${c[0]}">${rr(9, a => `<ellipse cy="-30" rx="15" ry="20" transform="rotate(${a})"/>`)}</g><g fill="${c[1]}">${rr(7, a => `<ellipse cy="-20" rx="13" ry="17" transform="rotate(${a + 20})"/>`)}</g><g fill="${c[2]}">${rr(5, a => `<ellipse cy="-11" rx="10" ry="13" transform="rotate(${a + 8})"/>`)}</g></g><circle r="5" fill="#ffd36e" opacity=".9"/>`,
    ranun: c => `<g stroke="#c4476f" stroke-opacity=".3" stroke-width="1"><g fill="${c[0]}">${rr(11, a => `<ellipse cy="-32" rx="9" ry="14" transform="rotate(${a})"/>`)}</g><g fill="${c[1]}">${rr(9, a => `<ellipse cy="-24" rx="8.5" ry="12" transform="rotate(${a + 16})"/>`)}</g><g fill="${c[2]}">${rr(7, a => `<ellipse cy="-16" rx="7.5" ry="10" transform="rotate(${a + 8})"/>`)}</g><g fill="${c[0]}">${rr(5, a => `<ellipse cy="-8" rx="6" ry="8" transform="rotate(${a + 30})"/>`)}</g></g><circle r="3" fill="#e8a43a"/>`,
    rose: c => `<g fill="${c[0]}" stroke="#b83b66" stroke-opacity=".5" stroke-width="1.5">${rr(5, a => `<ellipse cy="-26" rx="19" ry="21" transform="rotate(${a})"/>`)}</g><circle r="22" fill="${c[1]}" stroke="#b83b66" stroke-opacity=".5" stroke-width="1.5"/><g fill="none" stroke="#b83b66" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"><path d="M-16,-4 C-14,-22 14,-22 18,-4 C20,12 -2,18 -12,10"/><path d="M-8,-2 C-6,-12 8,-12 10,-2 C10,6 -2,9 -6,4"/><path d="M-2,0 C0,-5 5,-3 3,2"/></g>`,
    hydr: c => [[0, 0], [-17, -10], [17, -10], [-17, 10], [17, 10], [0, -20], [0, 20], [-34, 0], [34, 0], [-17, -30], [17, -30], [-17, 30], [17, 30]].map((p, i) => `<g transform="translate(${p[0]},${p[1]}) rotate(${i * 23})">${rr(4, a => `<ellipse cy="-6.5" rx="6.5" ry="9" fill="${c[i % 3]}" stroke="#e8749a" stroke-opacity=".35" stroke-width=".8" transform="rotate(${a})"/>`)}<circle r="2.2" fill="#ffd36e"/></g>`).join(""),
    cosmos: c => `<g fill="${c[0]}" stroke="#fff" stroke-opacity=".6" stroke-width="1.5">${rr(8, a => `<ellipse cy="-26" rx="13" ry="24" transform="rotate(${a})"/>`)}</g><circle r="8" fill="#ffd36e"/>`,
    daisy: c => `<g fill="${c[0]}" stroke="#e8749a" stroke-opacity=".3">${rr(14, a => `<ellipse cy="-30" rx="7" ry="19" transform="rotate(${a})"/>`)}</g><circle r="12" fill="#ffd36e"/><circle r="6" fill="#f4a43a"/>`,
    blossom: c => `<g fill="${c[0]}" stroke="#fff" stroke-opacity=".7" stroke-width="1.5">${rr(5, a => `<ellipse cy="-24" rx="17" ry="25" transform="rotate(${a})"/>`)}</g><circle r="9" fill="#ffd36e"/><circle r="4" fill="#f4a43a"/>`
  };
  const hl = '<circle r="46" fill="url(#hl)"/>';
  const put = (k, x, y, s, r, c) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${mk[k](c)}${hl}</g>`;
  const leaf = (x, y, ang, len, w, col) => `<g transform="translate(${x},${y}) rotate(${ang})"><path d="M0,0 C${w},${-len * .3} ${w * .6},${-len * .8} 0,${-len} C${-w * .6},${-len * .8} ${-w},${-len * .3} 0,0Z" fill="${col}" stroke="#4f8a50" stroke-opacity=".5" stroke-width="1.3"/><path d="M0,-4 L0,${-len + 10}" stroke="#4f8a50" stroke-opacity=".5" stroke-width="1.4"/><path d="M0,${-len * .35} l${w * .5},${-len * .15} M0,${-len * .55} l${-w * .45},${-len * .12}" stroke="#4f8a50" stroke-opacity=".3" stroke-width="1"/></g>`;
  const euc = (ex, ey, col) => { const mx = (BX + ex) / 2 + (ex < BX ? -16 : 16), my = (BY + ey) / 2; let t = `<path d="M${BX},${BY} Q${mx},${my} ${ex},${ey}" stroke="#7fae94" stroke-width="2.5" fill="none"/>`;
    for (let k = 1; k <= 7; k++) { const u = k / 8, x = (1 - u) * (1 - u) * BX + 2 * (1 - u) * u * mx + u * u * ex, y = (1 - u) * (1 - u) * BY + 2 * (1 - u) * u * my + u * u * ey, s = ex < BX ? -1 : 1;
      t += `<ellipse cx="${(x + s * 7).toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="6.5" fill="${col}" stroke="#6f9d86" stroke-opacity=".5"/><ellipse cx="${(x - s * 7).toFixed(1)}" cy="${(y - 3).toFixed(1)}" rx="8" ry="6.5" fill="${col}" opacity=".92" stroke="#6f9d86" stroke-opacity=".5"/>`; }
    return t + `<ellipse cx="${ex}" cy="${ey}" rx="7" ry="6" fill="${col}"/>`; };
  const gyp = (x, y, n) => Array.from({ length: n }, (_, k) => `<circle cx="${(x + Math.cos(k * 2.39) * (6 + k % 4 * 3)).toFixed(1)}" cy="${(y + Math.sin(k * 2.39) * (5 + k % 3 * 3)).toFixed(1)}" r="${2.4 + k % 3 * .8}" fill="#fff" stroke="#f3c6d3" stroke-width=".6"/>`).join("");
  let o = '<svg viewBox="-30 -26 400 428" role="img" aria-label="A bouquet of pink tulips, peonies and roses wrapped in paper" overflow="visible"><defs>' +
    '<linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcadb"/><stop offset="1" stop-color="#ee7a9f"/></linearGradient>' +
    '<linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9a8c0"/><stop offset="1" stop-color="#d95f88"/></linearGradient>' +
    '<linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8739a"/><stop offset="1" stop-color="#c24e78"/></linearGradient>' +
    '<linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9a3c0"/><stop offset=".5" stop-color="#ee6f9a"/><stop offset="1" stop-color="#d9507f"/></linearGradient>' +
    '<radialGradient id="hl" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<g id="tp"><path d="M-30,-6 C-36,-42 -22,-68 0,-80 C22,-68 36,-42 30,-6 C16,10 -16,10 -30,-6Z" fill="url(#gC)"/><path d="M-30,-6 C-35,-38 -26,-62 -10,-76 C-2,-46 -4,-18 6,8 C-14,10 -26,4 -30,-6Z" fill="url(#gA)"/><path d="M30,-6 C35,-38 26,-62 10,-76 C2,-46 4,-18 -6,8 C14,10 26,4 30,-6Z" fill="url(#gB)"/><path d="M6,8 C-4,-18 -2,-46 10,-76 M-6,8 C4,-18 2,-46 -10,-76" stroke="#c4476f" stroke-opacity=".35" stroke-width="1.5" fill="none"/><path d="M-19,-18 C-23,-38 -17,-54 -9,-64" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></g></defs>' +
    `<ellipse cx="170" cy="396" rx="70" ry="8" fill="#9c4d70" opacity=".18"/><g><animateTransform attributeName="transform" type="rotate" values="-1.2 ${BX} ${BY};1.2 ${BX} ${BY};-1.2 ${BX} ${BY}" dur="8s" repeatCount="indefinite"/>`;
  [[40, 120, "#a9cdb4"], [300, 120, "#9bc4a8"], [58, 58, "#9bc4a8"], [282, 58, "#a9cdb4"], [120, 22, "#a9cdb4"], [220, 22, "#9bc4a8"], [14, 190, "#9bc4a8"], [326, 190, "#a9cdb4"]].forEach(a => o += euc(a[0], a[1], a[2]));
  for (let i = 0; i < 22; i++) { const a = D(-78 + i * 7.1), Rr = 128 + (i % 4) * 15, ex = BX + Math.sin(a) * Rr * 1.25, ey = BY - Math.cos(a) * Rr * .98;
    o += `<path d="M${BX},${BY} Q${(BX + ex) / 2},${(BY + ey) / 2 + 8} ${ex.toFixed(1)},${ey.toFixed(1)}" stroke="#8cbf86" stroke-width="1.5" fill="none"/>` + gyp(ex, ey, 7); }
  [[-72, 150, 22, "#78b073"], [72, 150, 22, "#66a063"], [-52, 160, 24, "#86bd7e"], [52, 160, 24, "#74ad6f"], [-30, 150, 20, "#6fa86b"], [30, 150, 20, "#7fb67a"]].forEach(l => o += leaf(BX, BY, l[0], l[1], l[2], l[3]));
  const T = [[170, 70, 0, .98], [120, 92, -15, .92], [220, 92, 15, .92], [74, 138, -31, .86], [266, 138, 31, .86]];
  T.forEach(h => o += `<path d="M${BX},${BY} Q${(BX + h[0]) / 2},${(BY + h[1]) / 2 + 16} ${h[0]},${h[1] + 8}" stroke="#5f9a5e" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  T.forEach((h, i) => o += `<g transform="translate(${h[0]},${h[1]}) rotate(${h[2]}) scale(${h[3]})"><g><animateTransform attributeName="transform" type="rotate" values="-2 0 8;2.5 0 8;-2 0 8" dur="${(4 + i * .37).toFixed(2)}s" repeatCount="indefinite"/><use href="#tp"/></g></g>`);
  const P1 = ["#f9a8c0", "#fbc4d4", "#ffe0ea"], P2 = ["#ee7a9f", "#f59ab6", "#fbc4d4"], P3 = ["#ffc2d4", "#ffd6e3", "#fff0f5"], H = ["#f8c8dc", "#f4a9c8", "#ffffff"];
  o += put("hydr", 58, 176, .5, 0, H) + put("hydr", 282, 176, .5, 0, H);
  o += put("peony", 170, 132, .92, 10, P1) + put("peony", 116, 152, .8, -20, P2) + put("peony", 224, 152, .8, 25, P1);
  o += put("ranun", 142, 188, .46, 15, P3) + put("ranun", 198, 188, .46, -10, P3) + put("ranun", 88, 196, .4, 0, P2) + put("ranun", 252, 196, .4, 0, P3);
  o += put("rose", 104, 206, .56, 0, ["#f06292", "#f48fb1"]) + put("rose", 236, 206, .56, 0, ["#ee6f9a", "#f8a1bf"]) + put("rose", 170, 198, .62, 20, ["#f2799f", "#f9a8c0"]);
  o += put("cosmos", 64, 214, .36, 0, ["#ffc9da"]) + put("cosmos", 276, 214, .36, 0, ["#ffffff"]) + put("daisy", 132, 222, .3, 0, ["#ffffff"]) + put("daisy", 208, 222, .3, 0, ["#ffd6e3"]) + put("blossom", 170, 226, .3, 0, ["#ff9fbd"]);
  for (let i = 0; i < 11; i++) o += gyp(66 + i * 21, 230 + Math.sin(i * 1.9) * 6, 4);
  [[-78, 62, 17, "#6fa86b"], [78, 62, 17, "#78b073"], [-58, 66, 18, "#7fb67a"], [58, 66, 18, "#66a063"], [-38, 60, 16, "#78b073"], [38, 60, 16, "#86bd7e"], [-18, 54, 14, "#6fa86b"], [18, 54, 14, "#7fb67a"]].forEach(l => o += leaf(BX, BY + 2, l[0], l[1], l[2], l[3]));
  let sc = "M70,250"; for (let x = 70; x < 270; x += 20) sc += " q10,10 20,0";
  o += `<path d="${sc} L170,392Z" fill="#fff8ea" stroke="#5a3a44" stroke-width="3" stroke-linejoin="round"/><path d="M70,250 L170,392 L170,268Z" fill="#f1e2c6"/><path d="M270,250 L170,392 L170,268Z" fill="#fff3dc"/>` +
    `<path d="M96,262 Q170,290 244,262 L170,392Z" fill="#fde3ea" stroke="#5a3a44" stroke-width="2.4" stroke-linejoin="round"/><path d="M170,270 L170,392 M130,262 L170,392 M210,262 L170,392 M96,258 L170,392 M244,258 L170,392" stroke="#5a3a44" stroke-opacity=".22" stroke-width="1.4"/>` +
    `<path d="${sc.replace("M70,250", "M70,252")}" fill="none" stroke="#fbc4d4" stroke-width="5" stroke-linecap="round" opacity=".9"/>`;
  [[148, 300], [192, 304], [170, 328], [160, 352], [182, 354], [136, 284], [204, 286], [170, 372]].forEach(p => o += `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#f08fac" opacity=".7"/>`);
  o += '<path d="M102,296 Q170,324 238,296 L236,314 Q170,342 104,314Z" fill="url(#gR)" stroke="#5a3a44" stroke-width="2.2"/><path d="M106,300 Q170,326 234,300" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none"/>' +
    '<path d="M170,312 L142,372 L158,365 L166,382 L176,322Z" fill="#ee6f9a" stroke="#5a3a44" stroke-width="2.4" stroke-linejoin="round"/><path d="M170,312 L198,372 L182,365 L174,382 L164,322Z" fill="#f4799f" stroke="#5a3a44" stroke-width="2.4" stroke-linejoin="round"/>' +
    '<path d="M170,310 C122,276 98,318 120,334 C138,346 164,326 170,310Z" fill="#f4799f" stroke="#5a3a44" stroke-width="2.4"/><path d="M170,310 C218,276 242,318 220,334 C202,346 176,326 170,310Z" fill="#f78bad" stroke="#5a3a44" stroke-width="2.4"/>' +
    '<path d="M128,316 C140,308 152,314 160,318 M212,316 C200,308 188,314 180,318" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="170" cy="314" r="9" fill="#fbb5c9" stroke="#5a3a44" stroke-width="2.4"/>' +
    '<path d="M170,322 q10,26 22,36" stroke="#5a3a44" stroke-width="1.6" fill="none"/><path d="M0,7 C-14,-4 -7,-15 0,-8 C7,-15 14,-4 0,7Z" transform="translate(194,368)" fill="#f06292" stroke="#5a3a44" stroke-width="1.8"/></g>';
  [[20, 20], [320, 30], [-6, 150], [346, 140], [60, -6], [286, -8], [336, 250], [4, 260]].forEach((p, i) => o += `<path class="bq-tw" style="animation-delay:${i * .4}s" d="M0,-9 L2.2,-2.2 L9,0 L2.2,2.2 L0,9 L-2.2,2.2 L-9,0 L-2.2,-2.2Z" transform="translate(${p[0]},${p[1]})" fill="#ffd36e" stroke="#e9a93a" stroke-width="1"/>`);
  holder.innerHTML = o + "</svg>";
  $(".bouquet-wrap").addEventListener("click", e => { burstAt(e.currentTarget); });
});

/* ---------- 5. a prettier cake ---------- */
safe("cake", () => {
  const btn = $("#open-final"); if (!btn) return;
  const INK = "#5a3a44";
  const scallop = (x0, x1, top, fill) => { let y = top + 16, d = `M${x0},${top} L${x0},${y}`, x = x0, i = 0; while (x < x1 - .5) { const w = Math.min(20, x1 - x), dep = 10 + (i * 7) % 17; d += ` q${w / 2},${dep} ${w},0`; x += w; i++; } d += ` L${x1},${top} Z`; return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`; };
  const rect = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${f}" stroke="${INK}" stroke-width="3"/>`;
  const heart = (x, y, k, c) => `<path d="M0,6 C-12,-4 -6,-14 0,-7 C6,-14 12,-4 0,6Z" transform="translate(${x},${y}) scale(${k})" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`;
  const flower = (x, y, k, c) => `<g transform="translate(${x},${y}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-6" rx="4.6" ry="6.4" fill="${c}" stroke="${INK}" stroke-width="1" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#ffd36e" stroke="${INK}" stroke-width=".8"/></g>`;
  const berry = (x, y) => `<g transform="translate(${x},${y})"><path d="M0,-9 C9,-9 12,-1 8,6 C5,11 -5,11 -8,6 C-12,-1 -9,-9 0,-9Z" fill="#e8456c" stroke="${INK}" stroke-width="2"/><path d="M-6,-9 q6,-6 12,0 q-6,3 -12,0Z" fill="#6fa86b" stroke="${INK}" stroke-width="1.5"/>${[[-3, -2], [3, -2], [0, 3], [-4, 4], [4, 4]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx=".9" ry="1.4" fill="#ffe3a0"/>`).join("")}<circle cx="-3" cy="-4" r="1.6" fill="#fff" opacity=".7"/></g>`;
  let s = '<svg viewBox="0 0 320 342" aria-hidden="true"><defs><linearGradient id="gF" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a2e"/><stop offset=".55" stop-color="#ffb531"/><stop offset="1" stop-color="#fff3a0"/></linearGradient></defs>';
  s += `<ellipse cx="160" cy="326" rx="62" ry="9" fill="#ffe3ec" stroke="${INK}" stroke-width="3"/><path d="M146,294 L174,294 L170,324 L150,324Z" fill="#ffe3ec" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="160" cy="286" rx="146" ry="13" fill="#ffe3ec" stroke="${INK}" stroke-width="3"/>`;
  for (let x = 30; x < 292; x += 18) s += `<circle cx="${x}" cy="289" r="2.2" fill="#fff"/>`;
  s += rect(40, 196, 240, 84, "#fbc4d4") + scallop(40, 280, 196, "#f27ba3");
  s += heart(92, 258, 1.5, "#fff") + heart(228, 258, 1.5, "#fff") + flower(62, 244, 1.3, "#fff") + flower(258, 244, 1.3, "#fff") + flower(62, 266, 1, "#ffd6e3") + flower(258, 266, 1, "#ffd6e3");
  s += `<text x="160" y="268" text-anchor="middle" font-family="Sacramento,cursive" font-size="50" font-weight="700" fill="#ffd36e" stroke="${INK}" stroke-width="1.4" paint-order="stroke">18</text>`;
  for (let x = 54; x < 280; x += 16) s += `<circle cx="${x}" cy="274" r="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
  s += rect(70, 138, 180, 64, "#fff0f4") + scallop(70, 250, 138, "#f9a8c0");
  const sc = ["#f08fac", "#ffd36e", "#fff", "#e8749a", "#ff9a6b"];
  for (let i = 0; i < 18; i++) { const x = 82 + (i * 43) % 156, y = 148 + (i * 29) % 44; s += `<rect x="${x}" y="${y}" width="9" height="3.2" rx="1.6" fill="${sc[i % 5]}" stroke="${INK}" stroke-width=".6" transform="rotate(${(i * 47) % 180} ${x + 4} ${y + 1})"/>`; }
  s += flower(90, 186, 1.1, "#f27ba3") + flower(230, 186, 1.1, "#f27ba3") + flower(160, 188, 1.1, "#fff");
  for (let x = 84; x < 240; x += 14) s += `<circle cx="${x}" cy="196" r="3.5" fill="#f27ba3" stroke="${INK}" stroke-width="1.2"/>`;
  s += rect(100, 88, 120, 52, "#f7a1bd") + scallop(100, 220, 88, "#fff");
  for (let x = 110; x < 220; x += 14) s += `<circle cx="${x}" cy="134" r="3" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
  s += berry(110, 82) + berry(210, 82) + `<path d="M126,80 q10,-10 20,0 M194,80 q-10,-10 -20,0" stroke="${INK}" stroke-width="0" fill="none"/>`;
  [138, 160, 182].forEach(cx => {
    s += `<rect x="${cx - 4}" y="58" width="8" height="30" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${cx - 4},66 h8 M${cx - 4},74 h8 M${cx - 4},82 h8" stroke="#f08fac" stroke-width="3"/>`;
    s += `<path class="sm" d="M${cx},50 q-6,-8 0,-14 q6,-6 0,-14" stroke="#b9a7ad" stroke-width="2" fill="none"/>`;
    s += `<g class="fl2"><circle cx="${cx}" cy="48" r="16" fill="#ffd36e" opacity=".28"/><path d="M${cx},32 C${cx + 10},46 ${cx + 9},58 ${cx},58 C${cx - 9},58 ${cx - 10},46 ${cx},32Z" fill="url(#gF)"/><ellipse cx="${cx}" cy="52" rx="3.5" ry="6" fill="#fff6c4"/></g>`;
  });
  [[30, 70], [292, 90], [62, 28], [262, 36], [18, 170], [302, 176], [285, 240], [36, 246]].forEach((p, i) => s += `<path class="tw" style="animation-delay:${(i * .35).toFixed(2)}s" d="M0,-9 L2.2,-2.2 L9,0 L2.2,2.2 L0,9 L-2.2,2.2 L-9,0 L-2.2,-2.2Z" transform="translate(${p[0]},${p[1]})" fill="#ffd36e" stroke="#e9a93a" stroke-width="1"/>`);
  btn.innerHTML = '<span class="cake-ring"></span>' + s + "</svg>";
  btn.addEventListener("click", () => burstAt(btn));
});

/* ---------- 6. the letter ---------- */
safe("letter", () => {
  const paper = $(".letter-paper"), body = $(".letter-body"); if (!paper || !body) return;
  const words = body.textContent.trim().split(/\s+/); body.textContent = "";
  words.forEach((w, i) => { const sp = document.createElement("span"); sp.className = "w"; sp.style.setProperty("--i", i); sp.textContent = w; body.appendChild(sp); body.appendChild(document.createTextNode(" ")); });
  paper.insertAdjacentHTML("beforeend", `<svg class="stk stk-t" viewBox="0 0 40 72" aria-hidden="true"><use href="#i-tulip"/></svg><svg class="stk stk-b" viewBox="0 0 64 64" aria-hidden="true"><use href="#i-bow"/></svg><button class="seal" aria-label="Tap the seal">${ic("heart")}</button>`);
  paper.querySelector(".seal").addEventListener("click", e => burstAt(e.currentTarget));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { paper.classList.add("read"); io.disconnect(); } }), { threshold: .25 });
  io.observe(paper);
});

/* ---------- 7. balloons + celebration on the final page ---------- */
safe("final", () => {
  const fin = $("#final"); if (!fin) return;
  const wrap = document.createElement("div"); wrap.className = "balloons";
  ["#f7a8c4", "#fbc4d4", "#f08fac", "#ffd6e3", "#e8749a", "#f9b9cf", "#ffc2d4", "#f4799f"].forEach((c, i) => {
    const b = document.createElement("i");
    b.style.cssText = `--b:${c};--sx:${rnd(-60, 60)}px;left:${6 + i * 12}%;animation-duration:${14 + rnd(0, 10)}s;animation-delay:-${rnd(0, 14)}s;width:${40 + rnd(0, 18)}px;height:${50 + rnd(0, 20)}px`;
    wrap.appendChild(b);
  });
  fin.prepend(wrap);
  new MutationObserver(() => { if (fin.classList.contains("active")) { setTimeout(() => { for (let k = 0; k < 4; k++) setTimeout(() => burst(innerWidth * rnd(.2, .8), innerHeight * rnd(.15, .5), 14), k * 350); }, 500); } }).observe(fin, { attributes: true, attributeFilter: ["class"] });
});
})();
