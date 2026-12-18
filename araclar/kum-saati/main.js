/* Ana sayfa süsü: gerçekçi 3B kum saati (three.js r180): gümüş kapaklı, şeffaf tüplü, mavi kumlu (zeka oyunu süre saati).
   Paket: js/kum3b.js (IIFE, file:// altında çalışır, dış dosya/doku yok; dokular kodla üretilir).
   Derleme (three@0.180.0 ve esbuild kurulu bir klasörü NODE_PATH olarak verin):
     NODE_PATH=<klasör>/node_modules npx esbuild araclar/kum-saati/main.js --bundle --minify --format=iife --outfile=js/kum3b.js
   Kullanım: window.KumSaati3B.kur(kap) -> true (3B açıldı) | false (WebGL yok/yavaş: SVG yedeği kalır).
   Kap DOM'dan çıkınca döngü kendini kapatır ve belleği bırakır. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, LatheGeometry, Vector2, CanvasTexture,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry, CylinderGeometry,
  DirectionalLight, PMREMGenerator, SRGBColorSpace, NeutralToneMapping, RepeatWrapping, DoubleSide,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import "./kup.js"; // kenar çubuğundaki 3B zeka küpü aynı pakette (window.ZekaKupu3B)

/* ---- ölçüler (birim: saat boyu ~2,1) ---- */
const H = 0.9;          // cam haznenin boyun ile kapak arası yüksekliği
const KALIN = 0.012;    // cam kalınlığı
const SEG = 56;         // dönel yüzey dilim sayısı
// cam haznenin iç yarıçapı, boyundan (y=0) kapağa (y=H) doğru; Catmull-Rom ile yumuşatılır
const KONTROL = [[0, 0.03], [0.05, 0.045], [0.15, 0.1], [0.3, 0.19], [0.45, 0.27], [0.6, 0.33], [0.72, 0.36], [0.82, 0.372], [0.9, 0.375]];
function catmull(t, p0, p1, p2, p3) { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
function yaricap(y) { // y: 0..H, iç yarıçap
  y = Math.min(H, Math.max(0, y));
  let i = 0; while (i < KONTROL.length - 2 && KONTROL[i + 1][0] < y) i++;
  const a = KONTROL[i], b = KONTROL[i + 1], t = (y - a[0]) / (b[0] - a[0] || 1);
  const r = (k) => KONTROL[Math.max(0, Math.min(KONTROL.length - 1, k))][1];
  return catmull(t, r(i - 1), r(i), r(i + 1), r(i + 2));
}
// |y|'ye kadar hazne hacmi tablosu (kum seviyesini hacimden bulmak için)
const ADIM = 400, HACIM = [0];
for (let i = 1; i <= ADIM; i++) { const y = (i - 0.5) / ADIM * H, r = yaricap(y) * 0.96; HACIM.push(HACIM[i - 1] + Math.PI * r * r * H / ADIM); }
const hacim = (y) => HACIM[Math.round(Math.min(H, Math.max(0, y)) / H * ADIM)];
const seviye = (v, alt) => { // alt tabandan (0) başlayan dolulukta v hacmine denk gelen yükseklik
  let lo = 0, hi = H; const v0 = hacim(alt);
  for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (Math.abs(hacim(m) - v0) < v) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
const KAPAK = 0.24;                     // metal kapağın (disk + bilezik) yüksekliği
const UST_SEVIYE = 0.6;                 // başlangıçta üst haznede kum boyundan bu yüksekliğe kadar
const TOPLAM = hacim(UST_SEVIYE) - hacim(0.03);

/* ---- kodla dokular ---- */
function gurultu(w, h, olcek, tohum) { // değer gürültüsü, döşenebilir
  const gx = Math.ceil(w / olcek), gy = Math.ceil(h / olcek), g = [];
  let s = tohum; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < gx * gy; i++) g.push(rnd());
  const f = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / olcek, fy = y / olcek, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = f(fx - x0), ty = f(fy - y0);
    const v = (i, j) => g[((j % gy + gy) % gy) * gx + ((i % gx + gx) % gx)];
    return (v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) + (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty;
  };
}
function tuval(w, h, boya) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), d = x.createImageData(w, h); boya(d.data, w, h); x.putImageData(d, 0, 0); return c; }
function ahsapDoku() { // ceviz tonu, boyuna lif (v yönünde), halka dalgası
  const n1 = gurultu(512, 256, 64, 7), n2 = gurultu(512, 256, 9, 11), n3 = gurultu(512, 256, 3, 5);
  const t = new CanvasTexture(tuval(512, 256, (d, w, h) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const lif = Math.sin((x / w) * Math.PI * 2 * 26 + n1(x, y) * 9 + n2(x, y) * 1.5) * 0.5 + 0.5;
      const k = 0.62 + lif * 0.28 + (n3(x, y) - 0.5) * 0.12, i = (y * w + x) * 4;
      d[i] = 150 * k + 18; d[i + 1] = 92 * k + 8; d[i + 2] = 50 * k; d[i + 3] = 255;
    }
  }));
  t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; return t;
}
function kumDoku() {
  const n = gurultu(128, 128, 2, 3), m = gurultu(128, 128, 11, 9);
  const t = new CanvasTexture(tuval(128, 128, (d, w, h) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = 0.78 + n(x, y) * 0.3 + (m(x, y) - 0.5) * 0.12, i = (y * w + x) * 4;
      d[i] = Math.min(255, 40 * k); d[i + 1] = Math.min(255, 140 * k); d[i + 2] = Math.min(255, 238 * k); d[i + 3] = 255;
    }
  }));
  t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(6, 3); return t;
}
function akisDoku() { // ince kum akışı: aşağı kayan taneli çizgiler
  const n = gurultu(16, 256, 2, 21);
  const t = new CanvasTexture(tuval(16, 256, (d, w, h) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = Math.max(0, n(x, y) * 1.6 - 0.35), i = (y * w + x) * 4;
      d[i] = 70; d[i + 1] = 160; d[i + 2] = 245; d[i + 3] = Math.min(255, a * 255);
    }
  }));
  t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; return t;
}
function golgeDoku() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(40,24,80,.55)"); g.addColorStop(0.55, "rgba(40,24,80,.22)"); g.addColorStop(1, "rgba(40,24,80,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new CanvasTexture(c);
}

