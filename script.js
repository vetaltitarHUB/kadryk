// Куда уходит заявка. Пусто = тестовый режим: ничего не отправляется.
const ENDPOINT = "";
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const all = (s, r = document) => [...r.querySelectorAll(s)];

// Ролики играют, только когда они на экране и их раздел открыт
const clips = all("video[data-src]");
const films = () => clips.forEach(v => {
  const s = v.closest(".slide");
  if (v.near && !calm && (!s || s.dataset.p === "0")) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
});
const io = new IntersectionObserver(es => { es.forEach(e => { e.target.near = e.isIntersecting; }); films(); }, { rootMargin: "120px" });
clips.forEach(v => io.observe(v));

// Линии от сносок к точкам (на телефоне вместо линий номера). Считаем по разметке: поворот и сдвиг слайда не мешают
const spot = (e, box) => { let x = 0, y = 0, c = e; while (c && c !== box) { x += c.offsetLeft; y += c.offsetTop; c = c.offsetParent; if (c && c !== box) { x += c.clientLeft; y += c.clientTop; } } return [x, y]; };
const draw = s => {
  const ol = s.querySelector(".calls"), svg = s.querySelector(".lines");
  if (!ol || !svg) return;
  if (getComputedStyle(ol).position !== "absolute") { svg.innerHTML = ""; return; }
  const w = s.offsetWidth, k = w / 1200;
  svg.setAttribute("viewBox", `0 0 ${w} ${s.offsetHeight}`);
  svg.innerHTML = [...ol.children].map(li => {
    const [x, y] = spot(s.querySelector(`.dot[data-n="${li.dataset.d}"]`), s), t = li.querySelector("b"), [tx, ty] = spot(t, s), right = li.classList.contains("l");
    const ax = right ? tx + t.offsetWidth + 13 * k : tx - 13 * k, ay = ty + t.offsetHeight / 2;
    const e = ax + Math.sign(x - ax) * Math.min(24 * k, Math.abs(x - ax) / 2);
    return `<path d="M${ax} ${ay}H${e}L${x} ${y}"/><circle cx="${ax}" cy="${ay}" r="${5 * k}"/>`;
  }).join("");
};
const ro = new ResizeObserver(es => es.forEach(e => draw(e.target)));
all(".stage").forEach(s => ro.observe(s));
document.fonts?.ready.then(() => all(".stage").forEach(draw));

