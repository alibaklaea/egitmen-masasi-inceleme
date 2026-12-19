// Reversi, Q-bitz, Mastermind, Qwirkle ve Six etkinlik konularını kurallardan üretip veri/etkinlik.js içine ekler (aynı anahtarlar varsa değiştirir).
// Kullanım: node araclar/etk-ek.mjs && node araclar/etkinlik-bol.mjs
// veri/etkinlik.js yeniden üretilirse (bu anahtarlar silinir) bu betiği tekrar çalıştırın.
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
const yeni = (b, ek) => { const a = b.map((x) => (Array.isArray(x) ? x.join(",") : String(x))).join("|") + (ek || ""); if (goruldu.has(a)) return false; goruldu.add(a); return true; };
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

// ---------------- Mastermind (5 yer, 8 renk; şifre ve tahminlerde renk tekrarı yok) ----------------
const MM_AD = ["mavi", "yeşil", "sarı", "turuncu", "mor", "pembe", "kahverengi", "lacivert"];
const kod = () => karistir([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 5);
const ipucu = (sifre, t) => { const k = t.filter((c, i) => sifre[i] === c).length, ortak = t.filter((c) => sifre.includes(c)).length; return { k, b: ortak - k }; };
const ayni = (a, b) => a.k === b.k && a.b === b.b;
const kodYaz = (c) => c.map((x) => MM_AD[x]).join(", ");
function mastermind() {
  const K = [];
  const m1 = [];
  while (m1.length < 14) { const s = kod(), t = kod(), ip = ipucu(s, t); if (ip.k + ip.b < 1 || ip.k === 5 || !yeni([s], "m1" + t)) continue;
    const aralik = (v, enc) => { const bas = Math.max(0, Math.min(v - 1, enc - 3)); return [0, 1, 2, 3].map((i) => bas + i).filter((x) => x <= enc).map(String); };
    const kSec = aralik(ip.k, 4), bSec = aralik(ip.b, 5 - ip.k);
    m1.push({ metin: "Şifreyi kuran sensin. Tahmin için kaç kırmızı, kaç beyaz ipucu piyonu koyarsın?", tahta: { tur: "mm", sifre: s, satir: [{ t }] }, tahtaC: { tur: "mm", sifre: s, satir: [{ t, ...ip }] },
      cevap: `${ip.k} kırmızı, ${ip.b} beyaz. Kırmızı: renk de yer de doğru; beyaz: renk şifrede var ama yeri yanlış.`, do: { alanlar: [{ ad: "Kırmızı", secenek: kSec, dogru: String(ip.k) }, { ad: "Beyaz", secenek: bSec, dogru: String(ip.b) }] },
      alt: "Kırmızı: " + kSec.join("  /  ") + "   Beyaz: " + bSec.join("  /  ") }); }
  K.push({ id: "m1", ad: "İpucunu ver", seviye: 1, yonerge: "Tahmindeki her renge bak. Renk ve yeri şifreyle aynıysa kırmızı, renk şifrede var ama yeri farklıysa beyaz piyon konur. Şifrede olmayan renk için piyon konmaz.", sorular: m1 });
  const sorgu = (adet, id, seviye) => { const L = [];
    while (L.length < 14) { const s = kod(), S = Array.from({ length: adet }, () => { const t = kod(); return { t, ...ipucu(s, t) }; });
      if (S.some((x) => x.k === 5) || !yeni([s], id + JSON.stringify(S))) continue;
      const uyar = (c) => S.every((x) => ayni(ipucu(c, x.t), x));
      const yan = []; for (let d = 0; d < 400 && yan.length < 3; d++) { const c = kod(); if (!uyar(c) && !yan.some((y) => y.join() === c.join())) yan.push(c); }
      if (yan.length < 3) continue;
      const sec = karistir([s, ...yan]), h = "ABCD"[sec.indexOf(s)];
      L.push({ metin: adet === 1 ? "Şifre gizli. Bu tahmine bu ipucu verildi. Seçeneklerden hangisi şifre olabilir?" : `Şifre gizli. ${adet} tahmin ve ipuçları tabloda. Seçeneklerden hangisi bütün ipuçlarına uyar?`,
        tahta: { tur: "mm", sifre: null, satir: S, sec }, tahtaC: { tur: "mm", sifre: s, satir: S, sec },
        cevap: `${h}: ${kodYaz(s)}. Ötekiler en az bir ipucuyla çelişir: o şifre olsaydı ipucu farklı çıkardı.`, do: { alanlar: [{ ad: "Şifre", secenek: ["A", "B", "C", "D"], dogru: h }] }, alt: "Şifre: A  /  B  /  C  /  D" }); }
    return L; };
  K.push({ id: "m2", ad: "Hangi şifre olabilir?", seviye: 2, yonerge: "Her seçeneği şifreymiş gibi düşün ve tahmine vereceğin ipucunu hesapla. İpucu tablodakiyle aynıysa o seçenek olabilir.", sorular: sorgu(1, "m2") });
  K.push({ id: "m3", ad: "Bütün ipuçlarına uyan şifre", seviye: 3, yonerge: "Bir seçenek, bütün tahminlerin ipuçlarını tutturuyorsa şifre olabilir. Tek bir ipucu bile tutmazsa o seçeneği ele.", sorular: sorgu(3, "m3") });
  return K;
}

// ---------------- Qwirkle (6 renk × 6 şekil; dizi: aynı renk farklı şekil ya da aynı şekil farklı renk, en çok 6) ----------------
const QW_R = ["kırmızı", "turuncu", "sarı", "yeşil", "mavi", "mor"];
const QW_S = ["daire", "kare", "baklava", "yıldız", "yonca", "çarpı yıldız"];
const QN = [9, 9];
const tasAd = ([r, s]) => `${QW_R[r]} ${QW_S[s]}`;
function qwDizi(B, r, c, dr, dc) { const L = [[r, c]]; for (const y of [1, -1]) { let i = r + y * dr, j = c + y * dc; while (B[i] && B[i][j]) { L.push([i, j]); i += y * dr; j += y * dc; } } return L; }
function qwGecerli(L, B) { if (L.length < 2) return true; if (L.length > 6) return false; const T = L.map(([i, j]) => B[i][j]);
  const ayniR = T.every((x) => x[0] === T[0][0]), ayniS = T.every((x) => x[1] === T[0][1]);
  if (ayniR && new Set(T.map((x) => x[1])).size === T.length) return true; if (ayniS && new Set(T.map((x) => x[0])).size === T.length) return true; return false; }
const qwBos = () => Array.from({ length: QN[0] }, () => Array(QN[1]).fill(null));
const komsu = (B, r, c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => B[r + a] && B[r + a][c + b]);
function qwDene(B, r, c, t) { // geçerliyse puan, değilse null (neden: ilk bozan dizi)
  if (B[r][c] || !komsu(B, r, c)) return null; B[r][c] = t; let p = 0, ok = true;
  for (const [dr, dc] of [[0, 1], [1, 0]]) { const L = qwDizi(B, r, c, dr, dc); if (!qwGecerli(L, B)) ok = false; else if (L.length >= 2) p += L.length === 6 ? 12 : L.length; }
  B[r][c] = null; return ok ? p : null; }
function qwTabla(n) {
  for (;;) { const B = qwBos(); B[4][4] = [Math.floor(rnd() * 6), Math.floor(rnd() * 6)]; let say = 1, dene = 0;
    while (say < n && dene++ < 400) { const A = qwAday(B); if (!A.length) break; const [r, c] = sec(A); const T = [];
      for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) if (qwDene(B, r, c, [a, b]) !== null) T.push([a, b]);
      if (T.length) { B[r][c] = sec(T); say++; } }
    if (say === n) return B; } }
