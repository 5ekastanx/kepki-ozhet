/* 3D-капор на манекене. Пока 3D грузится или если WebGL недоступен, видна заставка img/cap-poster.webp. */
{
const cv = document.getElementById("cap"), P = PRODUCTS.find(p => p.id === "kapor-rubchik");
const sw = document.getElementById("capsw"), hb = document.getElementById("caphood");
let color = "milk", hoodOn = true, paint = () => {}, toggle = () => {};

sw.innerHTML = P.colors.map(c => `<button data-c="${c}" style="--c:${C[c][1]}" aria-label="${C[c][0]}"></button>`).join("");
const pick = c => { color = c; [...sw.children].forEach(b => b.setAttribute("aria-pressed", b.dataset.c === c)); document.getElementById("capcolor").textContent = C[c][0]; paint(); };
sw.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(b.dataset.c); });
document.getElementById("capadd").addEventListener("click", () => addToCart(P.id, [color]));
hb.addEventListener("click", () => { hoodOn = !hoodOn; hb.textContent = hoodOn ? "Рассмотреть кепку" : "Вернуть капюшон"; hb.setAttribute("aria-pressed", !hoodOn); toggle(); });

hb.hidden = true;
window.no3d = () => console.warn("3D недоступно, показана заставка");
window.start3d = () => { try { start(); paint(); hb.hidden = false; } catch (e) { console.warn(e.message); no3d(); } };
pick(color);

