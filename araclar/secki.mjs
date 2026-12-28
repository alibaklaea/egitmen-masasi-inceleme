// Turnuva oyunlarında her konu (ders) için 2 kaliteli test seçer: test başına 10 soru.
// Tam banka veri/etkinlik-tam.js'te kalır (bir kez oluşturulur); seçki veri/etkinlik.js'e yazılır.
// Ölçütler: aynı konum iki kez yok · soru kalıpları dönüşümlü · cevaplar dengeli · birbirine çok benzeyen tahta yok
//           · 1. test daha az taşlı (kolay), 2. test daha kalabalık (zor) · her test kendi içinde kolaydan zora.
// Turnuva dışı oyunların (Reversi, Q-bitz, Mastermind, Qwirkle, Six) etkinlikleri çıkarılır. Kağıt-kalem (KK:) olduğu gibi kalır.
// Konunun sorular dizisi: önce testler (K.test = [10, 10]), sonra slayt seti (en çok 6, testlerle çakışmaz).
// Kullanım: node araclar/secki.mjs   (sonra node araclar/etkinlik-bol.mjs)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const kok = join(dirname(fileURLToPath(import.meta.url)), "..");
const tam = join(kok, "veri", "etkinlik-tam.js"), hedef = join(kok, "veri", "etkinlik.js");
if (!existsSync(tam)) writeFileSync(tam, readFileSync(hedef, "utf8"));
const ctx = { window: {} };
vm.runInNewContext(readFileSync(tam, "utf8"), ctx);
const E = ctx.window.ETKINLIK;

export const TURNUVA = ["Küre", "Mangala", "Pentago", "Equilibrio", "Motif", "Kulami", "Abluka"];
export const TEST = 10, TEST_SAYI = 2, SLAYT = 6;

const kalip = (q) => q.metin.replace(/[A-G][1-9]\b|\d+/g, "#").replace(/\b(mor|turuncu|siyah|beyaz|kırmızı|sarı|mavi|yeşil)\b/gi, "~").trim();
const cevapIz = (q) => (q.do && q.do.alanlar ? q.do.alanlar.map((a) => a.dogru).join("|") : q.do && q.do.kare ? "kare" + q.do.kare.length : String(q.cevap).replace(/[A-G][1-9]/g, "#").slice(0, 30));
const izgara = (t) => (t && Array.isArray(t.s) ? t.s.join("") : t && t.b ? t.b.join(",") : t && t.dizi ? JSON.stringify(t.dizi) : t ? JSON.stringify(t) : "");
function karmasa(q) { // kolay-zor ölçüsü: tahtadaki taş/parça sayısı (+ ikinci tahta, uzun metin)
  const t = q.tahta; let n = 0;
  if (t && Array.isArray(t.s)) n = t.s.join("").replace(/[.\s]/g, "").length;
  else if (t && t.b) n = t.b.reduce((a, b) => a + b, 0) / 4;
  else if (t && t.dizi) n = t.dizi.flat().length;
  else if (t) n = JSON.stringify(t).length / 40;
  return n + (q.tahta2 ? 6 : 0) + q.metin.length / 60;
}
function benzer(a, b) { // iki tahta aynı boyutta ızgaraysa farklı hücre oranı
  const x = izgara(a.tahta), y = izgara(b.tahta); if (!x || x.length !== y.length || !Array.isArray(a.tahta.s)) return x === y ? 1 : 0;
  let f = 0; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) f++; return 1 - f / x.length;
}

export function sec(sorular, n) {
  const gor = new Set(), aday = [];
  for (const q of sorular) { const k = q.metin + "§" + izgara(q.tahta) + "§" + q.cevap; if (!gor.has(k)) { gor.add(k); aday.push(q); } }
  if (aday.length <= n) return aday;
  const kSay = {}, cSay = {}, S = [];
  const kaliplar = new Set(aday.map(kalip)).size, cevaplar = new Set(aday.map(cevapIz)).size;
  // karmaşıklık yelpazesi: seçilenler kolaydan zora dağılsın diye hedef dilim
  const sirali = aday.slice().sort((a, b) => karmasa(a) - karmasa(b)), sira = new Map(sirali.map((q, i) => [q, i / Math.max(1, sirali.length - 1)]));
  while (S.length < n) {
    const hedefDilim = S.length / Math.max(1, n - 1);
    let en = null, enP = Infinity;
    for (const q of aday) {
      if (S.includes(q)) continue;
      const k = kalip(q), c = cevapIz(q);
      const p = (kSay[k] || 0) * (kaliplar > 1 ? 3 : 0) + (cSay[c] || 0) * (cevaplar > 1 ? 2 : 0)
        + Math.max(0, ...S.map((s) => benzer(s, q))) * 4 + Math.abs(sira.get(q) - hedefDilim) * 2 + (q.tahta ? 0 : 1.5);
      if (p < enP) { enP = p; en = q; }
    }
    S.push(en); kSay[kalip(en)] = (kSay[kalip(en)] || 0) + 1; cSay[cevapIz(en)] = (cSay[cevapIz(en)] || 0) + 1;
  }
  return S;
}

const cikti = {}, rapor = [];
for (const [anahtar, konular] of Object.entries(E)) {
  if (/^KK:/.test(anahtar)) { cikti[anahtar] = konular; continue; }
  if (!TURNUVA.includes(anahtar)) { rapor.push(`${anahtar}: çıkarıldı (turnuva oyunu değil)`); continue; }
  cikti[anahtar] = konular.map((K) => {
    const toplam = Math.min(TEST * TEST_SAYI, K.sorular.length), S = sec(K.sorular, toplam).sort((a, b) => karmasa(a) - karmasa(b));
    // slayt seti: testlerde olmayan 6 soru (ders anlatımında "Birlikte yapalım" ve slaytlı etkinlik); yoksa boş
    const kalan = K.sorular.filter((q) => !S.includes(q) && !S.some((x) => x.metin === q.metin && izgara(x.tahta) === izgara(q.tahta))), SL = sec(kalan, Math.min(SLAYT, kalan.length)).sort((a, b) => karmasa(a) - karmasa(b));
    const testN = S.length > TEST ? TEST_SAYI : 1, yarim = Math.ceil(S.length / testN);
    // test sınırı: n 20 ise 10+10, daha azsa eşit bölünür (örn. 14 → 7+7)
    rapor.push(`${anahtar} ${K.id} ${K.ad}: ${K.sorular.length} → ${S.length} soru + ${SL.length} slayt, ${testN} test (${testN === 2 ? yarim + "+" + (S.length - yarim) : S.length}), ${new Set(S.map(kalip)).size} kalıp`);
    return { ...K, test: testN === 2 ? [yarim, S.length - yarim] : [S.length], sorular: [...S, ...SL] };
  });
}
writeFileSync(hedef, `// Üretildi: node araclar/secki.mjs (tam banka: veri/etkinlik-tam.js) — elle değiştirme\nwindow.ETKINLIK = ${JSON.stringify(cikti)};\n`);
console.log(rapor.join("\n"));
