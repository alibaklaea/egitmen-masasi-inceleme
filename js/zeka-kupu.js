/* Kenar çubuğu süsü: 3B zeka küpü (3x3x3), three.js olmadan, Canvas 2D ile çizilir (~6 KB).
   Karışık başlar, katmanları yumuşakça çevirerek kendini çözer, bekler, yeniden karışır; döngü sürer.
   Kullanım: window.ZekaKupu.kur(kap) -> true (tuval eklendi) | false.
   Kap DOM'dan çıkınca döngü durur. Sayfa gizliyken ya da kap görünmezken çizim yapılmaz. */
(function (G) {
  "use strict";
  // renkler: +x mavi, -x yeşil, +y sarı, -y beyaz, +z kırmızı, -z turuncu (standart dizilim)
  const RENK = [[31, 98, 224], [31, 174, 79], [255, 207, 26], [244, 246, 250], [224, 38, 45], [255, 122, 18]];
  const NORMAL = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const GOVDE = [24, 25, 30];
  const BOY = 0.965, ETIKET = 0.8;          // küpçük ve etiket kenarı (aralık 1)
  const KARIS_HAMLE = 0.3, COZ_HAMLE = 0.5, HAMLE_ARA = 0.07, KARIS_SONRA = 0.9, COZULDU_BEKLE = 2.4, HAMLE_SAYI = 18;
  // kamera: önceki three.js sürümüyle aynı açı, böylece yerleşim (CSS) değişmez
  const GOZ = [6.76, 7.52, 11.18], HEDEF = [0, 0.3, 0], FOV = 24 * Math.PI / 180;
  const ISIK = nrm([3, 6, 5]);

  function nrm(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const carp = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const matCarp = (A, B) => { const C = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return C; };
  function donme(eksen, a) { // eksen etrafında a radyan
    const c = Math.cos(a), s = Math.sin(a);
    if (eksen === 0) return [1, 0, 0, 0, c, -s, 0, s, c];
    if (eksen === 1) return [c, 0, s, 0, 1, 0, -s, 0, c];
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  const yumusak = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function karisim(n) { // aynı eksende art arda hamle yok
    const L = []; let onceki = -1;
    while (L.length < n) { const e = Math.floor(Math.random() * 3); if (e === onceki) continue; onceki = e; L.push({ e, k: Math.random() < 0.5 ? -1 : 1, y: Math.random() < 0.5 ? -1 : 1 }); }
    return L;
  }
  const ters = (L) => L.slice().reverse().map((h) => ({ e: h.e, k: h.k, y: -h.y }));
  const renk = (c, b) => `rgb(${Math.min(255, c[0] * b) | 0},${Math.min(255, c[1] * b) | 0},${Math.min(255, c[2] * b) | 0})`;

  function kur(kap) {
    const tuv = document.createElement("canvas"), x = tuv.getContext && tuv.getContext("2d");
    if (!kap || !x) return false;
    tuv.className = "yan-kup-3b"; tuv.setAttribute("aria-hidden", "true");

    // 27 küpçük: konum (tam sayı), yönelim (3x3), yerel yüz -> renk
    const P = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const et = {}; const p = [i, j, k];
      NORMAL.forEach((n, f) => { const ek = n.findIndex((v) => v); if (p[ek] === n[ek]) et[f] = RENK[f]; });
      P.push({ p, R: [1, 0, 0, 0, 1, 0, 0, 0, 1], et });
    }
    let etkin = null; // { h, sure, t }
    function hamleBitir() {
      const D = donme(etkin.h.e, etkin.h.y * Math.PI / 2).map(Math.round);
      P.forEach((c) => { if (c.p[etkin.h.e] === etkin.h.k) { c.p = carp(D, c.p).map(Math.round); c.R = matCarp(D, c.R).map(Math.round); } });
      etkin = null;
    }
    const aninda = (L) => L.forEach((h) => { etkin = { h }; hamleBitir(); });

    let karisik = karisim(HAMLE_SAYI); aninda(karisik);
    let kuyruk = ters(karisik).map((h) => ({ h, s: COZ_HAMLE })), bekle = 0.8, evre = "coz";
    function ilerle(dt) {
      if (etkin) { etkin.t += dt; if (etkin.t >= etkin.sure) { hamleBitir(); bekle = HAMLE_ARA; } return; }
      if (bekle > 0) { bekle -= dt; return; }
      if (kuyruk.length) { const k = kuyruk.shift(); etkin = { h: k.h, sure: k.s, t: 0 }; return; }
      if (evre === "coz") { evre = "karis"; karisik = karisim(HAMLE_SAYI); kuyruk = karisik.map((h) => ({ h, s: KARIS_HAMLE })); bekle = COZULDU_BEKLE; }
      else { evre = "coz"; kuyruk = ters(karisik).map((h) => ({ h, s: COZ_HAMLE })); bekle = KARIS_SONRA; }
    }

    // kamera tabanı
    const ileri = nrm([HEDEF[0] - GOZ[0], HEDEF[1] - GOZ[1], HEDEF[2] - GOZ[2]]), sag = nrm(capraz(ileri, [0, 1, 0])), yukari = capraz(sag, ileri);
    const tf = Math.tan(FOV / 2);
    let W = 1, H = 1, oran = 1, saat = 0;
    function izdus(v) { // dünya -> tuval pikseli
      const d = [v[0] - GOZ[0], v[1] - GOZ[1], v[2] - GOZ[2]], z = nokta(d, ileri);
      return [W / 2 + nokta(d, sag) / z / tf / (W / H) * W / 2, H / 2 - nokta(d, yukari) / z / tf * H / 2];
    }
    function yuvarlakCokgen(p, r) { // dışbükey dörtgen, köşeler yuvarlatılmış
      // arcTo yerine ikinci derece eğri: yüz yandan görünüp inceldiğinde arcTo köşeden uzun yaylar fırlatıyordu.
      // Köşe kesimi kenar boyunun en çok %45'i olur, böylece şerit kadar ince yüzde de taşma olmaz.
      const n = p.length, ara = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = d > 0 ? Math.min(0.45, r / d) : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      x.beginPath();
      for (let i = 0; i < n; i++) {
        const k = p[i], g = ara(k, p[(i + n - 1) % n]), c = ara(k, p[(i + 1) % n]);
        if (i === 0) x.moveTo(g[0], g[1]); else x.lineTo(g[0], g[1]);
        x.quadraticCurveTo(k[0], k[1], c[0], c[1]);
      }
      x.closePath();
    }
    function ciz() {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tuv.width, tuv.height); x.setTransform(oran, 0, 0, oran, 0, 0);
      const S = matCarp(donme(0, Math.sin(saat * 0.27 + 1) * 0.03), donme(1, Math.sin(saat * 0.35) * 0.06)); // hafif sallanma
      const A = etkin ? donme(etkin.h.e, etkin.h.y * Math.PI / 2 * yumusak(Math.min(1, etkin.t / etkin.sure))) : null;
      const birim = Math.hypot(...[0, 1].map((i) => izdus([1, 0, 0])[i] - izdus([0, 0, 0])[i])); // 1 birimin pikseli (yaklaşık)
      const L = P.map((c) => {
        const M = A && c.p[etkin.h.e] === etkin.h.k ? matCarp(S, A) : S;
        const mer = carp(M, c.p);
        return { c, M, mer, uz: Math.hypot(mer[0] - GOZ[0], mer[1] - GOZ[1], mer[2] - GOZ[2]) };
      });
      // Ressam sırası. Katman dönerken önce dilimler (dönme eksenine dik üç katman) kameradan uzak olandan
      // yakına çizilir; yoksa sabit küpçüğün koyu iç yüzü dönen etiketin üstüne biner (siyah çizgi).
      // Dilim içinde küpçükler merkez uzaklığına göre sıralanır.
      let dilim = () => 0;
      if (etkin) {
        const e = etkin.h.e, ek = carp(S, NORMAL[e * 2]), yon = nokta(GOZ, ek) > 0 ? 1 : -1;
        dilim = (o) => o.c.p[e] * yon;
      }
      L.sort((a, b) => dilim(a) - dilim(b) || b.uz - a.uz);
      for (const { c, M, mer } of L) {
        const MR = matCarp(M, c.R);
        for (let f = 0; f < 6; f++) {
          const n = carp(MR, NORMAL[f]), mrk = [mer[0] + n[0] * BOY / 2, mer[1] + n[1] * BOY / 2, mer[2] + n[2] * BOY / 2];
          const bak = [GOZ[0] - mrk[0], GOZ[1] - mrk[1], GOZ[2] - mrk[2]];
          if (nokta(n, bak) <= 0.03 * Math.hypot(bak[0], bak[1], bak[2])) continue; // arka yüz ya da yandan (çizgi kadar ince) görünen yüz
          const ek = NORMAL[f].findIndex((v) => v), u = carp(MR, NORMAL[(ek * 2 + 2) % 6]), v = capraz(n, u);
          const kose = (k) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => izdus([mrk[0] + (u[0] * a + v[0] * b) * k / 2, mrk[1] + (u[1] * a + v[1] * b) * k / 2, mrk[2] + (u[2] * a + v[2] * b) * k / 2]));
          const isik = 0.58 + 0.42 * Math.max(0, nokta(n, ISIK));
          yuvarlakCokgen(kose(BOY), birim * 0.1); x.fillStyle = renk(GOVDE, isik + 0.2); x.fill();
          const et = c.et[f];
          if (et) { yuvarlakCokgen(kose(ETIKET), birim * 0.13); x.fillStyle = renk(et, isik); x.fill(); }
        }
      }
    }
    function boyutla() {
      const r = tuv.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      oran = Math.min(2, G.devicePixelRatio || 1); tuv.width = Math.round(W * oran); tuv.height = Math.round(H * oran); ciz();
    }

    let son = performance.now(), sonCiz = 0, gorunur = true, kapali = false;
    const io = "IntersectionObserver" in G ? new IntersectionObserver((e) => { gorunur = e[0].isIntersecting; }) : null;
    const ro = "ResizeObserver" in G ? new ResizeObserver(boyutla) : null;
    function dongu(now) {
      if (kapali) return;
      if (!kap.isConnected) { kapali = true; io && io.disconnect(); ro && ro.disconnect(); return; }
      requestAnimationFrame(dongu);
      const dt = Math.min(0.05, (now - son) / 1000); son = now;
      if (document.hidden || !gorunur || !tuv.offsetParent) return;
      saat += dt; ilerle(dt);
      if (now - sonCiz < 33) return; // saniyede ~30 kare: süs için yeter, eski tahtayı yormaz
      sonCiz = now; ciz();
    }
    kap.appendChild(tuv); io && io.observe(kap); ro && ro.observe(tuv); boyutla();
    requestAnimationFrame((t) => { son = t; requestAnimationFrame(dongu); });
    G.__kup = { durum: () => ({ evre, kalan: kuyruk.length, hamlede: !!etkin }) };
    return true;
  }
  G.ZekaKupu = { kur };
})(window);
