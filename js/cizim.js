// Oyun tahtası çizimleri (SVG). t.tur: p Pentago · k Küre · m Mangala · a Abluka · q Kulami · e Equilibrio · p3 tek Pentago tablası · r Reversi
// renk: true ekran (renkli), false baskı (siyah-beyaz, toner az). t.dokun: dokunmatik kareler (data-k="C4").
(function (G) {
  "use strict";
  const HARF = "ABCDEFGH";
  // gerçekçi pul ve tahta dokuları (ekran çizimi; baskıda düz renk)
  const TAS_GR = { S: ["#6a6a6a", "#1c1c1c", "#000"], B: ["#ffffff", "#f3f0e6", "#b9b3a2"], M: ["#c3a2ff", "#7b3fd1", "#3a1670"], T: ["#ffd3a1", "#ff8a1f", "#9c4700"], K: ["#ff9b9b", "#d62828", "#6a0b0b"] };
  const gr = (id, [a, b, c]) => `<radialGradient id="${id}" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const TAS_DEFS = `<defs>${Object.entries(TAS_GR).map(([k, v]) => gr("tas-" + k, v)).join("")}<filter id="tas-golge" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>`
    + `<radialGradient id="tas-isik" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient><linearGradient id="tas-yuzey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient><linearGradient id="tas-kece" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f9a62"/><stop offset="1" stop-color="#1f6e45"/></linearGradient>`
    + `<linearGradient id="kl-0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d6a6"/><stop offset="1" stop-color="#d9b47a"/></linearGradient><linearGradient id="kl-1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2bf88"/><stop offset="1" stop-color="#c69a5c"/></linearGradient><linearGradient id="kl-2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecc994"/><stop offset="1" stop-color="#cfa466"/></linearGradient><radialGradient id="kl-cukur" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#8a6434"/><stop offset=".7" stop-color="#a77d45"/><stop offset="1" stop-color="#6b4a22"/></radialGradient><radialGradient id="pg-cukur" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#5e0b0b"/><stop offset=".75" stop-color="#8f1717"/><stop offset="1" stop-color="#c94040"/></radialGradient><linearGradient id="pg-tabla" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e04444"/><stop offset="1" stop-color="#a51c1c"/></linearGradient><linearGradient id="ab-kare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d6268"/><stop offset="1" stop-color="#43474c"/></linearGradient><linearGradient id="ab-blok" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a5f"/><stop offset=".5" stop-color="#d6332b"/><stop offset="1" stop-color="#8e1712"/></linearGradient><linearGradient id="eq-isik" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient><linearGradient id="tas-ahsap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset=".5" stop-color="#6b4223"/><stop offset="1" stop-color="#4e2f17"/></linearGradient></defs>`;
  // ---------- Equilibrio ----------
  const EQ_P = { kup: [1, 1, "#f6c445"], prizma: [1, 2, "#5fa8e8"], yamuk: [2, 1, "#7cc576"], silindir: [1, 2, "#e8736b"], ucgen: [2, 1, "#b38be0"], kopru: [2, 1, "#f2a65a"], yarim: [2, 1, "#6dd3c7"] };
  const EQ_AD = { kup: "Küp", prizma: "Kare prizma", yamuk: "Dik yamuk", silindir: "Silindir", ucgen: "Üçgen prizma", kopru: "Köprü", yarim: "Yarım silindir" };
  function eqParca(tur, x, y, u, renk) {
    if (!renk) return eqSekil(tur, x, y, u, `fill="#fff" stroke="#222" stroke-width="1.6"`);
    return `<g transform="translate(1.5 2)" opacity=".35" filter="url(#tas-golge)">${eqSekil(tur, x, y, u, `fill="#000"`)}</g>` + eqSekil(tur, x, y, u, `fill="${EQ_P[tur][2]}" stroke="#2a2a2a" stroke-width="1.2"`) + eqSekil(tur, x, y, u, `fill="url(#eq-isik)"`, true);
  }
  function eqSekil(tur, x, y, u, s, isik) {
    const [w, h] = EQ_P[tur], W = w * u, H = h * u;
    if (tur === "kup" || tur === "prizma") return `<rect x="${x}" y="${y - H}" width="${W}" height="${H}" rx="2" ${s}/>` + (tur === "prizma" && !isik ? `<path d="M${x} ${y - H / 2}h${W}" stroke="#222" stroke-dasharray="3 3"/>` : "");
    if (tur === "yamuk") return `<path d="M${x} ${y}H${x + W}V${y - H}H${x + W / 2}Z" ${s}/>`;
    if (tur === "silindir") return `<path d="M${x} ${y - H + 5}V${y - 5}A${W / 2} 5 0 0 0 ${x + W} ${y - 5}V${y - H + 5}" ${s}/><ellipse cx="${x + W / 2}" cy="${y - H + 5}" rx="${W / 2}" ry="5" ${s}/>`;
    if (tur === "ucgen") return `<path d="M${x} ${y}H${x + W}L${x + W / 2} ${y - H}Z" ${s}/>`;
    if (tur === "kopru") return `<path d="M${x} ${y}V${y - H}H${x + W}V${y}H${x + W * 0.72}A${W * 0.22} ${H * 0.55} 0 0 0 ${x + W * 0.28} ${y}Z" ${s}/>`;
    return `<path d="M${x} ${y}A${W / 2} ${H} 0 0 1 ${x + W} ${y}Z" ${s}/>`;
  }
  function eqTahta(t, boy, renk) {
    const u = 26, ara = 12; let h = "", gen = 0, yuk = 0;
    if (t.dizi) {
      let x = 8, y = 2 * u + 22, satirGen = 0; const sat = 9.5 * u;
      t.dizi.forEach(([tur, yil]) => { const w = EQ_P[tur][0] * u; if (x + w > sat) { x = 8; y += 2 * u + 26; } h += eqParca(tur, x, y, u, renk); if (yil) h += `<text x="${x + w / 2}" y="${y - EQ_P[tur][1] * u - 5}" text-anchor="middle" font-size="18" fill="${renk ? "#c62828" : "#000"}">★</text>`; x += w + ara; satirGen = Math.max(satirGen, x); });
      gen = satirGen + 4; yuk = y + 6;
    } else {
      const hmax = Math.max(...t.yapi.map((s) => s.reduce((a, p) => a + EQ_P[p][1], 0))), zem = hmax * u + 14; let x = 14;
      t.yapi.forEach((s) => { const cw = Math.max(...s.map((p) => EQ_P[p][0])) * u; let y = zem;
        s.forEach((p) => { const w = EQ_P[p][0] * u; h += eqParca(p, x + (cw - w) / 2, y, u, renk); y -= EQ_P[p][1] * u; }); x += cw + 22; });
      gen = x; yuk = zem + 10; h += `<path d="M4 ${zem + 1}H${gen}" stroke="#222" stroke-width="2.5"/>`;
    }
    return `<svg viewBox="0 0 ${gen} ${yuk}" style="width:${boy};max-height:60vh;display:block;margin:auto">${renk ? TAS_DEFS : ""}${h}</svg>`;
  }
  const eqGosterge = (renk) => `<div class="eq-gos">${Object.keys(EQ_P).map((k) => `<span>${eqTahta({ tur: "e", dizi: [[k]] }, "auto", renk)}<small>${EQ_AD[k]}</small></span>`).join("")}</div>`;

  // ---------- ızgara oyunları (Pentago, Küre, Abluka, Kulami) ----------
  const KULAMI = ["AABBBCCD", "AABBBCCD", "EFFGGCCD", "EFFHHHII", "JJJHHHKK", "LLMNNOKK", "LLMNNOPP", "LLQQQOPP"];
  function izgara(t, boy, renk) {
    const n = t.s.length, K = 24, ara = t.tur === "p" ? 5 : 0, sol = t.tur === "p3" ? 0 : t.tur === "r" ? 22 : 15, G = n * K + ara;
    const X = (c) => sol + c * K + (c >= n / 2 && ara ? ara : 0) + K / 2, Y = (r) => sol + r * K + (r >= n / 2 && ara ? ara : 0) + K / 2;
    let h = "";
    const tas = (x, y, ch) => {
      const R = K * 0.36;
      if (ch === "X") return renk ? `<rect x="${x - K * 0.38}" y="${y - K * 0.34}" width="${K * 0.8}" height="${K * 0.8}" rx="3" fill="#000" opacity=".45" filter="url(#tas-golge)"/><rect x="${x - K * 0.4}" y="${y - K * 0.4}" width="${K * 0.8}" height="${K * 0.8}" rx="3" fill="url(#ab-blok)" stroke="#6e100c" stroke-width=".7"/><rect x="${x - K * 0.3}" y="${y - K * 0.3}" width="${K * 0.6}" height="${K * 0.6}" rx="2" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>` : `<rect x="${x - K * 0.4}" y="${y - K * 0.4}" width="${K * 0.8}" height="${K * 0.8}" rx="2" fill="#fff" stroke="#000" stroke-width="1.4"/><path d="M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}" stroke="#000" stroke-width="1.6"/>`;
      const renkler = renk ? { S: ["#151515", "#000"], B: [t.tur === "a" ? "#f1e8d0" : "#fbfbf7", "#333"], M: ["#7B3FD1", "#3d1a75"], T: ["#FF8A1F", "#8a4204"], K: ["#d62828", "#6e0d0d"] } : { S: ["#111", "#000"], B: ["#fff", "#000"], M: ["#111", "#000"], T: ["#fff", "#000"], K: ["#fff", "#000"] };
      const [f, k] = renkler[ch] || ["#ccc", "#333"];
      if (t.tur === "a" && renk && (ch === "S" || ch === "B")) return `<rect x="${x - K * 0.34}" y="${y - K * 0.3}" width="${K * 0.72}" height="${K * 0.72}" rx="${K * 0.13}" fill="#000" opacity=".5" filter="url(#tas-golge)"/><rect x="${x - K * 0.36}" y="${y - K * 0.36}" width="${K * 0.72}" height="${K * 0.72}" rx="${K * 0.13}" fill="${f}" stroke="${k}" stroke-width="1.4"/><rect x="${x - K * 0.26}" y="${y - K * 0.27}" width="${K * 0.4}" height="${K * 0.13}" rx="2" fill="#fff" opacity="${ch === "B" ? 0.6 : 0.18}"/><rect x="${x - K * 0.36}" y="${y - K * 0.36}" width="${K * 0.72}" height="${K * 0.72}" rx="${K * 0.13}" fill="url(#eq-isik)"/>`;
      if (renk && TAS_GR[ch]) { // gerçekçi pul: gölge + ışıklı geçiş + parlama; Reversi pulu yassı disk (kenar halkası)
        const r2 = t.tur === "r" ? K * 0.4 : R;
        let s2 = `<ellipse cx="${x + r2 * 0.1}" cy="${y + r2 * 0.18}" rx="${r2 * 1.02}" ry="${r2 * 1.02}" fill="#000" opacity=".38" filter="url(#tas-golge)"/>`;
        s2 += `<circle cx="${x}" cy="${y}" r="${r2}" fill="url(#tas-${ch})" stroke="${k}" stroke-width=".8"/>`;
        if (t.tur === "r") s2 += `<circle cx="${x}" cy="${y}" r="${r2 * 0.78}" fill="none" stroke="${ch === "S" ? "#fff" : "#000"}" stroke-opacity="${ch === "S" ? 0.1 : 0.08}" stroke-width="${r2 * 0.12}"/>`;
        return s2 + `<ellipse cx="${x - r2 * 0.32}" cy="${y - r2 * 0.4}" rx="${r2 * 0.38}" ry="${r2 * 0.22}" transform="rotate(-30 ${x - r2 * 0.32} ${y - r2 * 0.4})" fill="#fff" opacity="${ch === "B" ? 0.75 : 0.32}"/>`;
      }
      let s = `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" stroke="${k}" stroke-width="1.4"/>`;
      if (!renk && (ch === "M" || ch === "T" || ch === "K")) s += `<text x="${x}" y="${y + 4.2}" text-anchor="middle" font-size="12" font-weight="700" fill="${ch === "M" ? "#fff" : "#000"}">${ch}</text>`;
      return s;
    };
    if (renk) h += TAS_DEFS;
    if (t.tur === "r" && renk) { // Reversi: ahşap çerçeve, keçe yeşili zemin, dört köşe noktası
      h += `<rect x="${sol - 6}" y="${sol - 6}" width="${G + 12}" height="${G + 12}" rx="6" fill="url(#tas-ahsap)"/><rect x="${sol}" y="${sol}" width="${G}" height="${G}" fill="url(#tas-kece)"/>`;
      for (let i = 1; i < n; i++) h += `<path d="M${sol + i * K} ${sol}V${sol + G}M${sol} ${sol + i * K}H${sol + G}" stroke="#123f27" stroke-opacity=".75" stroke-width=".9"/>`;
      for (const [a, b] of [[2, 2], [2, 6], [6, 2], [6, 6]]) h += `<circle cx="${sol + b * K}" cy="${sol + a * K}" r="2.2" fill="#123f27"/>`;
    } else if (t.tur === "k" && renk) { // Küre: ahşap tahta, renkli başlangıç sıraları, oyulmuş çukurlar
      h += `<rect x="${sol - 4}" y="${sol - 4}" width="${G + 8}" height="${G + 8}" rx="7" fill="url(#tas-ahsap)"/><rect x="${sol}" y="${sol}" width="${G}" height="${G}" rx="3" fill="url(#kl-0)"/>`;
      h += `<rect x="${sol + 2}" y="${sol + 2}" width="${G - 4}" height="${K - 4}" rx="3" fill="#ff8a1f" opacity=".28"/><rect x="${sol + 2}" y="${sol + 6 * K + 2}" width="${G - 4}" height="${K - 4}" rx="3" fill="#7b3fd1" opacity=".22"/>`;
      for (let i = 1; i < n; i++) h += `<path d="M${sol + i * K} ${sol + 3}V${sol + G - 3}M${sol + 3} ${sol + i * K}H${sol + G - 3}" stroke="#8a5d2a" stroke-opacity=".3" stroke-width=".7"/>`;
      t.s.forEach((sat, r) => [...sat].forEach((_, c) => { h += `<circle cx="${X(c)}" cy="${Y(r)}" r="${K * 0.36}" fill="url(#kl-cukur)"/><path d="M${X(c) - K * 0.25} ${Y(r) + K * 0.25}A${K * 0.36} ${K * 0.36} 0 0 0 ${X(c) + K * 0.25} ${Y(r) - K * 0.25}" stroke="#fff3dc" stroke-opacity=".5" stroke-width=".9" fill="none"/>`; }));
    } else if (t.tur === "a" && renk) { // Abluka: koyu tabla, kabartmalı kareler
      h += `<rect x="${sol - 4}" y="${sol - 4}" width="${G + 8}" height="${G + 8}" rx="6" fill="#26292c"/>`;
      t.s.forEach((sat, r) => [...sat].forEach((_, c) => { const x = sol + c * K, y = sol + r * K;
        h += `<rect x="${x + 1}" y="${y + 1}" width="${K - 2}" height="${K - 2}" rx="2" fill="url(#ab-kare)"/><path d="M${x + 1.5} ${y + K - 2}V${y + 1.5}H${x + K - 2}" stroke="#fff" stroke-opacity=".14" stroke-width=".8" fill="none"/>`; }));
    } else if (t.tur === "k" || t.tur === "a" || t.tur === "r") {
      h += `<rect x="${sol}" y="${sol}" width="${G}" height="${G}" fill="${renk ? ({ k: "#e9f3f4", a: "#4f5357", r: "#2e8b57" })[t.tur] : "#fff"}"/>`;
      if (t.tur === "k") h += `<rect x="${sol}" y="${sol}" width="${G}" height="${K}" fill="${renk ? "#ffd8b0" : "#ddd"}"/><rect x="${sol}" y="${sol + 6 * K}" width="${G}" height="${K}" fill="${renk ? "#dcc8f5" : "#ddd"}"/>`;
      for (let i = 0; i <= n; i++) h += `<path d="M${sol + i * K} ${sol}V${sol + G}M${sol} ${sol + i * K}H${sol + G}" stroke="${renk && t.tur === "a" ? "#2f3235" : "#555"}" stroke-width="${i % n ? (renk && t.tur === "a" ? 1.6 : 0.7) : 1.6}"/>`;
      if (t.tur === "k") t.s.forEach((s, r) => [...s].forEach((_, c) => { h += `<circle cx="${X(c)}" cy="${Y(r)}" r="${K * 0.38}" fill="none" stroke="${renk ? "#9fc3c7" : "#bbb"}"/>`; }));
    } else if (t.tur === "q" && renk) { // Kulami: masa üstünde ayrı ahşap tablalar, oyulmuş çukurlar
      h += `<rect x="${sol - 4}" y="${sol - 4}" width="${G + 8}" height="${G + 8}" rx="6" fill="#4a3320"/>`;
      const T = {}; KULAMI.forEach((sat, r) => [...sat].forEach((a, c) => { const b = T[a] || (T[a] = [r, c, r, c]); b[0] = Math.min(b[0], r); b[1] = Math.min(b[1], c); b[2] = Math.max(b[2], r); b[3] = Math.max(b[3], c); }));
      Object.entries(T).forEach(([a, [r1, c1, r2, c2]], i) => {
        const x = sol + c1 * K + 1.2, y = sol + r1 * K + 1.2, w = (c2 - c1 + 1) * K - 2.4, hh = (r2 - r1 + 1) * K - 2.4, yatay = w >= hh;
        h += `<rect x="${x + 0.8}" y="${y + 1.4}" width="${w}" height="${hh}" rx="3" fill="#000" opacity=".45" filter="url(#tas-golge)"/>`;
        h += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="3" fill="url(#kl-${i % 3})" stroke="#7a5426" stroke-width=".6"/>`;
        for (let j = 1; j < 6; j++) { const o = (j * 0.17 + (i % 4) * 0.03); // ahşap damarı
          h += yatay ? `<path d="M${x + 2} ${y + hh * o}Q${x + w / 2} ${y + hh * o + (j % 2 ? 1.2 : -1.2)} ${x + w - 2} ${y + hh * o}" stroke="#8a5d2a" stroke-opacity=".16" stroke-width=".6" fill="none"/>`
                     : `<path d="M${x + w * o} ${y + 2}Q${x + w * o + (j % 2 ? 1.2 : -1.2)} ${y + hh / 2} ${x + w * o} ${y + hh - 2}" stroke="#8a5d2a" stroke-opacity=".16" stroke-width=".6" fill="none"/>`; }
        h += `<path d="M${x + 2} ${y + 0.7}H${x + w - 2}M${x + 0.7} ${y + 2}V${y + hh - 2}" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>`; });
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) h += `<circle cx="${X(c)}" cy="${Y(r)}" r="${K * 0.3}" fill="url(#kl-cukur)"/><path d="M${X(c) - K * 0.21} ${Y(r) + K * 0.21}A${K * 0.3} ${K * 0.3} 0 0 0 ${X(c) + K * 0.21} ${Y(r) - K * 0.21}" stroke="#fff3dc" stroke-opacity=".5" stroke-width=".9" fill="none"/>`;
    } else if (t.tur === "q") {
      h += `<rect x="${sol}" y="${sol}" width="${G}" height="${G}" fill="${renk ? "#e8d3ad" : "#fff"}" rx="3"/>`;
      // tabla sınırları: komşu hücre başka tablaysa kalın çizgi
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const x = sol + c * K, y = sol + r * K, a = KULAMI[r][c];
        if (renk) h += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${K - 3}" height="${K - 3}" fill="${["#ead2a4", "#d9bb86", "#e2c592", "#cfae78"][+"20100120223102103"["ABCDEFGHIJKLMNOPQ".indexOf(a)]]}"/>`;
        if (c === n - 1 || KULAMI[r][c + 1] !== a) h += `<path d="M${x + K} ${y}V${y + K}" stroke="#3a2a12" stroke-width="2.6"/>`;
        if (r === n - 1 || KULAMI[r + 1][c] !== a) h += `<path d="M${x} ${y + K}H${x + K}" stroke="#3a2a12" stroke-width="2.6"/>`;
        if (c === 0) h += `<path d="M${x} ${y}V${y + K}" stroke="#3a2a12" stroke-width="2.6"/>`;
        if (r === 0) h += `<path d="M${x} ${y}H${x + K}" stroke="#3a2a12" stroke-width="2.6"/>`;
        h += `<circle cx="${X(c)}" cy="${Y(r)}" r="${K * 0.3}" fill="${renk ? "#b8955c" : "#fff"}" stroke="${renk ? "#8a6a38" : "#999"}"/>`;
      }
    } else {
      for (const [a, b] of n === 6 ? [[0, 0], [0, 3], [3, 0], [3, 3]] : [[0, 0]]) {
        const x = X(b) - K / 2 + 0.8, y = Y(a) - K / 2 + 0.8, w = 3 * K - 1.6;
        if (renk) h += `<rect x="${x + 1}" y="${y + 2}" width="${w}" height="${w}" rx="6" fill="#000" opacity=".45" filter="url(#tas-golge)"/><rect x="${x}" y="${y}" width="${w}" height="${w}" rx="6" fill="url(#pg-tabla)" stroke="#7a1010" stroke-width="1"/><path d="M${x + 5} ${y + 1.2}H${x + w - 5}" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>`;
        else h += `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="6" fill="#fff" stroke="#000" stroke-width="1.6"/>`; }
      t.s.forEach((s, r) => [...s].forEach((_, c) => { h += renk ? `<circle cx="${X(c)}" cy="${Y(r)}" r="${K * 0.36}" fill="url(#pg-cukur)"/>` : `<circle cx="${X(c)}" cy="${Y(r)}" r="${K * 0.38}" fill="none" stroke="#aaa"/>`; }));
    }
    t.s.forEach((s, r) => [...s].forEach((ch, c) => { if (ch !== ".") h += tas(X(c), Y(r), ch); }));
    (t.pul || []).forEach(([r, c]) => { h += `<circle cx="${X(c)}" cy="${Y(r)}" r="${K * 0.46}" fill="none" stroke="${renk ? "#1f6feb" : "#000"}" stroke-width="2.6"/>`; });
    const isr = renk ? "#0b8a3e" : "#000";
    (t.m || []).forEach(([r, c, k]) => { const x = X(c), y = Y(r), ch = t.s[r][c], dolu = "SMX".includes(ch) || (ch === "K" && renk);
      if (k === "o") h += `<circle cx="${x}" cy="${y}" r="${K * 0.45}" fill="none" stroke="#fff" stroke-width="4.5"/><circle cx="${x}" cy="${y}" r="${K * 0.45}" fill="none" stroke="${isr}" stroke-width="2.6"/>`;
      if (k === "n") h += `<circle cx="${x}" cy="${y}" r="${K * 0.46}" fill="none" stroke="#000" stroke-width="1.4" stroke-dasharray="3 2"/>`;
      if (k === "*" || k === "y") h += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" fill="${dolu ? "#fff" : renk ? "#e8590c" : "#000"}" stroke="${dolu ? "#000" : "none"}" stroke-width="0.5">★</text>`;
      if (k === "x") h += `<path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" stroke="#fff" stroke-width="6"/><path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" stroke="${renk ? "#c92a2a" : "#000"}" stroke-width="3"/>`; });
    if (sol) for (let i = 0; i < n; i++) h += `<text x="${X(i)}" y="10" text-anchor="middle" font-size="10" font-weight="700" fill="#333">${HARF[i]}</text><text x="6" y="${Y(i) + 3.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#333">${i + 1}</text>`;
    if (t.dokun) t.s.forEach((s, r) => [...s].forEach((_, c) => { h += `<rect class="dk-k" data-k="${HARF[c] + (r + 1)}" x="${X(c) - K / 2}" y="${Y(r) - K / 2}" width="${K}" height="${K}" rx="4"/>`; }));
    return `<svg viewBox="0 0 ${sol + G + (t.tur === "r" ? 8 : 2)} ${sol + G + (t.tur === "r" ? 8 : 2)}" style="width:${boy};display:block;margin:auto" role="img" aria-label="oyun tahtası">${h}</svg>`;
  }

  // ---------- Mangala ----------
  // b: 14 dizin (0-5 alt sıra A-F, 6 senin hazinen sağda, 7-12 üst sıra sağdan sola, 13 rakip hazinesi solda)
  function mangala(t, boy, renk) {
    const P = 44, ara = 6, HZ = 48, ust0 = 18, gen = HZ * 2 + 6 * P + 7 * ara + 12, govde = 2 * P + 3 * ara + 10, yuk = ust0 + govde + 34, x0 = 6 + HZ + ara;
    let h = `<rect x="2" y="${ust0}" width="${gen - 4}" height="${govde}" rx="22" fill="${renk ? "#7a2e1e" : "#fff"}" stroke="${renk ? "#4a170c" : "#000"}" stroke-width="2"/>`;
    const isaret = {}; (t.m || []).forEach(([i, k]) => { isaret[i] = k; });
    const kuyu = (i, x, y, w, hh) => {
      const n = t.b[i], cx = x + w / 2, cy = y + hh / 2;
      let s = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${Math.min(w, hh) / 2.3}" fill="${renk ? "#f3e2c4" : "#fff"}" stroke="${renk ? "#3a1208" : "#000"}" stroke-width="1.4"/>`;
      const L = Math.min(n, 12);
      for (let j = 0; j < L; j++) { const a = (j / Math.max(1, L)) * Math.PI * 2 + 0.4, rr = L <= 1 ? 0 : Math.min(w, hh) * (j % 2 ? 0.26 : 0.33); s += `<circle cx="${cx + Math.cos(a) * rr}" cy="${cy + Math.sin(a) * rr * (hh > w ? 1.6 : 1)}" r="3.6" fill="${renk ? ["#2c6e49", "#1d4e89", "#9c2c2c", "#c48a00"][j % 4] : "#bbb"}" opacity="0.85"/>`; }
      s += `<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#000" stroke="#fff" stroke-width="3" paint-order="stroke">${n}</text>`;
      const k = isaret[i];
      if (k === "o") s += `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${hh + 6}" rx="${Math.min(w, hh) / 2}" fill="none" stroke="${renk ? "#22c55e" : "#000"}" stroke-width="3.5"/>`;
      if (k === "*") s += `<text x="${x + w - 4}" y="${y + 13}" text-anchor="middle" font-size="16" fill="${renk ? "#ffb703" : "#000"}" stroke="#000" stroke-width="0.6">★</text>`;
      if (k === "x") s += `<path d="M${x + 4} ${y + 4}L${x + w - 4} ${y + hh - 4}M${x + w - 4} ${y + 4}L${x + 4} ${y + hh - 4}" stroke="${renk ? "#c92a2a" : "#000"}" stroke-width="3"/>`;
      return s;
    };
    const ust = ust0 + ara + 4, alt = ust + P + ara + 2, etk = (x, y, m, b) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${b ? 12 : 10}" font-weight="${b ? 700 : 400}" fill="#222">${m}</text>`;
    for (let j = 0; j < 6; j++) { const x = x0 + j * (P + ara); h += kuyu(12 - j, x, ust, P, P) + kuyu(j, x, alt, P, P) + etk(x + P / 2, ust0 - 5, "abcdef"[j], 1) + etk(x + P / 2, ust0 + govde + 14, "ABCDEF"[j], 1); }
    const hx1 = 8, hx2 = x0 + 6 * (P + ara);
    h += kuyu(13, hx1, ust, HZ - 4, 2 * P + ara) + kuyu(6, hx2, ust, HZ - 4, 2 * P + ara);
    h += etk(hx1 + (HZ - 4) / 2, ust0 + govde + 14, "Rakip h.", 0) + etk(hx2 + (HZ - 4) / 2, ust0 + govde + 14, "Hazinen", 1);
    h += `<text x="${gen / 2}" y="${yuk - 3}" text-anchor="middle" font-size="10" fill="#555">Alt sıra (A-F) senin · üst sıra (a-f) rakibin · taşlar sağa doğru dağıtılır →</text>`;
    return `<svg viewBox="0 0 ${gen} ${yuk}" style="width:${boy};display:block;margin:auto" role="img" aria-label="Mangala tahtası">${h}</svg>`;
  }

  // ---------- Motif ----------
  // s: satırlar; "." boş, "#" dolu, "1" ◣ sol alt, "2" ◤ sol üst, "3" ◥ sağ üst, "4" ◢ sağ alt. kart: siyah motif; tabla: renkli parçalar.
  const MO_UCGEN = { 1: (x, y, k) => `M${x} ${y}V${y + k}H${x + k}Z`, 2: (x, y, k) => `M${x} ${y}H${x + k}L${x} ${y + k}Z`, 3: (x, y, k) => `M${x} ${y}H${x + k}V${y + k}Z`, 4: (x, y, k) => `M${x + k} ${y}V${y + k}H${x}Z` };
  function motifIzgara(s, x0, y0, K, dolgu, cizgi) {
    let h = "";
    s.forEach((sat, r) => [...sat].forEach((ch, c) => { const x = x0 + c * K, y = y0 + r * K;
      if (ch === "#") h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" fill="${dolgu}"/>`;
      else if (MO_UCGEN[ch]) h += `<path d="${MO_UCGEN[ch](x, y, K)}" fill="${dolgu}"/>`;
      if (cizgi) h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" fill="none" stroke="${cizgi}" stroke-width=".6"/>`; }));
    return h;
  }
  function motifTek(s, x0, y0, K, kart, renk, etiket, qb) { // qb: Q-bitz renkleri (beyaz kart, mavi küp tepsisi)
    const W = s[0].length * K, H = s.length * K, cer = kart ? 5 : 8;
    let h = `<rect x="${x0 - cer}" y="${y0 - cer}" width="${W + 2 * cer}" height="${H + 2 * cer}" rx="${kart ? 4 : 6}" fill="${kart ? (renk ? (qb ? "#f4f6fb" : "#d9c99a") : "#fff") : renk ? (qb ? "#3a4a66" : "#e3b878") : "#fff"}" stroke="#333" stroke-width="1.2"/>`;
    h += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="#fff" stroke="#333" stroke-width=".8"/>`;
    const dolgu = kart ? "#111" : renk ? (qb ? "#1e5fbf" : "#e4472e") : "url(#mo-tarama)";
    h += motifIzgara(s, x0, y0, K, dolgu, kart ? "" : renk ? "#c9b48c" : "#bbb");
    if (etiket) h += `<text x="${x0 + W / 2}" y="${y0 + H + cer + 14}" text-anchor="middle" font-size="13" font-weight="700" fill="#222">${etiket}</text>`;
    return h;
  }
  const MO_DESEN = `<defs><pattern id="mo-tarama" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#999"/><path d="M0 0V4" stroke="#444" stroke-width="1.6"/></pattern></defs>`;
  function motif(t, boy, renk) {
    if (t.tur === "mo") { const K = t.parca ? 26 : 22, W = t.s[0].length * K, H = t.s.length * K;
      if (t.parca) return `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" style="width:${boy};max-width:${boy === "100%" ? Math.max(160, W * 4) + "px" : Math.max(18, W * 0.9) + "mm"};display:block;margin:auto">${MO_DESEN}${motifIzgara(t.s, 0, 0, K, renk ? "#e4472e" : "url(#mo-tarama)", "")}<path d="${outline(t.s, K)}" fill="none" stroke="#222" stroke-width="1.4"/></svg>`;
      return `<svg viewBox="0 0 ${W + 20} ${H + 20}" style="width:${boy};display:block;margin:auto" role="img" aria-label="${t.kart ? "Motif kartı" : "Motif tablası"}">${MO_DESEN}${motifTek(t.s, 10, 10, K, t.kart, renk, "", t.qb)}</svg>`; }
    // mos: kart + seçenek tablaları
    if (!t.ikili && t.sec.length === 4) { // kart solda büyük, seçenekler sağda 2 × 2
      const K2 = 15, W2 = 4 * K2, ara2 = 30, KK = 22, WK = 4 * KK, bx = 10 + WK + 40;
      let h2 = MO_DESEN + motifTek(t.kart, 10, 10 + (2 * W2 + ara2 - WK) / 2, KK, true, renk, "Kart", t.qb);
      h2 += `<path d="M${10 + WK + 12} ${10 + W2 + ara2 / 2}h14" stroke="#555" stroke-width="2" marker-end="url(#mo-ok)"/>`;
      t.sec.forEach((s, i) => { h2 += motifTek(s, bx + (i % 2) * (W2 + 26), 10 + Math.floor(i / 2) * (W2 + ara2), K2, false, renk, "ABCD"[i], t.qb); });
      return `<svg viewBox="0 0 ${bx + 2 * W2 + 26 + 12} ${2 * W2 + ara2 + 32}" style="width:${boy};display:block;margin:auto" role="img" aria-label="Motif kart ve tablalar"><defs><marker id="mo-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#555"/></marker></defs>${h2}</svg>`;
    }
    const K = 15, W = 4 * K, ara = 22, n = t.sec.length, kartX = 10;
    let h = MO_DESEN + motifTek(t.kart, kartX, 10, K, true, renk, "Kart", t.qb);
    const bas = kartX + W + 34; if (!t.ikili) h += `<path d="M${bas - 22} ${10 + W / 2}h14" stroke="#555" stroke-width="2" marker-end="url(#mo-ok)"/>`;
    t.sec.forEach((s, i) => { h += motifTek(s, bas + i * (W + ara), 10, K, false, renk, t.ikili ? "Tabla" : "ABCD"[i], t.qb); });
    const gen = bas + n * (W + ara) - ara + 12;
    return `<svg viewBox="0 0 ${gen} ${W + 44}" style="width:${boy};display:block;margin:auto" role="img" aria-label="Motif kart ve tablalar"><defs><marker id="mo-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#555"/></marker></defs>${h}</svg>`;
  }
  function outline(s, K) { // parça çerçevesi: her dolu parçanın kenarları (basit: hücre içi şekillerin dış çizgisi)
    let d = ""; s.forEach((sat, r) => [...sat].forEach((ch, c) => { const x = c * K, y = r * K; if (ch === "#") d += `M${x} ${y}h${K}v${K}h${-K}Z`; else if (MO_UCGEN[ch]) d += MO_UCGEN[ch](x, y, K); })); return d;
  }

  // ---------- Kâğıt-kalem bulmacaları (Oyuncu Beyinler türleri) ----------
  function islemSVG(t, boy, renk) { // 3×3 işlem karesi: hücreler, aralarında işlemler, sonda sonuçlar
    const K = 34, A = 22, P = (i) => 10 + i * (K + A), I = t.islem, mavi = new Set((t.mavi || []).map((x) => x.join())); let h = "";
    const op = (x, y, o) => `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#333">${o}</text>`;
    for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) { const x = P(c), y = P(r);
        h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" rx="4" fill="${mavi.has(r + "," + c) ? (renk ? "#bfe0ff" : "#ddd") : "#fff"}" stroke="#222" stroke-width="1.6"/>`;
        if (t.h[r][c]) h += `<text x="${x + K / 2}" y="${y + K / 2 + 7}" text-anchor="middle" font-size="19" font-weight="700">${t.h[r][c]}</text>`;
        if (c < 2) h += op(x + K + A / 2, y + K / 2, I.so[r][c]); if (r < 2) h += op(x + K / 2, y + K + A / 2, I.uo[c][r]); }
      h += op(P(3) - A / 2 + 2, P(r) + K / 2, "=") + `<rect x="${P(3) + 2}" y="${P(r)}" width="${K + 6}" height="${K}" rx="4" fill="#eef3e8" stroke="#666"/><text x="${P(3) + 5 + K / 2}" y="${P(r) + K / 2 + 7}" text-anchor="middle" font-size="16" font-weight="700">${I.sat[r]}</text>`; }
    for (let c = 0; c < 3; c++) h += op(P(c) + K / 2, P(3) - A / 2 + 2, "=") + `<rect x="${P(c)}" y="${P(3) + 2}" width="${K}" height="${K}" rx="4" fill="#eef3e8" stroke="#666"/><text x="${P(c) + K / 2}" y="${P(3) + K / 2 + 9}" text-anchor="middle" font-size="16" font-weight="700">${I.sut[c]}</text>`;
    const G = P(3) + K + 14;
    return `<svg viewBox="0 0 ${G + 8} ${G}" style="width:${boy};display:block;margin:auto" role="img" aria-label="İşlem karesi">${h}</svg>`;
  }

  // ---------- kâğıt-kalem 2. parti çizimleri ----------
  const KK_RENK = [["Kırmızı", "K", "#d62828"], ["Turuncu", "T", "#f77f00"], ["Sarı", "S", "#f6c90e"], ["Yeşil", "Y", "#2a9d4b"], ["Mavi", "M", "#1e88e5"], ["Lacivert", "L", "#283593"], ["Pembe", "P", "#e91e8c"], ["Gri", "G", "#9e9e9e"], ["Bordo", "B", "#7b1e3a"]];
  const MF_R = [["#d62828", "K"], ["#f6c90e", "S"], ["#1e88e5", "M"]];
  const PENTO_RENK = { F: "#f4a259", I: "#5b8e7d", L: "#e76f51", N: "#8ab17d", P: "#f6bd60", T: "#84a59d", U: "#9b5de5", V: "#f28482", W: "#00bbf9", X: "#fee440", Y: "#90be6d", Z: "#c9ada7" };
  const koyuMu = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 150; };
  function sekilCiz(sk, x, y, s, fill, stroke) {
    const a = s / 2;
    if (sk === 0) return `<rect x="${x - a + 1}" y="${y - a + 1}" width="${s - 2}" height="${s - 2}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
    if (sk === 1) return `<circle cx="${x}" cy="${y}" r="${a - 1}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
    return `<path d="M${x} ${y - a + 1}L${x + a - 1} ${y + a - 1}H${x - a + 1}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
  }
  function ogeCiz(tur, o, x, y, s) {
    if (tur === "colours") { const [, h, c] = KK_RENK[o]; return `<circle cx="${x}" cy="${y}" r="${s / 2 - 0.5}" fill="${c}" stroke="#222" stroke-width=".8"/><text x="${x}" y="${y + s * 0.2}" text-anchor="middle" font-size="${s * 0.52}" font-weight="800" fill="${koyuMu(c) ? "#fff" : "#111"}">${h}</text>`; }
    if (tur === "numbers") return `<text x="${x}" y="${y + s * 0.32}" text-anchor="middle" font-size="${s * 0.85}" font-weight="800" fill="#111">${o + 1}</text>`;
    const sk = Math.floor(o / 3), [c, h] = MF_R[o % 3];
    return sekilCiz(sk, x, y, s, c, "#222") + `<text x="${x}" y="${y + s * (sk === 2 ? 0.32 : 0.2)}" text-anchor="middle" font-size="${s * 0.42}" font-weight="800" fill="${koyuMu(c) ? "#fff" : "#111"}">${h}</text>`;
  }
  function ozCiz(oz, x, y, s) { // Metaforms: yalnız renk (baklava) ya da yalnız şekil (içi boş)
    if (oz.renk != null) { const [c, h] = MF_R[oz.renk], a = s / 2; return `<path d="M${x} ${y - a}L${x + a} ${y}L${x} ${y + a}L${x - a} ${y}Z" fill="${c}" stroke="#222" stroke-width="1" stroke-dasharray="2 1.5"/><text x="${x}" y="${y + s * 0.18}" text-anchor="middle" font-size="${s * 0.42}" font-weight="800" fill="${koyuMu(c) ? "#fff" : "#111"}">${h}</text>`; }
    return sekilCiz(oz.sekil, x, y, s, "#fff", "#222") + `<text x="${x}" y="${y + s * 0.22}" text-anchor="middle" font-size="${s * 0.45}" font-weight="700" fill="#555">?</text>`;
  }
  const isaretCiz = (k, x, y, s) => k === "v" ? `<path d="M${x - s * 0.3} ${y}l${s * 0.22} ${s * 0.25}l${s * 0.4} -${s * 0.5}" fill="none" stroke="#2a9d4b" stroke-width="${s * 0.16}" stroke-linecap="round" stroke-linejoin="round"/>`
    : k === "x" ? `<path d="M${x - s * 0.27} ${y - s * 0.27}l${s * 0.54} ${s * 0.54}M${x + s * 0.27} ${y - s * 0.27}l-${s * 0.54} ${s * 0.54}" stroke="#111" stroke-width="${s * 0.13}" stroke-linecap="round"/>`
    : `<text x="${x}" y="${y + s * 0.33}" text-anchor="middle" font-size="${s * 0.9}" fill="#5a3ea8">★</text>`;
  function kartSVG(t, boy, renk) {
    const T = t.kart, tur = T.tur, P = T.ipucu, CW = 80, CH = 62, k = 13, ust = tur === "numbers" ? 6 : 26;
    let h = "";
    if (tur !== "numbers") { h += `<text x="2" y="15" font-size="10" font-weight="700" fill="#333">${tur === "colours" ? "Kullanılan renkler:" : "Kullanılan parçalar:"}</text>`;
      for (let o = 0; o < 9; o++) h += ogeCiz(tur, o, 112 + o * 19, 11, 15); }
    P.forEach((p, i) => { const x = (i % 4) * (CW + 4), y = ust + Math.floor(i / 4) * (CH + 4);
      h += `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="5" fill="#fff" stroke="#999" stroke-width=".8"/>`;
      if (p.tip === "komsu") { const yat = p.yon === "s", a = 20, gx = x + CW / 2 - (yat ? a : a / 2), gy = y + 8;
        [0, 1].forEach((j) => { const cx = gx + (yat ? j * a : 0), cy = gy + (yat ? 0 : j * a); h += `<rect x="${cx}" y="${cy}" width="${a}" height="${a}" fill="#fff" stroke="#333" stroke-width="1.2" stroke-dasharray="3 2"/>` + ogeCiz(tur, p.oge[j], cx + a / 2, cy + a / 2, 15); });
        h += `<text x="${x + CW / 2}" y="${y + CH - 5}" text-anchor="middle" font-size="7.5" fill="#555">tablonun bir yerinde</text>`; return; }
      const L = p.oz ? [ozCiz(p.oz, x + 11, y + 20, 15)] : p.oge ? p.oge.map((o, j) => ogeCiz(tur, o, x + 11, y + 14 + j * 18, 15)) : [];
      h += L.join("");
      const gx = x + 24, gy = y + 6, isr = p.tip === "gelemez" ? "x" : p.tip === "toplam" || tur === "numbers" ? "*" : "v";
      for (let c = 0; c < 9; c++) { const cx = gx + (c % 3) * (k + 1), cy = gy + Math.floor(c / 3) * (k + 1);
        h += `<rect x="${cx}" y="${cy}" width="${k}" height="${k}" fill="#fff" stroke="#333" stroke-width="1"/>`;
        if (p.hucre.includes(c)) h += isaretCiz(isr, cx + k / 2, cy + k / 2, k); }
      if (p.tip === "toplam") h += `<text x="${gx + 21}" y="${y + CH - 6}" text-anchor="middle" font-size="10" font-weight="800" fill="#111">${p.hucre.map(() => "★").join("+")} = ${p.top}</text>`; });
    const satir = Math.max(1, Math.ceil(P.length / 4)), sx = 4 * (CW + 4) + 8, sk = 22, sy = ust + 14;
    h += `<text x="${sx + sk * 1.5}" y="${sy - 4}" text-anchor="middle" font-size="10" font-weight="800">Çözüm</text>`;
    const soru = new Set(T.soru);
    for (let c = 0; c < 9; c++) { const cx = sx + (c % 3) * sk, cy = sy + Math.floor(c / 3) * sk;
      h += `<rect x="${cx}" y="${cy}" width="${sk}" height="${sk}" fill="${soru.has(c) ? (renk ? "#bfe0ff" : "#e4e4e4") : "#fff"}" stroke="#111" stroke-width="1.3"/>`;
      if (T.cozum) h += ogeCiz(tur, T.cozum[c], cx + sk / 2, cy + sk / 2, 17); else if (soru.has(c)) h += `<text x="${cx + sk / 2}" y="${cy + sk / 2 + 6}" text-anchor="middle" font-size="16" font-weight="800">?</text>`; }
    const W = sx + 3 * sk + 4, H = Math.max(ust + satir * (CH + 4), sy + 3 * sk + 4);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:${boy};display:block;margin:auto" role="img" aria-label="kart bulmaca">${h}</svg>`;
  }
  function piramitSVG(t, boy, renk) {
    const P = t.piramit, N = P.length, A = 32, R = 15, Hs = 29, cx = 44 + (N * A) / 2, ok = new Set(t.okSatir || []), sec = t.secim;
    let h = "";
    P.forEach((sat, i) => { const y = 18 + i * Hs, x0 = cx - (i * A) / 2;
      if (ok.has(i)) { const xa = x0 - R - 6; h += `<path d="M${xa - 22} ${y}H${xa - 6}" stroke="${renk ? "#d62828" : "#000"}" stroke-width="4"/><path d="M${xa} ${y}l-9 -6v12z" fill="${renk ? "#d62828" : "#000"}"/>`; }
      sat.forEach((v, j) => { const x = x0 + j * A, s = sec && sec[i] === j;
        h += `<circle cx="${x}" cy="${y}" r="${R}" fill="${s ? (renk ? "#bfe0ff" : "#cfcfcf") : "#fff"}" stroke="#222" stroke-width="1.6"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="700">${v}</text>`; }); });
    return `<svg viewBox="0 0 ${2 * cx} ${N * Hs + 8}" style="width:${boy};display:block;margin:auto" role="img" aria-label="bulmaca">${h}</svg>`;
  }
  function kkSVG(t, boy, renk) {
    if (t.piramit) return piramitSVG(t, boy, renk);
    if (t.kart) return kartSVG(t, boy, renk);
    if (t.islem) return islemSVG(t, boy, renk);
    const K = 30, n = t.n, m = t.m, ustL = (t.ust || []).map((x) => String(x).split(" ").filter((y) => y !== "")), solL = (t.sol || []).map((x) => String(x));
    const ustH = t.ust ? (t.nono ? Math.max(1, ...ustL.map((x) => x.length)) * 13 + 8 : 22) : 6, solW = t.sol ? (t.nono ? Math.max(1, ...solL.map((x) => x.length)) * 8 + 12 : 24) : 6;
    const sagW = (t.sag ? 24 : 6) + (t.parcalar ? 140 : 0), altH = t.alt ? 22 : 6, x0 = solW + (t.ok ? 8 : 0) + (t.okSatir ? 26 : 0), y0 = ustH + (t.ok ? 8 : 0), W = x0 + m * K + sagW, H = Math.max(y0 + n * K + altH, t.parcalar ? Math.ceil(t.parcalar.length / 2) * 62 + 4 : 0);
    const X = (c) => x0 + c * K, Y = (r) => y0 + r * K, kume = (L) => new Set((L || []).map((x) => x[0] + "," + x[1]));
    const mavi = kume(t.mavi), soru = kume(t.soru), golge = kume(t.golge), yildiz = kume(t.yildiz), gemi = kume(t.gemi), gemiS = kume(t.gemiSabit), siyah = kume(t.siyah), icK = kume(t.ic), boya = {}; (t.boya || []).forEach(([r, c, a]) => { boya[r + "," + c] = a; });
    const kakuro = {}; (t.kakuro || []).forEach((k) => { kakuro[k.r + "," + k.c] = k; });
    let h = `<rect x="${X(0)}" y="${Y(0)}" width="${m * K}" height="${n * K}" fill="#fff"/>`;
    for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) { const k = r + "," + c, x = X(c), y = Y(r);
      if (mavi.has(k) || soru.has(k)) h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" fill="${renk ? "#bfe0ff" : "#e2e2e2"}"/>`;
      if (icK.has(k)) h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" fill="${renk ? "#e7f3dc" : "#eeeeee"}"/>`;
      if (boya[k]) h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" fill="${renk ? PENTO_RENK[boya[k]] : "#fff"}"/><text x="${x + K / 2}" y="${y + K / 2 + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#111">${boya[k]}</text>`;
      if (siyah.has(k)) h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" fill="#1b1b1b"/>`;
      if (kakuro[k]) { const q = kakuro[k]; h += `<rect x="${x}" y="${y}" width="${K}" height="${K}" fill="${renk ? "#c9d1da" : "#bdbdbd"}"/>`;
        if (q.a || q.s) h += `<path d="M${x} ${y}L${x + K} ${y + K}" stroke="#333" stroke-width="1"/>`;
        if (q.s) h += `<text x="${x + K - 2}" y="${y + 11}" text-anchor="end" font-size="10.5" font-weight="800" fill="#111">${q.s}</text>`;
        if (q.a) h += `<text x="${x + 2}" y="${y + K - 3}" font-size="10.5" font-weight="800" fill="#111">${q.a}</text>`; }
      if (golge.has(k)) h += `<rect x="${x + 1}" y="${y + 1}" width="${K - 2}" height="${K - 2}" fill="${renk ? "#e8590c" : "#222"}"/>`;
      if (gemi.has(k) || gemiS.has(k)) h += `<rect x="${x + 4}" y="${y + 4}" width="${K - 8}" height="${K - 8}" rx="7" fill="${renk ? "#e8735a" : "#555"}"/>`;
      if (yildiz.has(k)) h += `<text x="${x + K / 2}" y="${y + K / 2 + 8}" text-anchor="middle" font-size="22" fill="${renk ? "#f4a100" : "#000"}">★</text>`;
      if (t.abc && !t.h[r][c] && !yildiz.has(k)) h += `<circle cx="${x + K / 2}" cy="${y + K / 2}" r="2.6" fill="#222"/>`;
      const v = t.h[r][c]; if (v) h += `<text x="${x + K / 2}" y="${y + K / 2 + (t.kafes ? 10 : 7)}" text-anchor="middle" font-size="${t.kafes ? 16 : 18}" font-weight="700" fill="#111">${v}</text>`;
      else if (soru.has(k)) h += `<text x="${x + K / 2}" y="${y + K / 2 + 7}" text-anchor="middle" font-size="18" font-weight="800" fill="${renk ? "#1f4e79" : "#000"}">?</text>`; }
    if (!t.cit && !t.abc) { for (let i = 0; i <= n; i++) h += `<path d="M${X(0)} ${Y(i)}H${X(m)}" stroke="#888" stroke-width=".8"/>`;
      for (let j = 0; j <= m; j++) h += `<path d="M${X(j)} ${Y(0)}V${Y(n)}" stroke="#888" stroke-width=".8"/>`; }
    if (t.ic) for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) if (icK.has(r + "," + c)) { const d = (a, b) => !icK.has(a + "," + b), st = `stroke="${renk ? "#c0392b" : "#000"}" stroke-width="3.4" stroke-linecap="round"`;
      if (d(r - 1, c)) h += `<path d="M${X(c)} ${Y(r)}H${X(c + 1)}" ${st}/>`; if (d(r + 1, c)) h += `<path d="M${X(c)} ${Y(r + 1)}H${X(c + 1)}" ${st}/>`;
      if (d(r, c - 1)) h += `<path d="M${X(c)} ${Y(r)}V${Y(r + 1)}" ${st}/>`; if (d(r, c + 1)) h += `<path d="M${X(c + 1)} ${Y(r)}V${Y(r + 1)}" ${st}/>`; }
    if (t.cit) for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) h += `<circle cx="${X(j)}" cy="${Y(i)}" r="2.3" fill="#111"/>`;
    const YR = ["#1f6fb2", "#c0392b", "#2a9d4b", "#8e44ad", "#d35400", "#16a085"];
    (t.yol || []).forEach((L, i) => { h += `<path d="M${L.map(([r, c]) => `${X(c) + K / 2} ${Y(r) + K / 2}`).join("L")}" fill="none" stroke="${renk ? YR[i % YR.length] : "#222"}" stroke-width="${t.abc ? 4 : 3.4}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`; });
    (t.okSatir || []).forEach((r) => { const y = Y(r) + K / 2, xa = X(0) - 4; h += `<path d="M${xa - 20} ${y}H${xa - 6}" stroke="${renk ? "#e8a400" : "#000"}" stroke-width="4"/><path d="M${xa} ${y}l-9 -6v12z" fill="${renk ? "#e8a400" : "#000"}"/>`; });
    if (t.kose) h += `<text x="${X(0) - 4}" y="${Y(0) - 6}" text-anchor="end" font-size="11" font-weight="800" fill="#1f3550">${t.kose}</text>`;
    (t.parcalar || []).forEach((p, i) => { const px = X(m) + 18 + (i % 2) * 66, py = 4 + Math.floor(i / 2) * 62, q = 10;
      p.hucre.forEach(([r, c]) => { h += `<rect x="${px + c * q}" y="${py + r * q}" width="${q}" height="${q}" fill="${renk ? PENTO_RENK[p.ad] : "#d9d9d9"}" stroke="#222" stroke-width=".9"/>`; });
      h += `<text x="${px + 46}" y="${py + 16}" font-size="15" font-weight="800" fill="#111">${p.ad}</text>`; });
    if (t.bolge) for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) { const b = t.bolge[r][c];
      if (c < m - 1 && t.bolge[r][c + 1] !== b) h += `<path d="M${X(c + 1)} ${Y(r)}V${Y(r + 1)}" stroke="#111" stroke-width="3"/>`;
      if (r < n - 1 && t.bolge[r + 1][c] !== b) h += `<path d="M${X(c)} ${Y(r + 1)}H${X(c + 1)}" stroke="#111" stroke-width="3"/>`; }
    if (t.abc) h += `<rect x="${X(0) - 2}" y="${Y(0) - 2}" width="${m * K + 4}" height="${n * K + 4}" rx="10" fill="none" stroke="#111" stroke-width="2.2"/>`;
    else if (!t.cit) h += `<rect x="${X(0)}" y="${Y(0)}" width="${m * K}" height="${n * K}" fill="none" stroke="#111" stroke-width="3"/>`;
    (t.kafes || []).forEach((k) => { h += `<text x="${X(k.c) + 3}" y="${Y(k.r) + 10}" font-size="9.5" font-weight="700" fill="#333">${k.e}</text>`; });
    (t.esit || []).forEach((e) => { const yatay = e.yon === "s", x = yatay ? X(e.c + 1) : X(e.c) + K / 2, y = yatay ? Y(e.r) + K / 2 : Y(e.r + 1), b = e.b;
      const yol = b === ">" ? `M${x - 4} ${y - 5}L${x + 4} ${y}L${x - 4} ${y + 5}` : b === "<" ? `M${x + 4} ${y - 5}L${x - 4} ${y}L${x + 4} ${y + 5}` : b === "v" ? `M${x - 5} ${y - 4}L${x} ${y + 4}L${x + 5} ${y - 4}` : `M${x - 5} ${y + 4}L${x} ${y - 4}L${x + 5} ${y + 4}`;
      h += `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="#fff"/><path d="${yol}" fill="none" stroke="#c0392b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; });
    const yaz = (x, y, v, b) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${b || 14}" font-weight="700" fill="#1f3550">${v}</text>`;
    (t.ust || []).forEach((v, c) => { if (t.nono) ustL[c].forEach((s2, i) => { h += yaz(X(c) + K / 2, ustH - 4 - (ustL[c].length - 1 - i) * 13 + (t.ok ? 8 : 0), s2, 12); }); else if (v !== "") h += yaz(X(c) + K / 2, Y(0) - 7, v); });
    (t.alt || []).forEach((v, c) => { if (v !== "") h += yaz(X(c) + K / 2, Y(n) + 16, v); });
    (t.sol || []).forEach((v, r) => { if (v !== "") h += `<text x="${X(0) - 6}" y="${Y(r) + K / 2 + 5}" text-anchor="end" font-size="${t.nono ? 12 : 14}" font-weight="700" fill="#1f3550">${v}</text>`; });
    (t.sag || []).forEach((v, r) => { if (v !== "") h += yaz(X(m) + 12, Y(r) + K / 2 + 5, v); });
    if (t.ok === "kosegen") h += `<path d="M${X(0) - 14} ${Y(0) - 14}L${X(0) - 2} ${Y(0) - 2}" stroke="${renk ? "#e8590c" : "#000"}" stroke-width="3"/><path d="M${X(0) - 2} ${Y(0) - 2}l-8 -2l6 -6z" fill="${renk ? "#e8590c" : "#000"}"/>`;
    if (t.ok === "ters") h += `<path d="M${X(m) + 14} ${Y(0) - 14}L${X(m) + 2} ${Y(0) - 2}" stroke="${renk ? "#e8590c" : "#000"}" stroke-width="3"/><path d="M${X(m) + 2} ${Y(0) - 2}l8 -2l-6 -6z" fill="${renk ? "#e8590c" : "#000"}"/>`;
    return `<svg viewBox="0 0 ${W + 4} ${H + 4}" style="width:${boy};display:block;margin:auto" role="img" aria-label="bulmaca">${h}</svg>`;
  }

  // ---------- Mastermind ----------
  // sifre: renk dizinleri (null: gizli) · satir: [{t, k, b}] tahmin + kırmızı/beyaz ipucu · sec: A-D seçenek şifreleri
  const MM_R = [["#1e88e5", "M"], ["#2a9d4b", "Y"], ["#f6c90e", "S"], ["#f77f00", "T"], ["#7b3fd1", "O"], ["#e91e8c", "P"], ["#8d5524", "K"], ["#283593", "L"]];
  const MM_AD = "M mavi · Y yeşil · S sarı · T turuncu · O mor · P pembe · K kahverengi · L lacivert";
  function mastermind(t, boy, renk) {
    const P = 26, A = 6, sol = 50, gen = sol + 5 * (P + A) + 100; let y = 8, h = "";
    const piyon = (x, yy, c) => { if (c == null) return `<rect x="${x - P / 2 + 2}" y="${yy - P / 2 + 2}" width="${P - 4}" height="${P - 4}" rx="5" fill="${renk ? "#5a6170" : "#ddd"}"/><text x="${x}" y="${yy + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="${renk ? "#fff" : "#000"}">?</text>`;
      const [f, ha] = MM_R[c]; return (renk ? `<circle cx="${x + 1}" cy="${yy + 2}" r="${P / 2 - 1}" fill="#000" opacity=".3" filter="url(#tas-golge)"/>` : "") + `<circle cx="${x}" cy="${yy}" r="${P / 2 - 1}" fill="${renk ? f : "#fff"}" stroke="${renk ? "rgba(0,0,0,.45)" : "#222"}" stroke-width="${renk ? 0.8 : 1.3}"/>` + (renk ? `<circle cx="${x}" cy="${yy}" r="${P / 2 - 1}" fill="url(#tas-isik)"/><ellipse cx="${x - 4}" cy="${yy - 5}" rx="4.5" ry="2.6" transform="rotate(-30 ${x - 4} ${yy - 5})" fill="#fff" opacity=".55"/>` : `<text x="${x}" y="${yy + 5}" text-anchor="middle" font-size="13" font-weight="800">${ha}</text>`); };
    const sira = (L, etiket, ipucu) => { h += `<text x="${sol - 10}" y="${y + P / 2 + 5}" text-anchor="end" font-size="13" font-weight="700" fill="#333">${etiket}</text>`;
      L.forEach((c, i) => { h += piyon(sol + i * (P + A) + P / 2, y + P / 2, c); });
      if (ipucu) { const x0 = sol + 5 * (P + A) + 6; let j = 0;
        for (let i = 0; i < 5; i++) { const tur = i < ipucu.k ? "k" : i < ipucu.k + ipucu.b ? "b" : ""; const cx = x0 + (j % 3) * 13 + 6, cy = y + 6 + Math.floor(j / 3) * 13; j++;
          h += tur === "k" ? `<circle cx="${cx}" cy="${cy}" r="5" fill="${renk ? "#d62828" : "#000"}" stroke="#222"/>` : tur === "b" ? `<circle cx="${cx}" cy="${cy}" r="5" fill="#fff" stroke="#222" stroke-width="1.3"/>` : `<circle cx="${cx}" cy="${cy}" r="2" fill="#999"/>`; }
        h += `<text x="${x0 + 46}" y="${y + P / 2 + 4}" font-size="11" fill="#333">${ipucu.k}K ${ipucu.b}B</text>`; }
      y += P + 8; };
    if (t.sifre !== undefined) { sira(t.sifre || [null, null, null, null, null], "Şifre"); h += `<path d="M6 ${y - 3}H${gen - 6}" stroke="#999" stroke-dasharray="4 3"/>`; y += 6; }
    (t.satir || []).forEach((s, i) => sira(s.t, (i + 1) + ".", s.k != null ? s : null));
    if (t.sec) { y += 4; t.sec.forEach((s, i) => sira(s, "ABCD"[i])); }
    if (!renk) { h += `<text x="6" y="${y + 8}" font-size="10" fill="#333">${MM_AD}</text>`; y += 14; }
    return `<svg viewBox="0 0 ${gen} ${y + 4}" style="width:${boy};display:block;margin:auto" role="img" aria-label="Mastermind">${renk ? TAS_DEFS : ""}${h}</svg>`;
  }

  // ---------- Qwirkle ----------
  // tas: [satır, sütun, renk, şekil] · yeni: yeni konan taşlar (halkalı) · el: elindeki taş · harf: [satır, sütun, "A"] aday kareler · yildiz: [satır, sütun]
  const QW_R = [["#d62828", "K"], ["#f77f00", "T"], ["#f6c90e", "S"], ["#2a9d4b", "Y"], ["#1e88e5", "M"], ["#7b3fd1", "O"]];
  const QW_SEKIL = ["daire", "kare", "baklava", "yıldız", "yonca", "çarpı yıldız"];
  function qwSekil(sk, x, y, a, f) {
    const s = `fill="${f}" stroke="#111" stroke-width=".8"`;
    if (sk === 0) return `<circle cx="${x}" cy="${y}" r="${a * 0.8}" ${s}/>`;
    if (sk === 1) return `<rect x="${x - a * 0.72}" y="${y - a * 0.72}" width="${a * 1.44}" height="${a * 1.44}" ${s}/>`;
    if (sk === 2) return `<path d="M${x} ${y - a}L${x + a * 0.8} ${y}L${x} ${y + a}L${x - a * 0.8} ${y}Z" ${s}/>`;
    if (sk === 3) { let d = ""; for (let i = 0; i < 16; i++) { const r = i % 2 ? a * 0.45 : a, q = (i * Math.PI) / 8; d += (i ? "L" : "M") + (x + r * Math.sin(q)).toFixed(1) + " " + (y - r * Math.cos(q)).toFixed(1); } return `<path d="${d}Z" ${s}/>`; }
    if (sk === 4) { const r = a * 0.42, o = a * 0.45; return [[0, -o], [o, 0], [0, o], [-o, 0]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" ${s}/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`; }
    let d = ""; for (let i = 0; i < 8; i++) { const r = i % 2 ? a * 0.3 : a, q = (i * Math.PI) / 4 + Math.PI / 4; d += (i ? "L" : "M") + (x + r * Math.sin(q)).toFixed(1) + " " + (y - r * Math.cos(q)).toFixed(1); } return `<path d="${d}Z" ${s}/>`;
  }
  function qwTas(x, y, K, rk, sk, renk) {
    return (renk ? `<rect x="${x + 2.5}" y="${y + 3}" width="${K - 3}" height="${K - 3}" rx="4" fill="#000" opacity=".3" filter="url(#tas-golge)"/>` : "") + `<rect x="${x + 1.5}" y="${y + 1.5}" width="${K - 3}" height="${K - 3}" rx="4" fill="${renk ? "#1b1b1b" : "#fff"}" stroke="#111" stroke-width="1"/>` + (renk ? `<rect x="${x + 1.5}" y="${y + 1.5}" width="${K - 3}" height="${K - 3}" rx="4" fill="url(#tas-yuzey)"/>` : "") + qwSekil(sk, x + K / 2, y + K / 2, K * 0.34, renk ? QW_R[rk][0] : "#fff")
      + (renk ? "" : `<text x="${x + K - 5}" y="${y + K - 4}" text-anchor="middle" font-size="9" font-weight="800">${QW_R[rk][1]}</text>`);
  }
  function qwirkle(t, boy, renk) {
    const K = 30, [sat, sut] = t.n, sol = 18, ust = 16, W = sol + sut * K, H = ust + sat * K; let h = `<rect x="${sol}" y="${ust}" width="${sut * K}" height="${sat * K}" fill="${renk ? "#eef0e6" : "#fff"}"/>`;
    for (let r = 0; r <= sat; r++) h += `<path d="M${sol} ${ust + r * K}H${W}" stroke="#ccc" stroke-width=".6"/>`;
    for (let c = 0; c <= sut; c++) h += `<path d="M${sol + c * K} ${ust}V${H}" stroke="#ccc" stroke-width=".6"/>`;
    for (let c = 0; c < sut; c++) h += `<text x="${sol + c * K + K / 2}" y="11" text-anchor="middle" font-size="10" font-weight="700" fill="#333">${HARF[c] || ""}</text>`;
    for (let r = 0; r < sat; r++) h += `<text x="8" y="${ust + r * K + K / 2 + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#333">${r + 1}</text>`;
    t.tas.forEach(([r, c, rk, sk]) => { h += qwTas(sol + c * K, ust + r * K, K, rk, sk, renk); });
    (t.yeni || []).forEach(([r, c]) => { h += `<rect x="${sol + c * K - 1}" y="${ust + r * K - 1}" width="${K + 2}" height="${K + 2}" rx="6" fill="none" stroke="${renk ? "#0b8a3e" : "#000"}" stroke-width="3"/>`; });
    (t.harf || []).forEach(([r, c, l]) => { h += `<rect x="${sol + c * K + 3}" y="${ust + r * K + 3}" width="${K - 6}" height="${K - 6}" rx="5" fill="${renk ? "#fff3c4" : "#fff"}" stroke="${renk ? "#e8590c" : "#000"}" stroke-width="1.6" stroke-dasharray="3 2"/><text x="${sol + c * K + K / 2}" y="${ust + r * K + K / 2 + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="${renk ? "#c2410c" : "#000"}">${l}</text>`; });
    (t.yildiz || []).forEach(([r, c]) => { h += `<rect x="${sol + c * K + 3}" y="${ust + r * K + 3}" width="${K - 6}" height="${K - 6}" rx="5" fill="none" stroke="${renk ? "#e8590c" : "#000"}" stroke-width="1.6" stroke-dasharray="3 2"/><text x="${sol + c * K + K / 2}" y="${ust + r * K + K / 2 + 6}" text-anchor="middle" font-size="17" fill="${renk ? "#e8590c" : "#000"}">★</text>`; });
    let gen = W + 6;
    if (t.el) { const x = W + 22; h += `<text x="${x + K / 2}" y="${ust + 10}" text-anchor="middle" font-size="11" font-weight="700" fill="#333">Elindeki</text>` + qwTas(x, ust + 16, K, t.el[0], t.el[1], renk); gen = x + K + 10; }
    return `<svg viewBox="0 0 ${gen} ${H + 4}" style="width:${boy};display:block;margin:auto" role="img" aria-label="Qwirkle tablosu">${renk ? TAS_DEFS : ""}${h}</svg>`;
  }

  // ---------- Six (altıgen taşlar; eksenel koordinat q, r) ----------
  // tas: [q, r, "S" | "K"] siyah / kırmızı · harf: [q, r, "A"] aday yerler
  function six(t, boy, renk) {
    const R = 15, w = Math.sqrt(3) * R, L = t.tas.concat(t.harf || []);
    const X = (q, r) => w * (q + r / 2), Y = (q, r) => 1.5 * R * r;
    const xs = L.map(([q, r]) => X(q, r)), ys = L.map(([q, r]) => Y(q, r)), x0 = Math.min(...xs) - w, y0 = Math.min(...ys) - 2 * R;
    const gen = Math.max(...xs) - x0 + w, yuk = Math.max(...ys) - y0 + 2 * R;
    const alti = (q, r) => { const cx = X(q, r) - x0, cy = Y(q, r) - y0; let d = ""; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; d += (i ? "L" : "M") + (cx + (R - 0.6) * Math.cos(a)).toFixed(1) + " " + (cy + (R - 0.6) * Math.sin(a)).toFixed(1); } return [d + "Z", cx, cy]; };
    let h = "";
    t.tas.forEach(([q, r, k]) => { const [d] = alti(q, r); if (renk) h += `<path d="${d}" transform="translate(1 2)" fill="#000" opacity=".3" filter="url(#tas-golge)"/>`;
      h += `<path d="${d}" fill="${k === "S" ? (renk ? "#1b1b1b" : "#111") : renk ? "#d62828" : "#fff"}" stroke="${renk ? "rgba(0,0,0,.55)" : "#000"}" stroke-width="1.2"/>` + (renk ? `<path d="${d}" fill="url(#tas-isik)"/>` : ""); });
    (t.harf || []).forEach(([q, r, l]) => { const [d, cx, cy] = alti(q, r); h += `<path d="${d}" fill="${renk ? "#fff3c4" : "#fff"}" stroke="${renk ? "#e8590c" : "#000"}" stroke-width="1.4" stroke-dasharray="3 2"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${renk ? "#c2410c" : "#000"}">${l}</text>`; });
    return `<svg viewBox="0 0 ${gen} ${yuk}" style="width:${boy};display:block;margin:auto" role="img" aria-label="Six taşları">${renk ? TAS_DEFS : ""}${h}</svg>`;
  }

  // Her çizimin renk tanımlarına (gradyan, desen, gölge) ayrı kimlik verilir: aynı kimlikler gizli bir slayttaki
  // SVG'de kalınca tarayıcı rengi çizemiyor (taşlar gri görünüyordu).
  let SAYAC = 0;
  const tekil = (s) => { if (!s || s.indexOf('id="') < 0) return s; const n = "_" + (++SAYAC).toString(36);
    const ids = new Set(); s.replace(/\bid="([^"]+)"/g, (_, i) => ids.add(i));
    return s.replace(/\bid="([^"]+)"/g, (m, i) => `id="${i}${n}"`).replace(/url\(#([^)]+)\)/g, (m, i) => (ids.has(i) ? `url(#${i}${n})` : m)).replace(/href="#([^"]+)"/g, (m, i) => (ids.has(i) ? `href="#${i}${n}"` : m));
  };
  function tahta(t, boy, renk) { return tekil(tahta0(t, boy, renk)); }
  function tahta0(t, boy, renk) {
    if (!t) return "";
    if (t.tur === "mm") return mastermind(t, boy, renk);
    if (t.tur === "qw") return qwirkle(t, boy, renk);
    if (t.tur === "six") return six(t, boy, renk);
    if (t.tur === "kk") return kkSVG(t, boy, renk);
    if (t.tur === "mo" || t.tur === "mos") return motif(t, boy, renk);
    if (t.tur === "e") return eqTahta(t, boy, renk);
    if (t.tur === "m") return mangala(t, boy, renk);
    return izgara(t, boy, renk);
  }
  G.CIZIM = { tahta, eqGosterge, EQ_AD, KULAMI, TAS_DEFS };
})(window);
