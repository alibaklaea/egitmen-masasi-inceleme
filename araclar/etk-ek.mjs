// Reversi ve Q-bitz etkinlik konularını üretip veri/etkinlik.js içine ekler (aynı anahtarlar varsa değiştirir).
// Kullanım: node araclar/etk-ek.mjs && node araclar/etkinlik-bol.mjs
// veri/etkinlik.js yeniden üretilirse (bu iki anahtar silinir) bu betiği tekrar çalıştırın.
// Tohum sabit: her çalıştırma aynı soruları verir.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const kok = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), "..");
const dosya = join(kok, "veri", "etkinlik.js");
const [bas, ...gov] = readFileSync(dosya, "utf8").split("\n");
const ctx = { window: {} };
vm.runInNewContext(gov.join("\n"), ctx);
const E = ctx.window.ETKINLIK;

// tohumlu rastgele
let tohum = 20261219;
const rnd = () => { tohum = (tohum * 1103515245 + 12345) % 2147483648; return tohum / 2147483648; };
const sec = (L) => L[Math.floor(rnd() * L.length)];
const karistir = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const HARF = "ABCDEFGH";
const ad = (r, c) => HARF[c] + (r + 1);

// ---------------- Reversi ----------------
const YON = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const RAKIP = { S: "B", B: "S" };
const RAD = { S: "Siyah", B: "Beyaz" };
const bas0 = () => { const b = Array.from({ length: 8 }, () => Array(8).fill(".")); b[3][3] = "B"; b[4][4] = "B"; b[3][4] = "S"; b[4][3] = "S"; return b; };
const kopya = (b) => b.map((s) => s.slice());
const icinde = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
function donenler(b, r, c, k) {
  if (b[r][c] !== ".") return [];
  const R = [];
  for (const [dr, dc] of YON) {
    const yol = []; let y = r + dr, x = c + dc;
    while (icinde(y, x) && b[y][x] === RAKIP[k]) { yol.push([y, x]); y += dr; x += dc; }
    if (yol.length && icinde(y, x) && b[y][x] === k) R.push(...yol);
  }
  return R;
}
const yasal = (b, k) => { const L = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const d = donenler(b, r, c, k); if (d.length) L.push({ r, c, d }); } return L; };
function oyna(b, h, k) { const n = kopya(b); n[h.r][h.c] = k; h.d.forEach(([y, x]) => { n[y][x] = k; }); return n; }
const yaz = (b) => b.map((s) => s.join(""));
// rastgele bir konum: baştan n hamle oyna; sıra kimdeyse onu döndür
function konum(n) {
  let b = bas0(), k = "S";
  for (let i = 0; i < n; i++) {
    let L = yasal(b, k);
    if (!L.length) { k = RAKIP[k]; L = yasal(b, k); if (!L.length) return null; }
    // köşeleri biraz az seç ki konumlar çeşitlensin
    b = oyna(b, sec(L), k); k = RAKIP[k];
  }
  if (!yasal(b, k).length) return null;
  return { b, k };
}
const KOSE = [[0, 0], [0, 7], [7, 0], [7, 7]];
const tahta = (b, m) => ({ tur: "r", s: yaz(b), m: m || [] });
const goruldu = new Set();
const yeni = (b, ek) => { const a = yaz(b).join("") + (ek || ""); if (goruldu.has(a)) return false; goruldu.add(a); return true; };
const secenekler = (dogru, min) => { const S = new Set([dogru]); const aday = karistir([dogru - 2, dogru - 1, dogru + 1, dogru + 2, dogru + 3]).filter((x) => x >= min); for (const x of aday) { if (S.size >= 4) break; S.add(x); } return [...S].sort((a, b) => a - b).map(String); };

