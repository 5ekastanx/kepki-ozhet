{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const som = p => p.som || Math.round(p.price * SHOP.rate);
const fmt = n => n.toLocaleString("ru-RU") + " сом";
const by = id => PRODUCTS.find(p => p.id === id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wa = t => `https://wa.me/${SHOP.phone}?text=${encodeURIComponent(t)}`;
const tg = t => `https://t.me/+${SHOP.phone}?text=${encodeURIComponent(t)}`;
const ext = (a, u) => { a.href = u; a.target = "_blank"; a.rel = "noopener"; };

$$("[data-wa]").forEach(a => ext(a, wa(a.dataset.wa)));
$$("[data-tg]").forEach(a => ext(a, tg(a.dataset.tg)));
$$("[data-ig]").forEach(a => ext(a, SHOP.instagram));
$$("[data-phone]").forEach(e => e.textContent = SHOP.phoneText);

/* корзина: ключ "товар:цвет" -> количество */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("cart")) || {}; } catch {}
for (const k in cart) { const [id, c] = k.split(":"); if (!by(id)?.colors.includes(c) || !(cart[k] > 0)) delete cart[k]; }
const src = (new URLSearchParams(location.search).get("utm_source") || "").replace(/[^\w-]/g, "").slice(0, 30);

const rows = () => Object.entries(cart).map(([k, q]) => { const [id, c] = k.split(":"); return { k, q, c, p: by(id) }; });
const total = () => rows().reduce((s, r) => s + som(r.p) * r.q, 0);
const count = () => rows().reduce((s, r) => s + r.q, 0);

function orderText() {
  const l = ["Здравствуйте! Хочу заказать:", ""];
  for (const p of PRODUCTS) {
    const r = rows().filter(r => r.p === p);
    if (r.length) l.push(`${p.name} (${p.price} ₸, около ${fmt(som(p))})`, ...r.map(r => `  ${C[r.c][0]}: ${r.q} шт.`));
  }
  l.push("", `Всего: ${count()} шт., около ${fmt(total())}`);
  if ($("#on").value.trim()) l.push("Имя: " + $("#on").value.trim());
  if ($("#oc").value) l.push("Доставка: " + $("#oc").value);
  if ($("#ow").value.trim()) l.push("Комментарий: " + $("#ow").value.trim());
  if (src) l.push("Источник: " + src);
  return l.join("\n");
}
function links() { ext($("#sendwa"), wa(orderText())); ext($("#sendtg"), tg(orderText())); }

function draw() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
  const n = count();
  $$("[data-count]").forEach(e => e.textContent = n);
  $$("[data-total]").forEach(e => e.textContent = fmt(total()));
  $("#dock").hidden = !n; $("#of").hidden = !n;
  $("#lines").innerHTML = rows().map(r => `<div class="ln"><i style="background:${C[r.c][1]}"></i><div>${r.p.name}<span>${C[r.c][0]}, ${fmt(som(r.p))}</span></div>
    <div class="qty"><button data-q="${r.k}" data-d="-1" aria-label="Убрать одну">−</button><b>${r.q}</b><button data-q="${r.k}" data-d="1" aria-label="Добавить одну">+</button></div></div>`).join("")
    || '<p class="empty">Корзина пока пустая. Выберите модель в каталоге, и она появится здесь.</p>';
  links();
}
let tt;
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 2200); }
function add(id, colors) {
  for (const c of colors) cart[id + ":" + c] = (cart[id + ":" + c] || 0) + 1;
  draw(); toast(colors.length > 1 ? `В корзине весь ряд: ${colors.length} шт.` : `Добавлено: ${C[colors[0]][0].toLowerCase()}`);
}
window.addToCart = add;

$("#lines").addEventListener("click", e => {
  const b = e.target.closest("[data-q]"); if (!b) return;
  const k = b.dataset.q, d = b.dataset.d;
  cart[k] += +d; if (cart[k] < 1) delete cart[k];
  draw(); $(`[data-q="${k}"][data-d="${d}"]`)?.focus();
});
$$("[data-open-cart]").forEach(b => b.addEventListener("click", () => $("#cart").showModal()));
$$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));
$("#oc").innerHTML = '<option value="">Выберите</option>' + CITIES.map(c => `<option>${c}</option>`).join("");
$("#of").addEventListener("input", links);
$("#of").addEventListener("submit", e => e.preventDefault());
$("#copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(orderText()); $("#copy").textContent = "Текст скопирован"; }
  catch { $("#copy").textContent = "Не удалось скопировать"; }
  setTimeout(() => $("#copy").textContent = "Скопировать текст заказа", 2500);
});

