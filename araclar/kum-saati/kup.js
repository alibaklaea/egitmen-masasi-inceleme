/* Kenar çubuğu süsü: 3B zeka küpü (3x3x3). Karışık başlar, katmanları yumuşakça çevirerek kendini çözer,
   kısa bir bekleyişten sonra yeniden karışır; döngü sürer. kum3b.js paketine girer (three tek kez yüklenir).
   Kullanım: window.ZekaKupu3B.kur(kap) -> true (3B açıldı) | false (WebGL yok/yavaş: resim kalır).
   Kap DOM'dan çıkınca döngü kendini kapatır ve belleği bırakır. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Object3D, Mesh, Shape, ShapeGeometry, MeshStandardMaterial,
  MeshPhysicalMaterial, DirectionalLight, PMREMGenerator, SRGBColorSpace, NeutralToneMapping, Matrix4, Vector3, Quaternion,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const ARA = 1.0;            // küpçük aralığı
const GOVDE = 0.965;        // küpçük gövde boyu
const ETIKET = 0.8;         // renkli etiket kenarı
// renkler: üst sarı, alt beyaz, ön kırmızı, arka turuncu, sağ mavi, sol yeşil (standart dizilim)
const YUZLER = [
  { n: [0, 1, 0], r: 0xffcf1a }, { n: [0, -1, 0], r: 0xf4f6fa }, { n: [0, 0, 1], r: 0xe0262d },
  { n: [0, 0, -1], r: 0xff7a12 }, { n: [1, 0, 0], r: 0x1f62e0 }, { n: [-1, 0, 0], r: 0x1fae4f },
];
const EKSEN = ["x", "y", "z"];
// zaman (saniye)
const KARIS_HAMLE = 0.3, COZ_HAMLE = 0.5, HAMLE_ARA = 0.07, KARIS_SONRA = 0.9, COZULDU_BEKLE = 2.4, HAMLE_SAYI = 18;
const yumusak = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const yavasaIzin = () => !!window.__uc3bZorla; // yalnız test: yazılımsal WebGL'de de aç
function webglVar() {
  const f = !yavasaIzin();
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2", { failIfMajorPerformanceCaveat: f }) || c.getContext("webgl", { failIfMajorPerformanceCaveat: f })); } catch { return false; }
}
function yuvarlakKare(k, r) {
  const s = new Shape(), h = k / 2;
  s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
  return new ShapeGeometry(s, 6);
}
// rastgele karıştırma: aynı eksende art arda hamle yok (hamleler birbirini götürmesin)
function karisim(n) {
  const L = []; let onceki = -1;
  while (L.length < n) {
    const e = Math.floor(Math.random() * 3); if (e === onceki) continue; onceki = e;
    L.push({ e, k: Math.random() < 0.5 ? -1 : 1, y: Math.random() < 0.5 ? -1 : 1 });
  }
  return L;
}
const ters = (L) => L.slice().reverse().map((h) => ({ e: h.e, k: h.k, y: -h.y }));

function kur(kap) {
  if (!kap || !webglVar()) return false;
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: !yavasaIzin() }); } catch { return false; }
  let oran = Math.min((window.devicePixelRatio || 1) * 2, 4); // tuval küçük: yüksek örnekleme kenarları yumuşatır, maliyeti düşük
  renderer.setPixelRatio(oran);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const tuv = renderer.domElement; tuv.className = "yan-kup-3b"; tuv.setAttribute("aria-hidden", "true");

  const sahne = new Scene();
  const pm = new PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  sahne.environment = env;
  const kamera = new PerspectiveCamera(24, 1, 0.1, 60);
  kamera.position.set(6.76, 7.52, 11.18); kamera.lookAt(0, 0.3, 0); // kenarda pay: dönen katman tuvalden taşmasın
  const isik = new DirectionalLight(0xffffff, 1.5); isik.position.set(3, 6, 5); sahne.add(isik);
  const dolgu = new DirectionalLight(0xcfe0ff, 0.45); dolgu.position.set(-4, 1, 3); sahne.add(dolgu);

  const govdeGeo = new RoundedBoxGeometry(GOVDE, GOVDE, GOVDE, 4, 0.11);
  const govdeMat = new MeshStandardMaterial({ color: 0x141518, roughness: 0.45, metalness: 0, envMapIntensity: 0.7 });
  const etiketGeo = yuvarlakKare(ETIKET, 0.13);
  const etiketMat = YUZLER.map((y) => new MeshPhysicalMaterial({ color: y.r, roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.9 }));

  const salla = new Group(), kup = new Group(), eksenKap = new Object3D(); // salla: hafif durma hareketi, kup: 27 küpçük
  sahne.add(salla); salla.add(kup); kup.add(eksenKap);
  const parcalar = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const p = new Group(); p.position.set(x * ARA, y * ARA, z * ARA);
    p.add(new Mesh(govdeGeo, govdeMat));
    YUZLER.forEach((yz, i) => {
      const [nx, ny, nz] = yz.n;
      if ((nx && nx !== x) || (ny && ny !== y) || (nz && nz !== z)) return; // yalnız dış yüzlere etiket
      const e = new Mesh(etiketGeo, etiketMat[i]);
      e.position.set(nx, ny, nz).multiplyScalar(GOVDE / 2 + 0.002);
      e.lookAt(e.position.clone().multiplyScalar(2));
      p.add(e);
    });
    kup.add(p); parcalar.push(p);
  }

  const m4 = new Matrix4(), v = new Vector3(), q = new Quaternion(), olc = new Vector3();
  function oturt(p) { // kayan nokta birikmesin: konum tam sayıya, dönüş 90°'lik katlara
    p.position.set(Math.round(p.position.x / ARA) * ARA, Math.round(p.position.y / ARA) * ARA, Math.round(p.position.z / ARA) * ARA);
    m4.makeRotationFromQuaternion(p.quaternion); const e = m4.elements;
    for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) e[i] = Math.round(e[i]);
    m4.decompose(v, q, olc); p.quaternion.copy(q);
  }
  let etkin = null; // { h, sure, t }
  function hamleBasla(h, sure) {
    eksenKap.rotation.set(0, 0, 0); eksenKap.updateMatrixWorld();
    const ad = EKSEN[h.e];
    parcalar.forEach((p) => { if (Math.round(p.position[ad] / ARA) === h.k) eksenKap.attach(p); });
    etkin = { h, sure, t: 0 };
  }
  function hamleBitir() {
    const { h } = etkin; eksenKap.rotation[EKSEN[h.e]] = h.y * Math.PI / 2; eksenKap.updateMatrixWorld();
    [...eksenKap.children].forEach((p) => { kup.attach(p); oturt(p); });
    eksenKap.rotation.set(0, 0, 0); etkin = null;
  }
  function aninda(L) { L.forEach((h) => { hamleBasla(h, 0); hamleBitir(); }); }

  // akış: karışık başla -> çöz -> bekle -> karıştır -> bekle -> çöz ...
  let karisik = karisim(HAMLE_SAYI); aninda(karisik);
  let kuyruk = ters(karisik).map((h) => ({ h, s: COZ_HAMLE })), bekle = 0.8, evre = "coz";
  function ilerle(dt) {
    if (etkin) {
      etkin.t += dt;
      const p = Math.min(1, etkin.t / etkin.sure);
      eksenKap.rotation[EKSEN[etkin.h.e]] = etkin.h.y * Math.PI / 2 * yumusak(p);
      if (p >= 1) { hamleBitir(); bekle = HAMLE_ARA; }
      return;
    }
    if (bekle > 0) { bekle -= dt; return; }
    if (kuyruk.length) { const k = kuyruk.shift(); hamleBasla(k.h, k.s); return; }
    if (evre === "coz") { // çözüldü: bekle, sonra görünür biçimde karıştır
      evre = "karis"; karisik = karisim(HAMLE_SAYI); kuyruk = karisik.map((h) => ({ h, s: KARIS_HAMLE })); bekle = COZULDU_BEKLE;
    } else {
      evre = "coz"; kuyruk = ters(karisik).map((h) => ({ h, s: COZ_HAMLE })); bekle = KARIS_SONRA;
    }
  }

  let saat = 0, son = performance.now(), sonCiz = 0, gorunur = true, kapali = false, yavas = 0;
  const io = "IntersectionObserver" in window ? new IntersectionObserver((e) => { gorunur = e[0].isIntersecting; }) : null;
  io && io.observe(kap);
  function ciz() {
    salla.rotation.y = Math.sin(saat * 0.35) * 0.06; // az sallanır: sol köşe kitaba girmesin
    salla.rotation.x = Math.sin(saat * 0.27 + 1) * 0.03;
    renderer.render(sahne, kamera);
  }
  function boyutla() {
    const w = Math.max(1, tuv.clientWidth || kap.clientWidth), h = Math.max(1, tuv.clientHeight || kap.clientHeight);
    renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); ciz();
  }
  const ro = "ResizeObserver" in window ? new ResizeObserver(boyutla) : null; ro && ro.observe(tuv);

  function dongu(now) {
    if (kapali) return;
    if (!kap.isConnected) { kapat(); return; }
    requestAnimationFrame(dongu);
    const dt = Math.min(0.05, (now - son) / 1000); son = now;
    if (document.hidden || !gorunur || !tuv.offsetParent) return;
    saat += dt; ilerle(dt);
    if (now - sonCiz < 16) return;
    const kareSure = (now - sonCiz) / 1000; sonCiz = now;
    if (kareSure > 0.05 && kareSure < 0.25 && oran > 1) { if (++yavas > 20) { oran = Math.max(1, oran - 1); renderer.setPixelRatio(oran); boyutla(); yavas = 0; } } else yavas = Math.max(0, yavas - 1);
    ciz();
  }
  function kapat() {
    kapali = true; io && io.disconnect(); ro && ro.disconnect();
    govdeGeo.dispose(); etiketGeo.dispose(); govdeMat.dispose(); etiketMat.forEach((m) => m.dispose());
    env.dispose(); renderer.dispose(); tuv.remove();
  }

  kap.appendChild(tuv); boyutla();
  renderer.compile(sahne, kamera); ciz();
  requestAnimationFrame(() => { kap.classList.add("uc"); son = performance.now(); requestAnimationFrame(dongu); });
  window.__kup = { durum: () => ({ evre, kalan: kuyruk.length, hamlede: !!etkin }) };
  return true;
}

window.ZekaKupu3B = { kur };
