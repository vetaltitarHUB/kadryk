const ENDPOINT = "https://script.google.com/macros/s/AKfycbyahLZJlQruv5EC_L5z55tpya9gItT9su6pVruPNEjgAxk6JDz_uPaXXknKPcZ7zqZr/exec";
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:1119px)");
const all = (s, r = document) => [...r.querySelectorAll(s)], wait = t => new Promise(r => setTimeout(r, t));
const VER = document.currentScript.src.split("?")[1] || "";
const EXT = document.createElement("video").canPlayType('video/mp4; codecs="av01.0.04M.08"') ? ".av1.mp4" : ".mp4";
const film = (v, on) => { if (on && !calm && !navigator.connection?.saveData) { if (!v.src) v.src = v.dataset.src + EXT; if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); };
const films = new IntersectionObserver(es => es.forEach(e => film(e.target, e.isIntersecting)), { rootMargin: "80px" });
const walls = new IntersectionObserver(es => es.forEach(({ target: w, isIntersecting: on }) => {
  const look = () => { const b = w.getBoundingClientRect(); all("video", w).forEach(v => { const r = v.getBoundingClientRect(); film(v, on && r.height > 0 && r.bottom > b.top - 60 && r.top < b.bottom + 60); }); };
  clearInterval(w.tick); look(); if (on && !calm) w.tick = setInterval(look, 500);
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
const lead = { name: "", phone: "", sent: false };
const thanks = f => { f.innerHTML = '<p class="ok" role="status" tabindex="-1">Дякуємо! Скоро зателефонуємо.</p>'; f.closest(".scene").classList.add("clap"); };
const phone = s => {
  const d = s.replace(/\D/g, "");
  if (/[^\d\s()+\-.]/.test(s)) return null;
  if (/^0\d{9}$/.test(d)) return "+38" + d;
  if (/^380\d{9}$/.test(d)) return "+" + d;
  return s.trim().startsWith("+") && !d.startsWith("380") && d.length >= 10 && d.length <= 15 ? "+" + d : null;
};
const err = (i, t) => { i.setAttribute("aria-invalid", t ? "true" : "false"); document.getElementById(i.id + "-e").textContent = t; };
const zayavka = f => {
 if (lead.sent) return thanks(f);
 const keys = ["name", "phone"];
 keys.forEach(k => { f.elements[k].value = lead[k]; f.elements[k].addEventListener("input", e => { lead[k] = e.target.value; all("form").forEach(o => { const x = o.elements[k]; if (x && x !== e.target) x.value = lead[k]; }); }); });
 f.addEventListener("submit", async ev => {
  ev.preventDefault();
  const n = f.elements.name, p = f.elements.phone, num = phone(p.value);
  err(n, n.value.trim().length < 2 ? "Напишіть, як до вас звертатися" : "");
  err(p, num ? "" : "Перевірте номер, наприклад 067 000 00 00");
  const bad = f.querySelector("[aria-invalid=true]");
  if (bad) return bad.focus();
  if (f.elements.site.value) return; // ловушка для ботов
  const b = f.querySelector("button"), fail = f.querySelector(".fail"), was = b.textContent;
  b.disabled = true; b.textContent = "Надсилаємо…"; fail.textContent = "";
  try {
    const r = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ name: n.value.trim(), phone: num }), signal: AbortSignal.timeout?.(30000) });
    if (!(await r.json()).ok) throw 0;
    lead.sent = true; all("form").forEach(thanks);
    f.firstChild.focus();
  } catch (e) { b.disabled = false; b.textContent = was; fail.textContent = "Не вдалося надіслати. Перевірте інтернет і спробуйте ще раз."; }
});
};
const ready = new Promise(r => document.readyState === "complete" ? r() : addEventListener("load", r)); // ролики ждут, пока загрузится сама страница
const wake = s => { // оживить сцену: ролики, календарь, ползунок старого фото, линии, подсветку
  ready.then(() => all("video[data-src]", s).forEach(v => { const w = v.closest(".wall"); w ? walls.observe(w) : films.observe(v); }));
  all(".wall", s).forEach(w => { // під мишкою стрічки сповільнюються, щоб можна було прочитати допис
    const rate = r => all(".col", w).forEach(c => c.getAnimations().forEach(a => a.updatePlaybackRate(r)));
    w.addEventListener("pointerenter", e => e.pointerType === "mouse" && rate(.3)); w.addEventListener("pointerleave", () => rate(1));
  });
  all(".days", s).forEach(month);
  all("input[type=range]", s).forEach(r => r.addEventListener("input", () => { const b = r.closest(".bx"); b.classList.add("hand"); b.style.setProperty("--x", r.value + "%"); }));
  all("[data-pic]", s).forEach(b => { // розділ «Роботи»: те саме, інше оформлення. Картинки беремо за натисканням
    const get = () => ["", "_t"].map(t => { const i = new Image(); i.src = `img/${b.dataset.pic}${t}.webp`; return i; });
    b.addEventListener("pointerenter", get);
    b.addEventListener("click", async () => {
      all("[data-pic]", s).forEach(e => e.setAttribute("aria-pressed", e === b));
      const p = get(); await Promise.all(p.map(i => i.decode().catch(() => {})));
      if (b.getAttribute("aria-pressed") !== "true") return; // уже натиснули інше
      s.querySelector(".rbp img").src = p[0].src; s.querySelector(".rbt img").src = p[1].src; s.style.setProperty("--skin", b.dataset.bg);
    });
  });
  all("form", s).forEach(zayavka);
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
const EASE = "cubic-bezier(.5,.05,.15,1)", SOFT = "cubic-bezier(.2,.75,.25,1)";
const carousel = car => {
  const view = car.querySelector(".view"), btn = all(".tabs button", car), tri = all(".tri", car), N = btn.length, S = [car.querySelector(".slide")];
  let at = 0, busy = false, sink = null, moved = false, hov = 0, C = 0, E = 0, G = 0, ANG = 0, kind = "", close = false; // kind: какие картинки брать (компьютер, -t планшет, -m телефон), close: раздел уже близко
  const mod = k => (k + N) % N, rel = k => { const r = mod(k - at); return r > N / 2 ? r - N : r; }, half = q => q * 2 === N; // half: страница напротив, может войти с любой стороны
  const P = btn.map((b, k) => { // страница раздела: внутри картинка для вида сбоку и, если открывали, сам стиль
    const g = k ? document.createElement("div") : view.firstElementChild;
    if (k) { g.className = "pg"; view.append(g); }
    g.style.backgroundColor = b.dataset.c;
    return g;
  });
  const pose = (q, s = q < 0 ? -1 : 1) => {
    const m = Math.min(Math.abs(q), 1), far = Math.max(Math.abs(q) - 1, 0), h = s * C / 2;
    return `translateX(${(s * (m * (C + G) + far * (E + 60)) - h).toFixed(1)}px) rotateY(${(s * m * ANG).toFixed(2)}deg) translateX(${h.toFixed(1)}px)`;
  };
  const size = () => { // наклон такой, чтобы соседняя страница целиком умещалась в боковой зоне
    const p = small.matches ? 900 : 1500, edge = t => (C / 2 + G + C * Math.cos(t)) * p / (p + C * Math.sin(t));
    C = view.clientWidth; E = (car.clientWidth - C) / 2; G = small.matches ? 5 : 12;
    let a = .35, b = 1.25;
    for (let k = 0; k < 20; k++) { const t = (a + b) / 2; if (edge(t) > car.clientWidth / 2 + 6) a = t; else b = t; }
    ANG = b * 180 / Math.PI; view.style.perspective = p + "px";
  };
  const place = () => P.forEach((g, k) => { const q = rel(k); g.style.transform = q ? pose(q) : ""; g.style.visibility = Math.abs(q) > 1 ? "hidden" : ""; });
  const light = d => P.forEach((g, k) => g.classList.toggle("open", !!d && rel(k) === d)); // мышь над боком: страница светлеет, но стоит на месте
  const rest = () => { view.classList.remove("go"); view.style.height = ""; light(hov); };
  const sides = () => P.forEach((g, k) => { const q = rel(k); g.classList.toggle("on", !q); g.classList.toggle("l", q === -1); g.classList.toggle("r", q === 1); });
  const shot = k => { // картинка соседней страницы
    const g = P[k];
    if (g.shot || navigator.connection?.saveData) return;
    const i = g.shot = document.createElement("picture"), u = `p/${btn[k].dataset.s}${kind}`; i.className = "shot";
    i.innerHTML = `<source type="image/avif" srcset="${u}.avif?${VER}"><img src="${u}.webp?${VER}" alt="" decoding="async" draggable="false">`;
    if (!kind) i.lastChild.style.aspectRatio = btn[k].dataset.r;
    i.lastChild.onerror = () => { i.remove(); g.shot = null; }; g.append(i);
  };
  const mark = () => {
    btn.forEach((b, k) => b.setAttribute("aria-pressed", k === at));
    tri.forEach((t, k) => { const n = btn[mod(at + (k ? 1 : -1))].textContent; t.lastElementChild.textContent = n; t.setAttribute("aria-label", (k ? "Наступний стиль: " : "Попередній стиль: ") + n); });
  };
  const load = async k => { // сам стиль: догружается, только когда его листают
    const d = await bring(btn[k].dataset.s), st = document.createElement("style"), box = document.createElement("div"), s = document.createElement("article");
    st.textContent = d.css; document.head.append(st);
    box.innerHTML = `<svg>${d.sym}</svg>`; all("symbol", box).forEach(e => document.getElementById(e.id) || document.querySelector(".sprite").append(e));
    s.className = `slide ${d.c}`; s.innerHTML = d.html; P[k].prepend(s);
    await Promise.race([Promise.all([...all("img", s).map(e => { e.loading = "eager"; return e.decode().catch(() => {}); }), ...(d.f ? ["500", "800"].map(w => document.fonts.load(`${w} 20px ${d.f}`, "Як").catch(() => {})) : [])]), wait(1500)]);
    wake(s);
    return S[k] = s;
  };
  const L = [Promise.resolve(S[0])], get = k => L[k] ||= load(k).catch(e => { L[k] = null; throw e; }); // стиль со страницы или из сети, один раз
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const flip = async (k, d, p = 0) => { // k: какой стиль, d: куда (1 вперёд, −1 назад), p: сколько уже перетянули (0…1)
    busy = true; car.classList.remove("bad"); sink?.cancel(); sink = null; light(0);
    const from = at, a = P[at], b = P[k], n = mod((k - at) * d), h0 = view.offsetHeight, opt = { duration: calm ? 1 : 620 + 160 * n, easing: p ? SOFT : EASE, fill: "both" };
    [k, mod(k + 1), mod(k - 1)].forEach(shot);
    const quiet = all(".car.near").filter(e => e !== car); quiet.forEach(e => e.classList.add("hush")); // пока листают этот раздел, соседние замирают
    if (small.matches) view.style.perspectiveOrigin = `50% ${innerHeight / 2 + 35 - view.getBoundingClientRect().top}px`;
    view.style.height = h0 + "px"; view.classList.add("go");
    const run = P.map((g, j) => { // путь каждой страницы по шагам; ушла за левый край → входит справа
      const K = []; let q = rel(j);
      for (let i = 0; i < n; i++) {
        if (q === -2 * d) q += N * d;
        const s = q ? Math.sign(q) : -d, e = q - d;
        K.push({ offset: i / n, transform: pose(i ? q : q - d * p, s) }, { offset: (i + 1) / n, transform: pose(e, s) });
        q = e;
      }
      g.style.visibility = "";
      return g.animate(K, opt);
    });
    at = k; sides(); mark();
    if (small.matches && view.getBoundingClientRect().top < -60) car.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    const late = setTimeout(() => car.classList.add("wait"), 1500), end = Promise.all(run.map(e => e.finished));
    try {
      await frame(); // сначала движение (его ведёт видеокарта), потом тяжёлая работа
      S[from].classList.add("mv"); all("video", S[from]).forEach(v => v.pause());
      const [s] = await Promise.all([get(k), wait(opt.duration * (p ? .45 : .68))]); s.classList.add("on", "mv"); // едет лёгкая картинка, живая страница встаёт на её место, когда движение почти кончилось: иначе слабая видеокарта рисует её на ходу
      if (!calm) all(".px", s).forEach(e => e.animate([{ transform: `translateX(${e.style.getPropertyValue("--k") * d * (small.matches ? .15 : .4)}px)` }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.16,.8,.24,1)" })); // слои сцены догоняют с разной скоростью
      await frame(); b.classList.add("real");
      await end;
    } catch { // нет сети: вернуться назад
      car.classList.add("bad"); at = from; sides(); mark(); await end;
      run.forEach(e => e.reverse()); await Promise.all(run.map(e => e.finished)); all("video", S[at]).forEach(v => v.src && !calm && v.play().catch(() => {}));
    }
    clearTimeout(late); car.classList.remove("wait"); quiet.forEach(e => e.classList.remove("hush"));
    const s = S[at], old = at === k ? from : k;
    S.forEach(e => e?.classList.remove("mv")); place(); run.forEach(e => e.cancel()); rest();
    if (S[old] && old !== at) { // бывшая центральная сбоку снова картинка
      const g = P[old], hide = () => { if (at !== old) { g.classList.remove("real"); setTimeout(() => at !== old && S[old].classList.remove("on"), calm ? 0 : 280); } };
      shot(old); g.shot ? g.shot.lastChild.decode().then(hide, hide) : hide();
    }
    all(".stage", s).forEach(draw);
    const h1 = view.offsetHeight;
    if (h1 !== h0 && !calm) sink = view.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 260, easing: "ease-out" });
    busy = false;
  };
  const step = d => busy ? null : flip(mod(at + d), d), go = k => busy || k === at ? null : flip(k, mod(k - at) > N / 2 ? -1 : 1);
  let g = null;
  const pull = p => P.forEach((e, k) => { let q = rel(k); if (half(q)) q = p > 0 ? 2 : -2; e.style.visibility = ""; e.style.transform = pose(q - p, q - p < 0 ? -1 : 1); });
  car.addEventListener("dragstart", e => e.preventDefault());
  car.addEventListener("click", e => { // тянули за ссылку или кнопку: это листание, а не нажатие
    if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; }
    const a = e.target.closest("[data-go]"); if (a) { e.preventDefault(); go(+a.dataset.go); }
  }, true);
  car.addEventListener("pointerdown", e => { moved = false; if (!busy && !e.button && !e.target.closest("input,.tabs")) g = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0 }; });
  addEventListener("pointermove", e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x;
    if (!g.on) {
      if (Math.abs(dx) < 12 || Math.abs(dx) < 1.5 * Math.abs(e.clientY - g.y)) return; // ведут вбок, а не вверх-вниз
      g.on = moved = true; sink?.cancel(); view.style.height = view.offsetHeight + "px"; view.classList.add("go");
      if (small.matches) view.style.perspectiveOrigin = `50% ${innerHeight / 2 + 35 - view.getBoundingClientRect().top}px`;
      const k = mod(at + (dx < 0 ? 1 : -1)); shot(k); shot(mod(at + 2)); get(k).catch(() => {});
    }
    g.dx = dx; pull(Math.max(-1, Math.min(1, -dx / (C + G))));
  });
  const drop = async e => {
    if (!g || e.pointerId !== g.id) return;
    const { on, dx } = g; g = null;
    if (!on) return;
    const d = dx < 0 ? 1 : -1, p = Math.min(1, Math.abs(dx) / (C + G));
    if (e.type === "pointerup" && Math.abs(dx) > Math.min(120, Math.max(60, C * .15))) return flip(mod(at + d), d, p);
    busy = true; const run = P.map((q, k) => { let r = rel(k); if (half(r)) r = 2 * d; const s = r ? Math.sign(r) : -d; return q.animate([{ transform: pose(r - d * p, s) }, { transform: pose(r, s) }], { duration: calm ? 1 : 260, easing: SOFT }); }); // не дотянули: вернуть на место
    await Promise.all(run.map(q => q.finished)); place(); run.forEach(q => q.cancel()); rest(); busy = false;
  };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  tri.forEach((t, k) => {
    const d = k ? 1 : -1, over = v => { hov = v ? d : 0; if (!busy) light(hov); };
    t.addEventListener("click", () => step(d));
    t.addEventListener("pointerenter", e => { get(mod(at + d)).catch(() => {}); shot(mod(at + 2)); if (e.pointerType === "mouse") over(true); });
    t.addEventListener("pointerleave", () => over(false));
  });
  btn.forEach((b, k) => { b.addEventListener("click", () => go(k)); b.addEventListener("pointerenter", () => get(k).catch(() => {})); });
  car.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && e.target.closest(".tabs,.tri")) { e.preventDefault(); step(d); } });
  S[0].classList.add("on"); P[0].classList.add("real"); sides(); mark(); wake(S[0]); near.observe(car); ahead.observe(car);
  const shots = () => { close = true; shot(mod(at + 1)); shot(mod(at - 1)); };
  new ResizeObserver(() => {
    size();
    const t = small.matches ? innerWidth > 640 ? "-t" : "-m" : "";
    if (t !== kind) { kind = t; P.forEach(e => { e.shot?.remove(); e.shot = null; }); if (close) shots(); } // повернули планшет
    if (!busy && !g?.on) place();
  }).observe(car);
  return car.box = { step, go, S, shots, get at() { return at; }, get busy() { return busy; } };
};
const ahead = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.box.shots(); ahead.unobserve(e.target); } }), { rootMargin: "200px" }); // картинки соседей: когда раздел близко
const cars = all(".car").map(carousel);
ready.then(() => all("video[data-src]").forEach(v => v.closest(".slide") || films.observe(v)));