/* каталог */
const slices = p => p.cut.map(([y, h]) => `<span class="slice" style="aspect-ratio:1080/${h}"><img src="${p.img}" loading="lazy" alt="" style="transform:translateY(${-y / 14.4}%)"></span>`).join("");
$("#grid").innerHTML = PRODUCTS.map(p => `<article class="item" id="${p.id}" data-c="${p.colors[0]}">
  <button class="shot" data-photo aria-label="Открыть фото: ${p.name}">${slices(p)}</button>
  <h3>${p.name}</h3><div class="price"><strong>${fmt(som(p))}</strong><span>${p.price.toLocaleString("ru-RU")} ₸</span></div><small>${p.note}</small>
  <div><small data-cn>Цвет: ${C[p.colors[0]][0].toLowerCase()}</small><div class="sw" role="group" aria-label="Цвет">${p.colors.map((c, i) => `<button data-col="${c}" style="--c:${C[c][1]}" aria-label="${C[c][0]}" aria-pressed="${!i}"></button>`).join("")}</div></div>
  <div class="row"><button class="btn" data-add>В корзину</button><button class="btn line" data-all>Весь ряд, ${p.colors.length} шт.</button></div></article>`).join("");
$("#grid").addEventListener("click", e => {
  const it = e.target.closest(".item"), b = e.target.closest("button"); if (!b) return;
  const p = by(it.id);
  if (b.dataset.col) {
    it.dataset.c = b.dataset.col;
    it.querySelectorAll("[data-col]").forEach(x => x.setAttribute("aria-pressed", x === b));
    it.querySelector("[data-cn]").textContent = "Цвет: " + C[b.dataset.col][0].toLowerCase();
  } else if ("add" in b.dataset) add(p.id, [it.dataset.c]);
  else if ("all" in b.dataset) add(p.id, p.colors);
  else { $("#pimg").src = p.img; $("#pimg").alt = p.name; $("#photo").showModal(); }
});
if (!calm && matchMedia("(hover:hover)").matches) $$(".shot").forEach(s => {
  s.addEventListener("pointermove", e => { const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    s.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.02)`; });
  s.addEventListener("pointerleave", () => s.style.transform = "");
});

/* 3D-баннеры */
const BAN = [
  ["kapor-ris", "Капор и кепка в одном образе", "#d9b3a7", "#3a0d18", "50% 45%"],
  ["kosynka-paietki", "Пайетки, которые видно издалека", "#f8f1de", "#5c1222", "50% 4%"],
  ["kosynka-azhur", "Ажурная косынка на завязках", "#2a0d14", "#f8f1de", "50% 100%"],
];
const track = $("#track");
track.innerHTML = BAN.map(([id, t, b, f]) => { const p = by(id), [y, h] = p.cut[id === "kosynka-azhur" ? 1 : 0];
  return `<article><div class="card3" style="--b:${b};--f:${f}"><div class="txt"><h2>${t}</h2><p>${fmt(som(p))} за штуку оптом</p><a class="btn" href="#${id}">Смотреть</a></div>
  <div class="pic"><svg viewBox="0 0 1080 ${h}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" role="img" aria-label="${p.name}"><image href="${p.img}" y="${-y}" width="1080" height="1440"/></svg></div></div></article>`; }).join("");
const arts = [...track.children];
let raf = 0;
function tilt() { raf = 0; if (calm) return; const m = innerWidth / 2;
  for (const a of arts) { const r = a.getBoundingClientRect(), o = Math.max(-1, Math.min(1, (r.left + r.width / 2 - m) / r.width));
    a.firstElementChild.style.transform = `rotateY(${-o * 48}deg) scale(${1 - Math.abs(o) * .14})`; } }
const req = () => raf ||= requestAnimationFrame(tilt);
track.addEventListener("scroll", req, { passive: true }); addEventListener("resize", req); tilt();
const cur = () => arts.reduce((b, a, i) => { const d = e => { const r = e.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2); }; return d(a) < d(arts[b]) ? i : b; }, 0);
const go = d => { const a = arts[(cur() + d + arts.length) % arts.length]; track.scrollTo({ left: a.offsetLeft - track.offsetLeft - (track.clientWidth - a.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" }); };
$("#prev").addEventListener("click", () => go(-1)); $("#next").addEventListener("click", () => go(1));
track.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } });

/* калькулятор */
$("#pm").innerHTML = PRODUCTS.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
function calc() {
  const p = by($("#pm").value), q = +$("#pq").value, k = +$("#pk").value, buy = som(p) * q, one = Math.round(som(p) * (1 + k / 100)), sell = one * q;
  $("#pqo").textContent = q + " шт."; $("#pko").textContent = k + "%";
  $("#pr").textContent = fmt(sell - buy); $("#pbuy").textContent = fmt(buy); $("#psell").textContent = fmt(sell); $("#pone").textContent = fmt(one);
  $("#pb1").style.width = buy / sell * 100 + "%"; $("#pb2").style.width = 100 - buy / sell * 100 + "%";
  ext($("#pwa"), wa(`Здравствуйте! Интересует партия: ${p.name}, ${q} шт., закупка около ${fmt(buy)}. Какие цвета есть в наличии?`));
}
["#pm", "#pq", "#pk"].forEach(s => $(s).addEventListener("input", calc));
calc(); draw();
}
