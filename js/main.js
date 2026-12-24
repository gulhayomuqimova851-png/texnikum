/* Gullar: <i data-flower="asbob gulbarg-soni gulbarg-rangi o‘rta-rangi"></i> */
const TOOLS = {
  sun: '<circle cx="12" cy="12" r="3.800"/><path d="M12 3v2.200M12 18.800V21M3 12h2.200M18.800 12H21M5.600 5.600l1.600 1.600M16.800 16.800l1.600 1.600M18.400 5.600l-1.600 1.600M7.200 16.800l-1.600 1.600"/>',
  moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
};
function flower(tool, n, petal, core) {
  const dist = 50 / (1 + Math.sin(Math.PI / n) * 1.150);
  const r = 50 - dist;
  // Qora va yashil gulbarglar qora rejimda ochroq bo‘ladi
  petal = { "#23121f": "var(--petal-ink)", "#08744a": "var(--petal-green)" }[petal] || petal;
  let s = `<circle r="${dist}" style="fill:${petal}"/>`;
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI;
    s += `<circle cx="${(Math.cos(a) * dist).toFixed(2)}" cy="${(Math.sin(a) * dist).toFixed(2)}" r="${r.toFixed(2)}" style="fill:${petal}"/>`;
  }
  const ink = core === "#23121f" || core === "#08744a" ? "#fff" : "#23121f";
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${s}<circle r="25" fill="${core}"/>
    <g transform="translate(-16.200 -16.200) scale(1.350)" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${TOOLS[tool]}</g></svg>`;
}
document.querySelectorAll("[data-flower]").forEach(el => {
  const [tool, n, petal, core] = el.dataset.flower.split(" ");
  el.innerHTML = flower(tool, +n, petal, core);
});

/* Oq va qora rejim */
const root = document.documentElement;
const themeBtn = document.querySelector(".theme");
const isDark = () => root.dataset.theme === "dark";
function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  themeBtn.setAttribute("aria-pressed", dark);
  try { localStorage.setItem("rejim", root.dataset.theme); } catch { /* xotira yopiq */ }
}
themeBtn.setAttribute("aria-pressed", isDark());
let fadeTimer;
themeBtn.addEventListener("click", () => {
  const dark = !isDark();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setTheme(dark);
  if (!document.startViewTransition) {
    root.classList.add("fade");
    setTheme(dark);
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.classList.remove("fade"), 900);
    return;
  }
  const b = themeBtn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(() => setTheme(dark));
  t.ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
    { duration: 900, easing: "cubic-bezier(.6, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
  )).catch(() => { /* tez-tez bosilsa, oldingi o‘tish to‘xtaydi */ });
  t.finished.catch(() => {});
});

/* Bosh sahifa: chapdagi karusel */
root.classList.add("js");

/* Telefondagi menyu */
const menu = document.querySelector(".menu");
const setMenu = on => { menu.closest(".top").classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.querySelector("#menyu").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") { setMenu(false); menu.focus(); } });

const slides = [...document.querySelectorAll(".slide")];
if (slides.length) {
  let at = 0;
  const show = i => { at = (i + slides.length) % slides.length; slides.forEach((s, k) => s.classList.toggle("on", k === at)); };
  document.querySelector(".prev").addEventListener("click", () => show(at - 1));
  document.querySelector(".next").addEventListener("click", () => show(at + 1));
  show(0);
}

/* Kasblar bo‘yicha varaqlar */
const tabs = [...document.querySelectorAll("[role=tab]")];
function pick(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    const box = document.getElementById(t.getAttribute("aria-controls"));
    box.hidden = !on; box.removeAttribute("data-later");
  });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => pick(t));
  t.addEventListener("keydown", e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    pick(next); next.focus();
  });
});
if (tabs.length) pick(tabs[0]);

/* Qidiruv natijasi: yonalishlar.html?q=... */
const rows = [...document.querySelectorAll(".row")];
if (rows.length) {
  const plain = s => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, "");
  const ask = new URLSearchParams(location.search);
  const q = ask.get("q") || "";
  const words = plain(q).split(/\s+/).filter(Boolean);
  rows.forEach(row => {
    const text = plain(row.textContent);
    row.hidden = !words.every(w => text.includes(w));
  });
  document.querySelector(".none").hidden = rows.some(row => !row.hidden);
  document.querySelector(".find input").value = q;
}

document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

/* Strelka o‘rnida yuradigan bolacha. Telefonda va harakat o‘chirilgan kompyuterda
   ishlamaydi: u yerda oddiy (qimirlamaydigan) rasm qoladi */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const limb = (cls, d, color, w) => `<path class="${cls}" d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const LEG1 = "M27.500 44v10", LEG2 = "M35.500 44v10", HAND = "M38 34l6.500 6.500", POINT = "M25 34 4 4";
  const petals = (r, fill) => [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${(4 + 6 * Math.cos(i * Math.PI / 3)).toFixed(2)}" cy="${(4 + 6 * Math.sin(i * Math.PI / 3)).toFixed(2)}" r="${r}" fill="${fill}"/>`).join("");
  const boy = document.createElement("div");
  boy.className = "boy";
  boy.setAttribute("aria-hidden", "true");
  boy.innerHTML = `<svg width="72" height="72" viewBox="0 0 60 60"><g class="turn"><g class="swing"><g class="jump">
    ${limb("leg1", LEG1, "#fff", 9.5)}${limb("leg2", LEG2, "#fff", 9.5)}${limb("hand", HAND, "#fff", 8.5)}${limb("", POINT, "#fff", 8.5)}
    <circle cx="32" cy="20" r="12.500" fill="#fff"/><rect x="21" y="28" width="21" height="20" rx="7" fill="#fff"/>
    ${limb("leg1", LEG1, "#08744a", 5.5)}${limb("leg2", LEG2, "#08744a", 5.5)}
    ${limb("leg1", "M26.500 55h2", "#23121f", 4.5)}${limb("leg2", "M34.500 55h2", "#23121f", 4.5)}
    ${limb("hand", HAND, "#f3b184", 4.5)}${limb("", POINT, "#f3b184", 4.5)}
    <rect x="23" y="30" width="17" height="16" rx="5" fill="#ff7038"/>
    <circle cx="32" cy="20" r="10" fill="#f9c39b"/>
    <path d="M21.800 19C20 6 44 5 42.300 19c-2-1-3.300-3-4-5-4 2.500-9 2.500-12.500.5-.5 2-2 3.700-4 4.500z" fill="#23121f"/>
    <g class="eyes" fill="#23121f"><circle cx="28.500" cy="21" r="1.500"/><circle cx="35.500" cy="21" r="1.500"/></g>
    <path d="M28.500 24.500c1.500 3 5.500 3 7 0z" fill="#a3242f"/>
    <g class="gul">${petals(5, "#fff")}${petals(3.7, "#ff5fb4")}<circle cx="4" cy="4" r="4" fill="#ffd02e"/></g>
  </g></g></g></svg>`;
  document.body.append(boy);
  const swing = boy.querySelector(".swing");
  const legs1 = boy.querySelectorAll(".leg1"), legs2 = boy.querySelectorAll(".leg2"), hands = boy.querySelectorAll(".hand");
  const turnEach = (list, deg) => list.forEach(el => { el.style.transform = deg ? `rotate(${deg}deg)` : ""; });
  let x = 0, y = 0, seen = false, vx = 0, speed = 0, phase = 0, dir = 0, raf = 0, idleTimer;

  function walk() {
    speed *= .86; vx *= .86;
    phase += Math.min(.55, speed * .045);
    const power = Math.min(1, speed / 5), s = Math.sin(phase) * 42 * power;
    turnEach(legs1, s); turnEach(legs2, -s); turnEach(hands, s * .8);
    const lean = Math.max(-16, Math.min(16, vx * .9)) * (boy.classList.contains("right") ? -1 : 1);
    swing.style.transform = `rotate(${lean.toFixed(2)}deg)`;
    if (speed > .05) raf = requestAnimationFrame(walk);
    else { raf = 0; speed = vx = 0; turnEach(legs1, 0); turnEach(legs2, 0); turnEach(hands, 0); swing.style.transform = ""; }
  }
  const hide = () => { seen = false; root.classList.remove("boy-on"); };
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return hide();
    const dx = seen ? e.clientX - x : 0, dy = seen ? e.clientY - y : 0;
    x = e.clientX; y = e.clientY;
    boy.style.transform = `translate(${x}px, ${y}px)`;
    if (!seen) { seen = true; root.classList.add("boy-on"); }
    speed = Math.min(26, speed * .6 + Math.hypot(dx, dy) * .6);
    vx = vx * .6 + dx * .6;
    // Yo‘nalish biroz yurilgandan keyin o‘zgaradi, aks holda titrab turadi
    dir = Math.max(-24, Math.min(24, dir + dx));
    if (dir <= -24) boy.classList.remove("right"); else if (dir >= 24) boy.classList.add("right");
    boy.classList.toggle("link", !!e.target.closest?.("a, button, summary"));
    boy.classList.remove("idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => boy.classList.add("idle"), 900);
    if (!raf) raf = requestAnimationFrame(walk);
  }, { passive: true });
  addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse") return;
    boy.classList.remove("hop");
    void boy.offsetWidth;
    boy.classList.add("hop");
  });
  root.addEventListener("pointerleave", hide);
  addEventListener("blur", hide);
}