function start() {
  const T = THREE, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  scene.add(new T.HemisphereLight(0xfff4ea, 0xc99a90, 2.1));
  const sun = new T.DirectionalLight(0xffffff, 2.1); sun.position.set(-4, 6, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
  const rim = new T.DirectionalLight(0xffc9b5, 1.6); rim.position.set(5, 2, -4); scene.add(sun, rim);

  /* петли вязки: рисуем «косички» и используем как рельеф */
  const k = document.createElement("canvas"); k.width = k.height = 64; const g = k.getContext("2d");
  g.fillStyle = "#333"; g.fillRect(0, 0, 64, 64); g.lineCap = "round";
  for (const [w, s] of [[15, "#777"], [8, "#ddd"]]) { g.lineWidth = w; g.strokeStyle = s;
    for (let y = -64; y <= 64; y += 32) { g.beginPath(); g.moveTo(8, y); g.lineTo(29, y + 26); g.moveTo(56, y); g.lineTo(35, y + 26); g.stroke(); } }
  const knit = (x, y) => { const t = new T.CanvasTexture(k); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 4; return t; };
  const wool = (x, y) => new T.MeshStandardMaterial({ roughness: .95, side: T.DoubleSide, bumpMap: knit(x, y), bumpScale: 2.2 });
  const mats = [wool(72, 26), wool(56, 14), wool(100, 60), wool(3, 60)];

  function surf(nu, nv, f) {
    const p = [], uv = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(p, 3)); G.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals(); return G;
  }
  const mesh = (G, m, to) => { const o = new T.Mesh(G, m); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const model = new T.Group(), hood = new T.Group(), cap = new T.Group(); model.add(cap, hood); scene.add(model);
  const S = Math.sin, K = Math.cos, PI = Math.PI;
  const step = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  /* манекен */
  const white = new T.MeshStandardMaterial({ color: 0xf4f1ee, roughness: .55 });
  const head = mesh(new T.SphereGeometry(1, 48, 40), white, model); head.scale.set(.86, 1.16, .93); head.position.set(0, -.28, .02);
  mesh(new T.LatheGeometry([[.46, -.9], [.44, -1.45], [.5, -1.75], [.85, -2], [1.02, -2.2], [1.02, -2.4], [0, -2.4]].reverse().map(a => new T.Vector2(...a)), 48), white, model);

  /* тулья: рубчик сходится к макушке */
  const N = 64;
  mesh(surf(N * 8, 56, (u, v) => { const a = u * 2 * PI, e = v * PI / 2, f = Math.min(1, K(e) * 1.6);
    const r = (1.02 + .02 * K(N * a) * f) * Math.pow(K(e), .93), y = 1.06 * S(e) - .06; return [S(a) * r, y, K(a) * r * 1.05]; }), mats[0], cap);
  /* козырёк: замкнутое сечение с толщиной */
  mesh(surf(280, 40, (u, v) => { const a = (u - .5) * 2.3, q = (u - .5) * 2, out = Math.pow(Math.max(0, 1 - q * q), .55);
    const top = v < .5, t = top ? v * 2 : 2 - v * 2, th = .045 * Math.sqrt(Math.max(0, 1 - t ** 6)) + .004;
    const L = t * .72 * out, rb = .012 * K(56 * PI * u) * (1 - t ** 8);
    return [S(a) * (1.02 + L * .22), .02 - q * q * .2 - t * out * .2 + (top ? th + rb : -th), K(a) * 1.06 + L]; }), mats[1], cap);
  /* люверс */
  const gold = new T.MeshStandardMaterial({ color: 0xd9b45f, metalness: .75, roughness: .28, emissive: 0x4a3208 });
  const ring = mesh(new T.TorusGeometry(.085, .028, 14, 36), gold, cap); const ga = .52, ge = .42, gr = 1.05 * Math.pow(K(ge), .93);
  ring.position.set(S(ga) * gr, 1.06 * S(ge) - .06, K(ga) * gr * 1.05); ring.lookAt(ring.position.clone().multiplyScalar(2).setY(ring.position.y * 2 + .3));

  /* капюшон: оболочка с вырезом для лица */
  const prof = v => { if (v < .42) { const e = (1 - v / .42) * PI / 2; return [1.24 * Math.pow(K(e), .85), 1.38 * S(e) - .05]; }
    const t = (v - .42) / .58; return [1.24 - .2 * S(PI * Math.min(1, t * 1.25)) + .16 * step(.55, 1, t), -.05 - 2.02 * t]; };
  const open = v => { const y = prof(v)[1]; return 1.22 * Math.pow(step(1.12, .3, y), .27) * (1 - .97 * step(-.35, -1.28, y)) + .004; };
  const H = (a, v, d = 0) => { const [r, y] = prof(v), b = Math.max(0, r) + d; return [S(a) * b, y, K(a) * b * 1.06 - .04]; };
  mesh(surf(720, 110, (u, v) => { const o = open(v), a = o + u * (2 * PI - 2 * o); return H(a, v, .014 * K(84 * a) * Math.min(1, prof(v)[0])); }), mats[2], hood);
  const edge = []; for (let i = 0; i <= 60; i++) edge.push(new T.Vector3(...H(-open(1 - i / 60 * .85), 1 - i / 60 * .85, .01)));
  for (let i = 60; i >= 0; i--) edge.push(new T.Vector3(...H(open(1 - i / 60 * .85), 1 - i / 60 * .85, .01)));
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge), 260, .06, 12), mats[3], hood);
  for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([[.03 * s, -1.22, 1.12], [.1 * s, -1.45, 1.26], [.14 * s, -1.8, 1.24], [.2 * s, -2.2, 1.3]].map(a => new T.Vector3(...a)));
    mesh(new T.TubeGeometry(c, 40, .035, 10), mats[3], hood); const kn = mesh(new T.SphereGeometry(.065, 16, 12), mats[3], hood); kn.position.set(.2 * s, -2.22, 1.3); }

  /* студия клиента: чёрные фигуры и белый куб */
  const blk = new T.MeshStandardMaterial({ color: 0x232226, roughness: .85 }), props = new T.Group(); scene.add(props);
  const prop = (G, m, x, y, z, rx, ry, rz) => { const o = mesh(G, m, props); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
  prop(new T.CylinderGeometry(.95, .95, .4, 64), blk, -2.15, -1.45, -1.3, PI / 2 - .1, .3, 0);
  prop(new T.CylinderGeometry(.62, .62, .4, 6), blk, -1.75, .15, -1.9, PI / 2, .35, 0);
  prop(new T.BoxGeometry(.85, .85, .85), white, 1.75, -1.97, -1, 0, .6, 0);
  prop(new T.BoxGeometry(.75, 1.15, .5), blk, 2.15, -.97, -1.35, 0, -.35, 0);
  prop(new T.BoxGeometry(.8, 2, .8), white, -1.75, -1.4, -2.1, 0, .35, 0);
  const floor = mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ color: 0x4a1420, opacity: .3 }), scene); floor.rotation.x = -PI / 2; floor.position.y = -2.4; floor.castShadow = false;

  const target = new T.Color(C[color][1]); mats.forEach(m => m.color.copy(target));
  paint = () => target.set(C[color][1]);
  let hs = 1, yaw = -.5, vel = 0, drag = null, seen = true, mx = 0, my = 0, idle = 0;
  toggle = () => { idle = 0; };
  cv.addEventListener("pointerdown", e => { drag = e.clientX; vel = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (drag !== null) { vel = (e.clientX - drag) * .009; yaw += vel; drag = e.clientX; idle = 0; }
    const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; });
  for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => drag = null);

  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(cv);
  let last = 0, first = true;
  R.setAnimationLoop(t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen || document.hidden) return;
    idle += dt; const ease = calm ? 1 : 1 - Math.exp(-dt * 7);
    if (drag === null) { yaw += vel; vel *= .94; }
    model.rotation.y = yaw + (calm ? 0 : S(t / 2600) * .4);
    hs += ((hoodOn ? 1 : 0) - hs) * ease; hood.visible = hs > .02; hood.position.y = (1 - hs) * 3.4; hood.scale.setScalar(.4 + .6 * hs);
    mats.forEach(m => m.color.lerp(target, ease));
    const d = Math.max(9.6, 9.6 * .98 / cam.aspect);
    cam.position.set(calm ? 0 : mx * 1.1, .75 - (calm ? 0 : my * .6), d); cam.lookAt(0, -.52, 0);
    R.render(scene, cam);
    if (first) { first = false; document.getElementById("poster").remove(); }
  });
}
}
