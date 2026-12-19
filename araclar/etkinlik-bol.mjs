// veri/etkinlik.js (tek büyük dosya) → veri/etkinlik/ özet + oyun başına parça.
// Site açılışta yalnızca özeti yükler (konu adları, soru sayıları); sorular sayfa açılınca
// ilgili oyunun parçasından gelir (js/plan.js → PLAN.etkYukle).
// Kullanım: etkinlik.js her yeniden üretildikten sonra  node araclar/etkinlik-bol.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const kok = join(dirname(fileURLToPath(import.meta.url)), "..");
const kaynak = join(kok, "veri", "etkinlik.js");
const hedef = join(kok, "veri", "etkinlik");

const ctx = { window: {} };
vm.runInNewContext(readFileSync(kaynak, "utf8"), ctx);
const E = ctx.window.ETKINLIK;
if (!E || typeof E !== "object") throw new Error("veri/etkinlik.js içinde window.ETKINLIK bulunamadı");

const TR = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
const dosyaAdi = (anahtar) => anahtar.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (c) => TR[c]).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

mkdirSync(hedef, { recursive: true });
for (const f of readdirSync(hedef)) if (f.endsWith(".js")) rmSync(join(hedef, f)); // eski parçalar

const ozet = {}, dosyalar = {}, kullanilan = new Set();
for (const [anahtar, konular] of Object.entries(E)) {
  const ad = dosyaAdi(anahtar);
  if (!ad || kullanilan.has(ad)) throw new Error(`dosya adı çakışıyor: ${anahtar} → ${ad}`);
  kullanilan.add(ad); dosyalar[anahtar] = ad;
  // özet: konu bilgisi aynen, sorular boş dizi + n (soru sayısı)
  ozet[anahtar] = konular.map(({ sorular, ...k }) => ({ ...k, n: sorular.length, sorular: [] }));
  const parca = Object.fromEntries(konular.map((k) => [k.id, k.sorular]));
  writeFileSync(join(hedef, ad + ".js"), `// Üretildi: node araclar/etkinlik-bol.mjs — elle değiştirme\nETKINLIK_PARCA(${JSON.stringify(anahtar)}, ${JSON.stringify(parca)});\n`);
}
writeFileSync(join(hedef, "ozet.js"), `// Üretildi: node araclar/etkinlik-bol.mjs — elle değiştirme\nwindow.ETKINLIK = ${JSON.stringify(ozet)};\nwindow.ETKINLIK_DOSYA = ${JSON.stringify(dosyalar)};\n`);
console.log(`${Object.keys(E).length} oyun → veri/etkinlik/ (özet + parçalar)`);
