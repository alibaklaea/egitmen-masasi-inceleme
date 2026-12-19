// Anlatım tahtası: akıllı tahtada oyunu anlatmak için sürükle-bırak tahta (kuralsız, mıknatıslı tahta gibi).
// Türler: izgara (Pentago, Küre, Abluka, Kulami, Reversi, genel) · mangala (kuyulara dokun / dağıt) · hex (Six) · sekil (Motif, Equilibrio, Pentomino, Tangram, Colours, Numbers, Metaforms: döndürülebilir parçalar).
// sekil ayarı: cerceve n | [g, y] tabla · alan [g, y] serbest alan · adim yapışma · aci dönüş açısı (45/90) · parça: p köşeler | hucre kare hücreler, daire, kucuk, yazi, boya[].
// Ortak araçlar: taş kutusu, geri al, temizle, başlangıç, kalem/ok çizimi, 5 hafıza, örnek konum (etkinlik sorularından).
(function (G) {
  "use strict";
  const $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => [...(k || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const kopya = (x) => JSON.parse(JSON.stringify(x));
  const bos = (n, m) => Array.from({ length: n }, () => ".".repeat(m || n));
  const HARF = "ABCDEFGH";

  // ---------- oyun ayarları ----------
  const IZGARA = {
    pentago: { tahta: "p", n: 6, taslar: [["S", "Siyah bilye"], ["B", "Beyaz bilye"]], tabla: true, etk: "Pentago" },
    kure: { tahta: "k", n: 7, taslar: [["M", "Mor taş"], ["T", "Turuncu taş"]], bas: () => ["TTTTTTM", ".......", ".......", ".......", ".......", ".......", "TMMMMMM"], etk: "Küre" },
    abluka: { tahta: "a", n: 7, taslar: [["S", "Siyah ana taş"], ["B", "Beyaz ana taş"], ["X", "Engel taşı"]], bas: () => { const b = bos(7).map((x) => [...x]); b[0][3] = "S"; b[6][3] = "B"; return b.map((x) => x.join("")); }, etk: "Abluka" },
    kulami: { tahta: "q", n: 8, taslar: [["S", "Siyah bilye"], ["K", "Kırmızı bilye"]], pul: true, etk: "Kulami" },
    reversi: { tahta: "r", n: 8, taslar: [["S", "Siyah taş"], ["B", "Beyaz taş"]], cevir: true, bas: () => { const b = bos(8).map((x) => [...x]); b[3][3] = "B"; b[4][4] = "B"; b[3][4] = "S"; b[4][3] = "S"; return b.map((x) => x.join("")); } },
  };
  const SEKIL = {
    motif: { cerceve: 4, adim: 1, parcalar: [
      { ad: "Üçgen", p: [[0, 0], [1, 1], [0, 1]], boya: ["#e4472e", "#fff"] },
      { ad: "Küp", p: [[0, 0], [1, 0], [1, 1], [0, 1]], boya: ["#e4472e", "#fff", "yarim"] },
      { ad: "Paralelkenar", p: [[0, 0], [1, 0], [2, 1], [1, 1]], boya: ["#e4472e", "#fff", "yarim2"] },
      { ad: "Yamuk", p: [[0, 0], [1, 0], [2, 1], [0, 1]], boya: ["#e4472e", "#fff"] } ], not: "Parçaya dokun: ↻ döndür, ⇋ ters çevir, yüz değiştir. Kart çevrilmez!" },
    equilibrio: { zemin: true, adim: 0.5, parcalar: [
      { ad: "Küp", p: [[0, 0], [1, 0], [1, 1], [0, 1]], boya: ["#f6c445"] },
      { ad: "Kare prizma", p: [[0, 0], [1, 0], [1, 2], [0, 2]], boya: ["#5fa8e8"] },
      { ad: "Dik yamuk", p: [[0, 1], [2, 1], [2, 0], [1, 0]], boya: ["#7cc576"] },
      { ad: "Silindir", p: [[0, 0], [1, 0], [1, 2], [0, 2]], boya: ["#e8736b"], yuvarlak: true },
      { ad: "Üçgen prizma", p: [[0, 1], [2, 1], [1, 0]], boya: ["#b38be0"] },
      { ad: "Köprü", p: [[0, 1], [0, 0], [2, 0], [2, 1], [1.45, 1], [1.45, 0.5], [0.55, 0.5], [0.55, 1]], boya: ["#f2a65a"] },
      { ad: "Yarım silindir", p: [[0, 1], [0.15, 0.45], [0.5, 0.08], [1, 0], [1.5, 0.08], [1.85, 0.45], [2, 1]], boya: ["#6dd3c7"] } ], not: "Parçaları zemine dizip kartı birlikte kurun. Parçaya dokun: ↻ döndür." },
  };
  SEKIL.equilibrio.parcalar.forEach((pc) => { pc.derin = 7; }); // kalın tahta bloklar: 3B yan yüz
  const koyulas = (hex, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  // Kesin ölçüsü bilinen parçalı oyunlar (kullanıcının fotoğraflarıyla renkler teyit edilecek)
  const PENTO_HUCRE = { F: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]], I: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], L: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]], N: [[0, 1], [1, 1], [2, 0], [2, 1], [3, 0]],
    P: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]], T: [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1]], U: [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]], V: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
    W: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]], X: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], Y: [[0, 1], [1, 0], [1, 1], [2, 1], [3, 1]], Z: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]] };
  const PENTO_RENK = { F: "#f4a259", I: "#5b8e7d", L: "#e76f51", N: "#8ab17d", P: "#f6bd60", T: "#84a59d", U: "#9b5de5", V: "#f28482", W: "#00bbf9", X: "#fee440", Y: "#90be6d", Z: "#c9ada7" };
  const KARE = [[0, 0], [1, 0], [1, 1], [0, 1]], UCGEN = [[0.5, 0.08], [0.95, 0.92], [0.05, 0.92]];
  const RENK9 = [["Kırmızı", "#d62828"], ["Turuncu", "#f77f00"], ["Sarı", "#f6c90e"], ["Yeşil", "#2a9d4b"], ["Mavi", "#1e88e5"], ["Lacivert", "#283593"], ["Pembe", "#e91e8c"], ["Gri", "#9e9e9e"], ["Bordo", "#7b1e3a"]];
  const MF = [["kırmızı", "#d62828"], ["sarı", "#f6c90e"], ["mavi", "#1e88e5"]];
  Object.assign(SEKIL, {
    pentomino: { cerceve: [10, 6], adim: 1, parcalar: Object.keys(PENTO_HUCRE).map((k) => ({ ad: k, hucre: PENTO_HUCRE[k], boya: [PENTO_RENK[k]], yazi: k })), not: "12 pentomino, 6×10 tabla. Parçaya dokun: ↻ döndür, ⇋ ters çevir." },
    tangramlar: { alan: [9, 6], adim: 0.5, aci: 45, parcalar: [
      { ad: "Büyük üçgen", p: [[0, 0], [4, 0], [2, 2]], boya: ["#e63946"] }, { ad: "Büyük üçgen", p: [[0, 0], [4, 0], [2, 2]], boya: ["#457b9d"] },
      { ad: "Orta üçgen", p: [[0, 0], [2, 0], [0, 2]], boya: ["#f4a261"] }, { ad: "Küçük üçgen", p: [[0, 0], [2, 0], [1, 1]], boya: ["#2a9d8f"] }, { ad: "Küçük üçgen", p: [[0, 0], [2, 0], [1, 1]], boya: ["#8e7dbe"] },
      { ad: "Kare", p: [[1, 0], [2, 1], [1, 2], [0, 1]], boya: ["#f6c90e"] }, { ad: "Paralelkenar", p: [[0, 0], [2, 0], [3, 1], [1, 1]], boya: ["#6a994e"] } ], not: "7 tangram parçası. Parçaya dokun: ↻ 45° döndür, ⇋ ters çevir (paralelkenar)." },
    colours: { cerceve: 3, adim: 1, parcalar: RENK9.map(([ad, r]) => ({ ad, p: KARE, daire: true, boya: [r], yazi: ad[0] })), not: "9 renk, 3×3 tabla. Renkleri ipuçlarına göre yerleştirin." },
    numbers: { cerceve: 3, adim: 1, parcalar: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ ad: String(n), p: KARE, boya: ["#fffdf6"], yazi: String(n) })), not: "1-9 sayıları, 3×3 tabla." },
    metaforms: { cerceve: 3, adim: 1, parcalar: [0, 1, 2].flatMap((sk) => MF.map(([r, h]) => ({ ad: `${r} ${["kare", "daire", "üçgen"][sk]}`, p: sk === 2 ? UCGEN : KARE, daire: sk === 1, kucuk: sk === 0, boya: [h] }))), not: "3 şekil × 3 renk = 9 parça, 3×3 tabla." },
  });
  const DESTEK = (id) => (IZGARA[id] ? "izgara" : SEKIL[id] ? "sekil" : id === "mangala" ? "mangala" : id === "six" ? "hex" : "genel");

  // ---------- durum ----------
  let D = null, gecmis = [], aracim = "tasi", kalemRenk = "#e8590c", secili = null;
  const kaydet = (k) => { try { localStorage.setItem("ao.anlat." + k, JSON.stringify(D)); return true; } catch (e) { return false; } };
  const yukle = (k) => { try { return JSON.parse(localStorage.getItem("ao.anlat." + k) || "null"); } catch (e) { return null; } };
  const isle = () => { gecmis.push(kopya(D)); if (gecmis.length > 80) gecmis.shift(); };
  function yeniDurum(id) {
    const t = DESTEK(id), c = IZGARA[id];
    if (t === "izgara") return { id, tur: t, s: c.bas ? c.bas() : bos(c.n), pul: [], cizim: [] };
    if (t === "genel") return { id, tur: t, s: bos(8), cizim: [] };
    if (t === "mangala") return { id, tur: t, b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], sira: "A", cizim: [] };
    if (t === "hex") return { id, tur: t, h: { "0,0": "K", "1,0": "S" }, cizim: [] };
    return { id, tur: t, p: [], cizim: [] };
  }

  // ---------- çizimler ----------
  function izgaraSVG() {
    const c = IZGARA[D.id] || { tahta: "a", n: 8 };
    return CIZIM.tahta({ tur: c.tahta, s: D.s, pul: D.pul || [], dokun: true, m: [] }, "100%", true);
  }
  function mangalaSVG() { return CIZIM.tahta({ tur: "m", b: D.b, m: D.vurgu || [] }, "100%", true); }
  // altıgen (Six): eksenel koordinat q,r; sivri üst
  const HX = 30, hexXY = (q, r) => [HX * Math.sqrt(3) * (q + r / 2), HX * 1.5 * r];
  const hexYol = (x, y, k) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${i ? "L" : "M"}${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join("") + "Z";
  function hexSVG() {
    let h = "";
    for (let r = -6; r <= 6; r++) for (let q = -9; q <= 9; q++) { const [x, y] = hexXY(q, r); if (Math.abs(x) > 300 || Math.abs(y) > 200) continue;
      h += `<path class="hx" data-h="${q},${r}" d="${hexYol(x, y, HX - 1)}" fill="${D.h[q + "," + r] ? "transparent" : "#f2ede3"}" stroke="#ddd3bf"/>`; }
    for (const [k, v] of Object.entries(D.h)) { const [q, r] = k.split(",").map(Number), [x, y] = hexXY(q, r);
      h += `<path d="${hexYol(x + 2, y + 4, HX - 2)}" fill="#000" opacity=".3" filter="url(#tas-golge)" pointer-events="none"/><path class="tas-hx" data-h="${k}" d="${hexYol(x, y, HX - 2)}" fill="${v === "K" ? "#d62828" : "#1c1c1c"}" stroke="rgba(0,0,0,.6)" stroke-width="1.5"/><path d="${hexYol(x, y, HX - 2)}" fill="url(#tas-isik)" pointer-events="none"/>`; }
    return `<svg viewBox="-310 -210 620 420" style="width:100%;display:block;touch-action:none">${CIZIM.TAS_DEFS}${h}</svg>`;
  }
  // parça çokgenleri → dönmüş/aynalanmış dünya koordinatı (birim 40px). Hücreli parçada her hücre bir kare; dönüş açısı oyunun "aci" ayarı (varsayılan 90°)
  function sekilPolys(pc, x, y, rot, ayna, aci) {
    const U = 40, kaynak = pc.hucre ? pc.hucre.map(([r, c]) => KARE.map(([a, b]) => [c + a, r + b])) : [pc.p];
    const t = ((rot || 0) * (aci || 90) * Math.PI) / 180, cs = Math.cos(t), sn = Math.sin(t);
    const L = kaynak.map((P) => P.map(([a, b]) => { const a2 = ayna ? -a : a; return [a2 * cs - b * sn, a2 * sn + b * cs]; }));
    const hep = L.flat(), mx = Math.min(...hep.map((v) => v[0])), my = Math.min(...hep.map((v) => v[1]));
    return L.map((P) => P.map(([a, b]) => [+(x + (a - mx) * U).toFixed(2), +(y + (b - my) * U).toFixed(2)]));
  }
  const sekilPoly = (pc, x, y, rot, ayna, aci) => sekilPolys(pc, x, y, rot, ayna, aci).flat();
  const sinir = (P) => { const xs = P.map((v) => v[0]), ys = P.map((v) => v[1]); return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; };
  function parcaCiz(pc, polys, boya) { // tek parçanın görünümü (tahta ve taş kutusu ortak)
    const yol = polys.map((P) => "M" + P.map((v) => v.join(" ")).join("L") + "Z").join(""), b = sinir(polys.flat()), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, w = b.x1 - b.x0;
    const koyu = /^#(1|2|3|4|5|6|7|8)[0-9a-f]|#283593|#7b1e3a|#d62828|#e91e8c|#1e88e5|#2a9d4b/i.test(boya || "");
    const geo = (a) => pc.daire ? `<circle cx="${cx}" cy="${cy}" r="${w * 0.42}" ${a}/>`
      : pc.kucuk ? `<rect x="${b.x0 + w * 0.1}" y="${b.y0 + w * 0.1}" width="${w * 0.8}" height="${w * 0.8}" ${a}/>`
      : `<path d="${yol}" ${pc.yuvarlak ? 'stroke-linejoin="round"' : ""} ${a}/>`;
    // gerçekçi parça: altta yumuşak gölge, üstte ışık geçişi (silindirde yandan ışık)
    const d = pc.derin && /^#[0-9a-f]{6}$/i.test(boya || "") ? pc.derin : 0;
    let h = `<g transform="translate(${2.5 + d / 2} 3.5)" opacity=".32" filter="url(#tas-golge)" pointer-events="none">${geo('fill="#000"')}</g>`;
    for (let k = d; k > 0; k--) h += `<g transform="translate(${k * 0.8} ${-k * 0.8})" pointer-events="none">${geo(`fill="${koyulas(boya, k === d ? 0.9 : 0.72)}" stroke="${koyulas(boya, 0.45)}" stroke-width="${k === d || k === 1 ? 1.2 : 0}"`)}</g>`;
    h += geo(`fill="${boya}" stroke="#2a2a2a" stroke-width="1.6"`)
      + geo(`fill="url(#${pc.yuvarlak ? "an-silindir" : pc.daire ? "tas-isik" : "eq-isik"})" pointer-events="none"`);
    if (pc.hucre) h += polys.map((P) => `<path d="M${P.map((v) => v.join(" ")).join("L")}Z" fill="none" stroke="#222" stroke-opacity=".35" stroke-width="1"/>`).join("");
    let tx = cx, ty = cy;
    if (pc.hucre) { const M = polys.map((P) => [P.reduce((s, v) => s + v[0], 0) / P.length, P.reduce((s, v) => s + v[1], 0) / P.length]).sort((a, b2) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b2[0] - cx, b2[1] - cy))[0]; tx = M[0]; ty = M[1]; }
    if (pc.yazi) h += `<text x="${tx}" y="${ty + (pc.hucre ? 7 : 9)}" text-anchor="middle" font-size="${pc.hucre ? 20 : 26}" font-weight="800" fill="${pc.daire && koyu ? "#fff" : "#111"}" pointer-events="none">${esc(pc.yazi)}</text>`;
    return { h, yol };
  }
  const AN_DEFS = () => CIZIM.TAS_DEFS + `<defs><linearGradient id="an-silindir" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".35" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>`;
  function sekilSVG() {
    const c = SEKIL[D.id], U = 40; let h = "";
    const [cw, ch] = Array.isArray(c.cerceve) ? c.cerceve : [c.cerceve, c.cerceve];
    if (c.cerceve) { const W = cw * U, Hh = ch * U; h += `<rect x="-14" y="-14" width="${W + 28}" height="${Hh + 28}" rx="10" fill="#e3b878" stroke="#8a6a38"/><rect x="0" y="0" width="${W}" height="${Hh}" fill="#fff8ea" stroke="#8a6a38"/>`;
      for (let i = 1; i < cw; i++) h += `<path d="M${i * U} 0V${Hh}" stroke="#eadcc0"/>`; for (let i = 1; i < ch; i++) h += `<path d="M0 ${i * U}H${W}" stroke="#eadcc0"/>`; }
    if (c.alan) h += `<rect x="0" y="0" width="${c.alan[0] * U}" height="${c.alan[1] * U}" rx="12" fill="#fffdf6" stroke="#cbbf9f" stroke-dasharray="10 8"/>`;
    if (c.zemin) h += `<rect x="-200" y="${7 * U}" width="${16 * U}" height="14" fill="url(#tas-ahsap)"/><rect x="-200" y="${7 * U}" width="${16 * U}" height="2" fill="#fff" opacity=".25"/>`;
    D.p.forEach((o, i) => { const pc = c.parcalar[o.t], polys = sekilPolys(pc, o.x, o.y, o.r || 0, o.a, c.aci), P = polys.flat();
      const boya = pc.boya[o.y2 || 0];
      if (boya === "yarim" || boya === "yarim2") { // köşegenden yarı renkli
        const yol = "M" + P.map((v) => v.join(" ")).join("L") + "Z", [p0, p1, p2] = P; h += `<g data-p="${i}" class="parca"><path d="${yol}" fill="#fff" stroke="#222" stroke-width="2"/><path d="M${p0.join(" ")}L${p1.join(" ")}L${p2.join(" ")}Z" fill="#e4472e" stroke="#222" stroke-width="1"/>`;
        if (secili === i) h += `<path d="${yol}" fill="none" stroke="#1f6feb" stroke-width="4" stroke-dasharray="6 4" pointer-events="none"/>`;
      } else { const g = parcaCiz(pc, polys, boya); h += `<g data-p="${i}" class="parca">${g.h}`; if (secili === i) h += `<path d="${g.yol}" fill="none" stroke="#1f6feb" stroke-width="4" stroke-dasharray="6 4" pointer-events="none"/>`; }
      h += `</g>`; });
    const vb = c.cerceve ? `-60 -60 ${cw * U + 120} ${ch * U + 120}` : c.alan ? `-30 -30 ${c.alan[0] * U + 60} ${c.alan[1] * U + 60}` : `-200 -20 ${16 * U} ${8 * U + 40}`;
    return `<svg viewBox="${vb}" style="width:100%;display:block;touch-action:none">${AN_DEFS()}${h}</svg>`;
  }
  function cizimKatmani() { return `<svg class="an-kalem" viewBox="0 0 1000 1000" preserveAspectRatio="none">${D.cizim.map((c) => c.ok ? okYol(c) : `<path d="${c.d}" stroke="${c.r}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`).join("")}</svg>`; }
  const okYol = (c) => { const [x1, y1, x2, y2] = c.ok, a = Math.atan2(y2 - y1, x2 - x1), L = 26; return `<path d="M${x1} ${y1}L${x2} ${y2}M${x2} ${y2}L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)}M${x2} ${y2}L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)}" stroke="${c.r}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>`; };

  // ---------- taş kutusu ----------
  function kutuHTML() {
    if (D.tur === "izgara" || D.tur === "genel") { const L = D.tur === "genel" ? [["S", "Siyah"], ["B", "Beyaz"], ["K", "Kırmızı"], ["M", "Mor"], ["T", "Turuncu"], ["X", "Engel"]] : IZGARA[D.id].taslar;
      return L.map(([k, a]) => `<button class="an-tas" data-tas="${k}" title="${esc(a)}">${CIZIM.tahta({ tur: (IZGARA[D.id] || {}).tahta === "r" ? "r" : "a", s: [k] }, "54px", true).replace(/<text[\s\S]*?<\/text>/g, "")}<small>${esc(a)}</small></button>`).join(""); }
    if (D.tur === "hex") return [["K", "Kırmızı"], ["S", "Siyah"]].map(([k, a]) => `<button class="an-tas" data-hx="${k}"><svg viewBox="-32 -32 64 64" width="54"><path d="${hexYol(0, 0, 28)}" fill="${k === "K" ? "#d62828" : "#1c1c1c"}"/></svg><small>${a}</small></button>`).join("");
    if (D.tur === "sekil" && D.id === "equilibrio" && eq3 === true && G.Eq3B) { // 3B sahneyle aynı görünüşte simgeler (bir kez üretilir)
      if (!eqIkon) { const c = SEKIL.equilibrio; eqIkon = G.Eq3B.ikonlar(c.parcalar.map((pc) => ({ poly: sekilPoly(pc, 0, 0, 0, false, c.aci), boya: pc.boya[0], yuvarlak: !!pc.yuvarlak }))) || []; }
      if (eqIkon.length) return SEKIL.equilibrio.parcalar.map((pc, i) => { const k = eqIkon[i]; return k ? `<button class="an-tas" data-sk="${i}"><img class="an-ikon" src="${k.src}" width="${Math.min(84, k.w)}" alt="" draggable="false"><small>${esc(pc.ad)}</small></button>` : ""; }).join("");
    }
    if (D.tur === "sekil") return SEKIL[D.id].parcalar.map((pc, i) => { const polys = sekilPolys(pc, 0, 0, 0, false), P = polys.flat(), mx = Math.max(...P.map((v) => v[0])), my = Math.max(...P.map((v) => v[1]));
      return `<button class="an-tas" data-sk="${i}"><svg viewBox="-4 -10 ${mx + 16} ${my + 18}" width="${Math.min(70, mx + 16)}">${AN_DEFS()}${parcaCiz(pc, polys, pc.boya[0]).h}</svg><small>${esc(pc.ad)}</small></button>`; }).join("");
    if (D.tur === "mangala") return `<p class="not">Kuyuya dokun:</p><button class="dugme${aracim === "oyna" ? " ana" : ""}" data-arac="oyna">▶ Dağıt (kural)</button><button class="dugme${aracim === "arti" ? " ana" : ""}" data-arac="arti">＋ Taş ekle</button><button class="dugme${aracim === "eksi" ? " ana" : ""}" data-arac="eksi">－ Taş al</button><p class="not" id="anMesaj">${esc(D.mesaj || "Alt sıra A-F senin, üst sıra a-f rakibin.")}</p>`;
    return "";
  }

  // ---------- Equilibrio 3B (three.js, js/eq3b.js ~540 KB): yalnız Equilibrio açılınca yüklenir; WebGL yoksa 2B kalır ----------
  let eqIkon = null; // taş kutusu simgeleri: [{ src, w, h }]
  let eq3 = null; // null: yüklenmedi · "yuk": yükleniyor · true: hazır · false: kullanılamaz
  function eq3Var() {
    if (D.id !== "equilibrio" || eq3 === false) return false;
    if (eq3 === true && G.Eq3B) return true;
    if (eq3 === null) { eq3 = "yuk"; const sc = document.createElement("script"); sc.src = `js/eq3b.js?v=${(G.URUN || {}).surum || ""}.7`;
      sc.onload = () => { eq3 = !!G.Eq3B; if (D.id === "equilibrio" && !$("#anlatim").hidden) ciz(); }; sc.onerror = () => { eq3 = false; }; document.head.appendChild(sc); }
    return false;
  }
  // parçayı aşağı indir: içine 1,5 birim çekilmiş örnek noktalardan biri başka parçanın içine girene ya da masaya değene dek (5'er birim)
  const icinde = (P, x, y) => { let ic = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic; } return ic; };
  function ornekNokta(P) {
    const xs = P.map((v) => v[0]), ys = P.map((v) => v[1]), cx = xs.reduce((a, b) => a + b, 0) / P.length, cy = ys.reduce((a, b) => a + b, 0) / P.length, N = [];
    P.forEach(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1; N.push([x + ((cx - x) / d) * 1.5, y + ((cy - y) / d) * 1.5]); });
    for (let x = Math.min(...xs) + 3; x < Math.max(...xs); x += 6) for (let y = Math.min(...ys) + 3; y < Math.max(...ys); y += 6) if (icinde(P, x, y)) N.push([x, y]);
    return N;
  }
  function dusur(i) {
    const c = SEKIL.equilibrio, o = D.p[i], poly = (k, y) => sekilPoly(c.parcalar[D.p[k].t], D.p[k].x, y, D.p[k].r || 0, D.p[k].a, c.aci);
    const digerleri = D.p.map((_, k) => k).filter((k) => k !== i).map((k) => poly(k, D.p[k].y));
    const carpar = (y) => { const P = poly(i, y); if (Math.max(...P.map((v) => v[1])) > 280.5) return true; const N = ornekNokta(P); return digerleri.some((Q) => N.some(([x, yy]) => icinde(Q, x, yy))); };
    { const xs = poly(i, o.y).map((v) => v[0]), sol = Math.min(...xs), sag = Math.max(...xs); if (sol < -200) o.x += -200 - sol; else if (sag > 440) o.x -= sag - 440; } // masanın dışına bırakılırsa masaya çek
    const alt0 = Math.max(...poly(i, o.y).map((v) => v[1])); if (alt0 > 280) o.y -= alt0 - 280; // masanın içine bırakıldıysa üstüne çıkar
    for (let k = 0; k < 400 && carpar(o.y); k++) o.y -= 5; // bir şeyin içine düştüyse üstündeki boşluğa çıkar
    let y = o.y; for (let k = 0; k < 400 && !carpar(y + 5); k++) y += 5;
    for (let k = 0; k < 5 && !carpar(y + 1); k++) y += 1; // son milimetreler: parçaya tam değsin
    // masaya tam otur
    const alt = Math.max(...poly(i, y).map((v) => v[1])); if (alt > 275 && alt < 280) y += 280 - alt;
    o.y = y;
  }
  function eq3Veri() {
    const c = SEKIL.equilibrio;
    return { secili, adim: 40 * c.adim, parcalar: D.p.map((o) => { const pc = c.parcalar[o.t]; return { poly: sekilPoly(pc, o.x, o.y, o.r || 0, o.a, c.aci), boya: pc.boya[o.y2 || 0], yuvarlak: !!pc.yuvarlak, x: o.x, y: o.y }; }),
      olay: { onizle: (i, x, y) => { const o = D.p[i], ex = o.x, ey = o.y; o.x = x; o.y = y; dusur(i); const r = { x: o.x, y: o.y }; o.x = ex; o.y = ey; return r; },
        sec: (i) => { secili = i; ciz(); }, tasi: (i, x, y, yeni) => { if (!yeni) isle(); D.p[i].x = x; D.p[i].y = y; dusur(i); secili = i; ciz(); kaydet(D.id + ".son"); },
        sil: (i) => { isle(); D.p.splice(i, 1); secili = null; ciz(); kaydet(D.id + ".son"); } } };
  }

  // ---------- ekran ----------
  function ciz() {
    const el = $("#anlatim"), o = (G.OYUNLAR || []).concat(G.EK_OYUNLAR || []).find((x) => x.id === D.id) || { ad: D.id };
    const uc = eq3Var();
    const tahta = uc ? `<div class="an-3b" style="width:100%;aspect-ratio:640/360;max-height:calc(100vh / var(--z, 1) - 210px)"></div>` : D.tur === "izgara" || D.tur === "genel" ? izgaraSVG() : D.tur === "mangala" ? mangalaSVG() : D.tur === "hex" ? hexSVG() : sekilSVG();
    const ozel = D.tur === "izgara" && IZGARA[D.id].tabla ? `<div class="an-tabla">${["sol üst", "sağ üst", "sol alt", "sağ alt"].map((a, q) => `<span><b>${a}</b><button class="dugme kucuk" data-tabla="${q},-1">↺</button><button class="dugme kucuk" data-tabla="${q},1">↻</button></span>`).join("")}</div>` : "";
    // araçlar tahtanın hemen altında, büyük düğmeler (inceleme 1.2): öğretmen sağ üste uzanmak zorunda kalmaz
    el.innerHTML = `<div class="an-ust"><b>${esc(o.ad)} · anlatım tahtası</b><button class="dugme" data-is="kapat">✕ Kapat</button></div>
      <div class="an-govde"><div class="an-sahne"><div class="an-tahta">${tahta}${cizimKatmani()}</div>${ozel}</div>
        <aside class="an-kutu"><div class="ust-yazi">Taş kutusu</div>${kutuHTML()}
          ${D.tur === "sekil" && secili !== null ? `<div class="dugmeler" style="margin-top:10px"><button class="dugme" data-is="dondur">↻ Döndür</button>${D.id === "motif" ? `<button class="dugme" data-is="ayna">⇋ Ters</button><button class="dugme" data-is="yuz">◩ Yüz</button>` : ""}<button class="dugme" data-is="sil">Sil</button></div>` : ""}
          ${D.tur === "izgara" && IZGARA[D.id].pul ? `<p class="not">Pul: bilyeye çift dokun (son konan bilye).</p>` : ""}${D.tur === "izgara" && IZGARA[D.id].cevir ? `<p class="not">Taşa çift dokun: rengini çevir.</p>` : ""}
          ${SEKIL[D.id] ? `<p class="not">${esc(SEKIL[D.id].not)}</p>` : ""}<p class="not">Taşı kutuya geri sürükle: tahtadan kalkar.</p></aside></div>
      <div class="an-arac"><span class="an-grup">${[["tasi", "✋ Taşı"], ["kalem", "✎ Kalem"], ["ok", "➚ Ok"]].map(([k, a]) => `<button class="dugme${aracim === k ? " ana" : ""}" data-arac="${k}">${a}</button>`).join("")}
        </span><span class="an-grup">${["#e8590c", "#1f6feb", "#2f9e44", "#111"].map((r) => `<button class="an-renk${kalemRenk === r ? " sec" : ""}" data-renk="${r}" style="background:${r}" aria-label="renk"></button>`).join("")}<button class="dugme" data-is="silCizim">Çizimi sil</button></span>
        <span class="an-grup"><button class="dugme" data-is="geri">↶ Geri al</button><button class="dugme" data-is="bas">Başlangıç</button><button class="dugme" data-is="temizle">Temizle</button></span>
        <span class="an-grup"><button class="dugme" data-is="ornek">Örnek konum</button><button class="dugme" data-is="hafiza">Hafıza</button></span></div>
      <div id="anPanel"></div>`;
    if (uc && !G.Eq3B.kur($(".an-3b"), eq3Veri())) { eq3 = false; ciz(); return; }
    kalemBagla();
  }

  // ---------- etkileşim: sürükle-bırak ----------
  let surukle = null;
  function hayalet(html) { const g = document.createElement("div"); g.className = "an-hayalet"; g.innerHTML = html; document.body.appendChild(g); return g; }
  const altindaki = (e, sec) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest(sec); };
  function svgNokta(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function basla(e) {
    if (aracim !== "tasi" || e.button > 0) return;
    const t = e.target, kutuTas = t.closest(".an-tas"), kare = t.closest(".dk-k"), hx = t.closest(".tas-hx"), par = t.closest(".parca");
    if (kutuTas) { surukle = { kaynak: "kutu", tas: kutuTas.dataset.tas, hx: kutuTas.dataset.hx, sk: kutuTas.dataset.sk, g: hayalet(kutuTas.querySelector("svg, img").outerHTML) }; }
    else if (kare && (D.tur === "izgara" || D.tur === "genel")) { const [r, c] = [+kare.dataset.k.slice(1) - 1, HARF.indexOf(kare.dataset.k[0])], ch = D.s[r][c];
      if (ch === ".") return; surukle = { kaynak: "tahta", tas: ch, r, c, g: hayalet(CIZIM.tahta({ tur: (IZGARA[D.id] || {}).tahta === "r" ? "r" : "a", s: [ch] }, "54px", true)) }; }
    else if (hx) { surukle = { kaynak: "tahta", hx: D.h[hx.dataset.h], hk: hx.dataset.h, g: hayalet(`<svg viewBox="-32 -32 64 64" width="54"><path d="${hexYol(0, 0, 28)}" fill="${D.h[hx.dataset.h] === "K" ? "#d62828" : "#1c1c1c"}"/></svg>`) }; }
    else if (par) { const i = +par.dataset.p, svg = par.ownerSVGElement, n = svgNokta(svg, e); secili = i; surukle = { kaynak: "parca", i, dx: n.x - D.p[i].x, dy: n.y - D.p[i].y, svg, oyna: false }; ciz(); return; }
    else return;
    e.preventDefault(); tasiHayalet(e);
  }
  function tasiHayalet(e) { // html zoom (ör. 1.2) sabit konumu da büyütür: imleç konumu zoom ile bölünür, resim imlecin tam ortasına gelir
    if (!surukle || !surukle.g) return; const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, g = surukle.g;
    g.style.left = e.clientX / z - g.offsetWidth / 2 + "px"; g.style.top = e.clientY / z - g.offsetHeight / 2 + "px"; }
  function hareket(e) {
    if (!surukle) return; tasiHayalet(e);
    if (surukle.kaynak === "kutu" && surukle.sk !== undefined && $(".an-3b") && G.Eq3B) { const n = G.Eq3B.nokta(e.clientX, e.clientY);
      if (n) { const c = SEKIL.equilibrio, sk = +surukle.sk, P = sekilPoly(c.parcalar[sk], 0, 0, 0, false, c.aci), U = 40 * c.adim;
        const w = Math.max(...P.map((v) => v[0])), h = Math.max(...P.map((v) => v[1]));
        surukle.g.remove(); surukle = null; isle();
        D.p.push({ t: sk, x: Math.round((n.x - w / 2) / U) * U, y: Math.round((n.y - h / 2) / U) * U, r: 0, a: false, y2: 0 });
        secili = D.p.length - 1; dusur(secili); ciz(); G.Eq3B.tut(secili, e); return; } }
    if (surukle.kaynak === "parca") { const svg = $(".an-tahta svg"); if (!svg) return; const n = svgNokta(svg, e), c = SEKIL[D.id], U = 40 * c.adim;
      if (!surukle.oyna) { isle(); surukle.oyna = true; }
      D.p[surukle.i].x = Math.round((n.x - surukle.dx) / U) * U; D.p[surukle.i].y = Math.round((n.y - surukle.dy) / U) * U;
      const g = $(`.parca[data-p="${surukle.i}"]`); if (g) { const yeniSvg = sekilSVG(); $(".an-tahta svg").outerHTML = yeniSvg; } }
  }
  function birak(e) {
    if (!surukle) return; const s = surukle; surukle = null; if (s.g) s.g.remove();
    if (s.kaynak === "parca") { if (altindaki(e, ".an-kutu")) { isle(); D.p.splice(s.i, 1); secili = null; } ciz(); return; }
    const kutuya = altindaki(e, ".an-kutu");
    if (D.tur === "izgara" || D.tur === "genel") {
      const kare = altindaki(e, ".dk-k"); if (!kare && !kutuya) return;
      isle(); const b = D.s.map((x) => [...x]);
      if (s.kaynak === "tahta") { b[s.r][s.c] = "."; D.pul = (D.pul || []).filter(([r, c]) => !(r === s.r && c === s.c)); }
      if (kare && !kutuya) { const r = +kare.dataset.k.slice(1) - 1, c = HARF.indexOf(kare.dataset.k[0]); b[r][c] = s.tas; }
      D.s = b.map((x) => x.join("")); ciz(); return;
    }
    if (D.tur === "hex") { const h = altindaki(e, ".hx, .tas-hx"); if (!h && !kutuya) return; isle();
      if (s.kaynak === "tahta") delete D.h[s.hk]; if (h && !kutuya) D.h[h.dataset.h] = s.hx; ciz(); return; }
    if (D.tur === "sekil" && s.sk !== undefined && $(".an-3b")) { const n = G.Eq3B.nokta(e.clientX, e.clientY); if (!n) return;
      const U = 40 * SEKIL[D.id].adim; isle(); D.p.push({ t: +s.sk, x: Math.round((n.x - 20) / U) * U, y: Math.round((n.y - 20) / U) * U, r: 0, a: false, y2: 0 }); secili = D.p.length - 1; dusur(secili); ciz(); return; }
    if (D.tur === "sekil" && s.sk !== undefined) { const svg = $(".an-tahta svg"), r = svg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const n = svgNokta(svg, e), U = 40 * SEKIL[D.id].adim; isle(); D.p.push({ t: +s.sk, x: Math.round((n.x - 20) / U) * U, y: Math.round((n.y - 20) / U) * U, r: 0, a: false, y2: 0 }); secili = D.p.length - 1; ciz(); }
  }
  // çift dokunma: Kulami pul, Reversi çevir
  let sonDokun = { t: 0, k: "" };
  function dokun(e) {
    const kare = e.target.closest(".dk-k"); if (!kare || D.tur !== "izgara") return;
    const k = kare.dataset.k, simdi = Date.now(), cift = sonDokun.k === k && simdi - sonDokun.t < 350; sonDokun = { t: simdi, k };
    if (!cift) return; const r = +k.slice(1) - 1, c = HARF.indexOf(k[0]), ch = D.s[r][c], cfg = IZGARA[D.id];
    if (cfg.cevir && (ch === "S" || ch === "B")) { isle(); const b = D.s.map((x) => [...x]); b[r][c] = ch === "S" ? "B" : "S"; D.s = b.map((x) => x.join("")); ciz(); }
    if (cfg.pul && (ch === "S" || ch === "K")) { isle(); D.pul = (D.pul || []).filter(([pr, pc]) => D.s[pr][pc] !== ch); D.pul.push([r, c]); ciz(); }
  }
  // Pentago tabla çevirme
  function tablaCevir(q, yon) {
    isle(); const b = D.s.map((x) => [...x]), r0 = q >= 2 ? 3 : 0, c0 = q % 2 ? 3 : 0, T = [0, 1, 2].map((i) => [0, 1, 2].map((j) => b[r0 + i][c0 + j]));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (yon === 1) b[r0 + j][c0 + 2 - i] = T[i][j]; else b[r0 + 2 - j][c0 + i] = T[i][j]; }
    D.s = b.map((x) => x.join("")); ciz();
  }
  // Mangala: kuyuya dokun (TAZOF kuralıyla dağıt / taş ekle-çıkar)
  const MK = { A: [0, 1, 2, 3, 4, 5], B: [7, 8, 9, 10, 11, 12] }, HZ = { A: 6, B: 13 }, MAD = (i) => (i <= 5 ? "ABCDEF"[i] : i === 6 ? "senin hazinen" : i === 13 ? "rakibin hazinesi" : "abcdef"[12 - i]);
  function mangalaHedef(e) { // tıklanan kuyu: çizim geometrisine göre
    const svg = $(".an-tahta svg"); if (!svg) return null; const n = svgNokta(svg, e), P = 44, ara = 6, HZW = 48, x0 = 6 + HZW + ara, ust = 18 + ara + 4, alt = ust + P + ara + 2;
    for (let j = 0; j < 6; j++) { const x = x0 + j * (P + ara); if (n.x >= x && n.x <= x + P) { if (n.y >= ust && n.y <= ust + P) return 12 - j; if (n.y >= alt && n.y <= alt + P) return j; } }
    if (n.x < x0) return 13; if (n.x > x0 + 6 * (P + ara)) return 6; return null;
  }
  function mangalaTik(e) {
    const i = mangalaHedef(e); if (i === null) return;
    if (aracim === "arti" || aracim === "eksi") { isle(); D.b[i] = Math.max(0, D.b[i] + (aracim === "arti" ? 1 : -1)); D.mesaj = `${MAD(i)}: ${D.b[i]} taş`; ciz(); return; }
    if (aracim !== "oyna") return;
    const s = i <= 5 ? "A" : i >= 7 && i <= 12 ? "B" : null; if (!s || !D.b[i]) { D.mesaj = "Dolu bir küçük kuyuya dokun."; ciz(); return; }
    isle(); const b = D.b.slice(), n = b[i], atla = HZ[s === "A" ? "B" : "A"], sonra = (k) => { let j = (k + 1) % 14; if (j === atla) j = (j + 1) % 14; return j; };
    b[i] = 0; const dus = []; let at = n === 1 ? sonra(i) : i; for (let k = 0; k < n; k++) { if (k) at = sonra(at); dus.push(at); }
    let adim = 0; const sonucla = () => {
      const son = dus[dus.length - 1], o = s === "A" ? "B" : "A"; let m = `${MAD(i)} kuyusundaki ${n} taş dağıtıldı. Son taş: ${MAD(son)}.`;
      if (son === HZ[s]) m += " Hazineye düştü: tekrar oynarsın!";
      else if ((son <= 5 ? "A" : son >= 7 && son <= 12 ? "B" : null) === o && b[son] % 2 === 0) { m += ` Rakip kuyusu ${b[son]} oldu (çift): ${b[son]} taş alındı!`; b[HZ[s]] += b[son]; b[son] = 0; }
      else if ((son <= 5 ? "A" : son >= 7 && son <= 12 ? "B" : null) === s && b[son] === 1 && b[12 - son] > 0) { const al = b[12 - son] + 1; m += ` Boş kuyuya düştü, karşıda taş var: ${al} taş alındı!`; b[HZ[s]] += al; b[12 - son] = 0; b[son] = 0; }
      for (const x of ["A", "B"]) if (MK[x].every((k) => b[k] === 0)) { const y = x === "A" ? "B" : "A", top = MK[y].reduce((t, k) => t + b[k], 0); MK[y].forEach((k) => { b[k] = 0; }); b[HZ[x]] += top; m += ` ${x === "A" ? "Senin" : "Rakibin"} bölgen boşaldı: kalan ${top} taş ${x === "A" ? "senin" : "rakibin"} hazinesine. Oyun bitti: ${b[6]} – ${b[13]}.`; break; }
      D.b = b; D.vurgu = [[son, "o"]]; D.mesaj = m; ciz(); };
    const yuru = () => { if (adim >= dus.length) { sonucla(); return; } b[dus[adim]]++; D.b = b.slice(); D.vurgu = [[dus[adim], "o"]]; D.mesaj = `${adim + 1}. taş → ${MAD(dus[adim])}`; adim++; ciz(); setTimeout(yuru, 380); };
    D.b = b.slice(); D.vurgu = [[i, "x"]]; ciz(); setTimeout(yuru, 300);
  }
  // kalem ve ok
  function kalemBagla() {
    const k = $(".an-kalem"); if (!k) return; k.style.pointerEvents = aracim === "kalem" || aracim === "ok" ? "auto" : "none";
    let akt = null; const nok = (e) => { const r = k.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 1000).toFixed(0), ((e.clientY - r.top) / r.height * 1000).toFixed(0)]; };
    k.onpointerdown = (e) => { k.setPointerCapture(e.pointerId); isle(); const [x, y] = nok(e); akt = aracim === "ok" ? { ok: [x, y, x, y], r: kalemRenk } : { d: `M${x} ${y}`, r: kalemRenk }; D.cizim.push(akt); };
    k.onpointermove = (e) => { if (!akt) return; const [x, y] = nok(e); if (akt.ok) { akt.ok[2] = x; akt.ok[3] = y; } else akt.d += `L${x} ${y}`; k.innerHTML = D.cizim.map((c) => c.ok ? okYol(c) : `<path d="${c.d}" stroke="${c.r}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`).join(""); };
    k.onpointerup = () => { akt = null; };
  }
  // örnek konum: etkinlik sorusundaki tahtayı aç
  function ornekler() {
    const cfg = IZGARA[D.id], an = cfg && cfg.etk; const L = an && G.ETKINLIK && G.ETKINLIK[an]; const R = [];
    if (L) L.forEach((k) => k.sorular.forEach((q) => { if (q.tahta && q.tahta.s && q.tahta.s.length === cfg.n && R.length < 400) R.push({ k: k.ad, q }); }));
    if (D.id === "mangala" && G.ETKINLIK && G.ETKINLIK.Mangala) G.ETKINLIK.Mangala.forEach((k) => k.sorular.forEach((q) => { if (q.tahta && q.tahta.b && R.length < 400) R.push({ k: k.ad, q }); }));
    return R;
  }
  function panel(html) { $("#anPanel").innerHTML = html ? `<div class="an-panel"><button class="dugme kucuk" data-is="panelKapat" style="float:right">✕</button>${html}</div>` : ""; }
  function islem(t) {
    const d = t.dataset;
    if (d.arac) { aracim = d.arac; ciz(); return; }
    if (d.renk) { kalemRenk = d.renk; ciz(); return; }
    if (d.tabla) { const [q, y] = d.tabla.split(",").map(Number); tablaCevir(q, y); return; }
    if (d.ornek !== undefined) { const x = ornekler()[+d.ornek]; if (!x) return; isle(); if (x.q.tahta.b) { D.b = x.q.tahta.b.slice(); D.mesaj = x.q.metin; } else { D.s = x.q.tahta.s.slice(); D.pul = (x.q.tahta.pul || []).slice(); } D.ornekMetin = x.q.metin; panel(""); ciz(); panel(`<b>${esc(x.k)}</b><p>${esc(x.q.metin)}</p><details><summary>Cevap</summary><p>${esc(x.q.cevap)}</p></details>`); return; }
    if (d.slot !== undefined) { if (d.kayit) { kaydet(D.id + "." + d.slot) ; panel(`<p>${+d.slot + 1}. hafızaya kaydedildi.</p>`); } else { const x = yukle(D.id + "." + d.slot); if (x) { isle(); D = x; panel(""); ciz(); } } return; }
    switch (d.is) {
      case "geri": if (gecmis.length) { D = gecmis.pop(); ciz(); } break;
      case "temizle": isle(); { const y = yeniDurum(D.id); if (D.tur === "izgara") y.s = bos(IZGARA[D.id].n); if (D.tur === "mangala") y.b = Array(14).fill(0); if (D.tur === "hex") y.h = {}; D = y; } secili = null; ciz(); break;
      case "bas": isle(); D = yeniDurum(D.id); secili = null; ciz(); break;
      case "silCizim": isle(); D.cizim = []; ciz(); break;
      case "dondur": if (secili !== null) { isle(); D.p[secili].r = ((D.p[secili].r || 0) + 1) % (360 / (SEKIL[D.id].aci || 90)); if ($(".an-3b")) dusur(secili); ciz(); } break;
      case "ayna": if (secili !== null) { isle(); D.p[secili].a = !D.p[secili].a; ciz(); } break;
      case "yuz": if (secili !== null) { isle(); const pc = SEKIL[D.id].parcalar[D.p[secili].t]; D.p[secili].y2 = ((D.p[secili].y2 || 0) + 1) % pc.boya.length; ciz(); } break;
      case "sil": if (secili !== null) { isle(); D.p.splice(secili, 1); secili = null; ciz(); } break;
      case "ornek": { const R = ornekler(); panel(R.length ? `<b>Örnek konumlar</b> <span class="not">etkinlik sorularından · dokununca tahtaya gelir</span><div class="an-ornek">${R.slice(0, 120).map((x, i) => `<button class="dugme kucuk" data-ornek="${i}" title="${esc(x.q.metin)}">${esc(x.k)} · ${i + 1}</button>`).join("")}</div>` : "<p>Bu oyun için örnek konum yok.</p>"); break; }
      case "hafiza": panel(`<b>Hafıza</b><p class="not">Anlattığınız konumu kaydedin, sonra tek dokunuşla açın.</p>${[0, 1, 2, 3, 4].map((i) => `<div class="dugmeler" style="margin:4px 0"><span style="min-width:90px">${i + 1}. hafıza${yukle(D.id + "." + i) ? " ✓" : ""}</span><button class="dugme kucuk" data-slot="${i}" data-kayit="1">Kaydet</button><button class="dugme kucuk" data-slot="${i}">Aç</button></div>`).join("")}`); break;
      case "panelKapat": panel(""); break;
      case "kapat": kapat(); break;
    }
  }
  function kapat() { const el = $("#anlatim"); el.hidden = true; el.innerHTML = ""; document.removeEventListener("keydown", tus); if (G.ANLATIM_GERI) location.hash = G.ANLATIM_GERI; }
  const tus = (e) => { const el = $("#anlatim"); if (!el || el.hidden) { document.removeEventListener("keydown", tus); return; } // tahta kapalıyken başka sayfanın tuşlarına karışmasın
    if (e.key === "Escape") kapat(); if ((e.ctrlKey || e.metaKey) && e.key === "z") { if (gecmis.length) { D = gecmis.pop(); ciz(); } } };

  function ac(id, durum) {
    let el = $("#anlatim"); if (!el) { el = document.createElement("div"); el.id = "anlatim"; document.body.appendChild(el); }
    el.hidden = false; D = durum ? kopya(durum) : yukle(id + ".son") || yeniDurum(id); gecmis = []; secili = null; aracim = "tasi"; ciz();
    el.onpointerdown = (e) => { if (D.tur === "mangala" && e.target.closest(".an-tahta")) { mangalaTik(e); return; } basla(e); };
    el.onpointermove = hareket; el.onpointerup = (e) => { birak(e); kaydet(D.id + ".son"); };
    el.onclick = (e) => { const t = e.target.closest("button"); if (t) islem(t); else dokun(e); };
    document.addEventListener("keydown", tus);
  }
  G.ANLATIM = { ac, destek: DESTEK, IZGARA, SEKIL };
})(window);
