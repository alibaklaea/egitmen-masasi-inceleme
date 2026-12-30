// Kâğıt-kalem taktik görselleri: küçük şema dili → SVG. (veri/kk_taktikler.js içindeki "gorsel" alanı)
// g = { n, m, h:[[r,c,"7"]], ad:[[r,c,"1 2"]] (küçük aday), dolu:[[r,c]], x:[[r,c]], yildiz:[[r,c]], vurgu:[[r,c,"y|m|k|s"]],
//       gizli:[[r,c]] (çizilmeyen kare: piramit, pentomino alanı), vurgu renkleri y m k s p1..p8,
//       ust:["3",...], sol:[...], sag:[...], alt:[...] (kenar ipuçları; nonogramda "3 1" gibi), bolge:["aabb","aabb",...] (kalın sınır),
//       siyah:[[r,c]], yol:[[[r,c],[r,c],...]] (hücre merkezlerinden çizgi), kenar:[["y",r,c],["d",r,c]] (çit: yatay kenar r. çizgi c. hücre; dikey),
//       kx:[["y",r,c]] (kenarda çarpı), ok:[[r1,c1,r2,c2]], kafes:[{h:[[r,c],...], t:"7+"}], es:[[r1,c1,r2,c2,"<"]] (iki hücre arası işaret), yazi:"alt açıklama" }
(function () {
  let SAY = 0;
  const RENK = { y: "#c8f0d2", m: "#cfe3ff", k: "#ffd0d0", s: "#fff1b8", p1: "#ffb74d", p2: "#81c784", p3: "#64b5f6", p4: "#f06292", p5: "#ba68c8", p6: "#4db6ac", p7: "#fff176", p8: "#a1887f" };
  const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function kkGorsel(g) {
    if (!g || !g.n) return "";
    const n = g.n, m = g.m || g.n, K = 40, ust = g.ust ? Math.max(1, ...g.ust.map((x) => String(x).split(" ").length)) : 0, sol = g.sol ? Math.max(1, ...g.sol.map((x) => String(x).split(" ").length)) : 0;
    const UY = ust ? ust * 18 + 8 : 8, SAG = g.sag ? 34 : 8, ALT = g.alt ? 34 : 8, D = 10;
    let SX = sol ? sol * 18 + 10 : 8; const W0 = SX + m * K + SAG + D, YW = g.yazi ? g.yazi.length * 7.2 + 24 : 0; if (YW > W0) SX += (YW - W0) / 2;
    const W = Math.max(W0, YW), H = UY + n * K + ALT + D + (g.yazi ? 26 : 0), X = (c) => SX + c * K, Y = (r) => UY + r * K, o = [], id = "kg" + ++SAY;
    const GZ = new Set((g.gizli || []).map(([r, c]) => r + "," + c)), gor = (r, c) => !GZ.has(r + "," + c), parca = GZ.size > 0;
    if (parca) { for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) if (gor(r, c)) o.push(`<rect x="${X(c) + 4}" y="${Y(r) + 6}" width="${K - 2}" height="${K - 2}" rx="5" fill="#4e342e"/><rect x="${X(c) + 1}" y="${Y(r) + 1}" width="${K - 2}" height="${K - 2}" rx="5" fill="url(#${id}t)" stroke="#6d4c41" stroke-width="2"/>`); }
    else {
    // kasa: alttaki yan yüz (derinlik) + gölge + çerçeve
    o.push(`<rect x="${X(0) + D}" y="${Y(0) + D}" width="${m * K}" height="${n * K}" rx="8" fill="#000" opacity=".18" filter="url(#${id}b)"/>`);
    o.push(`<path d="M${X(m) + 4} ${Y(0) + 2}l${D - 2} ${D - 2}v${n * K}l${-(D - 2)} ${-(D - 2)}z" fill="#5d4037"/><path d="M${X(0) + 2} ${Y(n) + 4}l${D - 2} ${D - 2}h${m * K}l${-(D - 2)} ${-(D - 2)}z" fill="#4e342e"/>`);
    o.push(`<rect x="${X(0) - 4}" y="${Y(0) - 4}" width="${m * K + 8}" height="${n * K + 8}" rx="7" fill="url(#${id}w)"/>`);
    for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) o.push(`<rect x="${X(c) + 1.5}" y="${Y(r) + 1.5}" width="${K - 3}" height="${K - 3}" rx="4" fill="url(#${id}t)"/><path d="M${X(c) + 3} ${Y(r) + K - 2.5}h${K - 6}" stroke="#b0bec5" stroke-width="1.5"/>`);
    }
    (g.vurgu || []).forEach(([r, c, t]) => o.push(`<rect x="${X(c)}" y="${Y(r)}" width="${K}" height="${K}" fill="${RENK[t] || RENK.s}" opacity=".9" rx="4"/>`));
    (g.dolu || []).forEach(([r, c]) => o.push(`<rect x="${X(c) + 3}" y="${Y(r) + 5}" width="${K - 6}" height="${K - 6}" fill="#0d1b22" rx="5"/><rect x="${X(c) + 3}" y="${Y(r) + 2}" width="${K - 6}" height="${K - 6}" fill="url(#${id}d)" rx="5"/>`));
    (g.siyah || []).forEach(([r, c]) => o.push(`<rect x="${X(c) + 1}" y="${Y(r) + 1}" width="${K - 2}" height="${K - 2}" fill="url(#${id}d)" rx="3"/>`));
    const kenarli = !!(g.kenar || g.kx) || parca;
    if (!kenarli) for (let r = 0; r <= n; r++) o.push(`<line x1="${X(0)}" y1="${Y(r)}" x2="${X(m)}" y2="${Y(r)}" stroke="#90a4ae" stroke-width="1"/>`);
    if (!kenarli) for (let c = 0; c <= m; c++) o.push(`<line x1="${X(c)}" y1="${Y(0)}" x2="${X(c)}" y2="${Y(n)}" stroke="#90a4ae" stroke-width="1"/>`);
    if (g.bolge) { const B = g.bolge, b = (r, c) => (B[r] || "")[c];
      for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) {
        if (c < m - 1 && b(r, c) !== b(r, c + 1)) o.push(`<line x1="${X(c + 1)}" y1="${Y(r)}" x2="${X(c + 1)}" y2="${Y(r + 1)}" stroke="#3e2723" stroke-width="5" stroke-linecap="round"/>`);
        if (r < n - 1 && b(r, c) !== b(r + 1, c)) o.push(`<line x1="${X(c)}" y1="${Y(r + 1)}" x2="${X(c + 1)}" y2="${Y(r + 1)}" stroke="#3e2723" stroke-width="5" stroke-linecap="round"/>`); } }
    (g.kafes || []).forEach((k) => { const S = new Set(k.h.map(([r, c]) => r + "," + c));
      k.h.forEach(([r, c]) => { [[0, 1, X(c + 1), Y(r), X(c + 1), Y(r + 1)], [0, -1, X(c), Y(r), X(c), Y(r + 1)], [1, 0, X(c), Y(r + 1), X(c + 1), Y(r + 1)], [-1, 0, X(c), Y(r), X(c + 1), Y(r)]].forEach(([dr, dc, a, b2, cc, d]) => {
        if (!S.has(r + dr + "," + (c + dc))) o.push(`<line x1="${a}" y1="${b2}" x2="${cc}" y2="${d}" stroke="#222" stroke-width="2.5" stroke-dasharray="${0}"/>`); }); });
      const [r0, c0] = k.h.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]; o.push(`<text x="${X(c0) + 3}" y="${Y(r0) + 11}" font-size="10" font-weight="700" fill="#b71c1c">${e(k.t)}</text>`); });
    o.push(kenarli ? "" : `<rect x="${X(0)}" y="${Y(0)}" width="${m * K}" height="${n * K}" fill="none" stroke="#222" stroke-width="2.5"/>`);
    if (kenarli && !parca) for (let r = 0; r <= n; r++) for (let c = 0; c <= m; c++) o.push(`<circle cx="${X(c)}" cy="${Y(r)}" r="2.6" fill="#37474f"/>`);
    (g.kenar || []).forEach(([t, r, c]) => o.push(t === "y" ? `<line x1="${X(c)}" y1="${Y(r)}" x2="${X(c + 1)}" y2="${Y(r)}" stroke="#1565c0" stroke-width="4" stroke-linecap="round"/>` : `<line x1="${X(c)}" y1="${Y(r)}" x2="${X(c)}" y2="${Y(r + 1)}" stroke="#1565c0" stroke-width="4" stroke-linecap="round"/>`));
    (g.kx || []).forEach(([t, r, c]) => { const cx = t === "y" ? X(c) + K / 2 : X(c), cy = t === "y" ? Y(r) : Y(r) + K / 2; o.push(`<path d="M${cx - 4} ${cy - 4}L${cx + 4} ${cy + 4}M${cx + 4} ${cy - 4}L${cx - 4} ${cy + 4}" stroke="#d32f2f" stroke-width="2"/>`); });
    (g.yol || []).forEach((P) => o.push(`<polyline points="${P.map(([r, c]) => `${X(c) + K / 2},${Y(r) + K / 2}`).join(" ")}" fill="none" stroke="#1565c0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" filter="url(#${id}g)"/>`));
    (g.x || []).forEach(([r, c]) => o.push(`<path d="M${X(c) + 12} ${Y(r) + 12}L${X(c) + K - 12} ${Y(r) + K - 12}M${X(c) + K - 12} ${Y(r) + 12}L${X(c) + 12} ${Y(r) + K - 12}" stroke="#d32f2f" stroke-width="2.5"/>`));
    (g.yildiz || []).forEach(([r, c]) => o.push(`<text x="${X(c) + K / 2}" y="${Y(r) + K / 2 + 9}" text-anchor="middle" font-size="28" fill="#f9a825" stroke="#e65100" stroke-width=".8" filter="url(#${id}g)">★</text>`));
    (g.h || []).forEach(([r, c, t, renk]) => o.push(`<text x="${X(c) + K / 2}" y="${Y(r) + K / 2 + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${renk === "m" ? "#1565c0" : renk === "k" ? "#c62828" : "#212121"}" filter="url(#${id}g)">${e(t)}</text>`));
    const SY = new Set((g.siyah || []).map(([r, c]) => r + "," + c));
    (g.ad || []).forEach(([r, c, t]) => o.push(SY.has(r + "," + c) ? `<text x="${X(c) + K / 2}" y="${Y(r) + K / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${e(t)}</text>` : `<text x="${X(c) + K / 2}" y="${Y(r) + 11}" text-anchor="middle" font-size="10" fill="#5c6bc0">${e(t)}</text>`));
    (g.es || []).forEach(([r1, c1, r2, c2, t]) => o.push(`<text x="${(X(c1) + X(c2)) / 2 + K / 2}" y="${(Y(r1) + Y(r2)) / 2 + K / 2 + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#6a1b9a">${e(t)}</text>`));
    (g.ok || []).forEach(([r1, c1, r2, c2]) => { const a = X(c1) + K / 2, b = Y(r1) + K / 2, c = X(c2) + K / 2, d = Y(r2) + K / 2; o.push(`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#ef6c00" stroke-width="3" marker-end="url(#${id}o)"/>`); });
    const ipY = (L, kenar) => (L || []).forEach((t, i) => { const P = String(t).split(" ").filter(Boolean);
      if (kenar === "ust") P.forEach((p, j) => o.push(`<text x="${X(i) + K / 2}" y="${UY - 8 - (P.length - 1 - j) * 18}" text-anchor="middle" font-size="15" font-weight="700" fill="#263238" class="kg-ip">${e(p)}</text>`));
      if (kenar === "sol") P.forEach((p, j) => o.push(`<text x="${SX - 10 - (P.length - 1 - j) * 18}" y="${Y(i) + K / 2 + 5}" text-anchor="end" font-size="15" font-weight="700" fill="#263238" class="kg-ip">${e(p)}</text>`));
      if (kenar === "sag") o.push(`<text x="${X(m) + D + 16}" y="${Y(i) + K / 2 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#263238" class="kg-ip">${e(t)}</text>`);
      if (kenar === "alt") o.push(`<text x="${X(i) + K / 2}" y="${Y(n) + D + 22}" text-anchor="middle" font-size="15" font-weight="700" fill="#263238" class="kg-ip">${e(t)}</text>`); });
    ipY(g.ust, "ust"); ipY(g.sol, "sol"); ipY(g.sag, "sag"); ipY(g.alt, "alt");
    if (g.yazi) o.push(`<text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="13" fill="#455a64" class="kg-yz">${e(g.yazi)}</text>`);
    return `<div class="kk-gorsel-3b"><svg class="kk-gorsel" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${e(g.yazi || "taktik görseli")}"><defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3eaee"/></linearGradient><linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a1887f"/><stop offset="1" stop-color="#6d4c41"/></linearGradient><linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#546e7a"/><stop offset="1" stop-color="#263238"/></linearGradient><filter id="${id}b"><feGaussianBlur stdDeviation="5"/></filter><filter id="${id}g" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feDropShadow dx="1" dy="2" stdDeviation="1.2" flood-opacity=".35"/></filter><marker id="${id}o" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#ef6c00"/></marker></defs>${o.join("")}</svg></div>`;
  }
  if (typeof window !== "undefined") window.kkGorsel = kkGorsel;
  if (typeof module !== "undefined") module.exports = kkGorsel;
})();
