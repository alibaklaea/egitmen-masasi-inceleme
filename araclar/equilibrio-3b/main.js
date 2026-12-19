/* Anlatım tahtası: Equilibrio 3B sahnesi (three.js r180). Boyalı ahşap bloklar, ahşap masa, yumuşak gölge.
   Durum anlatim.js'tedir (D.p: yan görünüş konumları, SVG birimi); bu modül yalnız çizer ve sürüklemeyi bildirir.
   Paket: js/eq3b.js (IIFE, file:// altında çalışır, dış dosya yok; dokular kodla üretilir).
   Derleme (three@0.180.0 ve esbuild kurulu bir klasörü NODE_PATH olarak verin):
     NODE_PATH=<klasör>/node_modules npx esbuild araclar/equilibrio-3b/main.js --bundle --minify --format=iife --outfile=js/eq3b.js
   Kullanım: window.Eq3B.kur(kap, veri) -> true | false (WebGL yok: anlatim.js 2B çizime döner).
     veri = { parcalar: [{ poly: [[x,y]...] (SVG birimi), boya: "#rrggbb", yuvarlak, x, y }], secili, adim (ızgara, SVG birimi),
              olay: { sec(i|null), tasi(i, x, y), sil(i) } }
   Window.Eq3B.nokta(clientX, clientY) -> { x, y } SVG birimi (kutudan bırakılan parça için) | null. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, Shape, ExtrudeGeometry, CylinderGeometry, PlaneGeometry, BoxGeometry,
  MeshStandardMaterial, DirectionalLight, HemisphereLight, PMREMGenerator, CanvasTexture, SRGBColorSpace, NeutralToneMapping,
  RepeatWrapping, PCFSoftShadowMap, Raycaster, Vector2, Vector3, Plane, Color, Group, OrthographicCamera, Box3, Sphere,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const U = 40, ZEMIN = 280, ORTA = 120;              // anlatim.js yan görünüş ölçüleri: 1 birim = 40 SVG birimi, zemin y=280
const svg2uc = (x, y) => [(x - ORTA) / U, (ZEMIN - y) / U];
const uc2svg = (X, Y) => [X * U + ORTA, ZEMIN - Y * U];

/* ---- kodla üretilen dokular ---- */
function ahsapDoku(a, b, cizgi, w = 512, h = 512) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { // damar: hafif dalgalı yatay çizgiler
    const y0 = Math.random() * h, kal = 0.6 + Math.random() * 2.2, faz = Math.random() * 6, gen = 2 + Math.random() * 5;
    g.strokeStyle = Math.random() < 0.5 ? b : cizgi; g.globalAlpha = 0.08 + Math.random() * 0.18; g.lineWidth = kal; g.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin(x / 70 + faz) * gen + Math.sin(x / 23 + faz * 2) * 0.8; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  g.globalAlpha = 1; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; return t;
}
function boyaDoku() { // boyalı ahşap: açık gri tonlu ince damar (renkle çarpılır)
  return ahsapDoku("#ffffff", "#e9e4da", "#d8d0c2", 256, 256);
}

