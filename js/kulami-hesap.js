// Kulami puan hesaplayıcı: tahtanın fotoğrafı → 4 köşe → bilyeleri otomatik tanı → dokunarak düzelt → TAZOF puanı (tabla + sıra + alan).
// Puan kuralları araclar/oyunlar/kulami.mjs ile aynıdır (tablaPuan, siralar, enBuyukAlan, puan). Fotoğraf cihazdan çıkmaz.
(function (G) {
  "use strict";
  const N = 8, HARF = "ABCDEFGH";
  const DIZ = (G.CIZIM && G.CIZIM.KULAMI) || ["AABBBCCD", "AABBBCCD", "EFFGGCCD", "EFFHHHII", "JJJHHHKK", "LLMNNOKK", "LLMNNOPP", "LLQQQOPP"];
  const T = {}; DIZ.forEach((s, r) => [...s].forEach((t, c) => { (T[t] = T[t] || []).push([r, c]); }));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const AD = { S: "Siyah", K: "Kırmızı" };

  // ---------- TAZOF puanı ----------
  function tablaPuan(b) { const P = { S: 0, K: 0 }, D = {};
    for (const [t, L] of Object.entries(T)) { const s = L.filter(([r, c]) => b[r][c] === "S").length, k = L.filter(([r, c]) => b[r][c] === "K").length; D[t] = { s, k, n: L.length, kim: s > k ? "S" : k > s ? "K" : null }; if (s > k) P.S += L.length; else if (k > s) P.K += L.length; }
    return { P, D }; }
  function siralar(b, k) { const R = [];
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (b[r][c] !== k) continue; const pr = r - dr, pc = c - dc; if (pr >= 0 && pr < N && pc >= 0 && pc < N && b[pr][pc] === k) continue;
      const L = []; let y = r, x = c; while (y >= 0 && y < N && x >= 0 && x < N && b[y][x] === k) { L.push([y, x]); y += dr; x += dc; }
      if (L.length >= 5) R.push({ L, yon: dr === 0 ? "yatay" : dc === 0 ? "dikey" : "çapraz" }); }
    return R; }
  function enBuyukAlan(b, k) { const gor = new Set(); let en = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if (b[r][c] !== k || gor.has(r * N + c)) continue;
      const Gr = [], y = [[r, c]]; gor.add(r * N + c);
      while (y.length) { const [a, d] = y.pop(); Gr.push([a, d]); for (const [p, q] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const A = a + p, B = d + q; if (A >= 0 && A < N && B >= 0 && B < N && b[A][B] === k && !gor.has(A * N + B)) { gor.add(A * N + B); y.push([A, B]); } } }
      if (Gr.length > en.length) en = Gr; }
    return en; }
  function puan(b) { const tp = tablaPuan(b), P = { S: 0, K: 0 }, K = {};
    for (const k of ["S", "K"]) { const sr = siralar(b, k), al = enBuyukAlan(b, k); K[k] = { tabla: tp.P[k], sira: sr.reduce((t, x) => t + x.L.length, 0), siralar: sr, alan: al.length, alanL: al, bilye: b.flat().filter((x) => x === k).length }; P[k] = K[k].tabla + K[k].sira + K[k].alan; }
    return { P, D: tp.D, K }; }

  // ---------- fotoğraftan tanıma ----------
  // 4 köşe (sol üst, sağ üst, sağ alt, sol alt) → izdüşüm (homografi): tahta koordinatı (0..8) → fotoğraf pikseli
  function homografi(K) {
    const kaynak = [[0, 0], [N, 0], [N, N], [0, N]], A = [], B = [];
    kaynak.forEach(([x, y], i) => { const [u, v] = K[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v); });
    // Gauss eleme
    const M = A.map((s, i) => [...s, B[i]]);
    for (let i = 0; i < 8; i++) { let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]];
      for (let j = 0; j < 8; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k < 9; k++) M[j][k] -= f * M[i][k]; } }
    const h = M.map((s, i) => s[8] / s[i]);
    return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
  }
  const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return [h, mx ? d / mx : 0, mx / 255]; };
  // her çukurun ortasından örnek al: kırmızı / siyah / boş
  function tani(veri, gen, yuk, K) {
    const H = homografi(K), b = [], olc = [];
    for (let r = 0; r < N; r++) { b.push([]); for (let c = 0; c < N; c++) {
      const [x0, y0] = H(c + 0.5, r + 0.5), [x1] = H(c + 0.85, r + 0.5), [, y1] = H(c + 0.5, r + 0.85), yc = Math.max(2, Math.abs(x1 - x0)), ycy = Math.max(2, Math.abs(y1 - y0));
      let kir = 0, top = 0; const V = [];
      for (let dy = -ycy; dy <= ycy; dy += Math.max(1, ycy / 7)) for (let dx = -yc; dx <= yc; dx += Math.max(1, yc / 7)) {
        const e = (dx * dx) / (yc * yc) + (dy * dy) / (ycy * ycy); if (e > 1) continue;
        const X = Math.round(x0 + dx), Y = Math.round(y0 + dy); if (X < 0 || Y < 0 || X >= gen || Y >= yuk) continue;
        const i = (Y * gen + X) * 4, [h, s, v] = hsv(veri[i], veri[i + 1], veri[i + 2]); top++;
        if ((h < 18 || h > 335) && s > 0.42 && v > 0.22) kir++;
        if (e <= 0.5) V.push(v); } // çukurun ortası: koyuluk ölçüsü
      V.sort((a, d) => a - d); const ort = V.length ? V[Math.floor(V.length / 2)] : 1;
      olc.push({ r, c, fk: top ? kir / top : 0, v: ort, x: x0, y: y0 }); b[r].push("."); } }
    // kırmızı: kırmızı piksel oranı. Siyah / boş: kırmızı olmayan çukurların orta koyuluğu sıralanır, en büyük boşluktan ikiye ayrılır
    // (gölge ve ışık fotoğraftan fotoğrafa değişse de siyah bilye boş çukurdan belirgin koyudur)
    olc.forEach((o) => { if (o.fk > 0.33) b[o.r][o.c] = "K"; });
    const diger = olc.filter((o) => o.fk <= 0.33).sort((a, d) => a.v - d.v);
    if (diger.length) { let en = 0, yer = -1; for (let i = 0; i + 1 < diger.length; i++) { const g = diger[i + 1].v - diger[i].v; if (g > en) { en = g; yer = i; } }
      const esik = en >= 0.05 ? (diger[yer].v + diger[yer + 1].v) / 2 : diger[diger.length - 1].v < 0.12 ? 1 : 0;
      diger.forEach((o) => { if (o.v < esik) b[o.r][o.c] = "S"; }); }
    return { b, olc };
  }

  // ---------- ekran ----------
  let D = { b: Array.from({ length: N }, () => Array(N).fill(".")), kose: [], foto: null, gen: 0, yuk: 0, veri: null };
  const bosTahta = () => Array.from({ length: N }, () => Array(N).fill("."));
  function tahtaSVG() { const s = D.b.map((x) => x.join("")); const p = puan(D.b);
    // en büyük alanları ince işaretle
    const m = []; ["S", "K"].forEach((k) => p.K[k].alanL.forEach(([r, c]) => m.push([r, c, "n"])));
    return G.CIZIM.tahta({ tur: "q", s, pul: [], dokun: true, m: D.alanGoster ? m : [] }, "100%", true); }
  function sonucHTML() {
    const p = puan(D.b), kaz = p.P.S === p.P.K ? null : p.P.S > p.P.K ? "S" : "K";
    const sat = (k) => `<div class="kh-oyuncu ${kaz === k ? "kaz" : ""}"><div class="kh-ad"><span class="kh-bilye ${k}"></span>${AD[k]}<small>${p.K[k].bilye} bilye</small></div>
      <div class="kh-satir"><span>Tabla puanı</span><b>${p.K[k].tabla}</b></div><div class="kh-satir"><span>Sıra bonusu <small>(5+ dizi)</small></span><b>${p.K[k].sira}</b></div><div class="kh-satir"><span>Alan bonusu <small>(en büyük grup)</small></span><b>${p.K[k].alan}</b></div>
      <div class="kh-toplam"><span>Toplam</span><b>${p.P[k]}</b></div>${p.K[k].siralar.length ? `<small class="not">Diziler: ${p.K[k].siralar.map((x) => `${x.yon} ${x.L.length}`).join(", ")}</small>` : ""}</div>`;
    const tablalar = Object.entries(p.D).map(([t, d]) => `<span class="kh-tabla ${d.kim || ""}" title="${t}: siyah ${d.s}, kırmızı ${d.k}">${t}<small>${d.n}</small></span>`).join("");
    return `<div class="kh-sonuc">${sat("S")}${sat("K")}</div>
      <div class="kh-karar">${kaz ? `Kazanan: <b>${AD[kaz]}</b> (${p.P[kaz]} – ${p.P[kaz === "S" ? "K" : "S"]})` : `Berabere: ${p.P.S} – ${p.P.K}`}</div>
      <div class="kh-tablalar"><b>Tablalar</b> <small class="not">(kimin çoğunlukta olduğu; sayı = çukur sayısı)</small><div>${tablalar}</div></div>`;
  }
  function ciz(kok) {
    kok.innerHTML = `<div class="kh-sayfa"><div class="sayfa-ust"><div><div class="ust-yazi">Kulami · TAZOF puanlaması</div><h1>Kulami puan hesaplayıcı</h1><p>Oyun bitince tahtanın fotoğrafını çekin; bilyeler tanınır, puan kendiliğinden hesaplanır. Yanlış tanınan çukura dokunarak düzeltin. Fotoğraf cihazınızdan çıkmaz.</p></div>
      <div class="dugmeler"><label class="dugme ana">📷 Fotoğraf çek / yükle<input type="file" accept="image/*" capture="environment" id="khFoto" hidden></label><button class="dugme" id="khElle">Elle gir (boş tahta)</button></div></div>
      <div class="kh-alan">
        <div class="kart kh-foto" ${D.foto ? "" : "hidden"}><div class="ust-yazi" id="khYon">${D.kose.length < 4 ? `Oyun alanının köşelerine sırayla dokunun: <b>${["sol üst", "sağ üst", "sağ alt", "sol alt"][D.kose.length]}</b> (${D.kose.length}/4)` : "Tanındı. Gerekirse sağdaki tahtada düzeltin."}</div>
          <canvas id="khTuval"></canvas><div class="dugmeler"><button class="dugme kucuk" id="khSifirla">Köşeleri yeniden seç</button></div></div>
        <div class="kart kh-tahta"><div class="ust-yazi">Tahta · çukura dokun: boş → siyah → kırmızı</div><div id="khTahta">${tahtaSVG()}</div>
          <label class="not"><input type="checkbox" id="khAlan"${D.alanGoster ? " checked" : ""}> En büyük alanları göster</label></div>
        <div class="kart" id="khSonuc">${sonucHTML()}</div>
      </div></div>`;
    if (D.foto) tuvalCiz();
    kok.querySelector("#khFoto").onchange = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
        const x = cv.getContext("2d"); x.drawImage(im, 0, 0, cv.width, cv.height); D.foto = cv; D.gen = cv.width; D.yuk = cv.height; D.veri = x.getImageData(0, 0, cv.width, cv.height).data; D.kose = []; ciz(kok); }; im.src = r.result; }; r.readAsDataURL(f); };
    kok.querySelector("#khElle").onclick = () => { D = { ...D, b: bosTahta(), foto: null, kose: [] }; ciz(kok); };
    kok.querySelector("#khSifirla").onclick = () => { D.kose = []; ciz(kok); };
    kok.querySelector("#khAlan").onchange = (e) => { D.alanGoster = e.target.checked; yenile(kok); };
    kok.querySelector("#khTahta").onclick = (e) => { const k = e.target.closest("[data-k]"); if (!k) return; const c = HARF.indexOf(k.dataset.k[0]), r = +k.dataset.k.slice(1) - 1; if (c < 0 || !(r >= 0 && r < N)) return;
      D.b[r][c] = { ".": "S", S: "K", K: "." }[D.b[r][c]] || "."; yenile(kok); };
    const tv = kok.querySelector("#khTuval");
    tv.onclick = (e) => { if (!D.foto || D.kose.length >= 4) return; const bb = tv.getBoundingClientRect(); D.kose.push([(e.clientX - bb.left) * (tv.width / bb.width), (e.clientY - bb.top) * (tv.height / bb.height)]);
      if (D.kose.length === 4) { const t = tani(D.veri, D.gen, D.yuk, D.kose); D.b = t.b; D.olc = t.olc; } ciz(kok); };
  }
  function yenile(kok) { kok.querySelector("#khTahta").innerHTML = tahtaSVG(); kok.querySelector("#khSonuc").innerHTML = sonucHTML(); if (D.foto) tuvalCiz(); }
  function tuvalCiz() { const tv = document.getElementById("khTuval"); if (!tv) return; tv.width = D.gen; tv.height = D.yuk; const x = tv.getContext("2d"); x.drawImage(D.foto, 0, 0);
    x.lineWidth = Math.max(2, D.gen / 400); x.strokeStyle = "#ffd166"; x.fillStyle = "#ffd166";
    D.kose.forEach(([a, b], i) => { x.beginPath(); x.arc(a, b, Math.max(6, D.gen / 120), 0, 7); x.fill(); x.font = `bold ${Math.max(14, D.gen / 50)}px sans-serif`; x.fillText(String(i + 1), a + 10, b - 10); });
    if (D.kose.length === 4) { const H = homografi(D.kose); x.beginPath(); [[0, 0], [N, 0], [N, N], [0, N], [0, 0]].forEach(([a, b], i) => { const [u, v] = H(a, b); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.stroke();
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const [u, v] = H(c + 0.5, r + 0.5), k = D.b[r][c]; x.beginPath(); x.arc(u, v, Math.max(4, D.gen / 160), 0, 7);
        x.fillStyle = k === "S" ? "#111" : k === "K" ? "#e63946" : "rgba(255,255,255,.75)"; x.fill(); x.strokeStyle = "#ffd166"; x.stroke(); } } }
  G.KULAMI_HESAP = { ciz, puan, tani, homografi, durum: () => D, ayarla: (b) => { D.b = b.map((s) => [...s]); } };
})(window);
