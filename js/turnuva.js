/* Sınıf turnuvası motoru: İsviçre sistemi ve herkes herkesle (Berger) eşleştirme, puan tablosu.
   Arayüzden bağımsızdır (window.TURNUVA; Node'da module.exports) — test: scratchpad/turnuva-test.js.

   Veri:
     oyuncular: [{ id, ad }]               (dizideki sıra = kura sırası; eşit puanda üstte olan önce gelir)
     turlar:    [{ masalar: [{ a, b, s }], bay: id|null, yok: [id] }]
                a = ilk oyuncu (beyaz / ilk hamle), b = ikinci; s: "1-0" | "0-1" | "½" | null (girilmedi)
                yok: o turda gelmeyen öğrenciler (eşleşmez, puan almaz)
   Puan: galibiyet 1, beraberlik ½, yenilgi 0, bay 1.
   Sıralama: puan → Buchholz (rakiplerin puan toplamı) → Sonneborn-Berger → galibiyet sayısı → kura sırası.
   Buchholz'da oynanmayan tur (bay ya da gelmedi) "sanal rakip" sayılır: o turun başındaki puanı + (1 - o turda aldığı puan)
   + her kalan tur için ½ (FIDE'nin uzun süre kullandığı kural). Böylece bay geçen öğrencinin Buchholz'u haksız yere düşmez. */