let R = null; // tek çizici: her kurulumda tuval yeni kaba taşınır
function hazirla() {
  if (R) return R;
  const tuval = document.createElement("canvas");
  const gl = tuval.getContext("webgl2", { antialias: true, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const renderer = new WebGLRenderer({ canvas: tuval, context: gl, antialias: true });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(); scene.background = new Color("#f6f3ee");
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const isik = new DirectionalLight("#fff6e8", 2.1); isik.position.set(-4, 9, 7); isik.castShadow = true;
  isik.shadow.mapSize.set(2048, 2048); isik.shadow.radius = 5; isik.shadow.bias = -0.0006; isik.shadow.normalBias = 0.02;
  Object.assign(isik.shadow.camera, { left: -9, right: 9, top: 9, bottom: -2, near: 1, far: 30 });
  scene.add(isik, new HemisphereLight("#ffffff", "#d9c3a0", 0.35));
  // masa: ahşap tabla (üst yüz y=0)
  const masaDoku = ahsapDoku("#c79a64", "#a8794a", "#8a5d32"); masaDoku.repeat.set(2, 1);
  const masa = new Mesh(new BoxGeometry(17, 0.4, 7), new MeshStandardMaterial({ map: masaDoku, roughness: 0.62, metalness: 0 }));
  masa.position.set(0, -0.2, 0); masa.receiveShadow = true; scene.add(masa);
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100); camera.position.set(0.9, 3.9, 12);
  const controls = new OrbitControls(camera, tuval);
  controls.target.set(0, 1.5, 0); controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 8; controls.maxDistance = 24; controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.5;
  controls.minAzimuthAngle = -1.1; controls.maxAzimuthAngle = 1.1; controls.update();
  const parcaGrup = new Group(); scene.add(parcaGrup);
  R = { tuval, renderer, scene, camera, controls, parcaGrup, boya: boyaDoku(), kap: null, veri: null, cizilecek: true, ro: null };
  controls.addEventListener("change", () => { R.cizilecek = true; });
  const dongu = () => {
    if (R.kap && !R.kap.isConnected) { R.kap = null; R.ro && R.ro.disconnect(); }
    if (R.kap) { if (controls.update()) R.cizilecek = true; if (R.cizilecek) { renderer.render(scene, camera); R.cizilecek = false; } }
    requestAnimationFrame(dongu);
  };
  requestAnimationFrame(dongu);
  olaylariBagla();
  return R;
}

/* ---- parçalar ---- */
function parcaMesh(p, secili) {
  const mat = new MeshStandardMaterial({ color: p.boya, map: R.boya, roughness: 0.5, metalness: 0,
    emissive: secili ? new Color("#1f6feb") : new Color("#000"), emissiveIntensity: secili ? 0.28 : 0 });
  const P = p.poly.map(([x, y]) => svg2uc(x, y)), xs = P.map((v) => v[0]), ys = P.map((v) => v[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  let m;
  if (p.yuvarlak) { // silindir: dik duruyorsa ekseni dikey, yatırılmışsa ekseni yatay
    const dik = h >= w, r = (dik ? w : h) / 2, boy = dik ? h : w;
    m = new Mesh(new CylinderGeometry(r - 0.01, r - 0.01, boy - 0.01, 48), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); if (!dik) m.rotation.z = Math.PI / 2;
  } else { // yan kesitin 1 birim derinliğe çekilmesi; kenarlar hafif yuvarlatılmış
    const s = new Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const g = new ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelOffset: -0.035, bevelSegments: 3, curveSegments: 24 });
    g.translate(0, 0, -0.5); m = new Mesh(g, mat);
  }
  m.castShadow = true; m.receiveShadow = true; return m;
}
function yenidenKur() {
  const G = R.parcaGrup; while (G.children.length) { const c = G.children.pop(); c.geometry.dispose(); c.material.dispose(); }
  R.veri.parcalar.forEach((p, i) => { const m = parcaMesh(p, R.veri.secili === i); m.userData.i = i; G.add(m); });
  R.cizilecek = true;
}

/* ---- dokunma: parçayı seç, dikey düzlemde sürükle, kutuya bırakınca kaldır ---- */
const ray = new Raycaster(), fare = new Vector2(), duzlem = new Plane(new Vector3(0, 0, 1), -0.5), nokta3 = new Vector3();
function isabet(e) {
  const r = R.tuval.getBoundingClientRect(); fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(fare, R.camera);
}
function duzlemNoktasi(e) { isabet(e); return ray.ray.intersectPlane(duzlem, nokta3) ? uc2svg(nokta3.x, nokta3.y) : null; }
let sur = null;
function olaylariBagla() {
  const t = R.tuval;
  t.addEventListener("pointerdown", (e) => {
    if (!R.veri || e.button > 0) return; isabet(e);
    const vur = ray.intersectObjects(R.parcaGrup.children)[0];
    if (!vur) { sur = { bos: true, x: e.clientX, y: e.clientY }; return; }
    const i = vur.object.userData.i, p = R.veri.parcalar[i];
    duzlem.constant = -vur.point.z; // tutulan noktanın kendi derinliğinde sürükle: kamera yana dönükken de imleç parçada kalır
    const n = duzlemNoktasi(e); if (!n) return;
    sur = { i, m: vur.object, bas: n, x: p.x, y: p.y, oyna: false, m0: vur.object.position.clone(), cx: e.clientX, cy: e.clientY };
    R.controls.enabled = false; t.setPointerCapture(e.pointerId); e.stopImmediatePropagation();
  }, { capture: true }); // OrbitControls'tan önce: parça tutulunca kamera dönmesin
  t.addEventListener("pointermove", (e) => {
    if (!sur || sur.bos) return; const n = duzlemNoktasi(e); if (!n) return;
    if (!sur.oyna && Math.hypot(e.clientX - sur.cx, e.clientY - sur.cy) < 6) return;
    sur.oyna = true; const a = R.veri.adim, dx = n[0] - sur.bas[0], dy = n[1] - sur.bas[1];
    sur.nx = sur.x + Math.round(dx / a) * a; sur.ny = sur.y + Math.round(dy / a) * a; // bırakınca ızgaraya oturur
    const L = R.veri.olay.onizle && R.veri.olay.onizle(sur.i, sur.nx, sur.ny); // ineceği yer: masa ya da altındaki parçanın üstü
    if (L) { sur.nx = L.x; sur.ny = L.y; sur.m.position.set(sur.m0.x + (L.x - sur.x) / U, sur.m0.y - (L.y - sur.y) / U, sur.m0.z); }
    else sur.m.position.set(sur.m0.x + dx / U, sur.m0.y - dy / U, sur.m0.z);
    R.cizilecek = true;
  });
  const bitir = (e) => {
    const s = sur; sur = null; R.controls.enabled = true; if (!s || !R.veri) return;
    const O = R.veri.olay;
    if (s.bos) { if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) O.sec(null); return; }
    const alt = document.elementFromPoint(e.clientX, e.clientY);
    if (s.oyna && alt && alt.closest(".an-kutu")) { O.sil(s.i); return; }
    if (!s.oyna) { O.sec(s.i); return; }
    O.tasi(s.i, s.nx, s.ny, s.yeni);
  };
  t.addEventListener("pointerup", bitir); t.addEventListener("pointercancel", bitir);
}