const qwTaslar = (B) => { const L = []; B.forEach((s, r) => s.forEach((t, c) => { if (t) L.push([r, c, t[0], t[1]]); })); return L; };
const qwAday = (B) => { const L = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!B[r][c] && komsu(B, r, c)) L.push([r, c]); return L; };
function qwirkle() {
  const K = [];
  const w1 = []; let ev = 0, ha = 0;
  while (w1.length < 14) { const B = qwTabla(8 + Math.floor(rnd() * 8)), [r, c] = sec(qwAday(B)), t = [Math.floor(rnd() * 6), Math.floor(rnd() * 6)], p = qwDene(B, r, c, t), cv = p === null ? "Hayır" : "Evet";
    if (cv === "Evet" ? ev >= 7 : ha >= 7) continue; if (!yeni([JSON.stringify(B)], "w1" + r + c + t)) continue; cv === "Evet" ? ev++ : ha++;
    let neden = ""; if (p === null) { B[r][c] = t; const bozuk = [[0, 1], [1, 0]].map(([a, b]) => qwDizi(B, r, c, a, b)).find((L) => !qwGecerli(L, B)); B[r][c] = null;
      neden = bozuk.length > 6 ? "Dizi 6 taştan uzun olur." : "Dizide aynı renk-farklı şekil ya da aynı şekil-farklı renk kuralı bozulur (ya da aynı taş iki kez olur)."; }
    const tb = { tur: "qw", n: QN, tas: qwTaslar(B), el: t, yildiz: [[r, c]] };
    w1.push({ metin: `Elindeki ${tasAd(t)} ★ olan kareye (${ad(r, c)}) konabilir mi?`, tahta: tb, tahtaC: tb, cevap: p === null ? "Hayır. " + neden : `Evet. Bu taş dizilerin kuralına uyar ve ${p} puan getirir.`,
      do: { alanlar: [{ ad: "Konabilir mi?", secenek: ["Evet", "Hayır"], dogru: cv }] }, alt: "Konabilir mi? Evet  /  Hayır" }); }
  K.push({ id: "w1", ad: "Bu taş buraya konur mu?", seviye: 1, yonerge: "Taş en az bir taşa değmeli. Değdiği her dizi ya aynı renkte farklı şekillerden ya da aynı şekilde farklı renklerden oluşmalı; aynı taş bir dizide iki kez olamaz, dizi en çok 6 taş olur.", sorular: w1 });
  const w2 = [];
  while (w2.length < 14) { const B = qwTabla(8 + Math.floor(rnd() * 9)); const S = []; for (const [r, c] of qwAday(B)) for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const p = qwDene(B, r, c, [a, b]); if (p) S.push([r, c, [a, b], p]); }
    const iki = S.filter((x) => { B[x[0]][x[1]] = x[2]; const n = [[0, 1], [1, 0]].filter(([a, b]) => qwDizi(B, x[0], x[1], a, b).length >= 2).length; B[x[0]][x[1]] = null; return n === 2; });
    const x = (w2.length % 2 && iki.length ? sec(iki) : sec(S)); if (!x || !yeni([JSON.stringify(B)], "w2")) continue;
    const [r, c, t, p] = x; B[r][c] = t; const tb = { tur: "qw", n: QN, tas: qwTaslar(B), yeni: [[r, c]] };
    const parca = [[0, 1], [1, 0]].map(([a, b]) => qwDizi(B, r, c, a, b).length).filter((n) => n >= 2);
    const Ssec = secenekler(p, 2);
    w2.push({ metin: `Yeşil çerçeveli ${tasAd(t)} (${ad(r, c)}) yeni konuldu. Bu hamle kaç puan getirir?`, tahta: tb, tahtaC: tb,
      cevap: `${p} puan: ${parca.map((n) => (n === 6 ? "6'lı dizi (Qwirkle) 12" : `${n}'li dizi ${n}`)).join(" + ")}.`, do: { alanlar: [{ ad: "Puan", secenek: Ssec, dogru: String(p) }] }, alt: "Puan: " + Ssec.join("  /  ") }); }
  K.push({ id: "w2", ad: "Kaç puan?", seviye: 2, yonerge: "Yeni taşın değdiği her dizi için dizideki taş sayısı kadar puan alınır; taş iki diziye birden değiyorsa iki dizinin puanı toplanır. 6'lı dizi (Qwirkle) 12 puan.", sorular: w2 });
  const w3 = [];
  while (w3.length < 14) { const B = qwTabla(10 + Math.floor(rnd() * 8)), t = [Math.floor(rnd() * 6), Math.floor(rnd() * 6)];
    const P = qwAday(B).map(([r, c]) => [r, c, qwDene(B, r, c, t)]).filter((x) => x[2]);
    if (P.length < 4) continue; const enc = Math.max(...P.map((x) => x[2])); const best = P.filter((x) => x[2] === enc); if (best.length !== 1) continue;
    const L = karistir([best[0], ...karistir(P.filter((x) => x[2] < enc)).slice(0, 3)]); if (L.length < 4 || !yeni([JSON.stringify(B)], "w3")) continue;
    const h = "ABCD"[L.indexOf(best[0])];
    w3.push({ metin: `Elinde ${tasAd(t)} var. A, B, C, D karelerinin hepsine konabilir. Hangisi en çok puan getirir?`, tahta: { tur: "qw", n: QN, tas: qwTaslar(B), el: t, harf: L.map(([r, c], i) => [r, c, "ABCD"[i]]) },
      tahtaC: { tur: "qw", n: QN, tas: qwTaslar(B), el: t, harf: L.map(([r, c], i) => [r, c, "ABCD"[i]]) },
      cevap: `${h}: ${enc} puan. (${L.map((x, i) => "ABCD"[i] + " " + x[2]).join(", ")})`, do: { alanlar: [{ ad: "Kare", secenek: ["A", "B", "C", "D"], dogru: h }] }, alt: "Kare: A  /  B  /  C  /  D" }); }
  K.push({ id: "w3", ad: "En çok puanlı yer", seviye: 3, yonerge: "Her aday karede taşın değdiği dizileri say ve puanları topla. İki diziye birden değen yer çoğu zaman daha çok puan getirir.", sorular: w3 });
  return K;
}

// ---------------- Six (altıgen taşlar; kazanma: 6'lı düz çizgi ya da 6'lı üçgen; halka soruları yok) ----------------
const HY = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
const rotH = ([q, r]) => [-r, q + r];
const UCGEN0 = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]];
const UCGENLER = (() => { const L = []; let s = UCGEN0; for (let i = 0; i < 6; i++) { L.push(s); s = s.map(rotH); } return L; })();
const CIZGI = [[1, 0], [0, 1], [-1, 1]];
const hk = (q, r) => q + "," + r;
function sixSekil(M, k) { // k renginin oluşturduğu şekil türleri
  const T = new Set();
  for (const key of Object.keys(M)) { if (M[key] !== k) continue; const [q, r] = key.split(",").map(Number);
    for (const [a, b] of CIZGI) if ([0, 1, 2, 3, 4, 5].every((i) => M[hk(q + a * i, r + b * i)] === k)) T.add("Çizgi");
    for (const U of UCGENLER) for (const [oq, or] of U) { const dq = q - oq, dr = r - or; if (U.every(([x, y]) => M[hk(x + dq, y + dr)] === k)) T.add("Üçgen"); } }
  return T; }