function reversi() {
  const K = [];
  // r1: yasal hamleler
  const r1 = [];
  while (r1.length < 14) {
    const p = konum(4 + Math.floor(rnd() * 22)); if (!p) continue;
    const L = yasal(p.b, p.k); if (L.length < 2 || L.length > 7 || !yeni(p.b, "r1")) continue;
    const kare = L.map((h) => ad(h.r, h.c)).sort();
    r1.push({ metin: `Sıra ${RAD[p.k]}ta. ${RAD[p.k]} hangi karelere taş koyabilir? Karelere dokun / halka çiz.`, tahta: tahta(p.b), tahtaC: tahta(p.b, L.map((h) => [h.r, h.c, "o"])),
      cevap: `${kare.length} kare: ${kare.join(", ")}.`, do: { kare }, alt: "Cevap: ...................." });
  }
  K.push({ id: "r1", ad: "Nereye oynayabilirsin?", seviye: 1, yonerge: "Taş, rakip taşları kendi taşınla arana alacak biçimde konur. Arada en az bir rakip taş kalmıyorsa o kareye oynanamaz.", sorular: r1 });
  // r2: kaç taş döner
  const r2 = [];
  while (r2.length < 14) {
    const p = konum(6 + Math.floor(rnd() * 26)); if (!p) continue;
    const L = yasal(p.b, p.k).filter((h) => h.d.length >= (r2.length < 5 ? 1 : 2)); if (!L.length) continue;
    const h = sec(L); if (!yeni(p.b, "r2" + h.r + h.c)) continue;
    const n = h.d.length, S = secenekler(n, 1);
    r2.push({ metin: `Sıra ${RAD[p.k]}ta. ${RAD[p.k]} ★ olan kareye (${ad(h.r, h.c)}) oynarsa kaç ${RAD[RAKIP[p.k]].toLocaleLowerCase("tr")} taş döner?`, tahta: tahta(p.b, [[h.r, h.c, "*"]]), tahtaC: tahta(p.b, [[h.r, h.c, "*"], ...h.d.map(([y, x]) => [y, x, "o"])]),
      cevap: `${n} taş döner: ${h.d.map(([y, x]) => ad(y, x)).sort().join(", ")}.`, do: { alanlar: [{ ad: "Dönen taş", secenek: S, dogru: String(n) }] }, alt: "Dönen taş: " + S.join("  /  ") });
  }
  K.push({ id: "r2", ad: "Kaç taş döner?", seviye: 1, yonerge: "Yeni taşın yatay, dikey ve çapraz bütün yönlerine bak. Her yönde, yeni taşla senin başka bir taşın arasında kalan bütün rakip taşlar döner.", sorular: r2 });
  // r3: hangi taşlar döner (en az iki yönde)
  const r3 = [];
  while (r3.length < 14) {
    const p = konum(8 + Math.floor(rnd() * 26)); if (!p) continue;
    const L = yasal(p.b, p.k).filter((h) => {
      const yonSay = YON.filter(([dr, dc]) => h.d.some(([y, x]) => y === h.r + dr && x === h.c + dc)).length;
      return yonSay >= 2;
    });
    if (!L.length) continue;
    const h = sec(L); if (!yeni(p.b, "r3" + h.r + h.c)) continue;
    const kare = h.d.map(([y, x]) => ad(y, x)).sort();
    r3.push({ metin: `Sıra ${RAD[p.k]}ta. ${RAD[p.k]} ★ olan kareye (${ad(h.r, h.c)}) oynuyor. Hangi taşlar döner? Dönen taşlara dokun / halka çiz.`, tahta: tahta(p.b, [[h.r, h.c, "*"]]), tahtaC: tahta(p.b, [[h.r, h.c, "*"], ...h.d.map(([y, x]) => [y, x, "o"])]),
      cevap: `${kare.length} taş: ${kare.join(", ")}.`, do: { kare }, alt: "Cevap: ...................." });
  }
  K.push({ id: "r3", ad: "Hangi taşlar döner?", seviye: 2, yonerge: "Bir hamle birden çok yönde taş çevirebilir. Sekiz yönü tek tek dene: her yönde arada kalan rakip taşları bul.", sorular: r3 });
  // r4: köşeyi rakibe verme
  const r4 = []; let evet = 0, hayir = 0;
  while (r4.length < 14) {
    const p = konum(10 + Math.floor(rnd() * 26)); if (!p) continue;
    const L = yasal(p.b, p.k).filter((h) => !KOSE.some(([y, x]) => y === h.r && x === h.c)); if (L.length < 2) continue;
    const h = sec(L), sonra = oyna(p.b, h, p.k), rk = RAKIP[p.k];
    const koseler = yasal(sonra, rk).filter((x) => KOSE.some(([y, c]) => y === x.r && c === x.c));
    const cv = koseler.length ? "Evet" : "Hayır";
    if (cv === "Evet" ? evet >= 7 : hayir >= 7) continue;
    if (!yeni(p.b, "r4" + h.r + h.c)) continue;
    cv === "Evet" ? evet++ : hayir++;
    r4.push({ metin: `Sıra ${RAD[p.k]}ta. ${RAD[p.k]} ★ olan kareye (${ad(h.r, h.c)}) oynarsa, ${RAD[rk]} bir sonraki hamlede bir köşeye taş koyabilir mi?`, tahta: tahta(p.b, [[h.r, h.c, "*"]]), tahtaC: tahta(sonra, koseler.map((x) => [x.r, x.c, "o"])),
      cevap: koseler.length ? `Evet: ${RAD[rk]} ${koseler.map((x) => ad(x.r, x.c)).join(", ")} köşesine oynayabilir. Bu hamle köşeyi rakibe verir.` : `Hayır: hamleden sonra ${RAD[rk]} hiçbir köşeye oynayamaz.`,
      do: { alanlar: [{ ad: "Köşe", secenek: ["Evet", "Hayır"], dogru: cv }] }, alt: "Köşe: Evet  /  Hayır" });
  }
  K.push({ id: "r4", ad: "Köşeyi rakibe verme", seviye: 2, yonerge: "Köşedeki taş bir daha dönmez. Hamleni yapmadan önce, hamlenden sonra rakibin bir köşeye oynayıp oynayamayacağına bak.", sorular: r4 });
  // r5: oyun sonu sayımı
  const r5 = [];
  while (r5.length < 12) {
    let b = bas0(), k = "S";
    for (;;) { let L = yasal(b, k); if (!L.length) { k = RAKIP[k]; L = yasal(b, k); if (!L.length) break; } b = oyna(b, sec(L), k); k = RAKIP[k]; }
    const s = b.flat().filter((x) => x === "S").length, w = b.flat().filter((x) => x === "B").length;
    if (s === w || !yeni(b, "r5")) continue;
    const kaz = s > w ? "Siyah" : "Beyaz", fark = Math.abs(s - w), S = secenekler(fark, 1);
    r5.push({ metin: "İki oyuncu da oynayamıyor, oyun bitti. Taşları say: kim kazandı, kaç taş farkla?", tahta: tahta(b), tahtaC: tahta(b),
      cevap: `Siyah ${s}, Beyaz ${w}: ${kaz} ${fark} taş farkla kazandı.`, do: { alanlar: [{ ad: "Kazanan", secenek: ["Siyah", "Beyaz"], dogru: kaz }, { ad: "Fark", secenek: S, dogru: String(fark) }] }, alt: "Kazanan: Siyah  /  Beyaz   Fark: " + S.join("  /  ") });
  }
  K.push({ id: "r5", ad: "Oyun sonu sayımı", seviye: 1, yonerge: "İki oyuncu da oynayamayınca oyun biter. Taşlar sayılır; çok taşı olan kazanır. Taşları satır satır say, karıştırmamak için her satırın sayısını yaz.", sorular: r5 });
  return K;
}

