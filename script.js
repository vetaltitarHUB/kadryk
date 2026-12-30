const ENDPOINT = "";
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:1119px)");
const all = (s, r = document) => [...r.querySelectorAll(s)], wait = t => new Promise(r => setTimeout(r, t));
const VER = document.currentScript.src.split("?")[1] || "";
const EXT = document.createElement("video").canPlayType('video/mp4; codecs="av01.0.04M.08"') ? ".av1.mp4" : ".mp4";
const films = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  if (on && !calm && !navigator.connection?.saveData) { if (!v.src) v.src = v.dataset.src + EXT; v.play().catch(() => {}); } else v.pause();
}), { rootMargin: "80px" });
const pics = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on) { v.poster = v.dataset.poster; pics.unobserve(v); } }), { rootMargin: "700px" });
all("video[data-poster]").forEach(v => pics.observe(v));
const near = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("near", e.isIntersecting)), { rootMargin: "120px" }); // вне экрана анимации стоят
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.closest(".slide").classList.add("live"); seen.unobserve(e.target); } }), { threshold: .3 });
const spot = (e, box) => { let x = 0, y = 0, c = e; while (c && c !== box) { x += c.offsetLeft; y += c.offsetTop; c = c.offsetParent; if (c && c !== box) { x += c.clientLeft; y += c.clientTop; } } return [x, y]; };
const draw = s => {
  const ol = s.querySelector(".calls"), svg = s.querySelector(".lines");
  if (!ol || !svg || !s.offsetWidth) return;
  if (getComputedStyle(ol).position !== "absolute") { svg.innerHTML = ""; return; }
  const w = s.offsetWidth, k = w / 1200, rows = ol.classList.contains("rw");
  svg.setAttribute("viewBox", `0 0 ${w} ${s.offsetHeight}`);
  svg.innerHTML = [...ol.children].map(li => {
    const [x, y] = spot(s.querySelector(`.dot[data-n="${li.dataset.d}"]`), s), t = rows ? li : li.querySelector("b"), [tx, ty] = spot(t, s), left = li.classList.contains("l"), q = rows ? 0 : 13 * k;
    const ax = left ? tx + t.offsetWidth + q : tx - q, ay = ty + t.offsetHeight / 2, e = ax + Math.sign(x - ax) * Math.min(24 * k, Math.abs(x - ax) / 2);
    return `<path d="M${ax} ${ay}H${e}L${x} ${y}"/><circle cx="${ax}" cy="${ay}" r="${5 * k}"/>`;
  }).join("");
};
const ro = new ResizeObserver(es => es.forEach(e => draw(e.target)));
document.fonts?.ready.then(() => all(".stage").forEach(draw));
const turns = [];
const cycle = st => {
  const keys = new Map(all("[data-d],[data-n],[data-k]", st).map(e => [e, (e.dataset.d || e.dataset.n || e.dataset.k).split(",").map(Number)])), n = Math.max(0, ...[...keys.values()].flat());
  if (n < 2) return;
  let cur = 0, hold = false;
  const set = k => { cur = k; keys.forEach((v, e) => e.classList.toggle("on", v.includes(k))); all(".lines>*", st).forEach((e, j) => e.classList.toggle("on", j >> 1 === k - 1)); };
  set(1);
  st.addEventListener("pointerover", e => { const t = e.pointerType === "mouse" && e.target.closest("[data-d],[data-n],[data-k]"); if (t && !keys.get(t).includes(cur)) { hold = true; set(keys.get(t)[0]); } });
  st.addEventListener("pointerleave", () => { hold = false; });
  turns.push(() => { if (!hold && st.offsetWidth && st.closest(".near") && !st.closest(".mv")) set(cur % n + 1); });
};
if (!calm) setInterval(() => turns.forEach(f => f()), 2600);
const month = box => {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), name = new Intl.DateTimeFormat("uk", { month: "long", year: "numeric" }).format(now).replace(/\s*р\.$/, "");
  let n = 0, html = `<b>${name[0].toUpperCase() + name.slice(1)}</b>` + ["пн", "вт", "ср", "чт", "пт", "сб", "нд"].map(d => `<s>${d}</s>`).join("") + "<u></u>".repeat((new Date(y, m, 1).getDay() + 6) % 7);
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) html += [1, 3, 5].includes(new Date(y, m, d).getDay()) && n < 12 ? `<u class="p ${["", "v", "s"][n++ % 3]}">${d}</u>` : `<u>${d}</u>`;
  box.innerHTML = html;
};
const wake = s => { // оживить сцену: ролики, календарь, ползунок старого фото, линии, подсветку
  all("video[data-src]", s).forEach(v => films.observe(v));
  all(".days", s).forEach(month);
  all("input[type=range]", s).forEach(r => r.addEventListener("input", () => { const b = r.closest(".bx"); b.classList.add("hand"); b.style.setProperty("--x", r.value + "%"); }));
  all(".stage", s).forEach(st => { cycle(st); ro.observe(st); seen.observe(st); });
};
const need = {}, parts = {};
window.stil = (id, d) => need[id](d); // так отзывается файл s/раздел-номер.js
const bring = id => parts[id] ||= new Promise((ok, no) => {
  const s = document.createElement("script");
  need[id] = ok; s.src = `s/${id}.js?${VER}`;
  s.onerror = () => { delete parts[id]; s.remove(); no(Error(id)); };
  document.head.append(s);
});
const EASE = "cubic-bezier(.62,0,.16,1)", SOFT = "cubic-bezier(.2,.75,.25,1)";
const FX = { // длительность и положение стиля, сдвинутого на p экранов (−1…1)
  strichka: [760, p => `translateX(${p * 100}%)`],
  kub: [950, (p, w) => `translateZ(${-w / 2}px) rotateY(${p * 90}deg) translateZ(${w / 2}px)`],
  vitryna: [880, p => `translateX(${p * 82}%) translateZ(${Math.abs(p) * -420}px) rotateY(${p * -42}deg)`],
  klyn: [880, p => `translateX(${p * 16}%)`]
};
const carousel = car => {
  const view = car.querySelector(".view"), btn = all(".tabs button", car), tri = all(".tri", car), wed = car.querySelector(".wed"), S = [car.querySelector(".slide")], N = btn.length, fx = car.dataset.fx, [LONG, pos] = FX[fx];
  let at = 0, busy = false;
  const mod = k => (k + N) % N, F = p => ({ transform: pos(p, view.clientWidth) });
  const mark = () => {
    btn.forEach((b, k) => b.setAttribute("aria-pressed", k === at));
    tri.forEach((t, k) => { const n = btn[mod(at + (k ? 1 : -1))].textContent; t.lastElementChild.textContent = n; t.setAttribute("aria-label", (k ? "Наступний стиль: " : "Попередній стиль: ") + n); });
  };
  const load = async k => {
    const d = await bring(btn[k].dataset.s), st = document.createElement("style"), box = document.createElement("div"), s = document.createElement("article");
    st.textContent = d.css; document.head.append(st);
    box.innerHTML = `<svg>${d.sym}</svg>`; all("symbol", box).forEach(e => document.getElementById(e.id) || document.querySelector(".sprite").append(e));
    s.className = `slide pre mv ${d.c}`; s.innerHTML = d.html; view.append(s);
    await Promise.race([Promise.all(all("img", s).map(e => { e.loading = "eager"; return e.decode().catch(() => {}); })), wait(1500)]);
    s.classList.remove("pre", "mv"); wake(s);
    return S[k] = s;
  };
  const P = [Promise.resolve(S[0])], get = k => P[k] ||= load(k).catch(e => { P[k] = null; throw e; }); // стиль со страницы или из сети, один раз
  const wedge = (a, b, d, h, o) => { // «клин»: новый стиль раскрывается узким треугольником
    const w = view.clientWidth, c = Math.min(Math.max(innerHeight / 2 + 35 - view.getBoundingClientRect().top, 0), h), x = d > 0 ? w : 0, cut = (tip, half) => ({ clipPath: `polygon(${x}px ${c - half}px,${x}px ${c + half}px,${tip}px ${c}px)` });
    const K = [cut(d > 0 ? w - 40 : 40, innerHeight * .3), cut(d > 0 ? -1.2 * w : 2.2 * w, 2.1 * Math.max(c, h - c))];
    wed.classList.add("go");
    return [wed.animate(K, { ...o, duration: o.duration * .9 }), b.animate(K, { ...o, delay: Math.min(40, o.duration) })];
  };
  const flip = async (k, d, dx = 0) => {
    busy = true; car.classList.remove("bad");
    const t = setTimeout(() => car.classList.add("wait"), 120); let b;
    try { b = await get(k); } catch { car.classList.add("bad"); }
    clearTimeout(t); car.classList.remove("wait");
    if (!b) { await back(dx); busy = false; return; }
    const a = S[at], w = view.clientWidth, h0 = a.offsetHeight, o = { duration: calm ? 1 : LONG, easing: dx ? SOFT : EASE, fill: "both" };
    [a, b].forEach(s => s.classList.add("mv")); b.classList.add("in");
    const h1 = b.offsetHeight, r = view.getBoundingClientRect(), run = [view.animate([{ height: h0 + "px" }, { height: h1 + "px" }], o), a.animate([F(dx / w), F(fx === "klyn" ? 0 : -d)], o)];
    if (fx === "klyn") run.push(...wedge(a, b, d, Math.max(h0, h1), o));
    else { view.style.perspectiveOrigin = `50% ${innerHeight / 2 + 35 - r.top}px`; run.push(b.animate([F(d + dx / w), F(0)], o)); }
    if (!calm) for (const [s, u] of [[a, -.5 * d], [b, d]]) all(".px", s).forEach(e => { // слои сцены догоняют с разной скоростью
      const v = { transform: `translateX(${e.style.getPropertyValue("--k") * u * (small.matches ? .4 : 1)}px)` }, z = { transform: "none" };
      e.animate(s === b ? [v, z] : [z, v], { duration: 1050, easing: "cubic-bezier(.16,.8,.24,1)" });
    });
    at = k; mark();
    if (small.matches && r.top < -60) car.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    await Promise.all(run.map(e => e.finished));
    a.classList.remove("mv", "on"); b.classList.remove("mv", "in"); b.classList.add("on"); wed.classList.remove("go");
    [a, b, view].forEach(e => { e.style.transform = e.style.height = ""; }); run.forEach(e => e.cancel()); all(".stage", b).forEach(draw);
    busy = false;
  };
  const step = d => busy ? null : flip(mod(at + d), d), go = k => busy || k === at ? null : flip(k, k > at ? 1 : -1);
  let g = null;
  const side = () => S[mod(at + (g.dx < 0 ? 1 : -1))];
  const back = async dx => { // не дотянули: вернуть на место
    const a = S[at], L = [a, ...S.filter(s => s && s !== a && s.classList.contains("mv"))], w = view.clientWidth, d = dx < 0 ? 1 : -1;
    if (dx) await Promise.all(L.map(s => s.animate([F((s === a ? 0 : d) + dx / w), F(s === a ? 0 : d)], { duration: calm ? 1 : 260, easing: SOFT }).finished));
    L.forEach(s => { s.classList.remove("mv", "in"); s.style.transform = ""; }); view.style.height = "";
  };
  view.addEventListener("dragstart", e => e.preventDefault());
  view.addEventListener("pointerdown", e => { if (!busy && !e.button && !e.target.closest("input,a,button")) g = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0 }; });
  addEventListener("pointermove", e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, a = S[at], w = view.clientWidth;
    if (!g.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      g.on = true; view.style.height = a.offsetHeight + "px"; a.classList.add("mv");
    }
    if (!g.dx || Math.sign(dx) !== Math.sign(g.dx)) { S.forEach(s => { if (s && s !== a && s.classList.contains("mv")) { s.classList.remove("mv", "in"); s.style.transform = ""; } }); get(mod(at + (dx < 0 ? 1 : -1))).catch(() => {}); }
    g.dx = dx || 1; Object.assign(a.style, F(dx / w));
    const b = side();
    if (fx !== "klyn" && b) { b.classList.add("mv", "in"); Object.assign(b.style, F((dx < 0 ? 1 : -1) + dx / w)); }
  });
  const drop = async e => {
    if (!g || e.pointerId !== g.id) return;
    const { on, dx } = g; g = null;
    if (!on) return;
    if (e.type === "pointerup" && Math.abs(dx) > 55) return flip(mod(at + (dx < 0 ? 1 : -1)), dx < 0 ? 1 : -1, dx);
    busy = true; await back(dx); busy = false;
  };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  let idle = 0; // тачпад: один жест = один стиль
  view.addEventListener("wheel", e => {
    if (Math.abs(e.deltaX) < 8 || Math.abs(e.deltaX) < 1.5 * Math.abs(e.deltaY)) return;
    e.preventDefault(); if (!idle) step(Math.sign(e.deltaX));
    clearTimeout(idle); idle = setTimeout(() => { idle = 0; }, 180);
  }, { passive: false });
  tri.forEach((t, k) => { const d = k ? 1 : -1; t.addEventListener("click", () => step(d)); t.addEventListener("pointerenter", () => get(mod(at + d)).catch(() => {})); });
  btn.forEach((b, k) => { b.addEventListener("click", () => go(k)); b.addEventListener("pointerenter", () => get(k).catch(() => {})); });
  car.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !e.target.matches("input")) { e.preventDefault(); step(d); } });
  mark(); wake(S[0]); near.observe(car);
  return car.box = { step, go, S, get at() { return at; }, get busy() { return busy; } };
};
const cars = all(".car").map(carousel);
all(".hero").forEach(e => near.observe(e));
addEventListener("load", () => all("video[data-src]").forEach(v => v.closest(".slide") || films.observe(v))); // ролики первого экрана ждут, пока загрузится сама страница
const f = document.querySelector("form"), test = f.querySelector(".test");
test.hidden = !!ENDPOINT;
const phone = s => {
  const d = s.replace(/\D/g, "");
  if (/[^\d\s()+\-.]/.test(s)) return null;
  if (/^0\d{9}$/.test(d)) return "+38" + d;
  if (/^380\d{9}$/.test(d)) return "+" + d;
  return s.trim().startsWith("+") && !d.startsWith("380") && d.length >= 10 && d.length <= 15 ? "+" + d : null;
};
const err = (i, t) => { i.setAttribute("aria-invalid", t ? "true" : "false"); document.getElementById(i.id + "-e").textContent = t; };
f.addEventListener("submit", async ev => {
  ev.preventDefault();
  const n = f.elements.name, p = f.elements.phone, num = phone(p.value);
  err(n, n.value.trim().length < 2 ? "Напишіть, як до вас звертатися" : "");
  err(p, num ? "" : "Перевірте номер, наприклад 067 000 00 00");
  const bad = f.querySelector("[aria-invalid=true]");
  if (bad) return bad.focus();
  if (f.elements.site.value) return; // ловушка для ботов
  const b = f.querySelector("button"), fail = f.querySelector(".fail");
  b.disabled = true; fail.textContent = "";
  try {
    if (ENDPOINT) {
      const r = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ name: n.value.trim(), phone: num }) });
      if (!r.ok) throw 0;
    }
    f.innerHTML = '<p class="ok" role="status" tabindex="-1"></p>';
    const o = f.firstChild;
    o.textContent = ENDPOINT ? "Дякуємо! Скоро зателефонуємо." : "Дякуємо! Скоро зателефонуємо. (Тестовий режим: заявку не надіслано)";
    o.focus();
  } catch (e) { b.disabled = false; fail.textContent = "Не вдалося надіслати. Спробуйте ще раз."; }
});