function sixHalka(M) { for (const key of Object.keys(M)) { const [q, r] = key.split(",").map(Number); for (const [a, b] of HY) { const cq = q + a, cr = r + b; for (const k of ["S", "K"]) if (HY.every(([x, y]) => M[hk(cq + x, cr + y)] === k)) return true; } } return false; }
const sixBos = (M) => { const S = new Set(); for (const key of Object.keys(M)) { const [q, r] = key.split(",").map(Number); for (const [a, b] of HY) { const n = hk(q + a, r + b); if (!M[n]) S.add(n); } } return [...S].map((x) => x.split(",").map(Number)); };
const sixTas = (M) => Object.entries(M).map(([key, k]) => [...key.split(",").map(Number), k]);
function sixKonum(n) { // rastgele ama şekilli: taşları küçük bir alana, rengini kümeleyerek koy
  for (;;) { const M = { "0,0": "K", "1,0": "S" }; let k = "S", say = 2;
    while (say < n) { const B = sixBos(M); const komsuSay = ([q, r]) => HY.filter(([a, b]) => M[hk(q + a, r + b)] === k).length;
      const agir = B.map((x) => [x, 1 + 3 * komsuSay(x)]); let top = agir.reduce((s, x) => s + x[1], 0) * rnd(); let sec0 = agir[0][0]; for (const [x, w] of agir) { top -= w; if (top <= 0) { sec0 = x; break; } }
      M[hk(...sec0)] = k; say++; if (sixSekil(M, k).size) { delete M[hk(...sec0)]; say--; if (rnd() < 0.05) break; } else k = k === "S" ? "K" : "S"; }
    if (say === n && !sixHalka(M)) return M; } }