// ---------------- Q-bitz ----------------
// desen: 4 satır; "." boş, "#" dolu, "1" ◣, "2" ◤, "3" ◥, "4" ◢ (Motif çizicisinin karakterleri)
const ROT = { ".": ".", "#": "#", 1: "2", 2: "3", 3: "4", 4: "1" };
const AYNA = { ".": ".", "#": "#", 1: "4", 4: "1", 2: "3", 3: "2" };
const AYNA_D = { ".": ".", "#": "#", 1: "2", 2: "1", 3: "4", 4: "3" };
const dondur = (s) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => ROT[s[3 - c][r]]).join("")); // saat yönünde 90°
const aynala = (s) => s.map((sat) => [...sat].reverse().map((ch) => AYNA[ch]).join("")); // sağ-sol
const aynalaD = (s) => s.slice().reverse().map((sat) => [...sat].map((ch) => AYNA_D[ch]).join("")); // üst-alt
const anahtar = (s) => s.join("|");
function desen() {
  for (;;) {
    const s = [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => { const x = rnd(); return x < 0.28 ? "." : x < 0.56 ? "#" : String(1 + Math.floor(rnd() * 4)); }).join(""));
    const D = [s, dondur(s), dondur(dondur(s)), dondur(dondur(dondur(s))), aynala(s), aynalaD(s)].map(anahtar);
    if (new Set(D).size === 6 && !goruldu.has(anahtar(s))) { goruldu.add(anahtar(s)); return s; }
  }
}
const mos = (kart, L) => ({ tur: "mos", qb: true, kart, sec: L });
function cokSecmeli(kart, dogru, yanlislar, metin, cevapAciklama) {
  const L = karistir([dogru, ...yanlislar]), h = "ABCD"[L.indexOf(dogru)];
  return { metin, tahta: mos(kart, L), cevap: `${h}. ${cevapAciklama}`, do: { alanlar: [{ ad: "Seçenek", secenek: ["A", "B", "C", "D"], dogru: h }] }, alt: "Seçenek: A  /  B  /  C  /  D" };
}
function qbitz() {
  const K = [];
  const q1 = [];
  for (let i = 0; i < 14; i++) { const s = desen(), r = dondur(s);
    q1.push(cokSecmeli(s, s, [r, dondur(r), aynala(s)], "Kartı küplerle kurdular. Hangi tepsi kartla tamamen aynı?", "Ötekiler kartın döndürülmüş ya da aynalanmış hâli.")); }
  K.push({ id: "q1", ad: "Kartla aynı deseni bul", seviye: 1, yonerge: "Deseni kartla aynı yönde kur: kart döndürülmez. Her kareyi karttaki yerine bakarak karşılaştır; tek bir üçgenin yönü bile farklıysa desen yanlıştır.", sorular: q1 });
  const q2 = [];
  for (let i = 0; i < 14; i++) { const s = desen(), r = dondur(s);
    q2.push(cokSecmeli(s, r, [dondur(dondur(r)), aynala(s), dondur(dondur(s))], "Kart saat yönünde çeyrek tur (90°) döndürülürse hangi desen görünür?", "Kartın üst satırı, döndürünce sağ sütun olur.")); }
  K.push({ id: "q2", ad: "Döndürülmüş desen", seviye: 2, yonerge: "Saat yönünde çeyrek tur dönünce kartın üst satırı sağ sütuna, sol sütunu üst satıra gelir. Üçgenler de dönerken yön değiştirir.", sorular: q2 });
  const q3 = [];
  for (let i = 0; i < 14; i++) { const s = desen(), a = aynala(s);
    q3.push(cokSecmeli(s, a, [aynalaD(s), dondur(dondur(s)), dondur(s)], "Kartın yanına dik bir ayna koyduk. Aynada kartın sağı ile solu yer değiştirir. Aynadaki desen hangisi?", "Her satır tersten okunur; sağa bakan üçgenler sola bakar.")); }
  K.push({ id: "q3", ad: "Ayna görüntüsü", seviye: 2, yonerge: "Dik aynada üst ve alt yerinde kalır, sağ ile sol yer değiştirir. Her satırı tersten oku; üçgenlerin yönünü de çevir.", sorular: q3 });
  const q4 = [];
  for (let i = 0; i < 14; i++) { const s = desen(), d = s.join("").split("#").length - 1, u = s.join("").replace(/[.#]/g, "").length;
    const tr = i % 2 === 0, n = tr ? d : u, S = secenekler(n, 0);
    q4.push({ metin: tr ? "Bu kartı kurarken kaç küpün tamamen dolu yüzü üste gelir?" : "Bu kartı kurarken kaç küpün yarısı dolu (üçgenli) yüzü üste gelir?", tahta: { tur: "mo", kart: true, qb: true, s },
      cevap: `${n} küp. (Dolu: ${d}, üçgenli: ${u}, boş: ${16 - d - u}.)`, do: { alanlar: [{ ad: "Küp sayısı", secenek: S, dogru: String(n) }] }, alt: "Küp sayısı: " + S.join("  /  ") });
  }
  K.push({ id: "q4", ad: "Deseni satır satır oku", seviye: 1, yonerge: "Kartı satır satır oku: her satırda 4 kare var. Önce dolu kareleri, sonra üçgenli kareleri say. Toplam her zaman 16 eder.", sorular: q4 });
  return K;
}

E["Reversi"] = reversi();
E["Q-bitz"] = qbitz();
writeFileSync(dosya, bas + "\n" + "window.ETKINLIK = " + JSON.stringify(E) + ";\n");
console.log("Reversi", E.Reversi.map((k) => k.id + ":" + k.sorular.length).join(" "), "| Q-bitz", E["Q-bitz"].map((k) => k.id + ":" + k.sorular.length).join(" "));