/* ---- dönel kum gövdesi: profil noktaları her karede yerinde güncellenir ---- */
const PN = 40; // profil nokta sayısı (sabit: geometri yeniden kurulmaz)
function kumProfili(alt, ust, tepe, isaret) {
  // alt..ust: kumun kapladığı |y| aralığı (isaret: +1 üst hazne, -1 alt hazne), tepe: yüzeyin ortadaki çukuru(+)/tümseği(-)
  const p = []; const duvar = PN - 8;
  p.push(new Vector2(0, isaret * alt));
  for (let i = 0; i <= duvar; i++) { const y = alt + (ust - alt) * (i / duvar); p.push(new Vector2(Math.max(0.0005, yaricap(y) - KALIN * 0.6), isaret * y)); }
  const re = Math.max(0.0005, yaricap(ust) - KALIN * 0.6);
  for (let i = 1; i <= 6; i++) { const t = i / 6, ey = 1 - (1 - t) * (1 - t); p.push(new Vector2(re * (1 - t), isaret * (ust - tepe * ey))); }
  return p; // PN noktası
}
function lathePozisyon(geo, profil) {
  const pos = geo.attributes.position; let k = 0;
  for (let i = 0; i <= SEG; i++) {
    const phi = (i / SEG) * Math.PI * 2, s = Math.sin(phi), c = Math.cos(phi);
    for (let j = 0; j < profil.length; j++) { const pt = profil[j]; pos.setXYZ(k++, pt.x * s, pt.y, pt.x * c); }
  }
  pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}

/* ---- zaman çizelgesi (saniye) ---- */
const AKIS = 8.5, BEKLE = 0.7, DON = 1.3, OTUR = 0.45, DINLEN = 0.35;
const DONGU = AKIS + BEKLE + DON + OTUR + DINLEN;
const yumusak = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function webglVar() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) || c.getContext("webgl", { failIfMajorPerformanceCaveat: true })); } catch { return false; }
}