const kazanir = (M, k) => sixBos(M).filter(([q, r]) => { M[hk(q, r)] = k; const v = sixSekil(M, k).size > 0 && !sixHalka(M); delete M[hk(q, r)]; return v; });
function six() {
  const K = [];
  const x1 = []; const say = { Çizgi: 0, Üçgen: 0, Yok: 0 };
  while (x1.length < 12) { const M = sixKonum(12 + Math.floor(rnd() * 10)); let cv = "Yok";
    const istek = ["Çizgi", "Üçgen", "Yok"][x1.length % 3];
    if (istek !== "Yok") { const W = sixBos(M).filter(([q, r]) => { M[hk(q, r)] = "S"; const T = sixSekil(M, "S"), ok = T.size === 1 && T.has(istek) && !sixHalka(M); delete M[hk(q, r)]; return ok; });
      if (!W.length) continue; const [q, r] = sec(W); M[hk(q, r)] = "S"; cv = istek; }
    if (!yeni([JSON.stringify(M)], "x1")) continue; say[cv]++;
    x1.push({ metin: "Siyah taşlar kazanan bir şekil oluşturdu mu? Varsa hangisi?", tahta: { tur: "six", tas: sixTas(M) }, tahtaC: { tur: "six", tas: sixTas(M) },
      cevap: cv === "Yok" ? "Yok: siyahın 6'lı düz çizgisi ya da 6'lı üçgeni yok." : `${cv}: siyah 6 taşla ${cv === "Çizgi" ? "düz bir çizgi" : "bir üçgen (3 + 2 + 1)"} oluşturdu.`,
      do: { alanlar: [{ ad: "Şekil", secenek: ["Çizgi", "Üçgen", "Yok"], dogru: cv }] }, alt: "Şekil: Çizgi  /  Üçgen  /  Yok" }); }
  K.push({ id: "x1", ad: "Kazanan şekli tanı", seviye: 1, yonerge: "Six'te 6 taşlık düz çizgi ya da 3 + 2 + 1 dizilen 6 taşlık üçgen kazandırır. Önce her yöndeki düz sıraları, sonra üçgenleri ara.", sorular: x1 });
  const aday = (M, dogru, idS) => { const B = sixBos(M).filter(([q, r]) => !(q === dogru[0] && r === dogru[1])); if (B.length < 3) return null;
    const L = karistir([dogru, ...karistir(B).slice(0, 3)]); return { L, h: "ABCD"[L.indexOf(dogru)], harf: L.map(([q, r], i) => [q, r, "ABCD"[i]]) }; };
  const x2 = [];
  while (x2.length < 12) { const M = sixKonum(14 + Math.floor(rnd() * 10)); const W = kazanir(M, "S"); if (W.length !== 1 || kazanir(M, "K").length) continue; const A = aday(M, W[0]); if (!A || !yeni([JSON.stringify(M)], "x2")) continue;
    M[hk(...W[0])] = "S"; const tur = [...sixSekil(M, "S")][0]; delete M[hk(...W[0])];
    x2.push({ metin: "Sıra siyahta. Siyah taşını A, B, C ya da D yerlerinden birine koyacak. Hangisi hemen kazandırır?", tahta: { tur: "six", tas: sixTas(M), harf: A.harf }, tahtaC: { tur: "six", tas: sixTas(M), harf: A.harf },
      cevap: `${A.h}: siyah ${tur === "Çizgi" ? "6'lı düz çizgiyi" : "6'lı üçgeni"} tamamlar.`, do: { alanlar: [{ ad: "Yer", secenek: ["A", "B", "C", "D"], dogru: A.h }] }, alt: "Yer: A  /  B  /  C  /  D" }); }
  K.push({ id: "x2", ad: "Kazandıran hamle", seviye: 2, yonerge: "Beş taşlık bir çizgiyi ya da beşi hazır bir üçgeni ara. Eksik tek yer kazandırır.", sorular: x2 });
  const x3 = [];
  while (x3.length < 12) { const M = sixKonum(14 + Math.floor(rnd() * 10)); const W = kazanir(M, "K"); if (W.length !== 1 || kazanir(M, "S").length) continue; const A = aday(M, W[0]); if (!A || !yeni([JSON.stringify(M)], "x3")) continue;
    M[hk(...W[0])] = "K"; const tur = [...sixSekil(M, "K")][0]; delete M[hk(...W[0])];
    x3.push({ metin: "Sıra siyahta. Kırmızı bir sonraki hamlede kazanmaya hazırlanıyor. Siyah taşını nereye koymalı?", tahta: { tur: "six", tas: sixTas(M), harf: A.harf }, tahtaC: { tur: "six", tas: sixTas(M), harf: A.harf },
      cevap: `${A.h}: kırmızı oraya koyarsa ${tur === "Çizgi" ? "6'lı düz çizgiyi" : "6'lı üçgeni"} tamamlar. Siyah o yeri kapatmalı.`, do: { alanlar: [{ ad: "Yer", secenek: ["A", "B", "C", "D"], dogru: A.h }] }, alt: "Yer: A  /  B  /  C  /  D" }); }
  K.push({ id: "x3", ad: "Tehdidi kapat", seviye: 2, yonerge: "Önce rakibin 5 taşlık çizgilerine ve beşi hazır üçgenlerine bak. Rakibin kazanacağı tek yer varsa taşını oraya koy.", sorular: x3 });
  return K;
}

for (const [a, f] of [["Reversi", reversi], ["Q-bitz", qbitz], ["Mastermind", mastermind], ["Qwirkle", qwirkle], ["Six", six]]) {
  const t0 = Date.now(); E[a] = f();
  console.log(a, E[a].map((k) => k.id + ":" + k.sorular.length).join(" "), `(${((Date.now() - t0) / 1000).toFixed(1)} sn)`);
}
writeFileSync(dosya, bas + "\n" + "window.ETKINLIK = " + JSON.stringify(E) + ";\n");