(function (G) {
  "use strict";
  const BAY_PUAN = 1;
  const PUAN = { "1-0": [1, 0], "0-1": [0, 1], "½": [0.5, 0.5] };

  // İsviçre sisteminde önerilen tur sayısı: birinciyi ayırmaya yetecek kadar (log2 n), en az 3, en çok n-1.
  function onerilenTur(n) { if (n < 2) return 0; if (n === 2) return 1; return Math.min(n - 1, Math.max(3, Math.ceil(Math.log2(n)))); }

  // Oyuncuların o ana kadarki durumu
  function durum(oyuncular, turlar) {
    const D = {};
    oyuncular.forEach((o, i) => { D[o.id] = { id: o.id, ad: o.ad, kura: i, puan: 0, rakip: [], renk: [], sonuc: [], bay: 0, galibiyet: 0, oynanmayan: [] }; });
    turlar.forEach((t, ti) => {
      // oynanmayan tur: bay (puan alır) ya da gelmedi (puan almaz); sanal rakip için turun başındaki puan saklanır
      Object.values(D).forEach((d) => { if (t.bay === d.id) d.oynanmayan.push({ tur: ti, once: d.puan, aldi: BAY_PUAN }); else if ((t.yok || []).includes(d.id)) d.oynanmayan.push({ tur: ti, once: d.puan, aldi: 0 }); });
      (t.masalar || []).forEach((m) => {
        const A = D[m.a], B = D[m.b]; if (!A || !B) return;
        A.rakip.push(m.b); B.rakip.push(m.a); A.renk.push("B"); B.renk.push("S");
        const p = PUAN[m.s];
        A.sonuc.push(p ? { r: m.b, p: p[0] } : { r: m.b, p: null }); B.sonuc.push(p ? { r: m.a, p: p[1] } : { r: m.a, p: null });
        if (p) { A.puan += p[0]; B.puan += p[1]; if (p[0] === 1) A.galibiyet++; if (p[1] === 1) B.galibiyet++; }
      });
      if (t.bay && D[t.bay]) { D[t.bay].puan += BAY_PUAN; D[t.bay].bay++; }
    });
    return D;
  }

  // Puan tablosu
  function tablo(oyuncular, turlar) {
    const D = durum(oyuncular, turlar), n = turlar.length;
    Object.values(D).forEach((d) => {
      d.buchholz = d.rakip.reduce((t, r) => t + (D[r] ? D[r].puan : 0), 0)
        + d.oynanmayan.reduce((t, x) => t + x.once + (1 - x.aldi) + 0.5 * (n - x.tur - 1), 0);
      d.sb = d.sonuc.reduce((t, x) => t + (x.p === 1 ? D[x.r].puan : x.p === 0.5 ? D[x.r].puan / 2 : 0), 0);
    });
    const L = Object.values(D).sort((a, b) => b.puan - a.puan || b.buchholz - a.buchholz || b.sb - a.sb || b.galibiyet - a.galibiyet || a.kura - b.kura);
    L.forEach((d, i) => { const o = L[i - 1]; d.sira = o && o.puan === d.puan && o.buchholz === d.buchholz && o.sb === d.sb && o.galibiyet === d.galibiyet ? o.sira : i + 1; });
    return L;
  }

  // Renk: beyaz sayısı - siyah sayısı küçük olan beyaz alır; eşitse son renklerinin tersi; o da eşitse sıralamada üstteki
  function renkVer(A, B, ustA) {
    const fark = (d) => d.renk.filter((c) => c === "B").length - d.renk.filter((c) => c === "S").length;
    const son = (d) => d.renk[d.renk.length - 1];
    const fa = fark(A), fb = fark(B);
    if (fa !== fb) return fa < fb ? [A.id, B.id] : [B.id, A.id];
    const sa = son(A), sb = son(B);
    if (sa && sb && sa !== sb) return sa === "S" ? [A.id, B.id] : [B.id, A.id];
    const ust = ustA ? A : B, alt = ustA ? B : A, su = son(ust);
    if (su) return su === "S" ? [ust.id, alt.id] : [alt.id, ust.id];
    return null; // ilk tur: masa sırasına göre dönüşümlü verilir
  }

  // İsviçre eşleştirmesi (Hollanda usulüne yakın): eşit puanlılar kendi aralarında üst yarı - alt yarı eşleşir,
  // aynı iki kişi ikinci kez karşılaşmaz (geri izleme ile), tek sayıda öğrencide bay daha önce bay geçmemiş en alttakine.
  function isvicre(oyuncular, turlar, yok, renkli = true) {
    const Y = new Set(yok || []);
    const D = durum(oyuncular, turlar);
    const sira = Object.values(D).filter((d) => !Y.has(d.id)).sort((a, b) => b.puan - a.puan || a.kura - b.kura);
    const oynadi = (a, b) => a.rakip.includes(b.id);
    // Mecburi renk: beyaz fazlası 2 olan siyah, siyah fazlası 2 olan beyaz almalı; son iki turu aynı renkte oynayan tersini.
    // Aynı renge mecbur iki öğrenci eşleşmez (yoksa biri üçüncü kez aynı rengi alır).
    const mecbur = (d) => { const f = d.renk.filter((c) => c === "B").length - d.renk.filter((c) => c === "S").length, n = d.renk.length;
      if (f >= 2 || (n >= 2 && d.renk[n - 1] === "B" && d.renk[n - 2] === "B")) return "S";
      if (f <= -2 || (n >= 2 && d.renk[n - 1] === "S" && d.renk[n - 2] === "S")) return "B"; return null; };
    const renkCakisir = (a, b) => { const x = mecbur(a); return !!x && x === mecbur(b); };

    // Bir oyuncu için aday sırası: önce aynı puan grubunda "yarı uzaklıktaki" oyuncu, sonra puanı en yakın olanlar
    function adaylar(p, kalan) {
      const grup = kalan.filter((x) => x.puan === p.puan), hedef = Math.floor((grup.length + 1) / 2) - 1;
      const ayni = grup.filter((x) => x !== p).map((x, i) => ({ x, k: Math.abs(i - hedef) }));
      ayni.sort((a, b) => a.k - b.k);
      const diger = kalan.filter((x) => x !== p && x.puan !== p.puan).sort((a, b) => Math.abs(a.puan - p.puan) - Math.abs(b.puan - p.puan) || b.puan - a.puan || a.kura - b.kura);
      return ayni.map((y) => y.x).concat(diger);
    }
    let adim = 0;
    function esle(kalan, tekrarSerbest, renkSerbest) {
      if (!kalan.length) return [];
      if (++adim > 200000) return null; // kötü durumda sonsuz aramaya girme
      const p = kalan[0], geri = kalan.slice(1);
      for (const q of adaylar(p, geri)) {
        if (!tekrarSerbest && oynadi(p, q)) continue;
        if (!renkSerbest && renkCakisir(p, q)) continue;
        const r = esle(geri.filter((x) => x !== q), tekrarSerbest, renkSerbest);
        if (r) return [[p, q]].concat(r);
      }
      return null;
    }
    function dene(tekrarSerbest, renkSerbest) {
      adim = 0;
      if (sira.length % 2 === 0) { const r = esle(sira, tekrarSerbest, renkSerbest); return r && { ciftler: r, bay: null }; }
      // bay adayları: en alttan yukarı; önce hiç bay geçmemişler
      const adayB = sira.slice().reverse().sort((a, b) => a.bay - b.bay);
      for (const b of adayB) { const r = esle(sira.filter((x) => x !== b), tekrarSerbest, renkSerbest); if (r) return { ciftler: r, bay: b.id }; }
      return null;
    }
    const sonuc = renkli ? (dene(false, false) || dene(false, true) || dene(true, true)) : (dene(false, true) || dene(true, true)); // önce renk kuralıyla; olmazsa renk, en son tekrar serbest
    if (!sonuc) return { masalar: [], bay: null, tekrar: false };
    const masalar = sonuc.ciftler.map(([A, B], i) => {
      const r = renkVer(A, B, true) || (i % 2 === 0 ? [A.id, B.id] : [B.id, A.id]);
      return { a: r[0], b: r[1], s: null };
    });
    return { masalar, bay: sonuc.bay, tekrar: sonuc.ciftler.some(([A, B]) => oynadi(A, B)) };
  }

  // Herkes herkesle (Berger tabloları, döner masa usulü). Tek sayıda öğrencide her turda biri bay geçer.
  function herkes(oyuncular) {
    const L = oyuncular.map((o) => o.id); if (L.length % 2) L.push(null);
    const n = L.length, T = [];
    for (let t = 0; t < n - 1; t++) {
      const masalar = []; let bay = null;
      for (let i = 0; i < n / 2; i++) {
        let a = L[i], b = L[n - 1 - i];
        if (i === 0 && t % 2) [a, b] = [b, a]; // sabit oyuncunun rengi tur tur değişir
        if (a === null || b === null) { bay = a === null ? b : a; continue; }
        masalar.push({ a, b, s: null });
      }
      T.push({ masalar, bay, yok: [] });
      L.splice(1, 0, L.pop()); // ilk oyuncu sabit, ötekiler döner
    }
    return T;
  }

  const turTamam = (t) => !!t && (t.masalar || []).every((m) => PUAN[m.s]);

  const API = { onerilenTur, durum, tablo, isvicre, herkes, turTamam, BAY_PUAN };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else G.TURNUVA = API;
})(typeof window !== "undefined" ? window : globalThis);