function kur(kap, veri) {
  if (!hazirla()) return false;
  R.kap = kap; R.veri = veri; kap.appendChild(R.tuval);
  const boyut = () => { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; R.renderer.setSize(w, h, false); R.tuval.style.width = "100%"; R.tuval.style.height = "100%"; R.camera.aspect = w / h;
    /* dar tahtada (telefon) yatay görüş daralır: kamera aynı yönde geri çekilir, masa ve yığın kenardan taşmaz */
    const k = Math.max(1, (16 / 9) / (w / h) * 0.9), t = R.controls.target; R.camera.position.sub(t).setLength(12.27 * k).add(t); R.controls.update();
    R.camera.updateProjectionMatrix(); R.cizilecek = true; };
  R.ro && R.ro.disconnect(); R.ro = new ResizeObserver(boyut); R.ro.observe(kap); boyut();
  yenidenKur(); return true;
}
/* Kutudan gelen parça: tuvale girince sahnede kurulur, sürükleme buradan sürer (ön yüzünün ortası imleçte). */
function tut(i, e) {
  if (!R || !R.veri) return false; const m = R.parcaGrup.children.find((c) => c.userData.i === i), p = R.veri.parcalar[i]; if (!m) return false;
  duzlem.constant = -0.5; const n = duzlemNoktasi(e); if (!n) return false;
  sur = { i, m, bas: n, x: p.x, y: p.y, nx: p.x, ny: p.y, oyna: true, yeni: true, m0: m.position.clone(), cx: e.clientX, cy: e.clientY };
  R.controls.enabled = false; try { R.tuval.setPointerCapture(e.pointerId); } catch (_) { /* işaretçi bırakılmış */ }
  return true;
}
function nokta(cx, cy) { if (!R || !R.kap) return null; const r = R.tuval.getBoundingClientRect(); if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null; duzlem.constant = -0.5; const n = duzlemNoktasi({ clientX: cx, clientY: cy }); return n && { x: n[0], y: n[1] }; }
/* Taş kutusu simgeleri: her parça kendi başına, 3/4 açıdan, sahnedeki boya ve ışıkla; saydam zeminli PNG.
   Ayrı küçük çizici bir kez kurulur, simgeler alınınca bırakılır. Ölçek sabit (1 birim = 36 px): küp kare prizmadan küçük görünür. */
function ikonlar(liste) {
  if (!hazirla()) return null;
  const PPU = 72, tuval = document.createElement("canvas"); // 2 kat çözünürlük, gösterimde yarıya iner
  const r = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 0.95; r.setClearColor(0x000000, 0);
  const sc = new Scene(), pm = new PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.6;
  const dl = new DirectionalLight("#fff6e8", 2.0); dl.position.set(-4, 9, 7); sc.add(dl, new HemisphereLight("#ffffff", "#d9c3a0", 0.4));
  const yon = new Vector3(0.6, 0.42, 1).normalize();
  const sonuc = liste.map((p) => {
    const m = parcaMesh(p, false); sc.add(m); m.updateMatrixWorld(true);
    const kutu = new Box3().setFromObject(m, true), mer = kutu.getCenter(new Vector3()), rad = kutu.getBoundingSphere(new Sphere()).radius * 1.04;
    const cam = new OrthographicCamera(-rad, rad, rad, -rad, 0.1, 60); cam.position.copy(mer).addScaledVector(yon, 25); cam.lookAt(mer);
    const S = Math.ceil(2 * rad * PPU); r.setSize(S, S, false); r.render(sc, cam);
    const c2 = document.createElement("canvas"); c2.width = c2.height = S; const g = c2.getContext("2d"); g.drawImage(tuval, 0, 0);
    const d = g.getImageData(0, 0, S, S).data; let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    sc.remove(m); m.geometry.dispose(); m.material.dispose();
    if (x1 < x0) return null;
    const pad = 4, c3 = document.createElement("canvas"); c3.width = x1 - x0 + 1 + 2 * pad; c3.height = y1 - y0 + 1 + 2 * pad;
    c3.getContext("2d").drawImage(c2, x0 - pad, y0 - pad, c3.width, c3.height, 0, 0, c3.width, c3.height);
    return { src: c3.toDataURL("image/png"), w: Math.round(c3.width / 2), h: Math.round(c3.height / 2) };
  });
  sc.environment.dispose(); pm.dispose(); r.dispose(); r.forceContextLoss();
  return sonuc;
}
window.Eq3B = { kur, nokta, ikonlar, tut };