// ───── Карусель направлений: листать треугольниками, вкладками, пальцем, мышью, стрелками ─────
const car = document.querySelector(".car"), view = car.querySelector(".view"), S = all(".slide", view), N = S.length;
const tabs = all(".tabs a", car), tri = all(".tri", car), wed = car.querySelector(".wed"), phone390 = matchMedia("(max-width:1119px)");
let at = Math.max(0, S.findIndex(s => "#" + s.id === location.hash)), busy = false;
const mod = k => (k % N + N) % N, rel = (k, d = mod(k - at)) => d > N / 2 ? d - N : d;
const wait = t => new Promise(r => setTimeout(r, t));
const fit = () => { // на телефоне высота карусели = высота открытого раздела
  if (!phone390.matches) return view.style.removeProperty("--h");
  view.style.setProperty("--h", "0px"); view.style.setProperty("--h", S[at].offsetHeight + "px");
};
const place = () => {
  S.forEach((s, k) => {
    const p = rel(k);
    s.style.transition = Math.abs(p - (s.dataset.p ?? p)) > 1 ? "none" : ""; // дальний раздел переставляем незаметно
    s.dataset.p = p; s.style.setProperty("--p", p); s.inert = p !== 0;
  });
  tabs.forEach((a, k) => k === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  tri.forEach((b, k) => { const n = S[mod(at + (k ? 1 : -1))]; b.lastElementChild.textContent = n.dataset.name; b.style.setProperty("--c", n.dataset.glow); });
  fit(); films();
};
const shift = dx => S.forEach(s => { s.style.setProperty("--dx", dx + "px"); s.style.setProperty("--dr", dx / view.clientWidth * 90 + "deg"); });
const wedge = (from, to, d) => { // вариант 4: новый раздел раскрывается узким треугольником
  const w = view.clientWidth, h = Math.max(from.offsetHeight, to.offsetHeight), c = Math.min(Math.max(innerHeight / 2 + 35 - view.getBoundingClientRect().top, 0), h);
  const x = d > 0 ? w : 0, cut = (tip, half) => ({ clipPath: `polygon(${x}px ${c - half}px,${x}px ${c + half}px,${tip}px ${c}px)` });
  const K = [cut(d > 0 ? w - 40 : 40, innerHeight * .3), cut(d > 0 ? -1.2 * w : 2.2 * w, 2.1 * Math.max(c, h - c))], ease = "cubic-bezier(.55,0,.25,1)";
  from.classList.add("out"); wed.classList.add("go");
  wed.animate(K, { duration: 800, easing: ease, fill: "forwards" });
  to.animate(K, { duration: 900, delay: 40, easing: ease, fill: "backwards" }).onfinish = () => { from.classList.remove("out"); wed.classList.remove("go"); wed.getAnimations().forEach(a => a.cancel()); };
};
const step = async d => {
  if (busy) return;
  busy = true;
  const from = S[at], v = car.dataset.v; at = mod(at + d);
  if (v === "2") view.style.perspectiveOrigin = `50% ${innerHeight / 2 + 35 - view.getBoundingClientRect().top}px`;
  if (v === "4" && !calm) wedge(from, S[at], d);
  shift(0); place();
  if (phone390.matches && car.getBoundingClientRect().top < -60) car.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  await wait(calm ? 0 : { 1: 760, 2: 960, 3: 860, 4: 980 }[v]);
  busy = false;
};
const go = async k => { while (busy) await wait(60); while (k !== at) await step(Math.sign(rel(k))); };
car.classList.add("js"); place();
document.fonts?.ready.then(fit); addEventListener("load", fit);
let wide = innerWidth; addEventListener("resize", () => { if (wide !== innerWidth) { wide = innerWidth; fit(); } });
tri.forEach((b, k) => b.addEventListener("click", () => step(k ? 1 : -1)));
car.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !e.target.matches("input")) { e.preventDefault(); step(d); } });
document.addEventListener("click", e => { // ссылки меню и плашек открывают нужный раздел карусели
  const a = e.target.closest('a[href^="#"]'), k = a ? S.findIndex(s => "#" + s.id === a.hash) : -1;
  if (k < 0) return;
  e.preventDefault(); history.replaceState(null, "", a.hash);
  if (!car.contains(a)) car.scrollIntoView();
  go(k);
});
if (S.some(s => "#" + s.id === location.hash)) requestAnimationFrame(() => car.scrollIntoView({ behavior: "instant" }));
// пальцем или мышью
let g = null, dragged = false;
view.addEventListener("dragstart", e => e.preventDefault());
view.addEventListener("pointerdown", e => { dragged = false; if (!e.button && !busy && !e.target.closest("input,a,button")) g = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0 }; });
addEventListener("pointermove", e => {
  if (!g || e.pointerId !== g.id) return;
  const dx = e.clientX - g.x;
  if (!dragged) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return; dragged = true; car.classList.add("drag"); }
  g.dx = dx; shift(dx);
});
const drop = e => {
  if (!g || e.pointerId !== g.id) return;
  const dx = e.type === "pointercancel" ? 0 : g.dx; g = null;
  if (!dragged) return;
  car.classList.remove("drag");
  if (Math.abs(dx) > 55) step(dx < 0 ? 1 : -1); else shift(0);
};
addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
view.addEventListener("click", e => { if (e.target === view && !dragged) step(e.clientX < innerWidth / 2 ? -1 : 1); }); // нажали на край соседнего раздела
let idle = 0; // тачпад: один жест = один раздел
view.addEventListener("wheel", e => {
  if (Math.abs(e.deltaX) < 8 || Math.abs(e.deltaX) < 1.5 * Math.abs(e.deltaY)) return;
  e.preventDefault(); if (!idle) step(Math.sign(e.deltaX));
  clearTimeout(idle); idle = setTimeout(() => { idle = 0; }, 180);
}, { passive: false });
// панель «Варіант 1–4»: только для выбора, в готовом сайте её нет
const pick = document.querySelector(".pick");
if (pick) {
  const set = n => { car.classList.add("drag"); car.dataset.v = n; all("button", pick).forEach(b => { b.setAttribute("aria-pressed", b.dataset.v === n); if (b.dataset.v === n) pick.querySelector("small").textContent = b.dataset.t; }); place(); view.offsetWidth; car.classList.remove("drag"); all(".stage").forEach(draw); };
  set(new URLSearchParams(location.search).get("v") || car.dataset.v);
  pick.addEventListener("click", async e => { const b = e.target.closest("button"); if (!b || busy) return; set(b.dataset.v); car.scrollIntoView({ behavior: "instant" }); await wait(450); step(1); });
}

// Слои: строка панели и предмет на столе подсвечиваются вместе
const ps = document.querySelector(".ps"), parts = all("[data-k]", ps);
let cur = 1, hold = false, seen = false;
const light = k => { cur = k; parts.forEach(e => e.classList.toggle("on", +e.dataset.k === k)); };
light(1);
new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(ps);
if (!calm) setInterval(() => { if (seen && !hold && !ps.closest("[inert]")) light(cur % 7 + 1); }, 2600);
ps.addEventListener("pointerover", e => { const t = e.target.closest("[data-k]"); if (t) { hold = true; light(+t.dataset.k); } });
ps.addEventListener("pointerleave", () => { hold = false; });

// Старое фото: потянуть линию
const old = document.querySelector(".o1 .bx");
old.querySelector("input").addEventListener("input", e => { old.classList.add("hand"); old.style.setProperty("--x", e.target.value + "%"); });

// Календарь публикаций: текущий месяц, 12 постов (пн, ср, пт)
const now = new Date(), y = now.getFullYear(), m = now.getMonth(), box = document.querySelector(".days");
const name = new Intl.DateTimeFormat("uk", { month: "long", year: "numeric" }).format(now).replace(/\s*р\.$/, "");
let html = `<b>${name[0].toUpperCase() + name.slice(1)}</b>` + ["пн", "вт", "ср", "чт", "пт", "сб", "нд"].map(d => `<s>${d}</s>`).join(""), n = 0;
html += "<u></u>".repeat((new Date(y, m, 1).getDay() + 6) % 7);
for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
  const w = new Date(y, m, d).getDay(), post = [1, 3, 5].includes(w) && n < 12;
  html += post ? `<u class="p ${["", "v", "s"][n++ % 3]}">${d}</u>` : `<u>${d}</u>`;
}
box.innerHTML = html;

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
