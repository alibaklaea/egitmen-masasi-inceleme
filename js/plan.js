// Yıllık plan, haftalık etkinlik kâğıtları ve günlük plan motoru (arayüzden bağımsız; Node testinde de çalışır).
(function (G) {
  "use strict";
  const TURNUVA_SIRA = ["kure", "mangala", "pentago", "equilibrio", "motif", "kulami", "abluka"]; // kullanıcının verdiği sıra
  const GUN = 864e5;
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const tarih = (s) => { const [y, m, g] = s.split("-").map(Number); return new Date(y, m - 1, g); };

  // ---------- okul haftaları ----------
  function haftalar(T) {
    const bas = tarih(T.baslangic), bit = tarih(T.bitis), R = [];
    let pzt = new Date(bas); pzt.setDate(pzt.getDate() - ((pzt.getDay() + 6) % 7));
    const tatilMi = (d) => T.tatiller.find((t) => !t.bilgi && !t.yarim && iso(d) >= t.bas && iso(d) <= t.bit);
    for (; pzt <= bit; pzt = new Date(pzt.getTime() + 7 * GUN)) {
      let gun = 0; const notlar = new Set();
      for (let i = 0; i < 5; i++) { const d = new Date(pzt.getTime() + i * GUN); if (d < bas || d > bit) continue; const t = tatilMi(d); if (t) notlar.add(t.ad); else gun++; }
      T.tatiller.filter((t) => t.bilgi && t.bas >= iso(pzt) && t.bas <= iso(new Date(pzt.getTime() + 4 * GUN))).forEach((t) => notlar.add(t.ad));
      if (gun) R.push({ no: R.length + 1, pzt: iso(pzt), cuma: iso(new Date(pzt.getTime() + 4 * GUN)), gun, notlar: [...notlar] });
    }
    // dönem: yarıyıl tatilinden önceki haftalar 1. dönem
    const yy = T.tatiller.find((t) => /Yarıyıl/.test(t.ad));
    R.forEach((h) => { h.donem = yy && h.pzt < yy.bas ? 1 : 2; });
    return R;
  }

  // ---------- yardımcılar ----------
  const oyunBul = (id) => (G.OYUNLAR || []).concat(G.EK_OYUNLAR || []).find((o) => o.id === id);
  const akis = (o) => (G.AKIS && G.AKIS[o.id]) || G.GENEL_AKIS(o);
  // etkinlik anahtarı: katalogdaki etk alanı (yoksa TAZOF adı) → ETKINLIK[anahtar]
  const etkL = (o) => (o && G.ETKINLIK && G.ETKINLIK[o.etk || o.tazof || ""]) || null;
  const etkVar = (id) => !!etkL(oyunBul(id));
  const konuBul = (oyunId, kid) => { const L = etkL(oyunBul(oyunId)); return L && L.find((k) => k.id === kid); };
  // Sorular oyun başına ayrı dosyada (veri/etkinlik/, araclar/etkinlik-bol.mjs üretir). Açılışta yalnızca özet
  // yüklenir: her konunun sorular dizisi boştur, n soru sayısıdır. Sayılar için soruN; sorular için önce etkYukle.
  const soruN = (k) => (k ? k.sorular.length || k.n || 0 : 0);
  const yuklu = {}, yukleniyor = {};
  // sayıyı gerçek veriye eşitle: özet ile parça farklı sürümden gelse bile soruN boş diziye kâğıt çizdirmesin
  G.ETKINLIK_PARCA = (anahtar, parca) => { (G.ETKINLIK[anahtar] || []).forEach((k) => { k.sorular = parca[k.id] || []; k.n = k.sorular.length; }); yuklu[anahtar] = true; };
  const etkAnahtar = (o) => (o && (o.etk || o.tazof)) || "";
  function etkYukle(anahtarlar) { // Promise; zaten yüklü olanları atlar
    const D = G.ETKINLIK_DOSYA || {};
    return Promise.all([...new Set(anahtarlar)].filter((a) => D[a] && !yuklu[a]).map((a) => yukleniyor[a] || (yukleniyor[a] = new Promise((ok, red) => {
      const s = document.createElement("script"); s.src = `veri/etkinlik/${D[a]}.js?v=${(G.URUN && G.URUN.surum) || ""}`; s.async = true;
      s.onload = () => { if (yuklu[a]) ok(); else { delete yukleniyor[a]; s.remove(); red(new Error(a)); } }; s.onerror = () => { delete yukleniyor[a]; s.remove(); red(new Error(a)); };
      document.head.appendChild(s); }))));
  }
  const etkEksik = (anahtarlar) => [...new Set(anahtarlar)].filter((a) => (G.ETKINLIK_DOSYA || {})[a] && !yuklu[a]);

  // ---------- yıllık plan ----------
  // ayar: { secili: [id], model: "ikili"|"tek", saat, dk, mevcut, bicim: "istasyon"|"tek", sinif }
  function yillikPlan(ayar, T) {
    const H = haftalar(T), sec = ayar.secili.map(oyunBul).filter(Boolean);
    const K = (kat) => sec.filter((o) => o.kat === kat);
    const Tn = K("turnuva").sort((a, b) => TURNUVA_SIRA.indexOf(a.id) - TURNUVA_SIRA.indexOf(b.id));
    const S = K("strateji"), Gr = K("grup"), I = K("tek");
    const birim = (o, u, ek) => ({ oyun: o.id, ad: o.ad, kat: o.kat, ...u, ...(ek || {}) });

    // 1) bütün konu dersleri sırayla (bir konu = bir ders saati): turnuva oyunu tanışma + kurallar, strateji oyunu tanışma (+ bir turnuva taktiği)
    const ana = [];
    for (const o of Tn) { const A = akis(o); ana.push(birim(o, A[0], { asama: "Tanışma" }));
      ana.push(A[1] && A[1].tur === "kural" ? birim(o, A[1], { asama: "Kurallar" }) : birim(o, { id: o.id + "-uyg", tur: "uygulama", ad: `${o.ad}: kuralları uygulama ve ilk maçlar`, konular: A[0].konular, ozet: "Öğrendiğimiz kuralları eşleşmeli maçlarda uygulayalım.", adimlar: ["Kuralları hatırla", "Eşleşmeli maç", "Hakem öğrenci gözlem formu", "Değerlendirme"], ipucu: "", soru: "" }, { asama: "Uygulama" })); }
    const tk = Tn.map((o) => ({ o, L: akis(o).filter((u) => u.tur === "taktik") }));
    let tki = 0;
    const sonrakiTaktik = () => { for (let d = 0; d < tk.length; d++) { const x = tk[(tki + d) % tk.length]; if (x.L.length) { tki = (tki + d + 1) % tk.length; return birim(x.o, x.L.shift(), { asama: "Taktik" }); } } return null; };
    const stratTaktik = S.map((o) => ({ o, L: akis(o).filter((u) => u.tur === "taktik") }));
    for (const o of S) { const A = akis(o); ana.push(birim(o, A[0], { asama: "Tanışma" })); if (A[1] && A[1].tur === "kural") ana.push(birim(o, A[1], { asama: "Kurallar" })); const t = sonrakiTaktik(); if (t) ana.push(t); }
    // 2) zorunlu tanışmalar (tek kişilik; tek oyun modelinde grup oyunları) ve kalan bütün taktikler
    const zorunlu = I.map((x) => birim(x, akis(x)[0], { asama: "Tek kişilik" }));
    if (ayar.model === "tek") Gr.forEach((g, i) => zorunlu.splice(Math.min(zorunlu.length, i * 2 + 1), 0, birim(g, akis(g)[0], { asama: "Grup oyunu" })));
    let taktikler = []; for (;;) { const t = sonrakiTaktik() || (() => { const st = stratTaktik.find((x) => x.L.length); return st ? birim(st.o, st.L.shift(), { asama: "Taktik" }) : null; })(); if (!t) break; taktikler.push(t); }
    // 3) kapasite: turnuva/kapanış haftaları dışındaki her hafta 1 konu; 2. saati konuya ayrılan düzende 2 konu
    const ekTaktik = (ayar.model === "tek" && (ayar.saat || 1) >= 2) || (ayar.model === "ikili" && (ayar.saat || 1) >= 3);
    const ozelSay = Tn.length ? 3 : 1, konuHafta = Math.max(0, H.length - ozelSay), kapasite = konuHafta * (ekTaktik ? 2 : 1);
    const ihtiyacBirim = ana.length + zorunlu.length + taktikler.length;
    // 4) sıkıştırma (öğretmen "iki konuyu tek saate" dediyse): sığana kadar konular ikişer birleştirilir
    const birlestir = (a, b) => ({ ...a, id: a.id, ad: `${a.ad} + ${b.ad}`, tur: a.tur === b.tur ? a.tur : a.tur === "taktik" ? b.tur : a.tur, konular: [...(a.konular || []), ...(b.konular || [])],
      adimlar: [...(a.adimlar || []).slice(0, 3).map((x) => `${a.ad}: ${x}`), ...(b.adimlar || []).slice(0, 3).map((x) => `${b.ad}: ${x}`)], ozet: `${a.ozet || ""} ${b.ozet || ""}`.trim(), ipucu: [a.ipucu, b.ipucu].filter(Boolean).join(" · "),
      soru: a.soru || b.soru, asama: "Sıkıştırılmış", sikistirilmis: true, birlesik: [a, b] });
    const sk = ayar.sikistir || "hayir"; let birlesen = 0;
    let tSay = null; // sıkıştırma sırasında taktikler oyun oyun ayrı listelerde: sayaç onları sayar
    const fazla = () => ana.length + zorunlu.length + (tSay ? tSay() : taktikler.length) - kapasite;
    const ciftle = (L, uygun) => { // aynı oyunun ardışık konularını önce, sonra herhangi iki konuyu birleştir (sondan başa: yılın başı sade kalır)
      for (const ayniOyun of [true]) for (let i = L.length - 2; i >= 0 && fazla() > 0; i--) {
        const a = L[i], b = L[i + 1]; if (!a || !b || a.sikistirilmis || b.sikistirilmis || !uygun(a, b)) continue; if (ayniOyun && a.oyun !== b.oyun) continue;
        L.splice(i, 2, birlestir(a, b)); birlesen++; } };
    if (sk !== "hayir" && fazla() > 0) {
      // taktikleri oyun oyun grupla ki aynı oyunun iki taktiği yan yana gelsin
      const sira = []; taktikler.forEach((t) => { if (!sira.includes(t.oyun)) sira.push(t.oyun); });
      const gr = sira.map((id) => taktikler.filter((t) => t.oyun === id)); const ciftli = gr.map((L) => { const K = L.slice(); return K; });
      tSay = () => ciftli.reduce((t, L) => t + L.length, 0);
      // oyunlar arasında dönüşümlü: her turda her oyundan (sondan başa) en çok bir çift birleşir, sığınca durur
      for (let ilerledi = true; ilerledi && fazla() > 0;) { ilerledi = false;
        for (const L of ciftli) { if (fazla() <= 0) break;
          for (let i = L.length - 2; i >= 0; i--) { const a = L[i], b = L[i + 1]; if (a.sikistirilmis || b.sikistirilmis || a.tur !== "taktik" || b.tur !== "taktik") continue; L.splice(i, 2, birlestir(a, b)); birlesen++; ilerledi = true; break; } } }
      tSay = null;
      // yeniden sırala: oyunlar arasında dönüşümlü
      const T2 = []; for (let i = 0; ciftli.some((L) => L.length > i); i++) ciftli.forEach((L) => { if (L[i]) T2.push(L[i]); }); taktikler = T2;
      if (sk === "hepsi" && fazla() > 0) { ciftle(taktikler, (a, b) => a.tur === "taktik" && b.tur === "taktik"); ciftle(ana, () => true); ciftle(zorunlu, () => true); }
    }
    // 5) yerleşim sırası: ana dersler, sonra zorunlu tanışmalar kalan yere eşit aralıkla, aralara taktikler; taşan taktikler sığmayan listesine
    const yer = Math.max(0, kapasite - ana.length), govde = [];
    const zAlan = Math.min(yer, zorunlu.length + taktikler.length), aralik = zorunlu.length ? zAlan / zorunlu.length : 0;
    const zYer = new Set(zorunlu.map((_, i) => Math.floor((i + 0.5) * aralik)));
    let zi = 0, ti = 0;
    for (let i = 0; i < zorunlu.length + taktikler.length; i++) {
      if ((zYer.has(i) || ti >= taktikler.length) && zi < zorunlu.length) govde.push(zorunlu[zi++]); else govde.push(taktikler[ti++]); }
    const sira = ana.concat(govde);
    // 6) haftalara yerleştir: dönem sonu sınıf turnuvası ve yıl sonu şampiyonası ayrılır
    const ozel = {};
    const d1son = H.filter((h) => h.donem === 1).pop(), son = H[H.length - 1], sondan2 = H[H.length - 2];
    if (d1son && Tn.length) ozel[d1son.no] = { tur: "turnuva", ad: "1. dönem sınıf turnuvası", ozet: "Öğrendiğimiz turnuva oyunlarıyla İsviçre sistemi sınıf turnuvası.", oyunlar: Tn.slice(0, 4).map((o) => o.id) };
    if (sondan2 && Tn.length) ozel[sondan2.no] = { tur: "turnuva", ad: "Yıl sonu şampiyonası", ozet: "Bütün turnuva oyunlarında sınıf şampiyonası: TAZOF kurallarıyla, öğrenci hakemlerle.", oyunlar: Tn.map((o) => o.id) };
    if (son) ozel[son.no] = { tur: "kapanis", ad: "Ödül töreni ve serbest oyun", ozet: "Şampiyonların ödülleri, yılın değerlendirmesi, öğrencilerin seçtiği oyunlarla serbest oyun." };
    let ai = 0, tekrarSayac = 0;
    const yerlesen = [];
    const haftaAna = H.map((h) => {
      if (ozel[h.no]) return { a: { ...ozel[h.no], asama: "Turnuva" }, ek: null };
      if (ai < sira.length) { const a = sira[ai++]; yerlesen.push(a); let ek = null;
        if (ekTaktik && ai < sira.length) { const x = sira[ai++]; ek = { ...x, asama: x.sikistirilmis ? "Sıkıştırılmış" : x.tur === "taktik" ? "Ek saat taktiği" : "2. saat konusu" }; yerlesen.push(ek); }
        return { a, ek }; }
      const tt = yerlesen.filter((u) => u.kat === "turnuva" && u.tur === "taktik");
      const u = tt.length ? tt[tekrarSayac++ % tt.length] : yerlesen[tekrarSayac++ % Math.max(1, yerlesen.length)];
      if (!u) return { a: { tur: "serbest", ad: "Serbest oyun ve tekrar", ozet: "Öğrenilen oyunlarla serbest oyun." }, ek: null };
      return { a: { ...u, asama: "Tekrar", ad: u.ad + " (tekrar ve turnuva maçları)", sikistirilmis: false, birlesik: undefined }, ek: null };
    });
    const sigmayan = sira.slice(ai);
    // 7) ikinci oyun (model "ikili"): her hafta bir grup oyunu; önce tanışma, sonra dönüşümlü tekrar
    const gHavuz = Gr.length ? Gr : I.length ? I : S;
    let gi = 0; const gGordu = new Set();
    const plan = H.map((h, i) => {
      const { a, ek } = haftaAna[i]; let ikinci = null;
      if (ayar.model === "ikili" && gHavuz.length && a.tur !== "turnuva" && a.tur !== "kapanis") {
        const g = gHavuz[gi++ % gHavuz.length]; const ilk = !gGordu.has(g.id); gGordu.add(g.id);
        ikinci = birim(g, akis(g)[0], { asama: ilk ? "Tanışma" : "Tekrar", ad: ilk ? `${g.ad} ile tanışma` : `${g.ad}: grup maçları` });
      }
      return { ...h, ana: a, ikinci, ek };
    });
    const saatBilgi = { ihtiyac: ihtiyacBirim + ozelSay, konu: ihtiyacBirim, ozel: ozelSay, kapasite: kapasite + ozelSay, konuYeri: kapasite, hafta: H.length, haftaKonu: ekTaktik ? 2 : 1, birlesen, sikistir: sk };
    kagitDagit(plan, Tn);
    kagitKalemDagit(plan, sec.filter((o) => o.kat === "kagit"), ayar); // her hafta tek kâğıt-kalem sayfası (10 bulmaca)
    return { plan, sigmayan, saat: saatBilgi, ozet: { turnuva: Tn.length, strateji: S.length, grup: Gr.length, tek: I.length, hafta: H.length } };
  }

  // oyun başına kaç konu dersi (= ders saati) gerekir: turnuva ve strateji oyunlarında bütün akış, tek kişilik/grup oyunlarında tanışma
  function oyunSaati(o, ayar) { if (!o) return 0; if (o.kat === "kagit") return 0; if (o.kat === "turnuva") return Math.max(2, akis(o).filter((u) => u.tur === "taktik").length + 2);
    if (o.kat === "strateji") { const A = akis(o); return 1 + (A[1] && A[1].tur === "kural" ? 1 : 0) + A.filter((u) => u.tur === "taktik").length; } if (o.kat === "grup") return ayar && ayar.model === "tek" ? 1 : 0; return 1; }
  function ihtiyac(ayar, T) { const P = yillikPlan({ ...ayar, sikistir: ayar.sikistir || "hayir" }, T); const oyunlar = ayar.secili.map(oyunBul).filter(Boolean).map((o) => ({ id: o.id, ad: o.ad, kat: o.kat, saat: oyunSaati(o, ayar) }));
    return { ...P.saat, eksik: Math.max(0, P.saat.konu - P.saat.konuYeri), sigmayan: P.sigmayan, oyunlar }; }

  // ---------- etkinlik testleri: her konu (taktik dersi) sonrası 2 test × 10 soru ----------
  // Turnuva oyunu haftasında o haftanın konularının testleri; konusu olmayan haftada öğrenilmiş konuların testleri dönüşümlü tekrar.
  const testSay = (k) => (k && Array.isArray(k.test) && k.test.length ? k.test.length : soruN(k) ? Math.min(2, Math.ceil(soruN(k) / 10)) : 0);
  function kagitDagit(plan, Tn) {
    const ogretilen = [], verildi = {}; let tekrarI = 0;
    const testler = (o, kid, tekrar) => { const k = konuBul(o, kid); if (!k) return []; return Array.from({ length: testSay(k) }, (_, t) => ({ oyun: o, konu: kid, ad: k.ad, test: t, testN: testSay(k), tekrar: !!tekrar || !!verildi[o + "/" + kid + "/" + t] })); };
    const ver = (L) => { L.forEach((x) => (verildi[x.oyun + "/" + x.konu + "/" + x.test] = 1)); return L; };
    for (const h of plan) {
      const a = h.ana, K = [];
      const birimler = [a, h.ek].filter(Boolean);
      const anlatilan = birimler.filter((u) => u.kat === "turnuva" && etkVar(u.oyun) && (u.konular || []).some((k) => soruN(konuBul(u.oyun, k))));
      if (anlatilan.length) {
        for (const u of anlatilan) for (const kid of u.konular) if (soruN(konuBul(u.oyun, kid))) { if (!ogretilen.some(([x, y]) => x === u.oyun && y === kid)) ogretilen.push([u.oyun, kid]); K.push(...ver(testler(u.oyun, kid))); }
      } else if (a.tur !== "turnuva" && a.tur !== "kapanis" && ogretilen.length) {
        // etkinliği olmayan oyun haftası: öğrenilmiş konulardan 2 test (son öğrenilenlerden dönüşümlü)
        const son = ogretilen.slice(-8), [o, kid] = son[tekrarI++ % son.length], L = testler(o, kid, true);
        K.push(...L.slice(0, 2));
      } else if (a.tur !== "turnuva" && a.tur !== "kapanis" && !ogretilen.length) {
        const ilk = Tn.find((o) => etkVar(o.id)); if (ilk) { const u = akis(ilk)[0]; const kid = (u.konular || []).find((x) => soruN(konuBul(ilk.id, x))); if (kid) { ogretilen.push([ilk.id, kid]); K.push(...ver(testler(ilk.id, kid))); } }
      }
      h.kagitlar = K.filter(Boolean);
      h.kagitNot = a.kat === "turnuva" && !anlatilan.length && a.tur !== "turnuva" && a.tur !== "kapanis" ? `${(oyunBul(a.oyun) || {}).ad || a.ad} için bu haftanın testi yok; öğrenilen turnuva konularının testleriyle tekrar yapılır.`
        : !anlatilan.length && a.tur !== "turnuva" && a.tur !== "kapanis" && h.kagitlar.length ? "Bu haftanın oyunu için test yok; öğrenilen turnuva oyunu konularının testleriyle tekrar yapılır." : "";
    }
  }

  // ---------- kâğıt-kalem (Oyuncu Beyinler) ----------
  // Kolaydan zora tanıtım sırası; her ders 10 dk ısınma; haftada tek etkinlik kâğıdı (10 bulmaca, ön-arka).
  const KK_SIRA = ["kk-sudoku", "kk-apartmanlar", "kk-yildiz", "kk-karalama", "kk-piramit", "kk-abc", "kk-futoshiki", "kk-patika", "kk-bolgesel", "kk-kendoku", "kk-islem", "kk-cit", "kk-amiral", "kk-pentomino-kk", "kk-colours-kk", "kk-numbers-kk", "kk-metaforms-kk", "kk-kakuro", "kk-carpmaca"];
  const kkDuzey = (sv) => { const n = parseInt(sv, 10); return !n || n <= 4 ? "i" : n <= 6 ? "o56" : "o78"; };
  const KK_SAYFA = 10, KK_EN_COK = 3; // sayfada 10 bulmaca; bir türden yılda en çok 3 sayfa
  const KK_KART = ["kk-colours-kk", "kk-numbers-kk", "kk-metaforms-kk"]; // geniş ipucu kartlı türler: sayfada 2 bulmaca
  const kkSB = (id) => (KK_KART.includes(id) ? 2 : KK_SAYFA); // kartlı türlerde tek A4 = 2 bulmaca
  function kagitKalemDagit(plan, KK, ayar) {
    if (!KK.length) return;
    const sira = KK.filter((o) => !KK_KART.includes(o.id)).sort((a, b) => (KK_SIRA.indexOf(a.id) + 1 || 99) - (KK_SIRA.indexOf(b.id) + 1 || 99));
    const dz = kkDuzey(ayar.sinifSeviye), imlec = {}, ogrenilen = []; let yeniI = 0, haftaSay = 0, tekrarI = 0;
    const konu = (o) => o.id.replace(/^kk-/, "") + "-" + dz;
    const sayfa = (o) => { const K = konuBul(o.id, konu(o)); if (!K) return null; const key = o.id; const i = imlec[key] || 0; imlec[key] = i + kkSB(o.id);
      return { oyun: o.id, konu: konu(o), ad: K.ad, bas: i % soruN(K), tekrar: i + kkSB(o.id) > soruN(K) }; };
    // her tür bütün yılda en çok KK_EN_COK sayfa (28.12 kararı): kotası dolan tür tekrar haftasına gelmez
    const say = {}, kalan = (x) => (say[x.id] || 0) < KK_EN_COK && etkVar(x.id);
    for (const h of plan) {
      h.kk = null; h.kkKagit = [];
      if (h.ana.tur === "turnuva" || h.ana.tur === "kapanis") continue;
      let o = null, yeni = false;
      const tekrarAday = ogrenilen.filter(kalan);
      if (yeniI < sira.length && (haftaSay % 2 === 0 || !tekrarAday.length)) { o = sira[yeniI++]; yeni = true; ogrenilen.push(o); }
      else if (tekrarAday.length) { o = tekrarAday[tekrarI++ % tekrarAday.length]; }
      if (!o || !kalan(o)) continue; // bütün türlerin sayfaları bitti: bu hafta kâğıt-kalem yok
      haftaSay++;
      say[o.id] = (say[o.id] || 0) + 1;
      h.kk = { oyun: o.id, ad: o.ad, yeni, etkinlik: true, kural: o.amac };
      h.kkKagit = [sayfa(o)].filter(Boolean); // tek kâğıt: 10 bulmaca, tek A4
    }
  }

  // ---------- günlük plan ----------
  // Bir haftanın h. ders saati: MEB günlük plan bölümleri (giriş, geliştirme, sonuç, ölçme) + süreler
  function gunlukPlan(hafta, saatNo, ayar) {
    const kk = hafta.kk, dk0 = ayar.dk || 40;
    if (kk && saatNo === 1 && hafta.ana.tur !== "turnuva" && hafta.ana.tur !== "kapanis" && !hafta.ana.sikistirilmis) { // sıkıştırılmış derste ısınma yok: süre iki konuya kalsın
      const isinma = Math.max(5, Math.min(10, Math.round(dk0 * 0.22))), g = gunlukPlanIc(hafta, saatNo, { ...ayar, dk: dk0 - isinma });
      g.bolumler.unshift({ ad: `Kâğıt-kalem ısınması · ${kk.ad}`, dk: isinma, maddeler: kk.yeni
        ? [`Yeni tür: ${kk.ad}. Kural tahtada bir örnekle anlatılır: ${kk.kural}`, "Örnek bulmaca birlikte çözülür; turnuvada çözümün kendisi değil, çözümden çıkan bilgi sorulur (örneğin ? işaretli hücrelerin toplamı).", kk.etkinlik ? "Haftanın kâğıt-kalem etkinlik kâğıdı (10 bulmaca) dağıtılır; bitiremeyen evde sürdürür." : "Bu türün etkinlik sayfası hazırlanıyor; kural ve örnek tahtada çalışılır."]
        : [`Tekrar: ${kk.ad}. İki bulmaca süre tutularak çözülür (turnuva temposu).`, "Cevaplar birlikte kontrol edilir; hızlı bitirenler telefon uygulamasındaki ek bulmacalara geçer."] });
      g.kk = kk; return g;
    }
    return gunlukPlanIc(hafta, saatNo, ayar);
  }
  function gunlukPlanIc(hafta, saatNo, ayar) {
    const dk = ayar.dk || 40, a = hafta.ana, ik = hafta.ikinci;
    const sure = (oranlar) => { const t = oranlar.reduce((x, y) => x + y, 0); const R = oranlar.map((x) => Math.round((x / t) * dk)); R[R.length - 1] += dk - R.reduce((x, y) => x + y, 0); return R; };
    const ek = ayar.saat || 1;
    let odak = a, bolumler;
    const anlat = (u) => (u.adimlar || []).map((x, i) => `${i + 1}. ${x}`);
    const kagit = (L) => L.map((k, i) => `Kâğıt ${k.no || i + 1}: ${oyunBul(k.oyun).ad} · ${k.ad}`);
    const K = (hafta.kagitlar || []).map((k, i) => ({ ...k, no: i + 1 }));
    if (a.tur === "turnuva" || a.tur === "kapanis") {
      const [g, m, s] = sure([1, 7, 1]);
      bolumler = [{ ad: "Giriş", dk: g, maddeler: ["Turnuva kurallarını ve hakem işaretlerini hatırlatma.", "Eşleşme tablosunu tahtada gösterme (İsviçre sistemi)."] },
        { ad: "Geliştirme", dk: m, maddeler: [a.ozet, "Maçlar TAZOF kurallarıyla oynanır; her masada bir öğrenci hakem/gözlemcidir.", "Sonuçlar tahtadaki tabloya işlenir."] },
        { ad: "Sonuç", dk: s, maddeler: ["Puan durumu ve centilmenlik değerlendirmesi.", "Kazanana tebrik, kaybedene 'bir sonraki maçta neyi farklı yaparsın?' sorusu."] }];
      return { odak: a, bolumler, kagitlar: [] };
    }
    if (saatNo === 1 || ek === 1) {
      const [g, an, uy, s] = sure([1, 2.4, 3.6, 1]);
      bolumler = [
        { ad: "Giriş", dk: g, maddeler: [`Dikkat çekme: "${a.soru || "Bu oyunda kazanmanın sırrı ne olabilir?"}"`, a.tur === "taktik" ? "Önceki derste öğrenilen kuralı/taktiği bir örnek konumla hatırlatma." : "Oyun kutusunu ve parçaları gösterme, öğrencilerin tahminlerini alma.", "Dersin hedefini söyleme: " + a.ozet] },
        { ad: "Geliştirme · Anlatım", dk: an, maddeler: [...anlat(a), "Akıllı tahtada 'Ders anlatımı' sunumu; 'Birlikte yapalım' soruları sınıfla çözülür."] },
        { ad: "Geliştirme · Uygulama", dk: uy, maddeler: [ayar.bicim === "istasyon" ? "İstasyon düzeni: ana oyun masalarında konu uygulanır, öteki masalarda öğrenilmiş oyunlar oynanır; süre bitince masalar yer değiştirir." : "Bütün sınıf aynı oyunu eşleşmeli oynar; set yetmezse fazla öğrenciler hakem/gözlemci olur, sonra rol değiştirilir.", a.tur === "taktik" ? "Maç sırasında taktik fırsatı doğunca öğrenci elini kaldırır, öğretmen konumu sınıfa gösterir." : "İlk maçlarda kurallar yüksek sesle söylenerek oynanır."] },
        { ad: "Sonuç", dk: s, maddeler: ["Özetleme: " + (a.ozet || a.ad), K.length ? `Çıkış kartı: ${K[0].ad} kâğıdından 2 soru.` : "Çıkış kartı: bugün öğrendiğin bir kuralı yaz."] }];
      if (ek === 1 && ik) bolumler.splice(3, 0, { ad: "Grup oyunu", dk: 0, maddeler: [`Zaman kalırsa ${ik.ad}.`] });
      if (a.sikistirilmis) bolumler.splice(1, 0, { ad: "Sıkıştırılmış ders", dk: 0, maddeler: [`Bu ders saatinde iki konu işlenir: ${a.birlesik.map((u) => u.ad).join(" ve ")}.`, "Anlatım ve uygulama süreleri iki konuya eşit bölünür; her konudan en önemli 2-3 adım anlatılır, maçlar kısa tutulur.", "İkinci konunun ayrıntılı alıştırması etkinlik kâğıdına ve dokunmatik etkinliğe bırakılır."] });
      return { odak: a, bolumler, kagitlar: ek === 1 ? K.slice(0, 2) : K.slice(0, 1) };
    }
    if (hafta.ek && saatNo === (ik ? 3 : 2)) { const g = gunlukPlanIc({ ...hafta, ana: hafta.ek, ikinci: null, ek: null, kagitlar: (hafta.kagitlar || []).slice(1) }, 1, { ...ayar, saat: 1 }); g.kagitlar = K.slice(1, 3); return g; }
    if (saatNo === 2) {
      if (ik) {
        const [g, gr, e, s] = sure([0.6, 4.4, 3, 0.6]); odak = ik;
        bolumler = [{ ad: "Giriş", dk: g, maddeler: [`${ik.ad}: oyunun amacı — ${(oyunBul(ik.oyun) || {}).amac || ""}`] },
          { ad: "Geliştirme · Grup oyunu", dk: gr, maddeler: [...anlat(ik).slice(0, 4), "Masalar 4 kişilik kurulur; her masada bir 'kural sorumlusu' seçilir.", "Grup oyunlarında sıra bekleme, kaybetmeyi kabul etme ve takım arkadaşını destekleme gözlenir (duygusal zeka)."] },
          { ad: "Etkinlik kâğıtları", dk: e, maddeler: kagit(K.slice(1, 3)) },
          { ad: "Sonuç", dk: s, maddeler: ["Grup oyununda hangi strateji işe yaradı? Paylaşım."] }];
        return { odak, bolumler, kagitlar: K.slice(1, 3) };
      }
      const [g, m, e, s] = sure([0.6, 4.2, 3.4, 0.6]);
      bolumler = [{ ad: "Giriş", dk: g, maddeler: ["Önceki dersin taktiğini bir tahta sorusuyla hatırlatma."] },
        { ad: "Geliştirme · Maçlar", dk: m, maddeler: [`${a.ad}: sınıf içi eşleşmeli maçlar (renk değiştirerek 2 set).`, "Öğretmen masaları gezip taktik anlarını not alır."] },
        { ad: "Etkinlik kâğıtları", dk: e, maddeler: kagit(K.slice(1, 3)) }, { ad: "Sonuç", dk: s, maddeler: ["En iyi hamle seçimi: öğrenciler maçlarındaki en iyi hamleyi anlatır."] }];
      return { odak: a, bolumler, kagitlar: K.slice(1, 3) };
    }
    const [g, e, d, s] = sure([0.5, 4, 3, 0.5]);
    bolumler = [{ ad: "Giriş", dk: g, maddeler: ["Haftanın konusunu bir soruyla açma."] },
      { ad: "Etkinlik kâğıtları", dk: e, maddeler: kagit(K.slice(3)) },
      { ad: "Slaytla etkinlik", dk: d, maddeler: ["Akıllı tahtada haftanın slayt soruları: öğrenciler sırayla gelir, soruyu tek başına çözer, 'Doğru mu?' ile kontrol edilir."] },
      { ad: "Sonuç", dk: s, maddeler: ["Kâğıtların cevap anahtarıyla birlikte kontrolü."] }];
    return { odak: a, bolumler, kagitlar: K.slice(3) };
  }

  // ---------- istasyon / eşleşme düzeni ----------
  function duzen(hafta, ayar, ogrenilen) {
    const n = Math.max(2, ayar.mevcut || 20), a = hafta.ana, o = oyunBul(a.oyun) || {};
    const set = (id) => Math.max(1, (ayar.setler && ayar.setler[id]) || 2);
    if (ayar.bicim !== "istasyon") {
      const ikili = /^2/.test(o.oyuncu || "2") && !/-/.test(o.oyuncu || ""), kisi = ikili ? 2 : 4, masa = Math.min(set(a.oyun), Math.ceil(n / kisi));
      const oynayan = masa * kisi, kalan = Math.max(0, n - oynayan);
      return { tur: "tek", satirlar: [{ masa: `1-${masa}`, oyun: o.ad || a.ad, kisi: oynayan }], not: kalan ? `${kalan} öğrenci için set yetmiyor: bu öğrenciler hakem/gözlemci olur ve her sette rol değiştirilir, ya da öğrenilmiş oyunları oynar.` : "Bütün sınıf aynı oyunu oynar." };
    }
    const masaSay = Math.ceil(n / 4), S = [], kul = new Set();
    if (o.id) { for (let i = 0; i < Math.min(set(o.id), masaSay); i++) S.push({ oyun: o.ad, tur: "Konu masası" }); kul.add(o.id); }
    if (hafta.ikinci) { const g = oyunBul(hafta.ikinci.oyun); if (g && S.length < masaSay) { S.push({ oyun: g.ad, tur: "Grup oyunu" }); kul.add(g.id); } }
    for (const id of ogrenilen) { if (S.length >= masaSay) break; if (kul.has(id)) continue; const x = oyunBul(id); if (x) { S.push({ oyun: x.ad, tur: "Tekrar masası" }); kul.add(id); } }
    while (S.length < masaSay) S.push({ oyun: "Testler / slaytla etkinlik", tur: "Etkinlik masası" });
    const donus = Math.max(5, Math.round((ayar.dk || 40) * 0.45 / 2));
    return { tur: "istasyon", donus, satirlar: S.map((x, i) => ({ masa: i + 1, ...x, kisi: Math.floor(n / masaSay) + (i < n % masaSay ? 1 : 0) })), not: `${n} öğrenci, ${masaSay} masa. Her ${donus} dakikada masalar saat yönünde döner; konu masası öğretmenin yanında olur.` };
  }

  G.PLAN = { testSay, ihtiyac, oyunSaati, KK_SIRA, KK_SAYFA, KK_EN_COK, kkSB, kkDuzey, etkL, haftalar, yillikPlan, gunlukPlan, duzen, oyunBul, akis, konuBul, etkVar, soruN, etkYukle, etkEksik, etkAnahtar, TURNUVA_SIRA, iso, tarih };
})(typeof window !== "undefined" ? window : globalThis);