function kur(kap) {
  if (!kap || !webglVar()) return false;
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true }); } catch { return false; }
  let oran = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(oran);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const tuv = renderer.domElement; tuv.className = "hg-kum-3b"; tuv.setAttribute("aria-hidden", "true");

  const sahne = new Scene();
  const pm = new PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  sahne.environment = env;
  const kamera = new PerspectiveCamera(25.5, 1, 0.1, 50);
  kamera.position.set(0, 0.55, 7.1); kamera.lookAt(0, -0.02, 0);
  const isik = new DirectionalLight(0xfff1dc, 1.6); isik.position.set(2.5, 3.5, 3); sahne.add(isik);
  const dolgu = new DirectionalLight(0xc9b8ff, 0.5); dolgu.position.set(-3, 1, 2); sahne.add(dolgu);

  const metal = new MeshPhysicalMaterial({ color: 0xd4d8de, metalness: 1, roughness: 0.3, envMapIntensity: 1.15 });
  const tupMat = new MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.16,
    side: DoubleSide, envMapIntensity: 1.6, specularIntensity: 1, clearcoat: 1, depthWrite: false });
  const kumMat = new MeshStandardMaterial({ map: kumDoku(), roughness: 0.96, envMapIntensity: 0.35 });
  const cam = new MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.06, ior: 1.5,
    transparent: true, side: DoubleSide, envMapIntensity: 1.2, specularIntensity: 1, depthWrite: false });

  const don = new Group(), ic = new Group(); // don: yavaş tur (y), ic: ters çevirme (z)
  sahne.add(don); don.add(ic);

  // cam: iki hazne tek dönel yüzey
  const camProfil = [];
  for (let i = 60; i >= 0; i--) { const y = (i / 60) * H; camProfil.push(new Vector2(yaricap(y) + KALIN, -y)); }
  for (let i = 1; i <= 60; i++) { const y = (i / 60) * H; camProfil.push(new Vector2(yaricap(y) + KALIN, y)); }
  const camMesh = new Mesh(new LatheGeometry(camProfil, SEG), cam); camMesh.renderOrder = 2; ic.add(camMesh);

  // metal kapaklar: geniş yuvarlak kenarlı disk + yüksek bilezik; iç yüz camın ucunu kapatır
  const kapakProfil = [[0, 0], [0.55, 0], [0.57, 0.008], [0.58, 0.025], [0.578, 0.045], [0.565, 0.058], [0.52, 0.062], [0.5, 0.07], [0.5, 0.205], [0.494, 0.215],
    [0.47, 0.22], [0.45, 0.22], [0.45, 0.205], [0.42, 0.205], [0.4, KAPAK], [0, KAPAK]].map(([x, y]) => new Vector2(x, y));
  const kapakGeo = new LatheGeometry(kapakProfil, SEG);
  const kapakAlt = new Mesh(kapakGeo, metal); kapakAlt.position.y = -H - KAPAK; ic.add(kapakAlt);
  const kapakUst = new Mesh(kapakGeo, metal); kapakUst.rotation.x = Math.PI; kapakUst.position.y = H + KAPAK; ic.add(kapakUst);

  // camı saran şeffaf koruma tüpü (iki kapağın bileziği arasında)
  const tup = new Mesh(new CylinderGeometry(0.46, 0.46, 2 * (H + KAPAK - 0.075), SEG, 1, true), tupMat);
  tup.renderOrder = 3; ic.add(tup);

  // kum gövdeleri ve akış
  const kumUst = new Mesh(new LatheGeometry(kumProfili(0.03, 0.2, 0, 1), SEG), kumMat);
  const kumAlt = new Mesh(new LatheGeometry(kumProfili(0.03, 0.2, 0, -1), SEG), kumMat);
  ic.add(kumUst, kumAlt);
  const akisTex = akisDoku();
  const akis = new Mesh(new CylinderGeometry(0.011, 0.011, 1, 10, 1, true), new MeshBasicMaterial({ map: akisTex, transparent: true, depthWrite: false }));
  akis.renderOrder = 1; ic.add(akis);

  // sahte gölge (dönmez)
  const golge = new Mesh(new PlaneGeometry(1.9, 1.9), new MeshBasicMaterial({ map: golgeDoku(), transparent: true, depthWrite: false }));
  golge.rotation.x = -Math.PI / 2; golge.position.y = -H - KAPAK - 0.003; sahne.add(golge);

  const kumGuncelle = (t) => { // t: döngü içindeki saniye
    if (t < AKIS + BEKLE) { // akış
      const p = Math.min(1, t / AKIS), vUst = TOPLAM * (1 - p), vAlt = TOPLAM * p;
      const ustY = vUst > 0.0004 ? seviye(vUst, 0.03) : 0.03;
      const cukur = vUst > 0.0004 ? Math.min(0.1, (ustY - 0.03) * 0.45) * Math.min(1, p * 6) : 0;
      lathePozisyon(kumUst.geometry, kumProfili(0.03, Math.max(0.031, ustY), cukur, 1));
      kumUst.visible = vUst > 0.0004;
      const tumsek = Math.min(0.09, 0.02 + p * 0.08);
      lathePozisyon(kumAlt.geometry, kumProfiliAlt(vAlt, tumsek));
      kumAlt.visible = vAlt > 0.0004;
      const akar = p > 0 && p < 1;
      akis.visible = akar;
      if (akar) { const ust = 0.03, alt = altY0(vAlt, tumsek); akis.scale.y = Math.max(0.01, alt - ust); akis.position.y = -(ust + alt) / 2; akisTex.offset.y = (t * 2.4) % 1; akisTex.repeat.set(1, akis.scale.y * 3); }
    }
  };
  // alt hazne: kum kapaktan (|y|=H) yukarı (boyuna doğru) yığılır; hacim kapak ucundan ölçülür
  const ucHacim = (y) => hacim(H) - hacim(H - y); // kapaktan y kadar yukarıdaki hacim
  const altKalinlik = (v) => { let lo = 0, hi = H; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (ucHacim(m) < v) lo = m; else hi = m; } return (lo + hi) / 2; };
  function kumProfiliAlt(v, tumsek) { const k = altKalinlik(v); return kumProfiliTers(H - k, H, tumsek); }
  function altY0(v, tumsek) { return H - altKalinlik(v) - tumsek; } // akışın bittiği |y| (tümseğin tepesi)
  function kumProfiliTers(ust, kapak, tumsek) { // alt haznede: |y| kapak..ust arası, yüzey (|y|=ust) ortada boyuna doğru tümsek
    const p = []; const duvar = PN - 8;
    p.push(new Vector2(0, -kapak));
    for (let i = 0; i <= duvar; i++) { const y = kapak - (kapak - ust) * (i / duvar); p.push(new Vector2(Math.max(0.0005, yaricap(y) - KALIN * 0.6), -y)); }
    const re = Math.max(0.0005, yaricap(ust) - KALIN * 0.6);
    for (let i = 1; i <= 6; i++) { const t = i / 6, ey = 1 - (1 - t) * (1 - t); p.push(new Vector2(re * (1 - t), -(ust - tumsek * ey))); }
    return p;
  }

  let saat = 0, son = performance.now(), sonCiz = 0, gorunur = true, kapali = false, yavas = 0, sabit = null;
  const io = "IntersectionObserver" in window ? new IntersectionObserver((e) => { gorunur = e[0].isIntersecting; }) : null;
  io && io.observe(kap);

  function boyutla() {
    const w = Math.max(1, tuv.clientWidth || kap.clientWidth), h = Math.max(1, tuv.clientHeight || kap.clientHeight);
    renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix();
    if (typeof ciz === "function") ciz(sabit !== null ? sabit : saat); // boyut değişince tuval silinir: hemen yeniden çiz
  }
  const ro = "ResizeObserver" in window ? new ResizeObserver(boyutla) : null; ro && ro.observe(tuv);

  function ciz(t) {
    const tt = ((t % DONGU) + DONGU) % DONGU;
    don.rotation.y = -0.35 + Math.sin(t * 0.25) * 0.35;
    if (tt < AKIS + BEKLE) { ic.rotation.z = 0; kumGuncelle(tt); }
    else if (tt < AKIS + BEKLE + DON) { // ters çevirme: kum alt haznede, saat 180° döner
      kumGuncelle(AKIS); akis.visible = false;
      ic.rotation.z = Math.PI * yumusak((tt - AKIS - BEKLE) / DON);
    } else { // döndükten sonra: kum kapak ucundan boyuna düşer, saat yeniden "düz" sayılır
      ic.rotation.z = 0; akis.visible = false; kumAlt.visible = false; kumUst.visible = true;
      const q = Math.min(1, (tt - AKIS - BEKLE - DON) / OTUR), d = q * q; // yerçekimiyle hızlanan düşüş
      const alt0 = H - altKalinlik(TOPLAM), ust1 = seviye(TOPLAM, 0.03);
      const altY = alt0 + (0.03 - alt0) * d, ustY = H + (ust1 - H) * d;
      lathePozisyon(kumUst.geometry, kumProfili(altY, Math.min(H, ustY), 0, 1));
    }
    renderer.render(sahne, kamera);
  }

  function dongu(now) {
    if (kapali) return;
    if (!kap.isConnected) { kapat(); return; }
    requestAnimationFrame(dongu);
    const dt = Math.min(0.1, (now - son) / 1000); son = now;
    if (sabit !== null || document.hidden || !gorunur) return;
    saat += dt;
    if (now - sonCiz < 32) return; // süs: saniyede ~30 kare yeter, eski tahtayı yormaz
    const kareSure = (now - sonCiz) / 1000; sonCiz = now;
    if (kareSure > 0.06 && kareSure < 0.25 && oran > 1) { if (++yavas > 20) { oran = 1; renderer.setPixelRatio(oran); boyutla(); yavas = 0; } } else yavas = Math.max(0, yavas - 1);
    ciz(saat);
  }
  function kapat() {
    kapali = true; io && io.disconnect(); ro && ro.disconnect();
    sahne.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { const m = o.material; if (m.map) m.map.dispose(); m.dispose(); } });
    env.dispose(); renderer.dispose(); tuv.remove();
  }

  kap.appendChild(tuv); boyutla();
  ciz(0); renderer.compile(sahne, kamera);
  requestAnimationFrame(() => { kap.classList.add("uc"); son = performance.now(); requestAnimationFrame(dongu); });
  // test kancası: belirli bir anı dondurup çizer
  window.__kum = { ayarla: (t) => { sabit = t; ciz(t); }, devam: () => { sabit = null; }, DONGU };
  return true;
}

window.KumSaati3B = { kur };
