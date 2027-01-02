// Akıl ve Zeka Oyunları Masası — arayüz
(function () {
  "use strict";
  // düğmelerdeki geri/ileri oku (küçük ‹ › yazı işareti belirsiz görünüyordu)
  const okSvg = (d) => `<svg class="ok-simge" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const OK_GERI = okSvg("M19 12H5M11 6l-6 6 6 6"), OK_ILERI = okSvg("M5 12h14M13 6l6 6-6 6");
  const $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => [...(k || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // tarayıcı hafızasından oku: bozuk ya da türü beklenmeyen değerde varsayılana dön (uygulama açılmaz hale gelmesin)
  const oku = (k, v) => { try { const ham = localStorage.getItem("ao." + k); if (ham == null) return v; const x = JSON.parse(ham);
    if (v !== undefined && v !== null && (Array.isArray(v) ? !Array.isArray(x) : typeof v === "object" ? (x === null || typeof x !== "object" || Array.isArray(x)) : typeof x !== typeof v)) return v; return x; } catch (e) { return v; } };
  const yaz = (k, v) => { try { localStorage.setItem("ao." + k, JSON.stringify(v)); return true; } catch (e) { bildir("Kaydedilemedi: tarayıcı hafızası dolu olabilir."); return false; } };
  const bildir = (m) => { const b = $("#bildirim"); b.textContent = m; b.classList.add("goster"); clearTimeout(bildir.t); bildir.t = setTimeout(() => b.classList.remove("goster"), 2600); };
  const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const tarihYaz = (s, yil) => { const d = PLAN.tarih(s); return `${d.getDate()} ${AYLAR[d.getMonth()]}${yil ? " " + d.getFullYear() : ""}`; };
  const KAT = window.OYUN_KAT;
  // ---------- lisans / demo ----------
  const L = window.LISANS, U = window.URUN, DEMO = L.DEMO;
  const demo = () => L.demo();
  const kilitli = (no) => demo() && +no > DEMO.hafta;
  const soruSay = () => Object.values(ETKINLIK).flat().reduce((t, k) => t + PLAN.soruN(k), 0).toLocaleString("tr");
  const kilitKart = (ne) => `<div class="kart kilit-kart"><div class="ust-yazi">Tam sürüm</div><h1>🔒 ${esc(ne || "Bu bölüm tam sürümde açılır")}</h1>
    <p>Deneme sürümünde yıllık planın ilk ${DEMO.hafta} haftası, her konunun ilk kâğıdı ve her oyunun ilk ${DEMO.dokunKonu} slaytlı etkinlik konusu açıktır. Tam sürümde bütün haftalar, ${soruSay()} etkinlik sorusu, sınırsız sınıf ve oyun ekleme açılır.</p>
    <div class="dugmeler"><a class="dugme ana" href="#lisans">${L.PLAY ? "Tam sürümü al" : "Açma kodu gir"}</a><a class="dugme" href="#yillik">Yıllık plana dön</a></div></div>`;

  // ---------- veri: ek oyunlar ve ek akışlar (öğretmenin eklediği) ----------
  function ekleriYukle() {
    window.EK_OYUNLAR = oku("ekOyunlar", []);
    const ekA = oku("ekAkis", {}); Object.assign(window.AKIS, ekA);
    const gun = oku("guncelleme", null); // dağıtılan güncelleme paketi
    if (gun && gun.oyunlar) gun.oyunlar.forEach((o) => { const i = OYUNLAR.findIndex((x) => x.id === o.id); if (i >= 0) OYUNLAR[i] = { ...OYUNLAR[i], ...o }; else if (!EK_OYUNLAR.some((x) => x.id === o.id)) EK_OYUNLAR.push(o); });
    if (gun && gun.akis) Object.assign(window.AKIS, gun.akis);
  }
  ekleriYukle();
  const tumOyunlar = () => OYUNLAR.concat(window.EK_OYUNLAR || []);
  const oyun = (id) => tumOyunlar().find((o) => o.id === id);
  const gorseller = (o) => (o.gorseller && o.gorseller.length ? o.gorseller : Array.from({ length: o.gorsel || 0 }, (_, i) => `img/oyun/${o.id}-${i + 1}.jpg`));
  const gorselHTML = (o, sinif) => { const g = gorseller(o); return g.length ? `<img class="${sinif || "oyun-gorsel"}" src="${esc(g[0])}" alt="${esc(o.ad)}" loading="lazy">` : `<div class="gorsel-yok">${esc(o.ad)}<br><small>görsel bekleniyor</small></div>`; };
  const rozetKat = (k) => `<span class="rozet ${k}">${esc((KAT[k] || {}).kisa || k)}</span>`;
  const BILGI = { tam: "Bilgi tam", kismi: "Teyit edilmeli", eksik: "Bilgi eksik" };
  // etkinlik listeleri: önce turnuva oyunları (TAZOF sırası), sonra etkinliği olan öteki oyunlar
  // aynı kâğıt dizisini paylaşan oyunlar (Q-bitz ailesi; kâğıt-kalem sürümü olan kutu oyunları) tek sekmede görünür
  const etkOyunlari = () => { const goruldu = new Set(); return [...new Set(PLAN.TURNUVA_SIRA.concat(tumOyunlar().filter((o) => PLAN.etkL(o) && !(o.kat !== "kagit" && /^KK:/.test(o.etk || ""))).map((o) => o.id)))]
    .filter((id) => { const o = oyun(id); if (!o) return false; const a = PLAN.etkAnahtar(o); if (goruldu.has(a)) return false; goruldu.add(a); return true; }); };

  // ---------- sınıflar ve ayarlar ----------
  const VARSAYILAN_SECIM = ["kure", "mangala", "pentago", "equilibrio", "motif", "kulami", "abluka", "reversi", "qbitz", "qbitz-extreme", "qbitz-junior", "qwirkle", "triangle-game", "skippity", "dizios", "look-look", "iq-puzzler-pro", "iq-fit",
    "kk-sudoku", "kk-apartmanlar", "kk-yildiz", "kk-karalama", "kk-futoshiki", "kk-bolgesel", "kk-kendoku", "kk-islem", "kk-amiral",
    "kk-cit", "kk-abc", "kk-piramit", "kk-patika", "kk-kakuro", "kk-carpmaca", "kk-pentomino-kk"];
  const yeniAyar = () => ({ sinifSeviye: "5", mevcut: 24, saat: 2, dk: 40, bicim: "istasyon", model: "ikili", secili: VARSAYILAN_SECIM.slice(), setler: {} });
  let siniflar = oku("siniflar", []).filter((s) => s && typeof s === "object" && s.id).map((s) => ({ ...s, ad: s.ad || "Sınıfım", ayar: { ...yeniAyar(), ...(s.ayar && typeof s.ayar === "object" ? s.ayar : {}) } }));
  siniflar.forEach((s) => { if (!Array.isArray(s.ayar.secili)) s.ayar.secili = VARSAYILAN_SECIM.slice(); if (!s.ayar.setler || typeof s.ayar.setler !== "object") s.ayar.setler = {}; if (!Array.isArray(s.veliler)) s.veliler = []; });
  let aktif = oku("aktif", ""); if (!siniflar.some((s) => s.id === aktif)) aktif = siniflar[0] && siniflar[0].id;
  const sinif = () => siniflar.find((s) => s.id === aktif) || null;
  const genel = () => oku("genel", { okul: "", ogretmen: "", bildirim: "" });
  function sinifSecCiz() { // Öğretmenler Odası'ndaki gibi hap düğmeler: her sınıf bir düğme
    const el = $("#sinifSec");
    el.innerHTML = siniflar.length ? siniflar.map((s) => `<button type="button" data-sinif="${esc(s.id)}" aria-pressed="${s.id === aktif}">${esc(s.ad)}</button>`).join("") + `<button type="button" class="yeni" data-sinif="+" title="Yeni sınıf">＋</button>` : "";
    el.onclick = (e) => { const b = e.target.closest("[data-sinif]"); if (!b) return; if (b.dataset.sinif === "+") { location.hash = "#kurulum/yeni"; return; } aktif = b.dataset.sinif; yaz("aktif", aktif); planOnbellek = null; yonlendir(); };
  }
  // Bugün şeridi: tarih, tatil, sınıfın bu haftası
  function bugunCiz() {
    const el = $("#bugun"), d = new Date(), bugun = PLAN.iso(d);
    const tatil = (TAKVIM.tatiller || []).find((t) => bugun >= t.bas && bugun <= t.bit);
    let h = `<span class="bugun-tarih"><svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>Bugün: <b>${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}, ${["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"][d.getDay()]}</b></span>${tatil ? `<span class="rozet">${esc(tatil.ad)}</span>` : ""}`;
    const P = plan(), s = sinif();
    if (P && s) { const bg = PLAN.iso(new Date()), bh = ((s.ayar.gunler || []).includes(isoGun(bg)) && P.plan.find((x) => x.pzt <= bg && bg <= gunEkle(x.pzt, 6))) || buHafta(P); h += `<span>${esc(s.ad)} · <a href="#hafta/${bh.no}"><b>${bh.no}. hafta</b> — ${esc(bh.ana.ad)}</a> · ${s.ayar.saat} ders saati</span>${bh.kk ? `<span class="rozet">Kâğıt-kalem: ${esc(bh.kk.ad)}</span>` : ""}`; }
    const B = veliBekleyen(); if (B.length) h += `<a class="rozet veli-uyari" href="#veli">🕗 Veli notu bekliyor: ${B.map((x) => esc(x.ad)).join(", ")}</a>`;
    el.innerHTML = h;
  }
  let planOnbellek = null;
  function plan() {
    const s = sinif(); if (!s) return null;
    const anahtar = JSON.stringify(s.ayar) + (window.EK_OYUNLAR || []).length;
    if (!planOnbellek || planOnbellek.k !== anahtar) planOnbellek = { k: anahtar, p: PLAN.yillikPlan(s.ayar, TAKVIM) };
    return planOnbellek.p;
  }
  function buHafta(P) {
    const bugun = PLAN.iso(new Date());
    return P.plan.find((h) => bugun <= h.cuma) || P.plan[P.plan.length - 1];
  }

  // ---------- video (Ustasından dinle) ----------
  // Usta videoları çekilince true yapın: menü, kartlar, "Video ekle" düğmeleri geri gelir.
  const USTA_VIDEO = false;
  const VAR_ICERIK = (h) => /data-anim|class="video"/.test(h);
  const vKart = (anahtar, ad, ek = "") => { const h = videoHTML(anahtar, ad); if (!USTA_VIDEO && !VAR_ICERIK(h)) return ""; return `<div class="kart"><div class="ust-yazi">${USTA_VIDEO ? "Ustasından dinle" : "Animasyonlu anlatım"}</div>${h}${ek}</div>`; };
  const videolar = () => oku("videolar", {});
  // video adresi: yalnız http(s) ve yerel video dosyası (javascript: gibi adresler reddedilir)
  function videoAdres(anahtar) { const tv = ((window.VIDEOLAR || {}).taktik || {})[anahtar]; if (tv && !videolar()[anahtar]) return tv.mp4; const v = videolar()[anahtar]; if (v) return /^\s*(https?:\/\/|[\w./-]+\.(mp4|webm)$)/i.test(String(v)) ? v : ""; const o = oyun(anahtar); return o && o.video ? `https://youtu.be/${o.video}` : ""; }
  function ytId(u) { const m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : /^[\w-]{11}$/.test(u) ? u : null; }
  // ---------- taktik animasyonu: video eklenene kadar "Ustasından dinle" yerine ----------
  // Kareler: başlık → örnek konum → motorla hesaplanmış çözüm (işaretler belirir) → adımlar → usta ipucu. Video eklenince video gösterilir.
  const akisBirimi = (anahtar) => { for (const [oy, L] of Object.entries(window.AKIS || {})) { const u = (L || []).find((x) => x && x.id === anahtar); if (u) return { oyun: oy, ...u }; } return null; };
  function animSorulari(u, n) { // kâğıtlar baştan, sunum sondan 3 soru kullanır; animasyon aradan alır
    const R = []; (u.konular || []).forEach((kid) => { const K = konuBul(u.oyun, kid); if (K) R.push(...K.sorular.slice(-6, -3).filter((q) => q.tahta)); });
    return R.slice(0, n);
  }
  function taktikAnimHTML(anahtar, baslik) {
    const u = akisBirimi(anahtar), o = u && oyun(u.oyun);
    if (!u || !o || o.kat !== "turnuva") return "";
    const K = [], tahta = (t) => `<div class="an-tahtasi">${CIZIM.tahta(t, "100%", true)}</div>`;
    K.push({ sure: 4, h: `<div class="an-yazi"><div class="an-etiket">${esc(o.ad)} · ${u.tur === "taktik" ? "taktik" : "kural dersi"}</div><h3>${esc(u.ad)}</h3><p>${esc(u.ozet || "")}</p></div>${gorseller(o).length ? `<img class="an-kapak" src="${esc(gorseller(o)[0])}" alt="">` : ""}` });
    animSorulari(u, 2).forEach((q, i) => {
      K.push({ sure: 5, h: `<div class="an-yazi"><div class="an-etiket">Örnek ${i + 1} · düşün</div><p class="an-soru">${esc(q.metin)}</p></div>${tahta(q.tahta)}` });
      K.push({ sure: 6, h: `<div class="an-yazi"><div class="an-etiket">Örnek ${i + 1} · çözüm</div><p class="an-cevap">${esc(q.cevap)}</p></div><div class="an-tahtasi an-coz">${CIZIM.tahta(q.tahtaC || q.tahta, "100%", true)}</div>` });
    });
    if ((u.adimlar || []).length) K.push({ sure: Math.min(14, 3 + u.adimlar.length * 2.2), h: `<div class="an-yazi an-genis"><div class="an-etiket">Adım adım</div><ol class="an-adim">${u.adimlar.map((a, i) => `<li style="animation-delay:${0.4 + i * 1.6}s">${esc(a)}</li>`).join("")}</ol></div>` });
    if (u.ipucu) K.push({ sure: 5, h: `<div class="an-yazi an-genis"><div class="an-etiket">Usta ipucu</div><p class="an-ipucu">${esc(u.ipucu)}</p></div>` });
    return `<div class="anim" data-anim data-k="0" aria-label="${esc(baslik || u.ad)} animasyonlu anlatım">${K.map((k, i) => `<div class="an-kare${i ? "" : " etkin"}" data-sure="${k.sure}">${k.h}</div>`).join("")}
      <div class="an-alt"><button type="button" data-an="geri" aria-label="Önceki">${OK_GERI}</button><button type="button" data-an="dur" aria-label="Durdur">❚❚</button><button type="button" data-an="ileri" aria-label="Sonraki">${OK_ILERI}</button>
      <span class="an-nokta">${K.map((_, i) => `<i${i ? "" : ' class="etkin"'}></i>`).join("")}</span><span class="an-not">Animasyonlu anlatım</span></div></div>`;
  }
  // Kâğıt-kalem "nasıl çözülür?" animasyonu: kural → boş bulmaca → hücreler sırayla dolar → cevap → nereden başlanır
  // Kâğıt-kalem taktikleri (veri/kk_taktikler.js): seviye i < o56 < o78; düzey seçilince o düzeye kadar olanlar
  const KK_SV = { i: 0, o56: 1, o78: 2 }, KK_SV_AD = { i: "İlkokul", o56: "5-6", o78: "7-8" };
  const kkTaktikler = (id, dz) => { const T = (window.KK_TAKTIK || {})[id]; if (!T) return []; const n = dz in KK_SV ? KK_SV[dz] : 2; return T.taktikler.filter((x) => (KK_SV[x.seviye] ?? 0) <= n); };
  const alanAdi = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } };
  function kkTaktikHTML(id) {
    const T = (window.KK_TAKTIK || {})[id]; if (!T) return "";
    const kay = [...new Set(T.taktikler.flatMap((x) => x.kaynak || []))];
    return `<details class="kk-taktik"><summary>💡 Çözüm taktikleri (${T.taktikler.length}) · kolaydan zora</summary><ol>${T.taktikler.map((x) => `<li class="${x.gorsel ? "kk-tg" : ""}"><div><b>${esc(x.ad)}</b> <span class="kk-sv kk-sv-${x.seviye}">${KK_SV_AD[x.seviye] || ""}</span><br>${esc(x.aciklama)}</div>${x.gorsel && window.kkGorsel ? kkGorsel(x.gorsel) : ""}</li>`).join("")}</ol>
      ${T.hata ? `<p><b>Sık yapılan hata:</b> ${esc(T.hata)}</p>` : ""}${T.sure ? `<p><b>Süre ipucu:</b> ${esc(T.sure)}</p>` : ""}
      <p class="kk-kaynak">Kaynaklar (yurt dışı teknik sayfaları, metinler bizim): ${kay.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(alanAdi(u))}</a>`).join(" · ")}</p></details>`;
  }
  const KK_IPUCU = {
    "kk-sudoku": "En dolu satır, sütun ya da bölgeden başla: tek eksik rakam hemen bulunur. Sonra her boş hücre için 'buraya hangi rakamlar gelemez?' diye sor.",
    "kk-apartmanlar": "Kenarda 1 yazıyorsa hemen yanındaki hücre en yüksek apartmandır. En büyük sayı (satır uzunluğu) yazıyorsa o sıra küçükten büyüğe dizilir.",
    "kk-yildiz": "En küçük bölgeden başla: yıldız oraya sıkışır. Bir yıldız koyunca çevresindeki 8 kareyi ve aynı satır, sütun, bölgeyi hemen çarpıla.",
    "kk-karalama": "Sayısı en büyük sıradan başla. Blok ile boşlukların toplamı sıra uzunluğuna eşitse o sıra kesindir; dolu kareleri karala, boşlara nokta koy.",
    "kk-futoshiki": "İşaret zinciri izle: a < b < c ise a en büyük olamaz, c en küçük olamaz. Satırda tek yere sığan rakamı yaz.",
    "kk-bolgesel": "Sudoku gibi çöz ama bölgelerin biçimine dikkat et: bir bölgenin bir satıra taşan kısmı, o satırın başka hücrelerini eler.",
    "kk-kendoku": "Tek hücreli kafesleri hemen yaz. Sonra seçeneği az olan kafeslere bak: örneğin 4×4 tabloda iki hücreli 'x 12' kafesi yalnız 3 ve 4 olabilir.",
    "kk-islem": "Önce çarpma ve bölmeli satırlara bak; işlem önceliği seçenekleri azaltır. Kullandığın rakamları yanına yazıp çiz: her rakam bir kez.",
    "kk-amiral": "Önce 0 yazan sıraları suyla doldur. Verilen gemi parçasının çaprazlarına gemi gelemez. En büyük gemiyi en çok parçası olan sıraya yerleştir.",
    "kk-cit": "0 yazan kutunun dört kenarına da çarpı koy. 3 yazan kutuların kenarlarını çiz. Her noktada çit ya 0 ya 2 çizgiyle buluşur; çatal olmaz.",
    "kk-abc": "Köşedeki ve kenardaki harflerden başla; yolları az olduğu için önce bağlanırlar. Çizgiler kesişemediği için birini çizince ötekinin yolu daralır.",
    "kk-piramit": "Tekrar eden rakamlara dikkat et: aynı rakamdan ikisini seçemezsin. Alttan yukarı da düşünebilirsin; tek yolu kalan basamaktan başla.",
    "kk-patika": "Köşeye sıkışan kutudan başla: iki çıkışı varsa yol oradan kesin geçer. Yol kendini kesmez ve kapalı olmalı; erken kapanan halkaya izin verme.",
    "kk-kakuro": "İki kutulu küçük toplamlardan başla: 3 = 1 + 2, 4 = 1 + 3, 17 = 8 + 9 gibi tek yolu olanlar. Yatay ve dikey toplamın kesiştiği kutuyu bul.",
    "kk-carpmaca": "Sayıyı iki çarpana ayır: 1-8 arasında tek ayrılışı olan satır ya da sütundan başla (örneğin 56 = 7 × 8). Her sırada tam iki sayı olduğunu unutma.",
    "kk-pentomino-kk": "Önce en dar köşeyi doldur: oraya hangi parça sığar? Parçaları döndürüp ters çevirerek dene; her parça bir kez kullanılır.",


  };
  function kkAnimHTML(o) {
    const L = PLAN.etkL(o) || [], K0 = L[0]; if (!K0) return "";
    const S = K0.sorular.filter((q) => q.tahta); const q = S[S.length - 1]; if (!q) return "";
    const tahta = (t) => `<div class="an-tahtasi">${CIZIM.tahta(t, "100%", true)}</div>`, ad = o.ad.replace(" (kâğıt)", "");
    const K = [{ sure: 5, h: `<div class="an-yazi"><div class="an-etiket">${esc(ad)} · nasıl çözülür?</div><h3>Kural</h3><p>${esc(K0.yonerge || "")}</p></div>${tahta(q.tahta)}` },
      { sure: 6, h: `<div class="an-yazi"><div class="an-etiket">Örnek bulmaca · düşün</div><p class="an-soru">${esc(q.metin)}</p></div>${tahta(q.tahta)}` }];
    const C = q.tahtaC, h0 = q.tahta.h, fark = [];
    if (C && C.h && h0 && C.h.length === h0.length) h0.forEach((r, i) => r.forEach((x, j) => { if (C.h[i] && x !== C.h[i][j]) fark.push([i, j]); }));
    if (fark.length >= 3) { const n = 3, P = Math.ceil(fark.length / n);
      for (let a = 1; a <= n; a++) { const ac = fark.slice(0, a * P), h = h0.map((r) => r.slice()); ac.forEach(([i, j]) => { h[i][j] = C.h[i][j]; });
        K.push({ sure: 4, h: `<div class="an-yazi"><div class="an-etiket">Çözüm · adım ${a}/${n}</div><p>${a === n ? "Bütün kutular doldu; kuralı her satırda bir kez daha kontrol et." : a === 1 ? "Kesin olan kutulardan başlanır; her yazılan rakam başka kutuları da belirler." : "Yazılan rakamlar yeni kutuları kesinleştirir."}</p></div>${tahta(a === n ? C : Object.assign({}, q.tahta, { h, mavi: undefined }))}` }); }
    } else if (C) K.push({ sure: 6, h: `<div class="an-yazi"><div class="an-etiket">Çözüm</div><p>Kurala uyan tek yerleşim böyle.</p></div><div class="an-tahtasi an-coz">${CIZIM.tahta(C, "100%", true)}</div>` });
    K.push({ sure: 5, h: `<div class="an-yazi an-genis"><div class="an-etiket">Cevap</div><p class="an-cevap">${esc(q.cevap)}</p></div>` });
    if (KK_IPUCU[o.id]) K.push({ sure: 7, h: `<div class="an-yazi an-genis"><div class="an-etiket">Nereden başlanır?</div><p class="an-ipucu">${esc(KK_IPUCU[o.id])}</p></div>` });
    const TT = kkTaktikler(o.id, "o78"), sec = [...TT.filter((x) => x.seviye === "i").slice(0, 2), ...TT.filter((x) => x.seviye !== "i").slice(0, 1)];
    sec.forEach((x, i) => K.push({ sure: 8, h: `<div class="an-yazi an-genis"><div class="an-etiket">Taktik ${i + 1} · ${KK_SV_AD[x.seviye] || ""}</div><h3>${esc(x.ad)}</h3><p class="an-ipucu">${esc(x.aciklama)}</p></div>${x.gorsel && window.kkGorsel ? `<div class="an-tahtasi">${kkGorsel(x.gorsel)}</div>` : ""}` }));
    return `<div class="anim" data-anim data-k="0" aria-label="${esc(ad)} animasyonlu anlatım">${K.map((k, i) => `<div class="an-kare${i ? "" : " etkin"}" data-sure="${k.sure}">${k.h}</div>`).join("")}
      <div class="an-alt"><button type="button" data-an="geri" aria-label="Önceki">${OK_GERI}</button><button type="button" data-an="dur" aria-label="Durdur">❚❚</button><button type="button" data-an="ileri" aria-label="Sonraki">${OK_ILERI}</button>
      <span class="an-nokta">${K.map((_, i) => `<i${i ? "" : ' class="etkin"'}></i>`).join("")}</span><span class="an-not">Animasyonlu anlatım</span></div></div>`;
  }
  // details açılınca animasyon üretilir (sayfa yükü hafif kalır)
  document.addEventListener("toggle", (e) => { const d = e.target; if (!d.open || !d.dataset || !d.dataset.kkanim || d.dataset.dolu) return; const o = oyun(d.dataset.kkanim); const y = d.querySelector(".kk-anim-ic"); if (!o || !y) return; d.dataset.dolu = "1"; y.innerHTML = '<p class="not">Yükleniyor…</p>';
    PLAN.etkYukle([PLAN.etkAnahtar(o)]).then(() => { y.innerHTML = kkAnimHTML(o) || '<p class="not">Anlatım hazırlanamadı.</p>'; const a = y.querySelector("[data-anim]"); if (a) a.dataset.t = Date.now(); }, () => { delete d.dataset.dolu; y.innerHTML = '<p class="not">Bulmacalar yüklenemedi; bağlantıyı denetleyip yeniden açın.</p>'; }); }, true);
  // bütün sayfalardaki animasyonları tek saat ilerletir (sayfa değişince eski öğeler zaten kalkar)
  const animGit = (el, k) => { const L = $$(".an-kare", el); k = (k + L.length) % L.length; el.dataset.k = k; el.dataset.t = Date.now(); L.forEach((x, i) => x.classList.toggle("etkin", i === k)); $$(".an-nokta i", el).forEach((x, i) => x.classList.toggle("etkin", i === k)); };
  setInterval(() => { $$("[data-anim]").forEach((el) => { if (el.dataset.dur === "1" || !el.offsetParent) return; const k = +el.dataset.k || 0, kare = $$(".an-kare", el)[k], sure = (+(kare && kare.dataset.sure) || 4) * 1000;
    if (Date.now() - (+el.dataset.t || 0) >= sure) animGit(el, k + 1); }); }, 250);
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-an]"); if (!b) return; const el = b.closest("[data-anim]"); if (!el) return; const k = +el.dataset.k || 0;
    if (b.dataset.an === "dur") { const d = el.dataset.dur === "1"; el.dataset.dur = d ? "0" : "1"; b.textContent = d ? "❚❚" : "▶"; el.dataset.t = Date.now(); } else animGit(el, k + (b.dataset.an === "ileri" ? 1 : -1)); });
  const ytBag = (id, baslik) => `<a class="yt-bag" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-oynat">▶</span><b>${esc(baslik || "Video")}</b><small>YouTube'da izle ↗</small></a>`;
  function videoHTML(anahtar, baslik) {
    const u = videoAdres(anahtar);
    if (!u) { const anim = taktikAnimHTML(anahtar, baslik); if (anim) return anim; }
    if (!u) return `<div class="video-yok"><div><b>Ustasından dinle</b><br>${esc(baslik || "")}<br><small>Video henüz eklenmedi. <a style="color:#ffd27a" href="#ustasindan/${esc(anahtar)}">Video ekle</a></small></div></div>`;
    const id = ytId(u);
    // YouTube videoları uygulamaya gömülmez: kapak + bağlantı, video YouTube'da açılır
    if (id) return ytBag(id, baslik);
    const kapak = /^video\/seri\/.+\.mp4$/.test(u) ? u.replace(/\.mp4$/, ".jpg") : "";
    return `<div class="video"><video src="${esc(u)}" controls preload="metadata"${kapak ? ` poster="${esc(kapak)}"` : ""}></video></div>`;
  }
  const videoEtiket = (anahtar) => { const v = videolar()[anahtar]; return v ? "Kendi videonuz" : oyun(anahtar) && oyun(anahtar).video ? "TAZOF kural videosu" : ""; };

  // ---------- yönlendirme ----------
  const sayfalar = {};
  let yonTur = 0; // her çizim artırır; geç gelen yükleme eski sayfayı ezmesin
  const buHaftaNo = () => { try { const P = sinif() && plan(); return P ? buHafta(P).no : 0; } catch (e) { return 0; } };
  function yonlendir() {
    document.body.classList.remove("menu-acik", "yazdir");
    const [ad, ...arg] = decodeURIComponent(location.hash.slice(1) || "ana").split("/");
    const kkKonu = (ad === "kagitlar" && /^kk-/.test(arg[0] || "")) || ad === "kk";
    const fav = ad === "oyunlar" && arg[0] === "favori";
    $$(".yan a[data-s]").forEach((a) => a.classList.toggle("secili", (a.dataset.s === "favori" && fav) || (a.dataset.s === ad && !kkKonu && !fav) || (ad === "hafta" && a.dataset.s === (buHaftaNo() === +arg[0] ? "ana" : "haftalar")) || (ad === "oyun" && a.dataset.s === "oyunlar") || (ad === "kagit" && a.dataset.s === "kagitlar") || (ad === "gunluk" && a.dataset.s === "haftalar") || (kkKonu && a.dataset.s === "kagitkalem")));
    const ma = $("#menuAc"); if (ma) ma.setAttribute("aria-expanded", "false"); $("#yanPerde").hidden = true;
    // sol menü: seçili alt bağlantısı olan grup açık ve vurgulu kalır
    $$(".yan .acilir").forEach((d) => { const s = !!d.querySelector(".acilir-liste a.secili"); d.classList.toggle("secili", s); d.open = s; });
    { const sec = $(".yan .acilir-liste a.secili"), yp = $("#yanPanel"); if (sec) requestAnimationFrame(() => sec.closest(".acilir").querySelector(".acilir-liste a:last-child").scrollIntoView({ block: "nearest" })); else if (yp) yp.scrollTop = 0; } // açık grubun bütün öğeleri görünsün
    const g0 = genel(), kul = $("#kullanici"); kul.querySelector(".ad").textContent = g0.ogretmen ? g0.ogretmen + " Hocam" : "Plan ayarları";
    if (ad !== "anlat") { const an = document.getElementById("anlatim"); if (an) an.hidden = true; }
    sinifSecCiz(); bugunCiz(); $("#sahne").onclick = null; $("#sahne").oninput = null; $("#sahne").onchange = null; const lm = $("#lisansMenu span"); if (lm) lm.textContent = demo() ? "Lisans (deneme)" : "Lisans";
    document.documentElement.style.setProperty("--ust-h", $("#ust").offsetHeight + "px");
    const f = sayfalar[ad] || (() => sahne(`<div class="kart" style="max-width:640px"><h1>Sayfa bulunamadı</h1><p>Bu bağlantı eskimiş ya da yanlış yazılmış olabilir.</p><div class="dugmeler"><a class="dugme ana" href="#ana">Bu haftaya git</a><a class="dugme" href="#hosgeldin">Ana sayfa</a></div></div>`));
    if (ad === "ornekplan") { ornekPlan(arg.join("/")); return; } // #ornekplan/<rota>: inceleme rehberi bağlantıları örnek sınıfla açılır
    if (!sinif() && !["turnuva", "gozlem", "gorevler", "kurulum", "oyunlar", "oyun", "ekle", "eksikler", "ustasindan", "kagitlar", "kagitkalem", "turnuvakagit", "dokun", "lisans", "anlat", "veli", "hesap", "yedek", "ders", "videolar"].includes(ad)) {
      // plana bağlı sayfalar sessizce ana sayfaya düşmez: sayfanın adıyla "önce planı kurun" kartı açılır
      const PG = { yillik: ["Yıllık plan", "37 haftalık yıllık plan ve A4 yatay baskı"], ana: ["Bu hafta", "haftanın dersi, istasyon düzeni ve kâğıtlar"], haftalar: ["Günlük planlar", "her ders saatinin günlük planı ve baskısı"],
        hafta: ["Hafta", "haftanın dersi ve günlük planı"], gunluk: ["Günlük plan", "ders saatinin günlük planı"], kk: ["Kâğıt-kalem sayfaları", "haftanın kâğıt-kalem ısınması"], kagit: ["Etkinlik kâğıtları", "haftanın 5 etkinlik kâğıdı"], sunum: ["Ders anlatımı", "akıllı tahta sunumu"] }[ad];
      if (!PG) { $$(".yan a[data-s]").forEach((a) => a.classList.toggle("secili", a.dataset.s === "hosgeldin")); sayfalar.hosgeldin(); return; }
      sahne(`<div class="sayfa-ust"><div><h1>${PG[0]}</h1></div></div><div class="kart plan-gerek"><h2>Önce planınızı oluşturun</h2><p>Bu sayfa (${PG[1]}) sınıfınızın planından hazırlanır. Sınıfınızı, haftalık ders saatinizi ve oyunlarınızı seçin; plan birkaç saniyede hazırlanır.</p>
        <div class="dugmeler"><a class="dugme ana" href="#kurulum/yeni">+ Planımı oluştur</a><a class="dugme" href="#ornekplan">Örnek planla dene</a><a class="dugme" href="#hosgeldin">Ana sayfa</a></div>
        <p class="not" style="margin-top:10px">Örnek plan, varsayılan oyunlarla 5. sınıf, haftada 2 saatlik "Örnek 5-A" sınıfını kurar. Sınıf ayarlarından istediğiniz zaman silebilirsiniz.</p></div>`);
      return;
    }
    const eksik = PLAN.etkEksik(etkGerek(ad, arg)), tur = ++yonTur;
    if (eksik.length) { // soru dosyaları gelince, arada başka çizim olmadıysa aynı sayfayı yeniden çiz
      sahne('<div class="kart yukleniyor" role="status"><p>Etkinlik soruları yükleniyor…</p></div>');
      PLAN.etkYukle(eksik).then(() => { if (tur === yonTur) yonlendir(); },
        () => { if (tur === yonTur) sahne('<div class="uyari">Etkinlik soruları yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.</div>'); });
      return;
    }
    f(...arg); $("#sahne").focus({ preventScroll: true }); window.scrollTo(0, 0);
  }
  // Hangi sayfa hangi oyunların sorularını okur (sorular oyun başına ayrı dosyada; bkz. PLAN.etkYukle)
  const SORUSUZ = ["videolar", "turnuva", "gozlem", "gorevler", "hosgeldin", "kurulum", "yillik", "haftalar", "kagitkalem", "oyunlar", "ekle", "eksikler", "lisans", "yedek", "hesap", "ustasindan", "veli"];
  function etkGerek(ad, arg) {
    const A = (id) => PLAN.etkAnahtar(oyun(id));
    if (SORUSUZ.includes(ad) || (ad === "kagitlar" && !arg[1]) || (ad === "dokun" && !arg[0]) || (ad === "anlat" && !arg[0])) return [];
    if (ad === "kagitlar") return [A(arg[0])];
    if (ad === "turnuvakagit") return PLAN.TURNUVA_SIRA.filter((id) => oyun(id)).map(A);
    if (ad === "dokun" && arg[0] === "k") return [A(arg[1])];
    if (ad === "oyun" || ad === "anlat" || ad === "ders") return [A(arg[0]), arg[0] === "mangala" ? "Mangala" : ""];
    const P = plan(); if (!P) return []; // sınıf yoksa bu sayfalar plan göstermez
    if (HAFTALIK.includes(ad) || (ad === "dokun" && arg[0] === "h")) { // tek haftanın birimleri: o haftanın oyunları yeter
      const no = ad === "ana" ? null : ad === "dokun" ? arg[1] : arg[0], h = P.plan.find((x) => x.no === +no) || buHafta(P);
      return [h.ana, h.ikinci, h.ek, ...(h.kagitlar || []), ...(h.kkKagit || [])].filter((u) => u && u.oyun).map((u) => A(u.oyun));
    }
    return planOyunlari(P); // bilinmeyen plan sayfası: güvenli taraf, sınıfın bütün oyunları
  }
  const HAFTALIK = ["ana", "hafta", "gunluk", "kk", "kagit", "sunum"];
  const planOyunlari = (P) => [...new Set(P.plan.flatMap((h) => [h.ana, h.ikinci, h.ek, ...(h.kagitlar || []), ...(h.kkKagit || [])]).filter((u) => u && u.oyun).map((u) => PLAN.etkAnahtar(oyun(u.oyun))))];
  window.addEventListener("hashchange", yonlendir);
  const sahne = (h) => { $("#sahne").innerHTML = h; };

  // ---------- hoş geldin ----------
  // Ana sayfa (18.12.2026 taslağı): kahraman + çocuk illüstrasyonu ve kum saati, hızlı erişim, "Bugün Ne Yapsak?"
  // Hızlı erişim kutucukları: [bölüm, ad, açıklama, renk (pastel zemin / simge), simge yolu]
  const HIZLI = [
    ["yillik", "Yıllık Plan", "Dönemlik planınızı hazırlayın.", "mor", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>'],
    ["ana", "Bu Hafta", "Haftanın ders içeriği ve sunumu.", "turuncu", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>'],
    ["veli", "Veli Notu", "Velilere iletilecek bilgilendirme notları.", "yesil", '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M21 19c0-2.2-1.4-3.6-3.8-3.9"/>'],
    ["haftalar", "Günlük Planlar", "Günlük ders planlarına hızlı erişim.", "mavi", '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11l1.5 1.5L13 10M9 16h6"/>'],
    ["kagitlar", "Etkinlik Kâğıtları", "Hazır etkinlik ve çalışma yaprakları.", "pembe", '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>'],
    ["oyunlar", "Oyunlar ve Taktikler", "Sınıfta uygulanabilir oyunlar ve taktikler.", "camgobegi", '<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 20h8"/>'],
    ["kagitkalem", "Kâğıt-Kalem", "Her türe 6 soruluk tek test.", "sari", '<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>']];
  // "Bugün Ne Yapsak?": [görsel, başlık, açıklama, bağlantı, renk, süzgeç]
  const ONERI = [["pegboard", "Düşünme Becerisi Oyunları", "#oyunlar/b-DB", "mavi"],
    ["tangram", "Mantık ve Strateji Oyunları", "#oyunlar/strateji", "pembe"],
    ["kup", "Görsel Algı Oyunları", "#oyunlar/b-GA", "turuncu"],
    ["kagit", "Kâğıt-Kalem Bulmacaları", "#kagitkalem", "yesil"],
    ["kumsaati", "Turnuva Oyunları", "#oyunlar/turnuva", "sari"]];
  const ikon = (d, ek) => `<svg class="ik${ek ? " " + ek : ""}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IK = {
    takvim: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 14h2M12 14h2M16 14h0M8 17h2"/>',
    katman: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"/>',
    onay: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 12.5l3 3 5-6"/>',
    yildiz: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    arti: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M5 12h14M13 6l6 6-6 6"/>', kitap: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"/>',
    oyun: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>',
    oynat: '<path d="M7 4.5v15l12-7.5z"/>', kagit: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13l2 2 4-4"/>', yazici: '<path d="M7 9V3h10v6M7 17H4v-7a1 1 0 011-1h14a1 1 0 011 1v7h-3M7 14h10v7H7z"/>',
  };
  // Ana sayfa süsü: hareketli kum saati (SVG + CSS, dış dosya yok)
  const KUM_SAATI = `<div class="hg-kum"><svg class="hg-kum-svg" viewBox="0 0 120 200" focusable="false">
  <defs>
    <linearGradient id="kumAhsap" x1="0" x2="1"><stop offset="0" stop-color="#8e949c"/><stop offset=".35" stop-color="#f1f3f6"/><stop offset=".7" stop-color="#b9bec6"/><stop offset="1" stop-color="#7d838b"/></linearGradient>
    <linearGradient id="kumCam" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#e6efff" stop-opacity=".35"/><stop offset="1" stop-color="#c9d8f5" stop-opacity=".55"/></linearGradient>
    <linearGradient id="kumRenk" x1="0" x2="1"><stop offset="0" stop-color="#4fb0ff"/><stop offset="1" stop-color="#1f74d6"/></linearGradient>
    <clipPath id="kumUstKes"><rect class="kum-ust-kes" x="0" y="24" width="120" height="76"/></clipPath>
    <clipPath id="kumAltKes"><rect class="kum-alt-kes" x="0" y="100" width="120" height="76"/></clipPath>
  </defs>
  <g class="kum-don">
    <path d="M32 24C32 70 55 88 58 100C55 112 32 130 32 176H88C88 130 65 112 62 100C65 88 88 70 88 24Z" fill="url(#kumCam)"/>
    <path clip-path="url(#kumUstKes)" fill="url(#kumRenk)" d="M35 24C35 68 56 88 59 100H61C64 88 85 68 85 24Z"/>
    <path clip-path="url(#kumAltKes)" fill="url(#kumRenk)" d="M35 176C35 132 56 112 59 100H61C64 112 85 132 85 176Z"/>
    <line class="kum-akis" x1="60" y1="98" x2="60" y2="176" stroke="#3f9cf5" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="5 4"/>
    <path d="M32 24C32 70 55 88 58 100C55 112 32 130 32 176H88C88 130 65 112 62 100C65 88 88 70 88 24Z" fill="none" stroke="#9fb3d9" stroke-width="2.5"/>
    <path d="M40 34C40 62 50 78 55 88" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <rect x="22" y="22" width="76" height="156" rx="4" fill="#eef5ff" fill-opacity=".18" stroke="#c9d6ea" stroke-width="1.5"/>
    <rect x="8" y="6" width="104" height="18" rx="7" fill="url(#kumAhsap)"/>
    <rect x="8" y="176" width="104" height="18" rx="7" fill="url(#kumAhsap)"/>
    <rect x="14" y="9" width="92" height="4" rx="2" fill="#fff" opacity=".25"/>
    <rect x="14" y="179" width="92" height="4" rx="2" fill="#fff" opacity=".25"/>
  </g>
</svg></div>`;
  // Çocukların gözleri fareyi izler: her göz, resmin aynı piksellerinden kesilmiş iki katman (iris silinmiş göz akı +
  // iris). Iris göz açıklığına kırpılı olarak birkaç piksel kayar; durunca yavaşça ortaya döner.
  const GOZ_KUTU = [[18.455, 25.784], [24.909, 22.92], [45.455, 21.282], [52.091, 18.827]];
  const GOZLER = GOZ_KUTU.map(([sol, ust], i) => `<div class="hg-goz" style="left:${sol}%;top:${ust}%;background-image:url(img/ana/goz/g${i + 1}-zemin.webp);-webkit-mask-image:url(img/ana/goz/g${i + 1}-zemin.webp);mask-image:url(img/ana/goz/g${i + 1}-zemin.webp)"><div class="hg-iris" style="background-image:url(img/ana/goz/g${i + 1}-iris.webp)"></div></div>`).join("");
  const gozTakip = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gozler = [...document.querySelectorAll(".hg-goz")];
    if (!gozler.length) return;
    const iris = gozler.map((g) => g.firstElementChild), konum = gozler.map(() => [0, 0]);
    const MX = 5 / 64 * 100, MY = 3 / 50 * 100; // en çok kayma: kutunun yüzdesi (5 ve 3 resim pikseli)
    let fx = null, fy = null, son = 0, calisiyor = false;
    const basla = () => { if (!calisiyor) { calisiyor = true; requestAnimationFrame(adim); } };
    const hareket = (e) => { fx = e.clientX; fy = e.clientY; son = performance.now(); basla(); };
    const ayril = () => { son = 0; basla(); };
    const birak = () => { removeEventListener("pointermove", hareket); document.documentElement.removeEventListener("mouseleave", ayril); calisiyor = false; };
    function adim(t) {
      if (!gozler[0].isConnected) return birak();
      const bos = fx === null || t - son > 3500; // fare durunca ya da sayfadan çıkınca bakış ortaya döner
      let suruyor = false;
      gozler.forEach((g, i) => {
        let hx = 0, hy = 0;
        if (!bos) {
          const r = g.getBoundingClientRect(), dx = fx - (r.left + r.width / 2), dy = fy - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 240);
          hx = (dx / d) * k; hy = (dy / d) * k;
        }
        const c = konum[i], hiz = bos ? 0.035 : 0.15;
        c[0] += (hx - c[0]) * hiz; c[1] += (hy - c[1]) * hiz;
        if (Math.abs(hx - c[0]) + Math.abs(hy - c[1]) > 0.003) suruyor = true;
        iris[i].style.transform = `translate(${(c[0] * MX).toFixed(2)}%,${(c[1] * MY).toFixed(2)}%)`;
      });
      if (suruyor || !bos) requestAnimationFrame(adim); else calisiyor = false;
    }
    addEventListener("pointermove", hareket, { passive: true });
    document.documentElement.addEventListener("mouseleave", ayril);
  };
  // Gerçekçi 3B kum saati (js/kum3b.js, ~500 KB): yalnız geniş ekranda, hareket azaltma kapalıyken yüklenir;
  // WebGL yoksa ya da yavaşsa KumSaati3B.kur false döner ve SVG kum saati kalır.
  // three.js paketi (yalnız ana sayfadaki 3B kum saati için; kenar çubuğu küpü three.js kullanmaz)
  let kumYuk = null;
  const uc3bYukle = () => kumYuk || (kumYuk = new Promise((ok, hata) => { const sc = document.createElement("script"); sc.src = `js/kum3b.js?v=${(window.URUN || {}).surum || ""}.5`; sc.onload = ok; sc.onerror = hata; document.head.appendChild(sc); }));
  const kum3b = () => {
    const kap = $(".hg-kum");
    if (!kap || !matchMedia("(min-width: 701px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    uc3bYukle().then(() => { if (kap.isConnected && window.KumSaati3B) window.KumSaati3B.kur(kap); }).catch(() => {});
  };
  // Kenar çubuğu: kitapların yanındaki küp 3B olur (karışır, kendini çözer). Olmazsa resimdeki küp kalır.
  const kup3b = () => {
    const kap = $("#yanSus"), img = kap && kap.querySelector("img");
    if (!img || !matchMedia("(min-width: 1101px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const yeni = new Image();
    yeni.onload = () => { try { if (window.ZekaKupu && window.ZekaKupu.kur(kap)) img.src = yeni.src; } catch (e) {} };
    yeni.src = "img/ana/kitaplar-kupsuz.webp";
  };
  // kup3b(); zeka küpü bizim oyunumuz değil

  sayfalar.hosgeldin = () => {
    const sayi = (n) => n.toLocaleString("tr");
    const ist = [[IK.takvim, OYUNLAR.filter((o) => o.kat === "turnuva").length, "TAZOF oyunu", "turuncu"], [IK.katman, tumOyunlar().length, "Oyun", "mor"],
      [IK.onay, Object.values(ETKINLIK).flat().reduce((s, k) => s + PLAN.soruN(k), 0), "Etkinlik sorusu", "yesil"], [IK.yildiz, Object.values(AKIS).flat().filter((u) => u.tur === "taktik").length, "Taktik dersi", "mor"]];
    // Ders kartı: plan varsa bu haftanın dersi, yoksa Küre örneği
    let ders = { ust: "Örnek Ders", ad: "Küre — Ajan taş", not: "Planınızı oluşturunca burada o günkü dersiniz çıkar. Şimdilik bir örnekle deneyin.", o: oyun("kure"),
      anlat: "#ders/kure/" + ((PLAN.akis(oyun("kure")) || [])[0] || {}).id, etk: "#dokun/k/kure/k1", kagit: "#kagitlar/kure/k1" };
    const s = sinif(), P = s && plan();
    if (P) { const h = buHafta(P); ders = { ust: "Bu Haftanın Dersi", ad: h.ana.ad, not: `${s.ad} · ${h.no}. hafta · ${tarihYaz(h.pzt)} – ${tarihYaz(h.cuma, 1)}`, o: birimOyun(h.ana),
      anlat: `#sunum/${h.no}`, etk: `#dokun/h/${h.no}`, kagit: `#kagit/${h.no}` }; }
    sahne(`<div class="hg">
      <section class="hg-kahraman">
        <div class="hg-sol">
          <h1>Akıl ve Zeka Oyunları<svg class="hg-pirilti" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 30L22 14M16 34L34 22M6 18L14 6"/></svg> Masası'na <span class="hg-vurgu">Hoş Geldiniz<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 17C70 7 160 4 296 10c-80 0-170 3-230 12"/></svg></span></h1>
          <p class="hg-giris">Sınıfınızı, haftalık ders saatinizi ve öğreteceğiniz oyunları seçin; yıllık plan, günlük plan, akıllı tahta anlatımı ve etkinlikler hazırlansın.</p>
          <div class="hg-ist">${ist.map(([d, n, e, r]) => `<div><span class="hg-ist-ikon ${r}">${ikon(d)}</span><span><b>${sayi(n)}</b><small>${e}</small></span></div>`).join("")}</div>
          <div class="hg-dugmeler">${P ? `<a class="hg-dugme ana" href="#ana">${ikon(IK.kitap)}Bu Haftaya Git${ikon(IK.ok)}</a>` : `<a class="hg-dugme ana" href="#kurulum/yeni">${ikon(IK.arti)}Planımı Oluştur${ikon(IK.ok)}</a><a class="hg-dugme" href="#ornekplan">${ikon(IK.kitap)}Örnek Planla Dene${ikon(IK.ok)}</a>`}<a class="hg-dugme" href="#oyunlar">${ikon(IK.oyun)}Oyunları İncele${ikon(IK.ok)}</a></div>
        </div>
        <div class="hg-resim" aria-hidden="true"><div class="hg-cocuk-kap"><img class="hg-cocuk hg-foto" src="img/ana/cocuklar-gercek.webp" alt=""></div></div>
        <article class="hg-ders">
          <div class="hg-ders-ust">${ikon(IK.kitap)}${ders.ust}</div>
          <div class="hg-ders-ic">
            <h2>${esc(ders.ad)}</h2>
            <p>${esc(ders.not)}</p>
            ${ders.o ? `<div class="hg-ders-gorsel">${gorselHTML(ders.o)}</div>` : ""}
            <div class="hg-ders-dugmeler"><a class="hg-dugme ana" href="${ders.anlat}">${ikon(IK.oynat, "dolu")}Anlatım</a><a class="hg-dugme" href="${ders.etk}">${ikon(IK.kagit)}Etkinlik</a><a class="hg-dugme" href="${ders.kagit}">${ikon('<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>', "kalem")}Kâğıtlar</a></div>
          </div>
        </article>
      </section>
      ${aracBandi()}
      ${zkKart()}
      <h2 class="hg-baslik">${ikon(IK.katman)}Hızlı Erişim</h2>
      <nav class="hg-hizli" aria-label="Hızlı erişim">${HIZLI.map(([y, ad, ac, r, d]) => `<a class="${r}" href="#${["yillik", "ana", "haftalar"].includes(y) && !s ? "kurulum/yeni" : y}"><span class="hg-hizli-ikon">${ikon(d)}</span><span><b>${ad}</b><small>${ac}</small></span>${ikon(IK.ok, "hg-hizli-ok")}</a>`).join("")}</nav>
    </div>`);
    kum3b();
    gozTakip();
  };

  // ---------- plan ayarları (sihirbaz) ----------
  sayfalar.kurulum = (mod) => {
    if ((mod === "yeni" || !sinif()) && demo() && siniflar.length >= DEMO.sinif) { sahne(kilitKart(`Deneme sürümünde ${DEMO.sinif} sınıf tanımlanabilir`)); return; }
    const yeni = mod === "yeni" || !sinif(), s = yeni ? { id: "s" + Date.now().toString(36), ad: "", ayar: yeniAyar() } : JSON.parse(JSON.stringify(sinif()));
    const A = s.ayar, g = genel(); A.sikistir = A.sikistir || "hayir";
    // yeni sınıfta varsayılan oyunlar yılın ders saatine sığacak kadar seçilir (ilk açılışta "sığmıyor" uyarısı görülmesin)
    if (yeni) { const sec = []; A.secili.forEach((id) => { const den = [...sec, id]; if (!PLAN.ihtiyac({ ...A, secili: den }, TAKVIM).sigmayan.length) sec.push(id); }); if (sec.some((id) => (oyun(id) || {}).kat === "turnuva")) { const cik = A.secili.filter((id) => !sec.includes(id)); A.secili = sec; if (cik.length) setTimeout(() => bildir(`${cik.length} oyun yılın ders saatine sığmadığı için seçimden çıkarıldı. İsterseniz Oyunlar sekmesinden yeniden seçebilirsiniz.`), 300); } }
    const radyo = (ad, deger, baslik, kisa, uzun) => `<label class="secim"><input type="radio" name="${ad}" value="${deger}"${A[ad] === deger ? " checked" : ""}><span><b>${baslik}</b><small>${kisa}</small>${uzun ? `<details class="secim-bilgi"><summary aria-label="Ayrıntı">?</summary><small>${uzun}</small></details>` : ""}</span></label>`;
    // sekme takımı: L = [id, düğme içeriği, panel içeriği]; gizli paneldeki alanlar da formda kalır, kaydedilir
    const sekmeler = (sinifAd, etiket, L) => `<div class="${sinifAd}" role="tablist" aria-label="${etiket}">${L.map(([id, ad], i) => `<button type="button" role="tab" id="sek-${id}" aria-controls="pan-${id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ""}>${ad}</button>`).join("")}</div>${L.map(([id, , ic], i) => `<div class="kur-panel" role="tabpanel" id="pan-${id}" aria-labelledby="sek-${id}"${i ? " hidden" : ""}>${ic}</div>`).join("")}`;
    const oyunSatir = (o) => `<label title="${esc(o.amac || "")}"><input type="checkbox" name="oyun" value="${o.id}"${A.secili.includes(o.id) ? " checked" : ""}>${gorseller(o).length ? `<img src="${esc(gorseller(o)[0])}" alt="">` : `<span class="mini-yok">görsel<br>yok</span>`}
      <span><b>${esc(o.ad)}</b>${o.favori ? ' <span class="rozet kk">favori</span>' : ""}<small>${esc(o.oyuncu)} kişi · ${esc(o.yas)}</small><small class="yas-uyari" data-yas="${esc(o.id)}"></small><small class="saat" data-saat="${o.id}"></small>
      <small>Set: <input type="number" min="1" max="20" name="set-${o.id}" value="${A.setler[o.id] || 2}" onclick="event.stopPropagation()"></small></span></label>`;
    // oyun grupları alt sekmede: sayfa 58 kartla uzamasın; Turnuva (yılın omurgası) açık başlar, sekmede seçili sayısı görünür
    const katlar = sekmeler("kur-alt", "Oyun grupları", Object.keys(KAT).map((k) => [`kat-${k}`, `${rozetKat(k)}<span class="kat-say" data-kat-say="${k}"></span>`,
      `<div class="kat-baslik"><h3>${esc(KAT[k].ad)}</h3><button type="button" class="dugme kucuk" data-tum="${k}">Tümünü seç</button><button type="button" class="dugme kucuk" data-hic="${k}">Hiçbirini seçme</button></div><p class="not" style="margin:0 0 8px">${esc(KAT[k].aciklama)}</p><div class="oyun-sec">${tumOyunlar().filter((o) => o.kat === k).map(oyunSatir).join("")}</div>`]));
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${yeni ? "Yeni sınıf" : "Plan ayarları"}</div><h1>${yeni ? "Yıllık planınızı kuralım" : esc(s.ad) + " · plan ayarları"}</h1><p>Seçimlerinize göre yıllık plan, günlük planlar ve etkinlik kâğıtları kendiliğinden hazırlanır. İstediğiniz zaman değiştirebilirsiniz.</p></div></div>
    <form id="kur" class="kur-duzen">
      <div class="kart kur-ana">
      ${sekmeler("kur-sekme", "Plan ayarları bölümleri", [
        ["bilgi", "<span>1</span>Sınıf bilgileri", `<div class="form">
        <label>Sınıf / grup adı <small class="zorunlu">(zorunlu)</small><input name="ad" aria-required="true" aria-describedby="adHata" placeholder="Örn. 3-A ya da Turnuva grubu" value="${esc(s.ad)}"><small class="alan-hata" id="adHata" hidden>Sınıfa bir ad verin; örneğin 3-A.</small></label>
        <label>Sınıf düzeyi<select name="sinifSeviye">${["Okul öncesi", "1", "2", "3", "4", "5", "6", "7", "8"].map((x) => `<option value="${x}"${A.sinifSeviye === x ? " selected" : ""}>${x === "Okul öncesi" ? x : x + ". sınıf"}</option>`).join("")}</select></label>
        <label>Maarif programı (MEB okulları için)<select name="programDuzey">${[["", "Kapalı"], ["oto", "Sınıf düzeyine göre (5-6: Düzey I, 7-8: Düzey II)"], ["1", "Düzey I (başlangıç ve orta)"], ["2", "Düzey II (ileri)"]].map(([v, t]) => `<option value="${v}"${(A.programDuzey === "yok" ? "" : A.programDuzey || "") === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Öğrenci sayısı<input name="mevcut" type="number" min="2" max="60" value="${A.mevcut}"></label>
        <label>Haftalık ders saati<select name="saat">${[1, 2, 3, 4].map((x) => `<option${+A.saat === x ? " selected" : ""}>${x}</option>`).join("")}</select></label>
        <label>Bir ders kaç dakika?<input name="dk" type="number" min="20" max="90" value="${A.dk}"></label>
        <label>Okul adı (kâğıtlarda yazar)<input name="okul" value="${esc(g.okul)}"></label>
        <label>Öğretmen adı (günlük planda)<input name="ogretmen" value="${esc(g.ogretmen)}"></label>
      </div>`],
        ["duzen", "<span>2</span>Ders düzeni", `<div class="kur-ikili"><section><h2>Oyunları nasıl öğreteceksiniz?</h2>
      <div class="secim-kart">${radyo("bicim", "istasyon", "İstasyon (masa) düzeni", "4 kişilik masalar sırayla döner.", "Sınıf 4 kişilik masalara ayrılır; konu masası öğretmenin yanında, öteki masalarda öğrenilmiş oyunlar ve etkinlikler. Masalar belli aralıklarla döner. Kalabalık sınıf ve az oyun seti için.")}
        ${radyo("bicim", "tek", "Bütün sınıf aynı oyun", "Herkes eşleşip aynı oyunu oynar.", "Herkes eşleşip aynı oyunu oynar. Set yetmezse fazla öğrenciler hakem/gözlemci olur ve rol değiştirilir.")}</div>
      </section><section><h2>Hafta düzeni</h2>
      <div class="secim-kart">${radyo("model", "ikili", "Turnuva + grup oyunu", "Her hafta bir turnuva/strateji oyunu, yanında grup oyunu.", "Haftanın ana konusu turnuva oyunu ya da strateji oyunu; yanında 4 kişilik bir grup oyunu. 2 saatte ikinci saat grup oyununa ayrılır.")}
        ${radyo("model", "tek", "Her hafta tek oyun", "Hafta tek oyuna ayrılır; daha çok taktik sığar.", "Hafta tek oyuna ayrılır; grup oyunları ayrı haftalara yerleşir. 2+ saatlik derslerde ikinci saate bir taktik daha eklenir, daha çok taktik sığar.")}</div></section></div>
      <section><h2>Ders saati yetmezse</h2>
      <p class="not">Her konu (tanışma, kurallar, her taktik) bir ders saati ister. Seçtikleriniz yılınıza sığmazsa ne yapalım?</p>
      <div class="secim-kart">${radyo("sikistir", "hayir", "Sıkıştırma", "Her konu kendi ders saatinde.", "Her konu kendi ders saatinde işlenir; sığmayan konular yıllık planın altında listelenir.")}
        ${radyo("sikistir", "taktik", "Yalnız taktikleri sıkıştır", "Bir oyunun iki taktiği tek derste.", "Aynı oyunun iki taktiği tek ders saatinde işlenir. Tanışma ve kural dersleri tek kalır.")}
        ${radyo("sikistir", "hepsi", "İki konu tek saatte", "Konular ikişer birleşir.", "Sığana kadar konular ikişer birleşir (örneğin tanışma + kurallar). Günlük plan iki konuyu kısaltılmış sürelerle verir.")}</div></section>`],
        ["oyunlar", "<span>3</span>Oyunlar", `<p class="not">Sıralama: önce turnuva oyunları (her aya iki oyun), sonra iki kişilik strateji oyunları; aralara grup ve tek kişilik oyunlar. "Set" o oyundan kaç takımınız olduğunu gösterir (istasyon ve eşleşme düzeni buna göre kurulur).</p>
      ${katlar}
      <div class="uyari">Listede olmayan bir oyun mu öğreteceksiniz? <a href="#ekle">Diğer oyun ekle</a> sayfasından kurallarını ve görsellerini girin; oyun bu listeye gelir ve ders planına dönüşür.</div>`],
        ["gunler", "<span>4</span>Ders günleri ve veli", `<p class="not">Bu grupla hangi günler dersiniz var? O günlerin akşamı saat 20.00'de veli notu hatırlatılır; o günün çalışmaları kendiliğinden listelenir.</p>
      <div class="gun-sec">${["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"].map((g, i) => `<label><input type="checkbox" name="gun" value="${i + 1}"${(A.gunler || []).includes(i + 1) ? " checked" : ""}><span>${g}</span></label>`).join("")}</div>
      <div class="form" style="margin-top:12px">
        <label style="grid-column:1/-1">Veli listesi <small class="not">(her satıra: Öğrenci adı ; Veli adı ; Telefon — Excel'den kopyalayıp yapıştırabilirsiniz)</small><textarea name="veliler" placeholder="Ayşe Yılmaz ; Fatma Yılmaz ; 0532 111 22 33">${esc((s.veliler || []).map((x) => [x.ogrenci, x.veli, x.tel].join(" ; ")).join("\n"))}</textarea></label>
        <label style="grid-column:1/-1">WhatsApp veli grubunun adı <small class="not">(isteğe bağlı, hatırlatma için)</small><input name="grupAdi" value="${esc(s.grupAdi || "")}" placeholder="Örn. 4-B Akıl Oyunları Velileri"></label>
      </div>`],
      ])}
      </div>
      <aside class="kur-yan" aria-label="Plan özeti">
      <div class="saat-ozet" id="saatOzet"><div class="ozet-baslik">Ders saati özeti</div><div id="saatOzetIc" style="display:contents"></div><span class="dugmeler"><button class="dugme ana" type="submit">Planı oluştur</button>${!yeni ? `<button class="dugme" type="button" id="sinifSil">Bu sınıfı sil</button>` : ""}</span></div>
      </aside>
    </form>`);
    const f = $("#kur");
    const sekmeAc = (b) => $$("[role=tab]", b.parentElement).forEach((x) => { const ac = x === b; x.setAttribute("aria-selected", ac); x.tabIndex = ac ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !ac; });
    // bir alanın bulunduğu sekme(ler)i aç: hata gizli sekmede kalmasın
    const alaniGoster = (el) => { for (let p = el.closest("[role=tabpanel]"); p; p = p.parentElement.closest("[role=tabpanel]")) sekmeAc(document.getElementById(p.getAttribute("aria-labelledby"))); };
    f.addEventListener("invalid", (e) => { if (e.target === f.querySelector("input:invalid, select:invalid")) alaniGoster(e.target); }, true);
    f.onkeydown = (e) => { const b = e.target.closest("[role=tab]"), yon = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !yon) return; e.preventDefault(); const T = $$("[role=tab]", b.parentElement), h = T[(T.indexOf(b) + yon + T.length) % T.length]; sekmeAc(h); h.focus(); };
    f.onclick = (e) => { const t = e.target, sk = t.closest("[role=tab]"); if (sk) { sekmeAc(sk); return; } if (t.dataset.tum || t.dataset.hic) { const k = t.dataset.tum || t.dataset.hic; tumOyunlar().filter((o) => o.kat === k).forEach((o) => { const c = f.querySelector(`input[name=oyun][value="${o.id}"]`); if (c) c.checked = !!t.dataset.tum; }); } };
    // formdaki seçimlerden ayar (kaydetmeden)
    const formAyar = () => { const v = new FormData(f), a = { ...A, sinifSeviye: v.get("sinifSeviye"), programDuzey: v.get("programDuzey") || "", mevcut: +v.get("mevcut") || 24, saat: +v.get("saat") || 1, dk: +v.get("dk") || 40, bicim: v.get("bicim"), model: v.get("model"), sikistir: v.get("sikistir") || "hayir", secili: v.getAll("oyun"), gunler: v.getAll("gun").map(Number) };
      a.setler = {}; tumOyunlar().forEach((o) => { const n = +v.get("set-" + o.id); if (n) a.setler[o.id] = n; }); return a; };
    const haftaDuzeni = (a) => a.model === "ikili" ? (a.saat === 1 ? "haftada 1 saat konu; grup oyunu zaman kalırsa" : a.saat === 2 ? "haftada 1 saat konu + 1 saat grup oyunu" : `haftada 2 saat konu + 1 saat grup oyunu${a.saat > 3 ? " + uygulama" : ""}`)
      : a.saat === 1 ? "haftada 1 saat konu" : `haftada 2 saat konu${a.saat > 2 ? " + maç ve kâğıt saatleri" : ""}`;
    // canlı ders saati özeti
    const ozetCiz = () => { const a = formAyar(); if (!a.secili.length) { $("#saatOzetIc").innerHTML = '<div><b>—</b><span>Oyun seçin</span></div>'; return; }
      const I = PLAN.ihtiyac(a, TAKVIM);
      // yaş uyarısı: sınıf düzeyinin yaşı (1. sınıf ≈ 6-7) oyunun önerilen yaşından küçükse
      const sinifYas = parseInt(a.sinifSeviye, 10) ? parseInt(a.sinifSeviye, 10) + 6 : 5;
      $$("[data-yas]", f).forEach((el) => { const o = oyun(el.dataset.yas), y = parseInt(String((o || {}).yas || ""), 10); el.textContent = y && sinifYas < y ? `⚠ önerilen yaş ${o.yas}` : ""; });
      $$("[data-kat-say]", f).forEach((el) => { const L = tumOyunlar().filter((o) => o.kat === el.dataset.katSay), n = L.filter((o) => (f.querySelector(`input[name=oyun][value="${o.id}"]`) || {}).checked).length; el.textContent = `${n}/${L.length}`; el.title = `${n} oyun seçili`; el.classList.toggle("bos", !n); });
      $$("[data-saat]", f).forEach((el) => { const o = oyun(el.dataset.saat), n = PLAN.oyunSaati(o, a); el.textContent = o.kat === "kagit" ? "haftanın ilk dersinde 5-10 dk ısınma" : o.kat === "grup" && a.model === "ikili" ? "grup oyunu saatinde" : `${n} ders saati`; });
      const durum = I.sigmayan.length ? `<div class="kirmizi"><b>${I.sigmayan.length} konu sığmıyor</b><span>${a.sikistir === "hayir" ? `${I.eksik} ders saati eksik` : `sıkıştırmayla ${I.birlesen} ders birleşti, yine de sığmıyor`}</span></div>`
        : `<div class="yesil"><b>Hepsi sığıyor</b><span>${I.birlesen ? `${I.birlesen} ders ikişer birleşti (sıkıştırma)` : `${I.konuYeri - I.konu} saat tekrar ve maça kalıyor`}</span></div>`;
      $("#saatOzetIc").innerHTML = `<div><b>${I.ihtiyac} saat</b><span>gerekli: ${I.konu} konu + ${I.ozel} turnuva/kapanış</span></div><div><b>${I.kapasite} saat</b><span>yılınızda: ${I.hafta} hafta, ${haftaDuzeni(a)}</span></div>${durum}`; };
    f.addEventListener("change", ozetCiz); f.addEventListener("click", (e) => { if (e.target.dataset.tum || e.target.dataset.hic) ozetCiz(); }); ozetCiz();
    // saat yetmezse sorulan pencere
    const pencere = (html) => { const d = document.createElement("div"); d.className = "pencere-arka"; d.innerHTML = `<div class="pencere" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(d);
      const esc_ = (e) => { if (e.key === "Escape") kapat(); }, kapat = () => { d.remove(); document.removeEventListener("keydown", esc_); window.removeEventListener("hashchange", kapat); };
      document.addEventListener("keydown", esc_); window.addEventListener("hashchange", kapat); d.onclick = (e) => { if (e.target === d) kapat(); }; return { d, kapat }; };
    const secenek = (id, baslik, aciklama, ana) => `<button type="button" class="secenek${ana ? " ana" : ""}" data-s="${id}"><b>${baslik}</b><small>${aciklama}</small></button>`;
    const kaydet = (a) => {
      s.ad = (new FormData(f).get("ad") || "").trim() || "Sınıfım"; Object.assign(A, a);
      s.veliler = veliListesiOku(new FormData(f).get("veliler")); s.grupAdi = (new FormData(f).get("grupAdi") || "").trim();
      yaz("genel", { ...genel(), okul: new FormData(f).get("okul") || "", ogretmen: new FormData(f).get("ogretmen") || "" });
      const i = siniflar.findIndex((x) => x.id === s.id); if (i >= 0) siniflar[i] = s; else siniflar.push(s);
      aktif = s.id; yaz("siniflar", siniflar); yaz("aktif", aktif); planOnbellek = null; bildir("Plan hazırlandı."); location.hash = "#yillik"; };
    const sor = (a) => {
      const I = PLAN.ihtiyac(a, TAKVIM), H = PLAN.ihtiyac({ ...a, sikistir: "hepsi" }, TAKVIM), Tk = PLAN.ihtiyac({ ...a, sikistir: "taktik" }, TAKVIM);
      const sonuc = (X) => (X.sigmayan.length ? `${X.birlesen} ders birleşir, ${X.sigmayan.length} konu yine sığmaz.` : `${X.birlesen} ders birleşir, bütün konular sığar.`);
      const liste = I.sigmayan.map((u) => `${esc((oyun(u.oyun) || {}).ad || "")}: ${esc(u.ad)}`).join("<br>");
      const P = pencere(`<div class="ust-yazi">Ders saati yetmiyor</div><h2>${a.sikistir === "hayir" ? "İki konuyu tek ders saatine sıkıştırayım mı?" : "Sıkıştırınca da hepsi sığmıyor"}</h2>
        <p>Seçtiğiniz oyunlar <b>${I.konu} konu dersi</b> istiyor; sizin düzeninizde (${esc(haftaDuzeni(a))}) yıl boyunca <b>${I.konuYeri} konu saati</b> var. ${a.sikistir === "hayir" ? `<b>${I.eksik} saat eksik.</b>` : `Sıkıştırmayla ${I.birlesen} ders birleşti; <b>${I.sigmayan.length} konu</b> hâlâ dışarıda.`}</p>
        ${a.sikistir !== "hepsi" ? secenek("hepsi", "Evet, iki konuyu tek saate sıkıştır", "Tanışma + kurallar, iki taktik gibi konular bir derste işlenir. " + sonuc(H), true) : ""}
        ${a.sikistir === "hayir" ? secenek("taktik", "Yalnız taktikleri sıkıştır", "Tanışma ve kural dersleri tek kalır; aynı oyunun iki taktiği bir derste. " + sonuc(Tk)) : ""}
        ${secenek("kaydet", "Hayır, sığmayanlar listede kalsın", `Plan böyle kaydedilir; sığmayan ${I.sigmayan.length} konu yıllık planın altında görünür.`)}
        ${secenek("geri", "Geri dön, oyun çıkarayım", "Ayarlara dönersiniz; alttaki özet her seçimde güncellenir.")}
        <details style="margin-top:10px"><summary>Sığmayan konular (${I.sigmayan.length})</summary><div class="liste">${liste}</div></details>`);
      P.d.onclick = (e) => { const b = e.target.closest("[data-s]"); if (e.target === P.d) { P.kapat(); return; } if (!b) return; P.kapat(); const k = b.dataset.s;
        if (k === "geri") { alaniGoster(f.querySelector(".oyun-sec")); return; }
        if (k === "kaydet") { kaydet(a); return; }
        const r = f.querySelector(`input[name=sikistir][value="${k}"]`); if (r) r.checked = true; ozetCiz();
        const b2 = { ...a, sikistir: k }; if (PLAN.ihtiyac(b2, TAKVIM).sigmayan.length) sor(b2); else kaydet(b2); };
      const ilkSecenek = P.d.querySelector(".secenek"); if (ilkSecenek) ilkSecenek.focus(); };
    f.onsubmit = (e) => {
      e.preventDefault(); const a = formAyar();
      const adK = f.querySelector("input[name=ad]"), adH = $("#adHata");
      if (!adK.value.trim()) { alaniGoster(adK); adH.hidden = false; adK.classList.add("hatali"); adK.focus(); adK.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      adH.hidden = true; adK.classList.remove("hatali");
      if (!a.secili.some((id) => (oyun(id) || {}).kat === "turnuva")) { alaniGoster(f.querySelector(".oyun-sec")); sekmeAc($("#sek-kat-turnuva")); bildir("En az bir turnuva oyunu seçin."); return; }
      if (PLAN.ihtiyac(a, TAKVIM).sigmayan.length) { sor(a); return; }
      kaydet(a);
    };
    const sil = $("#sinifSil"); if (sil) sil.onclick = () => { if (!confirm(`${s.ad} sınıfının planı silinsin mi?`)) return; siniflar = siniflar.filter((x) => x.id !== s.id); aktif = siniflar[0] && siniflar[0].id; yaz("siniflar", siniflar); yaz("aktif", aktif); planOnbellek = null; location.hash = "#ana"; };
  };

  // ---------- ana sayfa: bu hafta ----------
  const birimOyun = (u) => (u && u.oyun ? oyun(u.oyun) : null);
  function birimKarti(u, kucuk) {
    const o = birimOyun(u);
    return `<div class="${kucuk ? "" : "hafta-kart"}">${!kucuk && o ? gorselHTML(o) : ""}<div>
      <div class="dugmeler" style="gap:6px;margin-bottom:6px">${o ? rozetKat(o.kat) : '<span class="rozet turnuva">Turnuva</span>'}<span class="rozet">${esc(u.asama || "")}</span>${u.tur === "taktik" && u.asama !== "Taktik" ? '<span class="rozet kk">Taktik</span>' : ""}</div>
      <h2>${esc(u.ad)}</h2><p>${esc(u.ozet || "")}</p>
      ${(u.adimlar || []).length && !kucuk ? `<ol class="adimlar">${u.adimlar.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
      ${u.ipucu && !kucuk ? `<div class="bilgi-kutu"><b>Usta ipucu:</b> ${esc(u.ipucu)}</div>` : ""}</div></div>`;
  }
  sayfalar.ana = () => {
    const P = plan(), h = buHafta(P), s = sinif(), sonraki = P.plan.filter((x) => x.no > h.no).slice(0, 4);
    const eksik = tumOyunlar().filter((o) => s.ayar.secili.includes(o.id) && o.bilgi !== "tam");
    const sy = oku("sonYedek", ""), yedekGun = sy ? Math.floor((Date.now() - new Date(sy)) / 864e5) : null;
    const yedekUyari = yedekGun == null || yedekGun >= 30 ? `<div class="uyari">${yedekGun == null ? "Verilerinizin hiç yedeği alınmadı." : `Son yedek ${yedekGun} gün önce alındı.`} Sınıflar, gözlemler ve turnuva sonuçları yalnız bu tarayıcıda duruyor. <a href="#yedek">Şimdi yedek al</a></div>` : "";
    sahne(`${yedekUyari}<div class="sayfa-ust"><div><div class="ust-yazi">${esc(s.ad)} · ${h.no}. hafta · ${tarihYaz(h.pzt)} – ${tarihYaz(h.cuma, 1)}</div><h1>Bu hafta</h1>${h.notlar.length ? `<p>${h.notlar.map(esc).join(" · ")}</p>` : ""}</div>
      <div class="dugmeler"><a class="dugme ana" href="#sunum/${h.no}">▶ Ders anlatımı</a><a class="dugme" href="#hafta/${h.no}">Günlük plan</a><a class="dugme" href="#kagit/${h.no}">5 kâğıdı yazdır</a><a class="dugme" href="#dokun/h/${h.no}">Dokunmatik</a></div></div>
      <div class="iki"><div style="display:grid;gap:14px;align-content:start"><div class="kart">${birimKarti(h.ana)}</div>${ozKart(haftaKod(h, s.ayar), s.ayar)}</div>
      <div style="display:grid;gap:14px;align-content:start">
        ${h.ikinci ? `<div class="kart"><div class="ust-yazi">Haftanın ikinci oyunu</div>${birimKarti(h.ikinci, true)}</div>` : ""}
        ${h.ek ? `<div class="kart"><div class="ust-yazi">Ek ders saati taktiği</div>${birimKarti(h.ek, true)}</div>` : ""}
        ${vKart(h.ana.id || h.ana.oyun, h.ana.ad)}
        <div class="kart"><div class="ust-yazi">Sıradaki haftalar</div>${sonraki.map((x) => `<p style="margin:6px 0"><a href="#hafta/${x.no}">${x.no}. hafta · ${tarihYaz(x.pzt)}</a><br><small class="not">${esc(x.ana.ad)}</small></p>`).join("")}</div>
      </div></div>
      ${eksik.length ? `<div class="uyari"><b>${eksik.length} oyunun bilgisi eksik ya da teyit bekliyor:</b> ${eksik.map((o) => esc(o.ad)).join(", ")}. <a href="#eksikler">Listeyi gör</a></div>` : ""}`);
  };

  // ---------- yıllık plan ----------
  const kazanimlar = (u) => { const o = birimOyun(u); if (!o) return []; if (u.tur === "taktik") return [`${u.ad.split(":")[0]} taktiğini oyunda uygular.`, ...(o.kazanim || []).slice(-1)]; return (o.kazanim || []).slice(0, 2); };
  // ---------- Maarif 2026 öğrenme çıktıları (veri/ooezo.js) ----------
  // Her oyun bir temaya bağlanır; dersin türü (tanışma/kurallar, uygulama, taktik, turnuva) o temanın hangi çıktılarının işlendiğini belirler.
  // Tasarım çıktıları (2.x.5-6 gibi) ile Sözel ve Zekâ Soruları temaları derslerde değil performans görevlerinde karşılanır.
  const OYUN_TEMA = { 1: ["qbitz", "qbitz-extreme", "qbitz-junior", "iq-puzzler-pro", "iq-fit", "iq-focus", "pentomino", "tangramlar", "tangramino", "block-buddies", "pattern-play", "legolino", "becerikli-yapilar", "zeka-kupu", "kk-pentomino-kk", "triangle-game", "match-madness", "rondo-vario", "shapy", "zig-zag", "pomela", "dizios"],
    3: ["mastermind", "suf-suf-tren"], 4: ["kure", "mangala", "pentago", "equilibrio", "motif", "kulami", "abluka", "reversi", "six", "qwirkle", "skippity"], 5: ["look-look", "whatzizz"] };
  const oyunTema = (o) => { if (!o) return 0; for (const t in OYUN_TEMA) if (OYUN_TEMA[t].includes(o.id)) return +t;
    return o.kat === "kagit" ? 3 : o.kat === "turnuva" || o.kat === "strateji" ? 4 : (o.beceri || []).includes("GA") ? 1 : 3; };
  const UC_BOYUT = ["qbitz", "qbitz-extreme", "qbitz-junior", "zeka-kupu", "becerikli-yapilar", "block-buddies", "legolino", "iq-focus"];
  const ISLEMLI = ["kk-kendoku", "kk-kakuro", "kk-islem", "kk-carpmaca", "kk-piramit"];
  // [düzey][tema] -> ders türüne göre çıktı sıra numaraları
  const OOEZO_KURAL = {
    1: { 1: { kural: [1, 2], uyg: [3], taktik: [3, 4, 5] }, 3: { kural: [1], uyg: [2, 3], taktik: [3, 4] }, 4: { kural: [1], uyg: [2], taktik: [3, 4], turnuva: [4] }, 5: { kural: [1], uyg: [2, 3], taktik: [2, 3] } },
    2: { 1: { kural: [1], uyg: [2], taktik: [3, 4] }, 3: { kural: [1], uyg: [2], taktik: [3, 4] }, 4: { kural: [5], uyg: [5], taktik: [5, 2], turnuva: [1, 5] }, 5: { kural: [2], uyg: [1, 4], taktik: [1, 3, 4] } } };
  // Program ortaokul içindir; düzeyi öğretmen seçer, seçmediyse 5-6. sınıf Düzey I, 7-8. sınıf Düzey II sayılır
  // varsayılan kapalı: uygulamayı çoğunlukla turnuvaya hazırlayan eğitmenler kullanıyor; MEB okulları plan ayarlarından açar
  const programDuzey = (A) => { const v = A && A.programDuzey; if (v === "1" || v === "2") return +v; if (v !== "oto") return 0; const n = parseInt(A && A.sinifSeviye, 10); return n >= 7 ? 2 : n >= 5 ? 1 : 0; };
  function birimKod(u, dz, tip) {
    if (!u || !dz || !window.OOEZO) return [];
    if (u.birlesik) return u.birlesik.flatMap((x) => birimKod(x, dz, tip));
    const t = tip || (u.tur === "turnuva" ? "turnuva" : u.tur === "taktik" ? "taktik" : u.tur === "uygulama" ? "uyg" : u.tur === "kural" ? (["Tek kişilik", "Grup oyunu"].includes(u.asama) ? "kuralUyg" : "kural") : "");
    if (!t) return [];
    const tema = t === "turnuva" ? 4 : oyunTema(birimOyun(u)), R = (OOEZO_KURAL[dz] || {})[tema]; if (!R) return [];
    const S = t === "kuralUyg" ? [...R.kural, ...R.uyg] : (R[t] || R.taktik).slice(), o = birimOyun(u);
    // Düzey I ayrıntısı: üç boyutlu parçalı oyunlar 1.1.4'ü, örüntü kuran bulmacalar 1.1.5'i, işlemli bulmacalar 1.3.4'ü de işler
    if (dz === 1 && o) { if (tema === 1 && UC_BOYUT.includes(o.id)) S.push(4); if (t !== "kural" && tema === 1) S.push(5); if (t !== "kural" && tema === 3 && ISLEMLI.includes(o.id)) S.push(4); }
    return [...new Set(S)].map((i) => `OOEZO.${dz}.${tema}.${i}`).filter((k) => OOEZO[k]);
  }
  const kodSira = (a, b) => a.localeCompare(b, "tr", { numeric: true });
  // isinma = false: haftalık kâğıt-kalem ısınması (9 dk) sayılmaz; yıllık planda her satırı tekrar eden kodlarla doldurmasın diye
  function haftaKod(h, A, isinma = true) {
    const dz = programDuzey(A); if (!dz || !h) return [];
    const K = [...birimKod(h.ana, dz), ...birimKod(h.ek, dz), ...birimKod(h.ikinci, dz, "uyg"), ...(isinma && h.kk ? birimKod({ oyun: h.kk.oyun }, dz, h.kk.yeni ? "kuralUyg" : "uyg") : [])];
    return [...new Set(K)].sort(kodSira);
  }
  // Maarif açıkken "öğrenme çıktısı" terimiyle karışmasın diye oyunun kendi kazanımları "Oyun hedefleri" adıyla yazılır
  const kazanimAd = (A) => (programDuzey(A) ? "Oyun hedefleri" : "Kazanımlar");
  const ozMetin = (k) => (window.OOEZO && OOEZO[k] ? OOEZO[k].metin : "");
  const ozKisa = (L) => L.map((k) => `<b>${esc(k)}</b> ${esc(ozMetin(k))}`).join("<br>");
  const ozKod = (L) => L.map((k) => `<b title="${esc(ozMetin(k))}">${esc(k)}</b>`).join(", ");
  const ozListe = (L) => `<ul class="oz-liste">${L.map((k) => { const x = OOEZO[k]; return `<li><b>${esc(k)}</b> ${esc(x.metin)}${x.alt.length ? `<details class="oz-alt"><summary>${x.alt.length} alt madde</summary><ol type="a">${x.alt.map((a) => `<li>${esc(a)}</li>`).join("")}</ol></details>` : ""}</li>`; }).join("")}</ul>`;
  const ozKart = (L, A) => !programDuzey(A) ? "" : `<div class="kart"><div class="ust-yazi">Maarif 2026 · Zekâ Oyunları Modülü · Düzey ${programDuzey(A) === 2 ? "II" : "I"}</div><h2>Öğrenme çıktıları</h2>${L.length ? ozListe(L) : '<p class="not">Bu haftanın dersi bir öğrenme çıktısına bağlı değil (serbest oyun ya da kapanış).</p>'}</div>`;
  const ozDetay = (L, A) => !programDuzey(A) ? "" : `<details class="kart oz-detay"><summary><span class="ust-yazi">Maarif 2026 · Düzey ${programDuzey(A) === 2 ? "II" : "I"}</span><b>Öğrenme çıktıları</b>${L.length ? `<span class="not">${L.map(esc).join(" · ")}</span>` : ""}</summary>${L.length ? ozListe(L) : '<p class="not">Bu haftanın dersi bir öğrenme çıktısına bağlı değil (serbest oyun ya da kapanış).</p>'}</details>`;
  // hafta kartı (Öğretmenler Odası düzeni)
  function haftaKarti(h, bu) {
    const a = h.ana, o = birimOyun(a), gecti = h.no < bu.no, kl = kilitli(h.no);
    const rozet = [];
    if (a.tur === "turnuva" || a.tur === "kapanis") rozet.push(`<span class="rozet turnuva">${a.tur === "kapanis" ? "Kapanış" : "Turnuva"}</span>`);
    else { if (a.asama && !a.sikistirilmis) rozet.push(`<span class="rozet">${esc(a.asama)}</span>`); if (a.tur === "taktik" && a.asama !== "Taktik") rozet.push('<span class="rozet kk">Taktik</span>'); }
    if (a.sikistirilmis || (h.ek && h.ek.sikistirilmis)) rozet.push('<span class="rozet sik">2 konu · 1 saat</span>');
    if (h.kk) rozet.push(`<span class="rozet kk">✎ Kâğıt-kalem: ${esc(h.kk.ad)}${h.kk.yeni ? " (yeni)" : ""}</span>`);
    h.notlar.forEach((n) => rozet.push(`<span class="rozet tatil">${esc(n)}</span>`));
    return `<a class="hk${h.no === bu.no ? " simdi" : gecti ? " gecti" : ""}${kl ? " kilitli" : ""}" href="#hafta/${h.no}">
      <div class="hk-ust"><span class="hk-no">${kl ? "🔒 " : ""}${h.no}. HAFTA</span><span>${tarihYaz(h.pzt)} – ${tarihYaz(h.cuma)} · ${sinif().ayar.saat} ders saati</span></div>
      ${o ? `<div class="hk-oyun">${rozetKat(o.kat)}${esc(o.ad)}</div>` : ""}<div class="hk-ad">${esc(a.ad)}</div>
      ${h.ek ? `<div class="hk-ek">+ ${esc(h.ek.ad)}</div>` : ""}${h.ikinci ? `<div class="hk-ek">Grup: ${esc(h.ikinci.ad)}</div>` : ""}
      <div class="hk-alt">${rozet.join("")}</div></a>`;
  }
  sayfalar.yillik = (gorunum) => {
    if (gorunum === "baski") { const P = plan(), s = sinif(); onizle(yillikBaski(P, s), "#yillik/tablo", `${s.ad} · yıllık plan (A4 yatay, ${P.plan.length} hafta)`, ...(programDuzey(s.ayar) ? ["#yillik/cerceve", "MEB çerçeve biçimi"] : [])); return; }
    if (gorunum === "cerceve" || gorunum === "excel") {
      const P = plan(), s = sinif();
      if (!programDuzey(s.ayar)) { sahne(`<div class="kart"><h1>MEB çerçeve biçimi</h1><p>Bu biçim öğrenme çıktılarıyla hazırlanır. Plan ayarlarında "Maarif programı" seçeneğini açın.</p><div class="dugmeler"><a class="dugme ana" href="#kurulum">Sınıf ayarları</a><a class="dugme" href="#yillik/tablo">Geri</a></div></div>`); return; }
      if (gorunum === "excel") { cerceveExcel(P, s); history.replaceState(null, "", "#yillik/cerceve"); }
      onizle(cerceveBaski(P, s), "#yillik/tablo", `${s.ad} · MEB çerçeve yıllık plan biçimi (A4 yatay)`, "#yillik/baski", "Sade biçim");
      const ust = $(".onizleme-ust"), b = document.createElement("button"); b.className = "dugme"; b.textContent = "⬇ Excel (.xlsx) indir"; b.onclick = () => cerceveExcel(P, s);
      ust.insertBefore(b, ust.children[2]); return;
    }
    if (gorunum !== "tablo") {
      const P = plan(), s = sinif(), bu = buHafta(P), I = P.saat, aylar = [];
      P.plan.forEach((h) => { const d = PLAN.tarih(h.pzt), k = d.getFullYear() * 12 + d.getMonth(); let b = aylar.find((x) => x.k === k); if (!b) aylar.push((b = { k, ad: `${AYLAR[d.getMonth()]} ${d.getFullYear()}`, L: [] })); b.L.push(h); });
      sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${esc(s.ad)} · ${s.ayar.model === "ikili" ? "turnuva + grup oyunu" : "her hafta tek oyun"} · ${s.ayar.bicim === "istasyon" ? "istasyon düzeni" : "bütün sınıf aynı oyun"}</div><h1>${esc(s.ad)} yıllık planı 2026-2027</h1>
        <p>${P.ozet.hafta} hafta. Haftaya tıklayın: günlük plan, slaytlı ders anlatımı, testler ve slaytlı etkinlik açılır.</p></div>
        <div class="dugmeler"><a class="dugme ana" href="#hafta/${bu.no}">Bu haftaya git →</a><a class="dugme" href="#yillik/baski">Yıllık planı yazdır</a>${programDuzey(s.ayar) ? `<a class="dugme" href="#yillik/cerceve">MEB çerçeve biçimi</a>` : ""}<a class="dugme" href="#yillik/tablo">Tablo görünümü</a></div></div>
        <div class="saat-serit"><div><b>${I.ihtiyac}</b><span>ders saati gerekli (${I.konu} konu + ${I.ozel} turnuva/kapanış)</span></div><div><b>${I.kapasite}</b><span>ders saatine yerleşiyor</span></div>
          ${I.birlesen ? `<div><b>${I.birlesen}</b><span>sıkıştırılmış ders (2 konu · 1 saat)</span></div>` : ""}<div class="${P.sigmayan.length ? "eksik" : ""}"><b>${P.sigmayan.length}</b><span>konu sığmadı</span></div><a class="dugme kucuk" href="#kurulum">Saat ve oyun ayarları</a></div>
        ${P.sigmayan.length ? `<details class="uyari"><summary><b>${P.sigmayan.length} konu bu yıla sığmadı.</b> Görmek için açın.</summary><p>${P.sigmayan.map((u) => `${esc((oyun(u.oyun) || {}).ad)}: ${esc(u.ad)}`).join(" · ")}</p><p class="not">Sığdırmak için Plan ayarları → "Ders saati yetmezse" bölümünden iki konuyu tek saate sıkıştırabilir, haftalık ders saatini artırabilir ya da bazı oyunların seçimini kaldırabilirsiniz. Bu konular oyun sayfalarında hazır durur.</p></details>` : ""}
        ${aylar.map((b) => `<section class="ay-blok"><h2>${b.ad}</h2><div class="haftalar">${b.L.map((h) => haftaKarti(h, bu)).join("")}</div></section>`).join("")}`);
      return;
    }
    const P = plan(), s = sinif(), bu = buHafta(P); let ay = -1;
    const satir = (h) => { const d = PLAN.tarih(h.pzt), a = h.ana, o = birimOyun(a); let r = "";
      if (d.getMonth() !== ay) { ay = d.getMonth(); r += `<tr class="ay"><td colspan="6">${AYLAR[ay]} ${d.getFullYear()}</td></tr>`; }
      return r + `<tr class="${h.no === bu.no ? "bu" : ""}${kilitli(h.no) ? " kilitli" : ""}"><td><a href="#hafta/${h.no}">${kilitli(h.no) ? "🔒 " : ""}${h.no}. hafta</a><br><small class="not">${tarihYaz(h.pzt)} – ${tarihYaz(h.cuma)}</small>${h.notlar.length ? `<br><small style="color:#9b2c1c">${h.notlar.map(esc).join("; ")}</small>` : ""}</td>
        <td>${o ? rozetKat(o.kat) + "<br><b>" + esc(o.ad) + "</b>" : '<span class="rozet turnuva">Turnuva</span>'}</td>
        <td><b>${esc(a.ad)}</b><br><small class="not">${esc(a.asama || "")}</small>${h.kk ? `<br><small style="color:#9a6510">✎ Kâğıt-kalem: ${esc(h.kk.ad)}${h.kk.yeni ? " (yeni)" : ""}</small>` : ""}</td>
        <td><small>${ozKisa(haftaKod(h, s.ayar, false))}${kazanimlar(a).length ? `<br><span class="not">${kazanimlar(a).map(esc).join("<br>")}</span>` : ""}</small></td>
        <td><small>${h.ikinci ? esc(h.ikinci.ad) : ""}${h.ek ? (h.ikinci ? "<br>" : "") + "Ek saat: " + esc(h.ek.ad) : ""}</small></td>
        <td><small>${h.kagitlar.map((k, i) => `${i + 1}. ${esc((oyun(k.oyun) || {}).ad)} · ${esc(k.ad)}`).join("<br>")}</small></td></tr>`; };
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${esc(s.ad)} · ${P.ozet.hafta} hafta · ${s.ayar.saat} saat/hafta · ${s.ayar.model === "ikili" ? "turnuva + grup oyunu" : "her hafta tek oyun"} · ${s.ayar.bicim === "istasyon" ? "istasyon düzeni" : "bütün sınıf aynı oyun"}</div><h1>Yıllık plan 2026-2027</h1>
      <p>Önce turnuva oyunları (her aya iki oyun), sonra iki kişilik strateji oyunları; taktikler yıl boyunca yayıldı. Dönem sonlarında sınıf turnuvası.</p></div>
      <div class="dugmeler"><a class="dugme ana" href="#yillik/baski">Yazdır (A4 yatay)</a>${programDuzey(s.ayar) ? `<a class="dugme" href="#yillik/cerceve">MEB çerçeve biçimi</a><a class="dugme" href="#yillik/excel">⬇ Excel</a>` : ""}<a class="dugme" href="#yillik">Kart görünümü</a><a class="dugme" href="#kurulum">Ayarları değiştir</a></div></div>
      <div class="istatistik"><div><b>${P.ozet.turnuva}</b><span>turnuva oyunu</span></div><div><b>${P.ozet.strateji}</b><span>strateji oyunu</span></div><div><b>${P.ozet.grup}</b><span>grup oyunu</span></div><div><b>${P.ozet.tek}</b><span>tek kişilik oyun</span></div><div><b>${P.plan.filter((h) => h.ana.tur === "taktik").length + P.plan.filter((h) => h.ek).length}</b><span>taktik dersi</span></div><div><b>${P.plan.reduce((t, h) => t + h.kagitlar.length, 0)}</b><span>etkinlik kâğıdı</span></div></div>
      ${P.sigmayan.length ? `<details class="uyari"><summary><b>${P.sigmayan.length} taktik dersi bu yıla sığmadı.</b> Görmek için açın.</summary><p>${P.sigmayan.map((u) => `${esc((oyun(u.oyun) || {}).ad)}: ${esc(u.ad)}`).join(" · ")}</p><p class="not">Daha çok taktik sığdırmak için: haftalık ders saatini artırın, "Her hafta tek oyun" düzenini seçin (2+ saatte ikinci saate taktik eklenir) ya da az kullandığınız strateji/tek kişilik oyunların seçimini kaldırın. Bu taktikler oyun sayfalarında hazır durur.</p></details>` : ""}
      <div style="overflow:auto"><table class="tablo"><thead><tr><th>Hafta</th><th>Oyun</th><th>Konu / taktik</th><th>${programDuzey(s.ayar) ? "Öğrenme çıktıları / oyun hedefleri" : "Kazanımlar"}</th><th>${s.ayar.model === "ikili" ? "Grup oyunu" : "Ek saat"}</th><th>Etkinlik kâğıtları (5)</th></tr></thead><tbody>${P.plan.map(satir).join("")}</tbody></table></div>`);
  };
  function yillikBaski(P, s) {
    const g = genel(), satirlar = P.plan.map((h) => { const a = h.ana, o = birimOyun(a); return `<tr><td>${h.no}</td><td>${tarihYaz(h.pzt)}<br>${tarihYaz(h.cuma)}</td><td>${o ? esc(o.ad) : "Turnuva"}</td><td>${esc(a.ad)}</td><td>${haftaKod(h, s.ayar, false).map((k) => `<b>${esc(k)}</b> ${esc(ozMetin(k))}`).join("<br>")}${haftaKod(h, s.ayar, false).length && kazanimlar(a).length ? "<br><i>Oyun hedefleri:</i> " : ""}${kazanimlar(a).map(esc).join(" ")}</td><td>${h.ikinci ? esc(h.ikinci.ad) : ""}${h.ek ? esc(h.ek.ad) : ""}</td><td>${h.kagitlar.map((k) => esc(k.ad)).join(", ")}</td><td>${h.notlar.map(esc).join("; ")}</td></tr>`; });
    const baslik = `<tr><th>Hf.</th><th>Tarih</th><th>Oyun</th><th>Konu / taktik</th><th>${programDuzey(s.ayar) ? "Öğrenme çıktıları (OOEZO) / oyun hedefleri" : "Kazanımlar"}</th><th>${s.ayar.model === "ikili" ? "Grup oyunu" : "Ek saat"}</th><th>Etkinlik kâğıtları</th><th>Not</th></tr>`;
    // satırlar yükseklikleri ölçülerek sayfalara bölünür (öğrenme çıktısı metinleri satırları uzatır)
    const olc = document.createElement("div"); olc.style.cssText = "position:absolute;left:-10000px;top:0";
    olc.innerHTML = `<div class="a4 yatay"><table class="yp${programDuzey(s.ayar) ? " oz" : " sade"}">${baslik}${satirlar.join("")}</table></div>`; document.body.appendChild(olc);
    const Y = [...olc.querySelectorAll("tr")].map((tr) => tr.getBoundingClientRect().height), mm = olc.firstChild.getBoundingClientRect().width / 297; olc.remove();
    // kullanılabilir yükseklik: 210 mm − 11 mm alt boşluk − 23 mm üst bilgi − 2 mm pay; son sayfada imza satırı için 14 mm daha
    const sinir = (210 - 11 - 23 - 2) * mm - Y[0], imza = 14 * mm, sayfa = []; let L = [], top = 0;
    satirlar.forEach((r, i) => { const y = Y[i + 1]; if (L.length && top + y > sinir) { sayfa.push(L); L = []; top = 0; } L.push(r); top += y; });
    if (L.length > 1 && top + imza > sinir) { sayfa.push(L.slice(0, -1)); L = L.slice(-1); } if (L.length) sayfa.push(L);
    return sayfa.map((L, i) => `<div class="a4 yatay"><div class="k-ust"><b>${esc(g.okul || "")} · AKIL VE ZEKA OYUNLARI YILLIK PLANI 2026-2027</b><span>${esc(s.ad)} · ${s.ayar.saat} saat/hafta · Sayfa ${i + 1}/${sayfa.length}</span></div>
      <table class="yp${programDuzey(s.ayar) ? " oz" : " sade"}">${baslik}${L.join("")}</table>
      ${i === sayfa.length - 1 ? `<p style="margin-top:6mm;font-size:9pt">Öğretmen: ${esc(g.ogretmen || "..............................")} &nbsp;&nbsp;&nbsp; Okul müdürü: ..............................</p>` : ""}</div>`).join("") + ozBaskiListe(P, s, g);
  }
  // ---------- MEB çerçeve yıllık plan biçimi ----------
  // Sütunlar MEB 2026-2027 taslak çerçeve yıllık planlarındaki düzen: süre (ay, hafta, ders saati), tema ve konu (içerik çerçevesi),
  // öğrenme çıktıları ve süreç bileşenleri, öğrenme kanıtları, programlar arası bileşenler, belirli gün ve haftalar, farklılaştırma, okul temelli planlama.
  const CP_FARK = "Öğrencilerin ilgi, ihtiyaç ve istekleri göz önünde bulundurularak öğretmen tarafından hazırbulunuşluk düzeyi, öğrenme hızı ve öğrenme profillerine göre gruplandırma yapılarak; içerik, süreç, öğrenme ortamı ve ürün boyutlarında uyarlamalar geliştirilerek planlanır ve yürütülür. Zenginleştirme: üst düzey düşünme gerektiren, farklı zorluk düzeylerinde etkinlikler (zor seviye kâğıtlar, strateji yazma, oyun tasarlama). Destekleme: daha fazla zaman ve tekrar gerektiren öğrenciler için kural tekrarı, eşli oyun, kolay seviye kâğıtlar. Ders kitabında farklılaştırma etkinliği yer almaz.";
  const CP_OTP = "Zümre öğretmenler kurulu tarafından ders kapsamında yapılması kararlaştırılan okul dışı öğrenme etkinlikleri; yerel çalışmalar, sosyal etkinlikler, proje ve okuma çalışmaları, araştırma ve gözlem gibi çalışmalar için ayrılan süredir. Süre eğitim öğretim yılı başında planlanır, okulun, öğrencinin ve çevrenin ihtiyaçlarına göre yıl içinde güncellenebilir. Örnek: okul zekâ oyunları turnuvası, aile ile oyun günü, kütüphanede oyun köşesi.";
  // baskıda dar sütuna kısa özet; tam metin son sayfada ve Excel'de
  const CP_FARK_KISA = "Zenginleştirme: zor seviye kâğıtlar, strateji yazma, oyun tasarlama.\nDestekleme: kural tekrarı, eşli oyun, kolay seviye kâğıtlar.\n(Açıklama son sayfada)";
  const CP_OTP_KISA = "Zümre kararıyla okul dışı öğrenme etkinlikleri (turnuva, aile oyun günü vb.).\n(Açıklama son sayfada)";
  const CP_OTP_HAFTA = ["2026-10-19", "2026-12-21", "2027-03-22", "2027-05-24"]; // MEB çerçeve planlarındaki örnek yerler (bu haftalardan sonra)
  // \u00ad: dar başlıklarda heceden bölünme yeri (Excel'e yazılırken çıkarılır)
  const CP_BASLIK = [["AY", 9], ["HAFTA", 15], ["DERS SAATİ", 10], ["TEMA", 17], ["KONU (İÇERİK ÇERÇEVESİ)", 23], ["ÖĞRENME ÇIKTILARI", 42], ["SÜREÇ BİLEŞENLERİ", 50], ["ÖĞRENME KANITLARI", 17],
    ["SOSYAL-DUYGUSAL ÖĞRENME BECERİLERİ", 18], ["DEĞERLER", 15], ["OKURYAZAR\u00adLIK BECERİLERİ", 14], ["BELİRLİ GÜN VE HAFTALAR", 16], ["FARKLI\u00adLAŞTIRMA", 14], ["OKUL TEMELLİ PLANLAMA", 14]];
  const CP_UST = [["SÜRE", 3], ["TEMA - İÇERİK ÇERÇEVESİ", 2], ["ÖĞRENME ÇIKTILARI VE SÜREÇ BİLEŞENLERİ", 2], ["ÖĞRENME KANITLARI", 1], ["PROGRAMLAR ARASI BİLEŞENLER", 3], ["BELİRLİ GÜN VE HAFTALAR", 1], ["FARKLILAŞTIRMA", 1], ["OKUL TEMELLİ PLANLAMA", 1]];
  // grup i'nin ilk sütunu, sütun i'nin grubu; adı alt başlıkla aynı tek sütunlu gruplar
  const cpSutun = (g) => CP_UST.slice(0, g).reduce((t, [, n]) => t + n, 0);
  const cpGrup = (c) => { let t = 0; for (let g = 0; g < CP_UST.length; g++) { t += CP_UST[g][1]; if (c < t) return g; } return -1; };
  const cpTekSutun = () => new Set(CP_UST.map(([ad, n], g) => (n === 1 && CP_BASLIK[cpSutun(g)][0].replace(/\u00ad/g, "") === ad ? g : -1)).filter((g) => g >= 0));
  const cpTarih = (h) => { const a = PLAN.tarih(h.pzt), b = PLAN.tarih(h.cuma), g = (d) => String(d.getDate()).padStart(2, "0");
    return a.getMonth() === b.getMonth() ? `${g(a)}-${g(b)} ${AYLAR[a.getMonth()]}` : `${g(a)} ${AYLAR[a.getMonth()]}-${g(b)} ${AYLAR[b.getMonth()]}`; };
  const birlesikKume = (L) => [...new Set(L.flat())];
  // satırlar: {tur: "hafta"|"tatil"|"otp", hucre: [12 metin]} — farklılaştırma ve okul temelli planlama sütunları bütün satırlarda birleşik
  function cerceveSatirlar(P, s) {
    const A = s.ayar, dz = programDuzey(A), T = window.TAKVIM || { tatiller: [] }, BG = T.belirliGunler || [], R = [];
    const tatiller = T.tatiller.filter((t) => t.ara), donemSon = {}; P.plan.forEach((h) => { donemSon[h.donem] = h.no; });
    let ay = -1;
    P.plan.forEach((h) => {
      tatiller.filter((t) => t.bas < h.pzt && !t.yazildi).forEach((t) => { t.yazildi = true; R.push({ tur: "tatil", metin: `${t.ad.toLocaleUpperCase("tr")}: ${tarihYaz(t.bas)} – ${tarihYaz(t.bit, 1)}` }); });
      const kod = haftaKod(h, A, false), tema = [...new Set(kod.map((k) => OOEZO[k].tema))].sort(), B = tema.map((t) => (window.OOEZO_BILESEN || {})[`${dz}-${t}`]).filter(Boolean);
      const a = h.ana, o = birimOyun(a), m = PLAN.tarih(h.pzt).getMonth();
      const onEk = (u) => { const x = birimOyun(u); return x && !u.ad.toLocaleLowerCase("tr").startsWith(x.ad.toLocaleLowerCase("tr")) ? x.ad + ": " : ""; };
      const konu = [`${onEk(a)}${a.ad}`, h.ek ? `${onEk(h.ek)}${h.ek.ad}` : "", h.ikinci ? `Grup oyunu: ${h.ikinci.ad}` : "", h.kk ? `Isınma: ${h.kk.ad} (kâğıt-kalem)` : ""].filter(Boolean);
      const olcme = ["Gözlem formu", h.kagitlar.length ? "Etkinlik kâğıdı" : "", h.kk ? "Kâğıt-kalem bulmacası" : "", a.tur === "turnuva" ? "Turnuva sonuç tablosu" : "", donemSon[h.donem] === h.no ? "Performans görevi" : "", a.tur === "kapanis" ? "Öz değerlendirme" : ""].filter(Boolean);
      const surec = kod.filter((k) => OOEZO[k].alt.length).map((k) => `${k}\n${OOEZO[k].alt.map((x, i) => `${"abcdefgh"[i]}) ${x}`).join("\n")}`);
      R.push({ tur: "hafta", h, hucre: [m !== ay ? AYLAR[m].toLocaleUpperCase("tr") : "", `${h.no}. Hafta:\n${cpTarih(h)}`, String(A.saat || 1),
        tema.map((t) => OOEZO_TEMA[t].toLocaleUpperCase("tr")).join("\n") || (a.tur === "kapanis" ? "KAPANIŞ" : ""), konu.join("\n"),
        kod.map((k) => `${k} ${OOEZO[k].metin}`).join("\n"), surec.join("\n"), olcme.join("\n"),
        birlesikKume(B.map((b) => b.sdb)).join(", "), birlesikKume(B.map((b) => b.deger)).join(", "), birlesikKume(B.map((b) => b.ob)).join(", "),
        BG.filter((x) => x.hafta === h.pzt).map((x) => x.ad).join("\n") || h.notlar.filter((n) => !/karne|sonu/i.test(n)).join("\n")] });
      ay = m;
      if (CP_OTP_HAFTA.includes(h.pzt)) R.push({ tur: "otp", metin: "OKUL TEMELLİ PLANLAMA*" });
    });
    tatiller.forEach((t) => { delete t.yazildi; });
    return R;
  }
  const cpBaslikMetni = (s) => { const g = genel(), dz = programDuzey(s.ayar), sv = parseInt(s.ayar.sinifSeviye, 10);
    return `2026-2027 EĞİTİM ÖĞRETİM YILI ${g.okul ? esc(g.okul.toLocaleUpperCase("tr")) + " " : ""}${sv ? sv + ". SINIF " : ""}OYUN VE OYUN ETKİNLİKLERİ DERSİ (ZEKÂ OYUNLARI MODÜLÜ · DÜZEY ${dz === 2 ? "II" : "I"}) YILLIK PLANI`; };
  const CP_DAYANAK = "Bu yıllık plan; \"Millî Eğitim Bakanlığı Eğitim Öğretim Çalışmalarının Planlı Yürütülmesine İlişkin Yönerge\", \"Türkiye Yüzyılı Maarif Modeli Öğretim Programları Ortak Metni\", \"Ortaokul Oyun ve Oyun Etkinlikleri Dersi Öğretim Programı Zekâ Oyunları Modülü\" ve \"M.E.B. 2026-2027 Eğitim ve Öğretim Yılı Çalışma Takvimi\" esas alınarak, MEB taslak çerçeve yıllık planlarının sütun düzeninde hazırlanmıştır. Belirli gün ve haftalar MEB 2026-2027 çerçeve planlarından alınmıştır.\n* Okul temelli planlama haftaları örnek olarak gösterilmiştir; zümre öğretmenler kurulu kararına göre düzenlenmelidir.";
  function cerceveBaski(P, s) {
    const g = genel(), R = cerceveSatirlar(P, s), br = (x) => esc(x).replace(/\n/g, "<br>");
    const tek = cpTekSutun(), bas = `<colgroup>${CP_BASLIK.map(([, w]) => `<col style="width:${w}mm">`).join("")}</colgroup><tr>${CP_UST.map(([ad, n], i) => tek.has(i) ? `<th rowspan="2">${CP_BASLIK[cpSutun(i)][0]}</th>` : `<th colspan="${n}">${ad}</th>`).join("")}</tr><tr>${CP_BASLIK.map(([ad], i) => (tek.has(cpGrup(i)) ? "" : `<th>${ad}</th>`)).join("")}</tr>`;
    const satir = (r, ilk, n) => { const birlesik = ilk ? `<td rowspan="${n}" class="cp-uzun">${br(CP_FARK_KISA)}</td><td rowspan="${n}" class="cp-uzun">${br(CP_OTP_KISA)}</td>` : "";
      return r.tur === "hafta" ? `<tr>${r.hucre.map((x, i) => `<td${i < 3 ? ' class="cp-ort"' : ""}>${i === 5 || i === 6 ? br(x).replace(/(OOEZO\.\d\.\d\.\d)/g, "<b>$1</b>") : br(x)}</td>`).join("")}${birlesik}</tr>` : `<tr class="cp-${r.tur}"><td colspan="12">${esc(r.metin)}</td>${birlesik}</tr>`; };
    // ölçerek sayfalara böl (birleşik sütunlar ölçümde yok; her sayfanın ilk satırında rowspan ile eklenir)
    const olc = document.createElement("div"); olc.style.cssText = "position:absolute;left:-10000px;top:0";
    olc.innerHTML = `<div class="a4 yatay cp"><table class="cp-tablo">${bas}${R.map((r) => satir(r, false)).join("")}</table></div>`; document.body.appendChild(olc);
    const mm = olc.firstChild.getBoundingClientRect().width / 297, Y = [...olc.querySelectorAll("tr")].map((tr) => tr.getBoundingClientRect().height), basY = Y[0] + Y[1]; olc.remove();
    const sinir = (210 - 16 - 14) * mm - basY, sayfa = []; let L = [], top = 0;
    R.forEach((r, i) => { const y = Y[i + 2]; if (L.length && top + y > sinir) { sayfa.push(L); L = []; top = 0; } L.push(r); top += y; }); if (L.length) sayfa.push(L);
    const son = `<p class="cp-dayanak"><b>Farklılaştırma:</b> ${esc(CP_FARK)}</p><p class="cp-dayanak"><b>Okul temelli planlama:</b> ${esc(CP_OTP)}</p><p class="cp-dayanak">${br(CP_DAYANAK)}</p><div class="cp-imza"><div>${esc(g.ogretmen || "")}<br>Ders Öğretmeni</div><div>…/…/2026<br>UYGUNDUR<br><br>${esc(g.mudur || "")}<br>Okul Müdürü</div></div>`;
    return sayfa.map((L, i) => `<div class="a4 yatay cp"><div class="cp-ust">${cpBaslikMetni(s)}<span>${esc(s.ad)} · Sayfa ${i + 1}/${sayfa.length + 1}</span></div>
      <table class="cp-tablo">${bas}${L.map((r, j) => satir(r, j === 0, L.length)).join("")}</table></div>`).join("")
      + `<div class="a4 yatay cp"><div class="cp-ust">${cpBaslikMetni(s)}<span>${esc(s.ad)} · Sayfa ${sayfa.length + 1}/${sayfa.length + 1}</span></div>${son}</div>`;
  }
  // ---------- Excel (.xlsx) yazıcı: sıkıştırmasız ZIP + SpreadsheetML (kütüphanesiz) ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
  function zipYap(dosyalar) { // [[ad, metin]] -> Blob (STORE)
    const te = new TextEncoder(), parca = [], merkez = []; let ofs = 0;
    const u16 = (v) => [v & 255, (v >>> 8) & 255], u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    dosyalar.forEach(([ad, metin]) => { const a = te.encode(ad), v = te.encode(metin), c = CRC(v);
      const yerel = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(v.length), ...u32(v.length), ...u16(a.length), ...u16(0)]);
      parca.push(yerel, a, v);
      merkez.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(v.length), ...u32(v.length), ...u16(a.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(ofs)]), a);
      ofs += yerel.length + a.length + v.length; });
    const mBoy = merkez.reduce((t, x) => t + x.length, 0);
    const son = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(dosyalar.length), ...u16(dosyalar.length), ...u32(mBoy), ...u32(ofs), ...u16(0)]);
    return new Blob([...parca, ...merkez, son], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  // sayfa: { ad, genislik: [karakter], satirlar: [[{v, s}]], yukseklik: {satır: pt}, birlesik: ["A1:N1"], tekrar: "1:3" }
  function xlsxYap(sf) {
    const x = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
    const sut = (i) => { let s = ""; i++; while (i) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; };
    const satirXml = sf.satirlar.map((r, ri) => `<row r="${ri + 1}"${sf.yukseklik && sf.yukseklik[ri] ? ` ht="${sf.yukseklik[ri]}" customHeight="1"` : ""}>${r.map((c, ci) => c == null ? "" : `<c r="${sut(ci)}${ri + 1}" s="${c.s || 0}" t="inlineStr"><is><t xml:space="preserve">${x(c.v)}</t></is></c>`).join("")}</row>`).join("");
    const sayfa = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
      <sheetViews><sheetView workbookViewId="0" zoomScale="80"><pane ySplit="${sf.donmus || 0}" topLeftCell="A${(sf.donmus || 0) + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
      <cols>${sf.genislik.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${satirXml}</sheetData>
      ${sf.birlesik.length ? `<mergeCells count="${sf.birlesik.length}">${sf.birlesik.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : ""}
      <pageMargins left="0.25" right="0.25" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
    const stil = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <fonts count="3"><font><sz val="8"/><name val="Calibri"/></font><font><b/><sz val="8"/><name val="Calibri"/></font><font><b/><sz val="12"/><name val="Calibri"/></font></fonts>
      <fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD9E2F3"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFCE4D6"/></patternFill></fill></fills>
      <borders count="2"><border/><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>
      <cellXfs count="6"><xf/>
      <xf fontId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>
      <xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" horizontal="center" vertical="center"/></xf>
      <xf fontId="2" applyFont="1" applyAlignment="1"><alignment wrapText="1" horizontal="center" vertical="center"/></xf>
      <xf fontId="1" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
      <xf fontId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs></styleSheet>`;
    return zipYap([
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${x(sf.ad.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets>${sf.tekrar ? `<definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">'${x(sf.ad.slice(0, 31))}'!$${sf.tekrar.replace(":", ":$")}</definedName></definedNames>` : ""}</workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", stil], ["xl/worksheets/sheet1.xml", sayfa]]);
  }
  function cerceveExcel(P, s) {
    const R = cerceveSatirlar(P, s), n = CP_BASLIK.length, son = String.fromCharCode(64 + n), H = (v, st = 1) => ({ v, s: st });
    const satirlar = [[H(cpBaslikMetni(s).replace(/&amp;/g, "&"), 3)], [], [], []], birlesik = [`A1:${son}1`], yuk = { 0: 30, 1: 18, 2: 42 };
    let c = 0; CP_UST.forEach(([ad, k]) => { satirlar[1][c] = H(ad, 2); for (let j = 1; j < k; j++) satirlar[1][c + j] = H("", 2); if (k > 1) birlesik.push(`${String.fromCharCode(65 + c)}2:${String.fromCharCode(64 + c + k)}2`); c += k; });
    CP_BASLIK.forEach(([ad], i) => { satirlar[2][i] = H(ad.replace(/\u00ad/g, ""), 2); });
    cpTekSutun().forEach((g) => { const c = cpSutun(g), L = String.fromCharCode(65 + c); satirlar[2][c] = H("", 2); birlesik.push(`${L}2:${L}3`); });
    satirlar.length = 3;
    R.forEach((r) => { if (r.tur === "hafta") satirlar.push(r.hucre.map((v) => H(v))); else { const row = [H(r.metin, 4)]; for (let j = 1; j < 12; j++) row.push(H("", 4)); satirlar.push(row); birlesik.push(`A${satirlar.length}:L${satirlar.length}`); } });
    const ilk = 4, sonS = satirlar.length; satirlar[ilk - 1][12] = H(CP_FARK); satirlar[ilk - 1][13] = H(CP_OTP);
    for (let i = ilk; i < sonS; i++) { satirlar[i][12] = H(""); satirlar[i][13] = H(""); }
    birlesik.push(`M${ilk}:M${sonS}`, `N${ilk}:N${sonS}`);
    satirlar.push([], [H(CP_DAYANAK, 5)]); birlesik.push(`A${satirlar.length}:${son}${satirlar.length}`); yuk[satirlar.length - 1] = 54;
    const g = genel(); satirlar.push([], [null, null, H(`${g.ogretmen || "........................"}\nDers Öğretmeni`, 5), null, null, null, null, null, null, null, H(`…/…/2026\nUYGUNDUR\n${g.mudur || "........................"}\nOkul Müdürü`, 5)]); yuk[satirlar.length - 1] = 60;
    const blob = xlsxYap({ ad: "Yıllık Plan", genislik: CP_BASLIK.map(([, w]) => Math.round(w * 0.55 + 2)), satirlar, birlesik, yukseklik: yuk, donmus: 3, tekrar: "1:3" });
    const a = document.createElement("a"), ad = `${s.ad} Oyun ve Oyun Etkinlikleri Yillik Plan 2026-2027.xlsx`.replace(/[\\/:*?"<>|]/g, "-");
    a.href = URL.createObjectURL(blob); a.download = ad; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    bildir("Excel dosyası indirildi: " + ad);
  }
  // yıllık plan baskısının son sayfası: planda geçen öğrenme çıktılarının tam metni
  function ozBaskiListe(P, s, g) {
    const dz = programDuzey(s.ayar); if (!dz) return "";
    const L = [...new Set(P.plan.flatMap((h) => haftaKod(h, s.ayar, false)))].sort(kodSira); if (!L.length) return "";
    const kalan = Object.keys(OOEZO).filter((k) => OOEZO[k].duzey === dz && !L.includes(k)).sort(kodSira);
    const G = new Set((window.GOREVLER || []).flatMap((x) => x.cikti)), gorevde = kalan.filter((k) => G.has(k)), hicbiri = kalan.filter((k) => !G.has(k));
    return `<div class="a4 yatay"><div class="k-ust"><b>${esc(g.okul || "")} · AKIL VE ZEKA OYUNLARI YILLIK PLANI 2026-2027</b><span>${esc(s.ad)} · Öğrenme çıktıları</span></div>
      <h1>Planda geçen öğrenme çıktıları · Düzey ${dz === 2 ? "II" : "I"}</h1><p class="k-yon">Kaynak: MEB 2026 Ortaokul Oyun ve Oyun Etkinlikleri Dersi Öğretim Programı, Zekâ Oyunları Modülü. Aşağıda planda geçen bütün çıktılar bir arada listelendi.</p>
      <table class="yp oz-baski"><tr><th>Kod</th><th>Öğrenme çıktısı</th><th>Tema</th></tr>${L.map((k) => `<tr><td><b>${esc(k)}</b></td><td>${esc(OOEZO[k].metin)}</td><td>${esc(OOEZO_TEMA[OOEZO[k].tema])}</td></tr>`).join("")}</table>
      ${gorevde.length ? `<p style="font-size:9pt;margin-top:4mm"><b>Performans görevleriyle karşılanan çıktılar:</b> ${gorevde.map(esc).join(", ")} (Performans Görevleri sayfası).</p>` : ""}
      ${hicbiri.length ? `<p style="font-size:9pt;margin-top:2mm"><b>Planda ve görevlerde geçmeyen çıktılar:</b> ${hicbiri.map(esc).join(", ")}. Bunlar için okul temelli planlama saatleri ya da öğretmenin ek etkinlikleri kullanılabilir.</p>` : ""}</div>`;
  }

  // ---------- haftalar listesi ----------
  sayfalar.haftalar = () => {
    const P = plan(), bu = buHafta(P);
    sahne(`<div class="sayfa-ust"><div><h1>Günlük planlar</h1><p>Bir haftayı açın: her ders saatinin planı, istasyon düzeni, etkinlik kâğıtları ve ders anlatımı orada.</p></div></div>
      <div class="izgara">${P.plan.map((h) => { const o = birimOyun(h.ana); return `<a class="kart hafta-ozet${h.no === bu.no ? " simdi" : ""}" style="text-decoration:none;color:inherit" href="#hafta/${h.no}">
        <div class="ust-yazi">${h.no}. hafta · ${tarihYaz(h.pzt)}</div><h3 style="margin:6px 0">${esc(h.ana.ad)}</h3><div class="dugmeler" style="gap:6px">${o ? rozetKat(o.kat) : ""}<span class="rozet">${esc(h.ana.asama || "")}</span>${h.ikinci ? `<span class="rozet grup">+ ${esc(h.ikinci.ad.split(":")[0].replace(" ile tanışma", ""))}</span>` : ""}</div></a>`; }).join("")}</div>`);
  };

  // ---------- hafta sayfası ----------
  sayfalar.hafta = (no, saat) => {
    const P = plan(), s = sinif(), h = P.plan.find((x) => x.no === +no) || buHafta(P), A = s.ayar, sn = Math.min(+saat || 1, A.saat);
    if (kilitli(h.no)) { sahne(kilitKart(`${h.no}. hafta tam sürümde açılır`)); return; }
    const ogrenilen = [...new Set(P.plan.filter((x) => x.no < h.no && x.ana.oyun).map((x) => x.ana.oyun))].reverse();
    const d = PLAN.duzen(h, A, ogrenilen), gp = PLAN.gunlukPlan(h, sn, A), o = birimOyun(h.ana);
    const tazof = o && o.tazof && window.TAZOF_KURAL[o.tazof];
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${h.no}. hafta · ${tarihYaz(h.pzt)} – ${tarihYaz(h.cuma, 1)}${h.notlar.length ? " · " + h.notlar.map(esc).join("; ") : ""}</div><h1>${esc(h.ana.ad)}</h1></div>
      <div class="dugmeler">${h.no > 1 ? `<a class="dugme" href="#hafta/${h.no - 1}">${OK_GERI}Önceki</a>` : ""}${h.no < P.plan.length ? `<a class="dugme" href="#hafta/${h.no + 1}">Sonraki${OK_ILERI}</a>` : ""}</div></div>
      <div class="dugmeler hf-eylem">${h.ana.tur === "turnuva" ? `<a class="dugme vurgu" href="#turnuva/yeni/${h.no}">Turnuvayı başlat (eşleştirme)</a>` : ""}<a class="dugme ana" href="#sunum/${h.no}">▶ Ders anlatımı (slayt)</a>${(h.ana.konular || []).length || (h.ek && (h.ek.konular || []).length) || h.kagitlar.length ? `<a class="dugme" href="#dokun/h/${h.no}">▣ Slaytla etkinlik</a>` : ""}<a class="dugme" href="#sayac/${h.no}/${sn}">⏱ Ders sayacı</a><a class="dugme" href="#gozlem/${(() => { const b = PLAN.iso(new Date()); return b >= h.pzt && b <= h.cuma ? b : h.pzt; })()}">Gözlem formu</a>
        ${tazof ? `<button type="button" class="dugme" data-kural aria-expanded="false" aria-controls="kuralPanel">📜 Oyun kuralları</button>` : ""}
        <details class="hf-menu"><summary class="dugme">Yazdır ▾</summary><div><a href="#gunluk/${h.no}/${sn}">Günlük plan (${sn}. ders saati)</a><a href="#gunluk/${h.no}/hepsi">Bütün ders saatleri</a>${h.kagitlar.length ? `<a href="#kagit/${h.no}">Etkinlik kâğıtları</a><a href="#kagit/${h.no}/cevap">Cevap anahtarı</a>` : ""}${(h.kkKagit || []).length ? `<a href="#kk/${h.no}">Kâğıt-kalem sayfaları</a>` : ""}</div></details></div>
      ${tazof ? `<section class="kart kural-panel" id="kuralPanel" hidden><div class="kp-ust"><h2>TAZOF ${esc(o.tazof)} kuralları <small class="not">rev. ${esc(tazof.revizyon)}</small></h2><button type="button" class="dugme kucuk" data-kural>Kapat ✕</button></div><ol class="kural-liste kp-liste">${tazof.maddeler.map(([n, t]) => `<li value="${n}">${esc(t)}</li>`).join("")}</ol></section>` : ""}
      <div class="iki"><div style="display:grid;gap:14px;align-content:start">
        <div class="kart">${birimKarti(h.ana)}${h.ana.soru ? `<p><b>Tartışma sorusu:</b> ${esc(h.ana.soru)}</p>` : ""}</div>${ozDetay(haftaKod(h, A), A)}
        <div class="kart"><h2>Günlük plan</h2>
          <div class="sekme">${Array.from({ length: A.saat }, (_, i) => `<a class="dugme kucuk${i + 1 === sn ? " ana" : ""}" href="#hafta/${h.no}/${i + 1}">${i + 1}. ders saati</a>`).join("")}</div>
          <div class="bolumler">${gp.bolumler.map((b) => `<div class="bolum"><h4><span>${esc(b.ad)}</span>${b.dk ? `<span class="rozet">${b.dk} dk</span>` : ""}</h4><ul>${b.maddeler.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div>`).join("")}</div>
        </div>
        ${h.ikinci ? `<div class="kart"><div class="ust-yazi">Haftanın ikinci oyunu</div>${birimKarti(h.ikinci, true)}<a class="dugme kucuk" href="#oyun/${h.ikinci.oyun}">Oyun sayfası</a></div>` : ""}
        ${h.ek ? `<div class="kart"><div class="ust-yazi">Ek saat taktiği</div>${birimKarti(h.ek, true)}</div>` : ""}</div>
      <div style="display:grid;gap:14px;align-content:start">
        <div class="kart hazirlik"><h2>Derse hazırlık</h2>
          <section><h4>${d.tur === "istasyon" ? "İstasyon düzeni" : "Eşleşme düzeni"}</h4>
            <ol class="masa-liste">${d.satirlar.map((x) => `<li><b>${esc(x.masa)}</b><span>${esc(x.oyun)}</span><small>${esc(x.tur || "")} · ${x.kisi} öğr.</small></li>`).join("")}</ol><p class="not">${esc(d.not)}</p>${d.tur === "istasyon" && d.satirlar.length > 1 ? `<p class="hz-link"><a href="#sayac/${h.no}/${sn}/istasyon">⏱ İstasyon döndürme zamanlayıcısı</a></p>` : ""}</section>
          ${h.kk ? `<section><h4>Kâğıt-kalem ısınması · ${Math.max(5, Math.min(10, Math.round((A.dk || 40) * 0.22)))} dk</h4><p><b>${esc(h.kk.ad)}</b> ${h.kk.yeni ? '<span class="rozet kk">yeni tür</span>' : '<span class="rozet">tekrar</span>'}</p><p class="not">${esc(h.kk.kural)}</p>
            ${(h.kkKagit || []).length ? `<p class="hz-link"><a href="#kk/${h.no}">${h.kkKagit.length} sayfayı yazdır</a><a href="#kk/${h.no}/cevap">Cevaplar</a><a href="#dokun/k/${h.kkKagit[0].oyun}/${h.kkKagit[0].konu}">☝ Dokunmatik</a></p>` : '<p class="not">Bu türün etkinlik sayfası hazırlanıyor.</p>'}</section>` : ""}
          <section><h4>Etkinlik kâğıtları${h.kagitlar.length ? ` (${h.kagitlar.length})` : ""}</h4>${h.kagitNot ? `<p class="not">${esc(h.kagitNot)}</p>` : ""}
            ${h.kagitlar.length ? `<ol class="hz-kagit">${h.kagitlar.map((k, i) => `<li><span>${esc((oyun(k.oyun) || {}).ad)} · ${esc(k.ad)}${k.tekrar ? ' <span class="rozet">tekrar</span>' : ""}</span><a href="#kagit/${h.no}/ogrenci/${i}">Yazdır</a></li>`).join("")}</ol>` : '<p class="not">Bu hafta kâğıt yok (turnuva/kapanış haftası).</p>'}</section>
        </div>
        ${vKart(h.ana.id || h.ana.oyun, h.ana.ad)}
      </div></div>`);
    // oyun kuralları: düğmenin altında, sayfanın içinde açılır (içeriğin üstüne binmez)
    $$("[data-kural]").forEach((b) => { b.onclick = () => { const p = $("#kuralPanel"), ac = p.hidden; p.hidden = !ac; p.nextElementSibling.hidden = ac; /* kurallar açıkken haftanın diğer kartları gizlenir */ $$(".hf-eylem [data-kural]").forEach((x) => { x.setAttribute("aria-expanded", ac); x.classList.toggle("ana", ac); }); if (ac) p.scrollIntoView({ block: "nearest", behavior: "smooth" }); }; });
  };

  // ---------- günlük plan baskısı ----------
  function gunlukBaski(h, sn, s) {
    const A = s.ayar, gp = PLAN.gunlukPlan(h, sn, A), u = gp.odak, o = birimOyun(u) || {}, g = genel();
    const arac = [o.ad ? `${o.ad} oyun setleri (${A.setler[o.id] || 2} takım)` : "Turnuva oyun setleri", "Akıllı tahta (Akıl ve Zeka Oyunları Masası ders anlatımı)", gp.kagitlar.length ? `Etkinlik kâğıtları: ${gp.kagitlar.map((k) => k.ad).join(", ")}` : "", "Gözlem formu, kum saati / süre ölçer"].filter(Boolean);
    return `<div class="a4"><div class="k-ust"><b>${g.okul ? esc(g.okul) + " · " : ""}AKIL VE ZEKA OYUNLARI GÜNLÜK DERS PLANI</b><span>${h.no}. hafta · ${sn}. ders saati</span></div>
      <table class="gp">
        <tr><th>Sınıf / grup</th><td>${esc(s.ad)} (${esc(A.sinifSeviye)}${/^\d/.test(A.sinifSeviye) ? ". sınıf" : ""}) · ${A.mevcut} öğrenci</td></tr>
        <tr><th>Tarih / süre</th><td>${tarihYaz(h.pzt)} – ${tarihYaz(h.cuma, 1)} · ${A.dk} dakika</td></tr>
        <tr><th>Oyun / konu</th><td><b>${esc(o.ad || "Turnuva")}</b> · ${esc(u.ad)}</td></tr>
        ${programDuzey(A) && haftaKod(h, A).length ? `<tr><th>Öğrenme çıktıları</th><td>${haftaKod(h, A).map((k) => `<b>${esc(k)}</b> ${esc(ozMetin(k))}`).join("<br>")}</td></tr>` : ""}
        <tr><th>${kazanimAd(A)}</th><td>${kazanimlar(u).map((k) => "• " + esc(k)).join("<br>") || "• Öğrendiği oyunları kurallarına uygun oynar."}</td></tr>
        <tr><th>Beceri alanları</th><td>${(o.beceri || ["DB", "DZ"]).map((b) => BECERI[b]).join(", ")}</td></tr>
        <tr><th>Yöntem ve teknikler</th><td>Gösterip yaptırma, soru-cevap, ${A.bicim === "istasyon" ? "istasyon tekniği" : "eşli çalışma"}, oyunla öğrenme, akran hakemliği</td></tr>
        <tr><th>Araç-gereç</th><td>${arac.map(esc).join("; ")}</td></tr>
        <tr><th>Öğrenme-öğretme süreci</th><td>${gp.bolumler.map((b) => `<b>${esc(b.ad)}${b.dk ? ` (${b.dk} dk)` : ""}</b><br>${b.maddeler.map((m) => "– " + esc(m)).join("<br>")}`).join("<br>")}</td></tr>
        <tr><th>Ölçme-değerlendirme</th><td>Gözlem (kurala uyma, centilmenlik, strateji kullanımı); ${gp.kagitlar.length ? gp.kagitlar.map((k) => esc(k.ad)).join(", ") + " etkinlik kâğıdı" : "maç sonuç tablosu"}; çıkış kartı.</td></tr>
        <tr><th>Farklılaştırma</th><td>Erken bitirenler: bir sonraki kâğıt ya da tek kişilik oyun (IQ Puzzler Pro, IQ Fit). Desteğe ihtiyacı olanlar: öğretmenle konu masasında oynar, kural kartı kullanır.</td></tr>
        ${USTA_VIDEO ? `<tr><th>Ustasından dinle</th><td>${videoAdres(u.id || u.oyun) ? esc(videoAdres(u.id || u.oyun)) : "Video eklenmedi"}</td></tr>` : ""}
      </table>
      <div style="display:flex;justify-content:space-between;margin-top:10mm;font-size:10pt"><span>Ders öğretmeni: ${esc(g.ogretmen || "..............................")}</span><span>Okul müdürü: ..............................</span></div>
      <div class="k-alt"><span>Akıl ve Zeka Oyunları Masası</span><span>${esc(o.ad || "")}</span></div></div>`;
  }
  // A4'ü aşan günlük plan (ör. Maarif çıktıları eklenince) tek sayfaya iner: önce satır aralığı, sonra punto küçülür
  function a4Sigdir(html) {
    const olc = document.createElement("div"); olc.style.cssText = "position:absolute;left:-10000px;top:0"; olc.innerHTML = html; document.body.appendChild(olc);
    $$(".a4", olc).forEach((a) => { const sinir = a.offsetWidth / 210 * 297; for (let i = 1; i <= 4 && a.offsetHeight > sinir + 1; i++) { a.classList.remove("sik" + (i - 1)); a.classList.add("sik" + i); } });
    const r = olc.innerHTML; olc.remove(); return r;
  }
  sayfalar.gunluk = (no, sn) => {
    const P = plan(), s = sinif(), h = P.plan.find((x) => x.no === +no) || buHafta(P);
    if (kilitli(h.no)) { sahne(kilitKart()); return; }
    const saatler = sn === "hepsi" ? Array.from({ length: s.ayar.saat }, (_, i) => i + 1) : [+sn || 1];
    onizle(a4Sigdir(saatler.map((x) => gunlukBaski(h, x, s)).join("")), `#hafta/${h.no}`, `${h.no}. hafta günlük plan`);
  };

  // ---------- etkinlik kâğıtları ----------
  const konuBul = (oyunId, kid) => PLAN.konuBul(oyunId, kid);
  const kkMi = (id) => (oyun(id) || {}).kat === "kagit", sayfaBasi = (id) => (kkMi(id) ? PLAN.kkSB(id) : 10);
  // turnuva oyunu: k.test (0|1) → konunun o testinin soruları (veri: K.test = [10, 10]); kağıt-kalem: k.bas'tan sayfaBasi kadar
  function kagitSorulari(k) { const K = konuBul(k.oyun, k.konu), L = K.sorular, R = [];
    if (k.test !== undefined && Array.isArray(K.test)) { const bas = K.test.slice(0, k.test).reduce((a, b) => a + b, 0); return { K, R: L.slice(bas, bas + K.test[k.test]) }; }
    const sb = Math.min(sayfaBasi(k.oyun), L.length), adim = kkMi(k.oyun) ? Math.max(1, Math.floor(L.length / sb)) : 1; // kâğıt-kalem testi: 60 bulmacaya eşit aralıkla yayılır (kolaydan zora)
    for (let i = 0; i < sb; i++) R.push(L[((k.bas || 0) + i * adim) % L.length]); return { K, R }; }
  // bir kâğıdın sayfa sayfa soru kapasitesi (ön yüz başlık taşır): turnuva 6+6, kağıt-kalem 4+6, geniş kartlı 2+2
  const sayfaKap = (k, R) => { const kk = kkMi(k.oyun); if (!kk) return [6, 6, 6]; return R.some((q) => q.tahta && q.tahta.kart) ? [2, 2, 2, 2, 2] : [4, 6, 6]; };
  function karekodHTML() { // telefon uygulaması yönlendirmesi (kâğıt-kalem sayfaları)
    const A = (U && U.uygulama) || {};
    return `<div class="k-qr">${A.karekod ? `<img src="${esc(A.karekod)}" alt="karekod">` : `<div class="k-qr-bos">KAREKOD</div>`}<div><b>Daha fazlası için telefonundan okut!</b><br>${esc(A.ad || "Akıl Oyunları uygulaması")}: aynı türde yüzlerce bulmaca${A.adres ? `<br><small>${esc(A.adres)}</small>` : ""}</div></div>`;
  }
  // baskı rengi: renkli ya da siyah-beyaz (öğretmenin son seçimi hatırlanır)
  const baskiRenkli = () => oku("baskiRenk", "renkli") !== "sb";
  const KAT_RENK = { turnuva: "#b5452f", strateji: "#2f6db5", grup: "#2f8f5b", tek: "#8a5cc2", kagit: "#c47f17" };
  // kâğıt-kalem türlerinin rengi ve simgesi
  const KK_STIL = { "kk-sudoku": ["#1f6fb2", "9"], "kk-apartmanlar": ["#6d4c9f", "▥"], "kk-yildiz": ["#d08700", "★"], "kk-karalama": ["#2b2b2b", "▦"], "kk-futoshiki": ["#c0392b", "<"], "kk-bolgesel": ["#16867a", "▚"],
    "kk-kendoku": ["#8e44ad", "+"], "kk-islem": ["#d35400", "×"], "kk-amiral": ["#1b5e8c", "⚓"], "kk-cit": ["#b03a2e", "⬚"], "kk-abc": ["#2e7d32", "A"], "kk-piramit": ["#b8860b", "▲"], "kk-patika": ["#37474f", "↻"],
    "kk-kakuro": ["#5d4037", "◩"], "kk-carpmaca": ["#00897b", "×"], "kk-pentomino-kk": ["#e65100", "✚"], "kk-colours-kk": ["#c2185b", "●"], "kk-numbers-kk": ["#3949ab", "#"], "kk-metaforms-kk": ["#00838f", "◆"] };
  function kkOrnek(k) { // "Nasıl çözülür?": türün ilkokul düzeyindeki ilk bulmacasının çözülmüş hali (kart türlerinde yok)
    const L = PLAN.etkL(oyun(k.oyun)) || [], q = L[0] && L[0].sorular[0]; if (!q || !q.tahtaC || q.tahta.kart) return "";
    return CIZIM.tahta(q.tahtaC, "40mm", baskiRenkli());
  }
  function kagitHTML(k, cevap, ust) {
    const { K, R } = kagitSorulari(k), o = oyun(k.oyun), g = genel(), tahtaliMi = R.some((q) => q.tahta);
    // kâğıt-kalem: 10 bulmaca tek A4 sayfada (3 sütun); kural yalnız başlıkta, soru kökü kısa
    const tek1 = kkMi(k.oyun) && !R.some((q) => q.tahta && q.tahta.kart);
    const kap = tek1 ? [R.length || 1] : sayfaKap(k, R), P = []; for (let i = 0, p = 0; i < R.length; p++) { const c = kap[Math.min(p, kap.length - 1)]; P.push(R.slice(i, i + c)); i += c; }
    if (!P.length) P.push([]);
    const testAd = k.test !== undefined ? ` · TEST ${k.test + 1}` : "";
    const sonNot = kkMi(k.oyun) && !cevap && U && U.uygulama && (U.uygulama.karekod || U.uygulama.adres) ? karekodHTML() : "";
    const altBant = (n) => `<div class="k-alt"><span>Akıl ve Zeka Oyunları Masası · ${kkMi(k.oyun) ? esc(K.ad) : `${esc(o.ad)} · ${esc(K.ad)}${testAd ? " · Test " + (k.test + 1) : ""}`}${P.length > 1 ? ` · Sayfa ${n}/${P.length}` : ""}</span><span>${kkMi(k.oyun) ? "Bulmacalar özgündür; tek çözümleri bağımsız çözücüyle doğrulandı" : "Cevaplar oyun motoruyla hesaplanmıştır"}</span></div>`;
    const renk = baskiRenkli(), kk = kkMi(k.oyun), st = kk ? KK_STIL[k.oyun] || ["#c47f17", "✎"] : null, ana = kk ? st[0] : KAT_RENK[o.kat] || "#1f4e79";
    const dz = K.duzey || (String(K.id).match(/-(i|o56|o78)$/) || [])[1], yildiz = { i: "★☆☆", o56: "★★☆", o78: "★★★" }[dz] || "";
    const sure = R.length * ({ i: 3, o56: 4, o78: 5 }[dz] || 4), ornek = kk && !cevap ? kkOrnek(k) : "";
    const boy = (q) => (q.tahta && q.tahta.tur === "kk" ? (q.tahta.kart ? "176mm" : q.tahta.piramit ? "74mm" : q.tahta.parcalar ? "84mm" : q.tahta.islem ? "62mm" : q.tahta.nono ? "84mm" : q.tahta.n >= 9 ? "80mm" : "70mm") : q.tahta && q.tahta.tur === "mos" ? (q.tahta.ikili ? "62mm" : "86mm") : q.tahta && q.tahta.tur === "mo" ? (q.tahta.parca ? "26mm" : "40mm") : q.tahta && q.tahta.tur === "m" ? "84mm" : q.tahta && q.tahta.tur === "e" ? "62mm" : q.tahta && q.tahta.tur === "q" ? "43mm" : "45mm");
    // tek sayfada kural bir kez başlıkta yazılır (soru kökündeki kural cümleleri; filo, sayı aralığı, iniş kuralı dahil),
    // kutularda yalnız soru cümlesi kalır; kuralı başlıktakinden farklı olan bulmaca kökünü tam gösterir (çift cevap olmasın)
    const bol = (m) => String(m).split(/(?<=[.;:])\s+/).filter(Boolean), onEk = (m) => bol(m).slice(0, -1).join(" ");
    const kural0 = tek1 && R.length ? onEk(R[0].metin) : "";
    const okNot = tek1 && R.some((q) => /Ok ile gösterilen çapraz/.test(q.metin) && /sırasıyla/.test(q.metin)) ? " Çapraz, okun bulunduğu köşeden başlayarak sırayla okunur." : "";
    const kisa = (m) => { if (!tek1 || !kural0) return m; const L = bol(m); return L.length > 1 && onEk(m) === kural0 ? L[L.length - 1] : m; };
    const kutu = (q, j) => `<div class="k-soru${q.tahta && q.tahta.tur === "kk" && q.tahta.kart ? " genis" : ""}"><div class="m"><b>${j + 1})</b> ${esc(kisa(q.metin))}</div>${q.tahta2 ? `<div class="k-iki">${CIZIM.tahta(q.tahta, "34mm", renk)}<span class="k-ok">${/tersine/.test(q.metin) ? "↺" : "↻"}</span>${CIZIM.tahta(cevap ? q.tahta2C || q.tahta2 : q.tahta2, "34mm", renk)}</div>` : q.tahta ? CIZIM.tahta(cevap ? q.tahtaC || q.tahta : q.tahta, tek1 ? "44mm" : boy(q), renk) : ""}<div class="c">${cevap ? `<b>${esc(q.cevap)}</b>` : esc(tek1 ? String(q.alt || "Cevap: ..........").replace(/^Cevap: (?=A\) )/, "Şık: ").replace(/ \/ /g, "   ") : String(q.alt || "Cevap: ....................").replace(/^Cevap: (?=A\) )/, "Doğru şıkkı işaretle: "))}</div></div>`;
    const kkBaslik = `<div class="kk-bant"><span class="kk-simge">${st ? st[1] : ""}</span><div class="kk-bant-yazi"><h1>${esc(o.ad.replace(" (kâğıt)", "").toLocaleUpperCase("tr"))}${cevap ? " · CEVAP ANAHTARI" : ""}</h1><small>${esc(K.ad.split(" · ")[1] || "")} · Zorluk ${yildiz} · Hedef süre ${sure} dk</small>
      ${cevap ? "" : `<p><b>Nasıl çözülür?</b> ${esc(kural0 ? kural0.replace(/^[^:]{2,30}: /, "").replace(/^./, (c) => c.toLocaleUpperCase("tr")) : K.yonerge)}${esc(okNot)}${k.oyun === "kk-colours-kk" ? " Harfler: K kırmızı, T turuncu, S sarı, Y yeşil, M mavi, L lacivert, P pembe, G gri, B bordo." : ""}</p>`}</div>${ornek ? `<div class="kk-ornek">${ornek}<small>Çözülmüş örnek</small></div>` : ""}</div>`;
    return `<div class="a4 kagit${renk ? " renkli" : ""}" style="--tur:${ana}"><div class="k-ust"><b>${esc(g.okul || "Akıl ve Zeka Oyunları")}</b><span>${esc(ust || "")}</span></div>
      ${kk ? kkBaslik : `<h1>${esc(o.ad.toLocaleUpperCase("tr"))} · ${esc(K.ad)}${testAd}${cevap ? " · CEVAP ANAHTARI" : ""}</h1>`}
      ${cevap ? "" : `<div class="k-ad"><span>Ad Soyad:</span><span style="flex:.5">Sınıf:</span><span style="flex:.4">No:</span></div>`}
      ${kk ? "" : `<p class="k-yon">${esc(K.yonerge)}${k.oyun === "kure" ? " M yazan siyah taş mor, T yazan beyaz taş turuncudur." : ""}${k.oyun === "kulami" ? " K yazan bilye kırmızıdır; kalın halkalı iki bilye pullu (son konan) bilyelerdir." : ""}${k.oyun === "abluka" ? " Çarpılı kareler engel taşıdır." : ""}</p>`}
      ${k.oyun === "equilibrio" && R.some((q) => q.tahta) ? CIZIM.eqGosterge(renk) : ""}
      <div class="k-sorular${tahtaliMi ? "" : " tek"}${tek1 ? " kk10" : ""}">${P[0].map((q, j) => kutu(q, j)).join("")}</div>
      ${P.length === 1 ? sonNot : ""}${altBant(1)}</div>${P.slice(1).map((L, pi) => `<div class="a4 kagit${renk ? " renkli" : ""} arka" style="--tur:${ana}"><div class="k-ust"><b>${esc(g.okul || "Akıl ve Zeka Oyunları")}</b><span>${esc(ust || "")} · ${pi + 2}. sayfa</span></div>
      <h2 class="k-arka">${kk ? esc(o.ad.replace(" (kâğıt)", "")) : `${esc(o.ad)} · ${esc(K.ad)}`}${testAd}${cevap ? " · CEVAP ANAHTARI" : ""} <small>(devam)</small></h2>
      <div class="k-sorular${tahtaliMi ? "" : " tek"}">${L.map((q, j) => kutu(q, P.slice(0, pi + 1).reduce((a, x) => a + x.length, 0) + j)).join("")}</div>
      ${pi + 2 === P.length ? sonNot : ""}${altBant(pi + 2)}</div>`).join("")}`;
  }
  // haftalık kâğıt-kalem sayfaları (en çok 2)
  sayfalar.kk = (no, tur) => {
    const P = plan(), h = P.plan.find((x) => x.no === +no) || buHafta(P), cevap = tur === "cevap";
    if (kilitli(h.no)) { sahne(kilitKart()); return; }
    if (!(h.kkKagit || []).length) { sahne(`<div class="kart"><h1>Bu hafta kâğıt-kalem sayfası yok</h1><a class="dugme" href="#hafta/${h.no}">Haftaya dön</a></div>`); return; }
    onizle(h.kkKagit.map((k) => kagitHTML(k, cevap, `${h.no}. hafta · Kâğıt-kalem testi`)).join(""), `#hafta/${h.no}`, `${h.no}. hafta kâğıt-kalem`, cevap ? `#kk/${h.no}` : `#kk/${h.no}/cevap`, cevap ? "Öğrenci sayfaları" : "Cevap anahtarı");
  };
  sayfalar.kagit = (no, tur, tek) => {
    const P = plan(), h = P.plan.find((x) => x.no === +no) || buHafta(P), cevap = tur === "cevap";
    if (kilitli(h.no)) { sahne(kilitKart()); return; }
    const L = tek !== undefined ? [h.kagitlar[+tek]] : h.kagitlar;
    if (!L.length || !L[0]) { sahne(`<div class="kart"><h1>Bu hafta kâğıt yok</h1><p>${h.no}. hafta turnuva ya da kapanış haftası.</p><a class="dugme" href="#hafta/${h.no}">Haftaya dön</a></div>`); return; }
    const html = L.map((k) => kagitHTML(k, cevap, `${h.no}. hafta · Test ${h.kagitlar.indexOf(k) + 1}/${h.kagitlar.length}`)).join("");
    onizle(html, `#hafta/${h.no}`, `${h.no}. hafta ${cevap ? "cevap anahtarı" : "etkinlik kâğıtları"}`, cevap ? `#kagit/${h.no}` : `#kagit/${h.no}/cevap${tek !== undefined ? "/" + tek : ""}`, cevap ? "Öğrenci kâğıtları" : "Cevap anahtarı");
  };
  sayfalar.kagitlar = (oyunId, kid) => {
    if (oyunId === "banka") return kgBanka(kid);
    if (oyunId && kid) { // banka: bir konunun bütün soruları kâğıt kâğıt
      const K = konuBul(oyunId, kid); if (!K) return sayfalar.kagitlar();
      const sb = sayfaBasi(oyunId), testli = !kkMi(oyunId) && Array.isArray(K.test), n0 = testli ? K.test.length : Math.min(Math.ceil(PLAN.soruN(K) / sb), kkMi(oyunId) ? PLAN.KK_EN_COK : 99), n = demo() ? Math.min(n0, DEMO.bankaKagit) : n0, cevap = location.hash.endsWith("/cevap");
      onizle(Array.from({ length: n }, (_, i) => kagitHTML(testli ? { oyun: oyunId, konu: kid, test: i } : { oyun: oyunId, konu: kid, bas: i * sb }, cevap, testli ? `Test ${i + 1}/${n}` : `Test · 6 soru`)).join(""), kkMi(oyunId) ? "#kagitkalem" : `#kagitlar/banka/${oyunId}`,`${oyun(oyunId).ad} · ${K.ad}`, cevap ? `#kagitlar/${oyunId}/${kid}` : `#kagitlar/${oyunId}/${kid}/cevap`, cevap ? "Öğrenci kâğıtları" : "Cevap anahtarı");
      return;
    }
    const P = plan() || { plan: [] }, bu = P.plan.length ? buHafta(P) : null, gor = ["gecen", "tumu"].includes(oyunId) ? oyunId : "yakin";
    const sekme = (id, ad, n) => `<a class="dugme kucuk${(id === "banka") === false && gor === id ? " ana" : ""}" href="#kagitlar${id === "yakin" ? "" : "/" + id}">${ad}${n !== undefined ? ` <span class="rozet">${n}</span>` : ""}</a>`;
    const H = P.plan.filter((h) => h.kagitlar.length), L = H.filter((h) => gor === "tumu" || !bu || (gor === "gecen" ? h.no < bu.no : h.no > bu.no));
    const ust = `<div class="sayfa-ust"><div><h1>Etkinlik kâğıtları</h1><p>Turnuva oyunlarında her taktik dersinden sonra 2 test, her testte 10 soru (ön-arka). Sorular her konunun bankasından seçildi: aynı konum yok, soru türleri ve cevaplar dengeli, 1. test daha kolay. Cevaplar oyun motorlarıyla hesaplandı. Bir testin adına tıklarsanız yalnız o test yazdırılır.</p></div>
      <div class="sekme">${sekme("yakin", "Yaklaşan haftalar")}${sekme("gecen", "Geçen haftalar")}${sekme("tumu", "Bütün yıl", H.length)}<a class="dugme kucuk" href="#kagitlar/banka">Soru bankası</a><a class="dugme kucuk" href="#turnuvakagit">Turnuva kâğıtları</a><a class="dugme kucuk" href="#kagitkalem">Kâğıt-kalem</a></div></div>`;
    if (!P.plan.length) { sahne(ust + `<div class="uyari">Haftalık kâğıtlar için önce <a href="#kurulum/yeni">planınızı kurun</a>. <a href="#kagitlar/banka">Soru bankası</a> planı beklemeden kullanılabilir.</div>`); return; }
    // aynı konudan birden çok kâğıt varsa adlar "Çoklu yakalama 2/4" diye ayrılır
    const kgAd = (h, k) => { const A = h.kagitlar.filter((x) => x.oyun === k.oyun && x.ad === k.ad); return A.length > 1 ? `${k.ad} ${A.indexOf(k) + 1}/${A.length}` : k.ad; };
    const kagitDugme = (h, k, i) => `<a class="kg-kagit" href="#kagit/${h.no}/ogrenci/${i}" title="${esc((oyun(k.oyun) || {}).ad || "")} · yalnız bu kâğıdı yazdır"><span class="kg-no">${i + 1}</span><span>${esc(kgAd(h, k))}</span></a>`;
    const buKart = bu && bu.kagitlar.length && gor !== "gecen" ? `<div class="kart kg-bu"><div class="kg-bu-ust"><div><div class="ust-yazi">Bu hafta · ${bu.no}. hafta · ${tarihYaz(bu.pzt)} – ${tarihYaz(bu.cuma, 1)}</div><h2>${esc(bu.ana.ad)}</h2></div>
        <div class="dugmeler"><a class="dugme ana" href="#kagit/${bu.no}">🖨 5 kâğıdı birden yazdır</a><a class="dugme" href="#kagit/${bu.no}/cevap">Cevap anahtarı</a></div></div>
        <div class="kg-kagitlar">${bu.kagitlar.map((k, i) => `<div class="kg-kagit-kart"><span class="kg-no">${i + 1}</span><small class="not">${esc((oyun(k.oyun) || {}).ad || "")}</small><b>${esc(kgAd(bu, k))}</b><div class="dugmeler"><a class="dugme kucuk" href="#kagit/${bu.no}/ogrenci/${i}">Yazdır</a><a class="dugme kucuk" href="#kagit/${bu.no}/cevap/${i}">Cevap</a></div></div>`).join("")}</div></div>`
      : bu && gor !== "gecen" ? `<div class="kart kg-bu"><div class="ust-yazi">Bu hafta · ${bu.no}. hafta</div><h2>${esc(bu.ana.ad)}</h2><p class="not">Bu hafta etkinlik kâğıdı yok (turnuva ya da kapanış haftası).</p></div>` : "";
    const L2 = gor === "gecen" ? L.slice().reverse() : L.filter((h) => !bu || h.no !== bu.no);
    let ay = -1;
    const satirlar = L2.map((h) => { const a = new Date(h.pzt).getMonth(), baslik = a !== ay ? `<h3 class="kg-ay">${AYLAR[a]}</h3>` : ""; ay = a;
      return `${baslik}<div class="kg-hafta${bu && h.no === bu.no ? " bu" : ""}"><div class="kg-tarih"><b>${h.no}. hafta</b><small>${tarihYaz(h.pzt)}</small></div>
        <div class="kg-icerik"><div class="kg-konu">${esc(h.ana.ad)}</div><div class="kg-liste">${h.kagitlar.map((k, i) => kagitDugme(h, k, i)).join("")}</div></div>
        <div class="kg-eylem"><a class="dugme kucuk ana" href="#kagit/${h.no}">Hepsini yazdır</a><a class="dugme kucuk" href="#kagit/${h.no}/cevap">Cevaplar</a></div></div>`; }).join("");
    sahne(ust + buKart + `<div class="kart" style="margin-top:16px"><h2>${{ yakin: "Yaklaşan haftalar", gecen: "Geçen haftalar", tumu: "Bütün yıl" }[gor]}</h2>${satirlar || `<p class="not">${gor === "gecen" ? "Henüz geçen hafta yok." : "Yılın kalan haftalarında etkinlik kâğıdı yok."}</p>`}</div>`);
  };
  // soru bankası: oyun seçilir, konular kart kart; her konunun bütün soruları kâğıt kâğıt yazdırılır
  function kgBanka(secId) {
    const ids = etkOyunlari().filter((id) => !kkMi(id) && (oyun(id) || {}).kat === "turnuva"), hazir = ids.filter((id) => PLAN.etkL(oyun(id))), id = hazir.includes(secId) ? secId : hazir[0];
    const o = id && oyun(id), L = o ? PLAN.etkL(o) : [], sb = id ? sayfaBasi(id) : 6, eksik = ids.filter((x) => !PLAN.etkL(oyun(x)));
    sahne(`<div class="sayfa-ust"><div><h1>Soru bankası</h1><p>Bir konunun bütün sorularını kâğıt kâğıt yazdırın: ödev, turnuva hazırlığı ya da kulüp çalışması için. Önce oyunu seçin.</p></div>
      <div class="sekme"><a class="dugme kucuk" href="#kagitlar">Yaklaşan haftalar</a><a class="dugme kucuk" href="#kagitlar/gecen">Geçen haftalar</a><a class="dugme kucuk" href="#kagitlar/tumu">Bütün yıl</a><a class="dugme kucuk ana" href="#kagitlar/banka">Soru bankası</a><a class="dugme kucuk" href="#turnuvakagit">Turnuva kâğıtları</a><a class="dugme kucuk" href="#kagitkalem">Kâğıt-kalem</a></div></div>
      <div class="filtre">${hazir.map((x) => `<a class="dugme kucuk${x === id ? " ana" : ""}" href="#kagitlar/banka/${x}">${esc(oyun(x).ad)} <span class="rozet">${PLAN.etkL(oyun(x)).length}</span></a>`).join("")}</div>
      ${o ? `<div class="kart"><h2>${esc(o.ad)} · ${L.length} konu</h2><div class="kg-konular">${L.map((k) => { const n = PLAN.soruN(k), kg = Math.ceil(n / sb);
        return `<div class="kg-konu-kart"><b>${esc(k.ad)}</b><small class="not">${n} soru · ${kg} kâğıt</small><div class="dugmeler"><a class="dugme kucuk ana" href="#kagitlar/${id}/${k.id}">Yazdır</a><a class="dugme kucuk" href="#kagitlar/${id}/${k.id}/cevap">Cevaplar</a></div></div>`; }).join("")}</div></div>` : ""}
      ${eksik.length ? `<p class="not" style="margin-top:12px">Henüz etkinliği hazırlanamayan oyunlar: ${eksik.map((x) => esc(oyun(x).ad)).join(", ")}.</p>` : ""}`);
  }

  // ---------- kâğıt-kalem bölümü: türler, seviyeler, haftalık sayfalar ----------
  // Zekâ Kutusu önerisi: yalnız öğretmen ekranında (öğrenci kâğıtlarına basılmaz)
  // Kendi araçlarımız: sınıf turnuvası (İsviçre / herkes herkesle), Kulami puan hesaplayıcı, ders videoları
  const aracBandi = () => `<section class="arac-bandi" aria-label="Araçlarımız">
    <a class="arac arac-tr" href="#turnuva"><span class="arac-ikon">🏆</span><span><b>Sınıf Turnuvası</b><small>Öğrenci adlarını yazın; eşleştirme (İsviçre sistemi ya da herkes herkesle), masa listesi, sonuç girişi ve puan tablosu (Buchholz, Sonneborn-Berger) kendiliğinden. Tahtaya yansıtılır, yazdırılır.</small><em>Turnuva başlat →</em></span></a>
    <a class="arac arac-ku" href="#hesap/kulami"><span class="arac-ikon">📷</span><span><b>Kulami Puan Hesaplayıcı</b><small>Oyun bitince tablanın fotoğrafını çekin ya da bilyeleri dokunarak girin; tabla puanları ve sıra bonusu hesaplanır.</small><em>Puan hesapla →</em></span></a>
    <a class="arac arac-vi" href="#videolar"><span class="arac-ikon">🎬</span><span><b>Ders Videoları</b><small>7 turnuva oyununun her kural dersi ve taktiği için animasyon; kanalımızdaki kısa videolara bağlantılar.</small><em>Videolara git →</em></span></a>
  </section>`;
  // oyun sayfası kısayolları: video, turnuva, Kulami hesaplayıcı
  const oyunKisayol = (o) => { if (o.kat !== "turnuva") return ""; const n = taktikVideolari(o.id).length;
    return `${n ? `<a class="dugme" href="#videolar/${o.id}">🎬 ${n} ders videosu</a>` : ""}<a class="dugme" href="#turnuva/yeni">🏆 ${esc(o.ad)} turnuvası başlat</a>`; };
  const zkKart = () => `<aside class="zk-kart" aria-label="Uygulama önerisi"><img src="img/zekakutusu-logo.webp" alt="Zekâ Kutusu logosu" width="64" height="64">
    <div class="zk-yazi"><small>Önerdiğimiz uygulama</small><h3>Daha fazla soru için: Zekâ Kutusu</h3><p>Sudoku, Kakuro, Patika, Amiral Battı ve daha fazlası; 17 akıl ve zekâ oyunu tek uygulamada. Öğrenciler evde her gün yeni bir soru çözebilir.</p><p class="zk-indirim"><b>Sınıf olarak kayıtta %20 indirim.</b> Başvuru için sınıf listenizi <a href="mailto:ankarabilimvezekaakademisi@gmail.com?subject=Zek%C3%A2%20Kutusu%20s%C4%B1n%C4%B1f%20kayd%C4%B1%20%28%2520%20indirim%29&amp;body=Merhaba,%0D%0A%0D%0AOkul:%0D%0ASınıf / şube:%0D%0AÖğretmen adı ve telefonu:%0D%0A%0D%0ASınıf listesini ekte gönderiyorum.%0D%0A">ankarabilimvezekaakademisi@gmail.com</a> adresine gönderin.</p></div>
    <div class="zk-dugmeler"><a class="dugme ana" href="https://play.google.com/store/apps/details?id=com.zekakutusu.app" target="_blank" rel="noopener">Google Play</a><a class="dugme" href="https://apps.apple.com/tr/app/id6832271769" target="_blank" rel="noopener">App Store</a><a class="dugme" href="https://zekakutusu.net" target="_blank" rel="noopener">zekakutusu.net</a></div></aside>`;
  sayfalar.kagitkalem = () => {
    const P = plan(), bu = P && P.plan.length ? buHafta(P) : null, secili = sinif() ? sinif().ayar.secili : [];
    const turler = PLAN.KK_SIRA.map(oyun).filter(Boolean);
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">Oyuncu Beyinler türleri · ${turler.length} tür</div><h1>Kâğıt-kalem bulmacaları</h1>
      <p>Her türde ilkokul, ortaokul 5-6 ve ortaokul 7-8 seviyesi var. Bulmacalar özgündür; her birinin tek çözümü bağımsız bir çözücüyle doğrulandı. Derslerde 5-10 dakikalık ısınma olarak kullanılır. Her türün her seviyesinde 6 soruluk tek bir test var; plan her türü bir kez bu testle işler. Her türün kartındaki "Nasıl çözülür?" animasyonu kuralı ve örnek çözümü adım adım gösterir.</p></div>
      ${bu && bu.kkKagit && bu.kkKagit.length ? `<div class="dugmeler"><a class="dugme ana" href="#kk/${bu.no}">Bu haftanın testi</a><a class="dugme" href="#kk/${bu.no}/cevap">Cevaplar</a></div>` : ""}</div>
      ${zkKart()}<div class="izgara">${turler.map((o) => { const L = PLAN.etkL(o) || []; return `<div class="kart kk-tur"><div class="dugmeler" style="gap:6px;justify-content:space-between"><h3 style="margin:0">${esc(o.ad.replace(" (kâğıt)", ""))}</h3>${secili.includes(o.id) ? '<span class="rozet tam">planda</span>' : '<span class="rozet">planda yok</span>'}</div>
        <p class="not">${esc(o.amac)}</p><div class="dugmeler">${L.map((k) => `<a class="dugme kucuk" href="#kagitlar/${o.id}/${k.id}">${esc(k.ad.split(" · ")[1] || k.ad)} <span class="rozet">${Math.min(PLAN.KK_EN_COK, Math.ceil(PLAN.soruN(k) / PLAN.kkSB(o.id)))} test · 6 soru</span></a>`).join("")}</div>
        ${L.length ? `<p style="margin:8px 0 0"><a href="#dokun/k/${o.id}/${L[0].id}">▣ Slaytla etkinlik</a></p><details class="kk-anim" data-kkanim="${o.id}"><summary>▶ Nasıl çözülür? (animasyonlu anlatım)</summary><div class="kk-anim-ic"></div></details>` : ""}${kkTaktikHTML(o.id)}</div>`; }).join("")}</div>`);
  };

  // ---------- turnuva oyunlarının kâğıtları (7 oyun, konu başına 2 test) ----------
  sayfalar.turnuvakagit = () => {
    const P = sinif() ? plan() : null, bu = P && P.plan.length ? buHafta(P) : null;
    const T = PLAN.TURNUVA_SIRA.map(oyun).filter(Boolean);
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${T.length} turnuva oyunu</div><h1>Turnuva oyunları etkinlik kâğıtları</h1>
      <p>Etkinlik kâğıdı yalnız TAZOF turnuva oyunlarında var. Her taktik dersinden sonra 2 test, her testte 10 soru (ön-arka). Konunun adına tıklayınca testleri yazdırılır; cevap anahtarı yanında.</p></div>
      ${bu && bu.kagitlar.length ? `<div class="dugmeler"><a class="dugme ana" href="#kagit/${bu.no}">Bu haftanın kâğıtları (${bu.kagitlar.length})</a><a class="dugme" href="#kagit/${bu.no}/cevap">Cevaplar</a></div>` : ""}</div>
      ${zkKart()}<div class="izgara">${T.map((o) => { const L = PLAN.etkL(o) || []; return `<div class="kart kk-tur"><h3 style="margin:0 0 4px"><a href="#oyun/${o.id}">${esc(o.ad)}</a></h3>
        <p class="not">${L.length ? `${L.length} konu · ${L.reduce((t, k) => t + PLAN.testSay(k), 0)} test` : "Kâğıtlar hazırlanıyor."}</p>
        <div class="dugmeler">${L.map((k) => `<a class="dugme kucuk" href="#kagitlar/${o.id}/${k.id}">${esc(k.ad)} <span class="rozet">${PLAN.testSay(k)} test</span></a>`).join("")}</div></div>`; }).join("")}</div>`);
  };

  // ---------- sınıf turnuvası (İsviçre sistemi / herkes herkesle) ----------
  // Veri sınıf başına "turnuva.<sınıf>" anahtarında; motor js/turnuva.js (window.TURNUVA).
  const TR = window.TURNUVA;
  // sınıf kurulmadıysa da çalışır: turnuvalar "turnuva._" altında tutulur
  const trAnahtar = () => "turnuva." + (sinif() ? aktif : "_");
  const trSinif = () => sinif() || { ad: "Sınıf", veliler: [] };
  const trListe = () => oku(trAnahtar(), []);
  const trKaydet = (L) => yaz(trAnahtar(), L);
  const trBul = (id) => trListe().find((t) => t.id === id);
  const trGuncelle = (t) => { const L = trListe(), i = L.findIndex((x) => x.id === t.id); if (i >= 0) L[i] = t; else L.unshift(t); return trKaydet(L); };
  const SONUC = [["1-0", "1 – 0"], ["½", "½ – ½"], ["0-1", "0 – 1"]];
  const puanYaz = (p) => { const t = Math.floor(p + 1e-9), r = Math.round((p - t) * 4) % 4; return (t || !r ? String(t) : "") + ["", "¼", "½", "¾"][r]; }; // 5.25 → 5¼
  // şu an oynanan tur: sonucu eksik ilk tur; hepsi tamamsa son tur
  const trSimdiki = (t) => { const i = t.turlar.findIndex((x) => !TR.turTamam(x)); return i < 0 ? t.turlar.length - 1 : i; };
  const trBitti = (t) => t.turlar.length >= t.turSay && t.turlar.every(TR.turTamam);
  const trAd = (t) => { const m = {}; t.oyuncular.forEach((o) => { m[o.id] = o.ad; }); return (id) => m[id] || "?"; };
  const SISTEM = { isvicre: "İsviçre sistemi", herkes: "Herkes herkesle" };

  function trMasalarHTML(t, ti, buyuk) {
    const tur = t.turlar[ti], ad = trAd(t), D = TR.durum(t.oyuncular, t.turlar.slice(0, ti)), renk = t.renk !== false;
    const kisi = (id, r) => `<span class="tr-kisi">${renk ? `<i class="tr-renk ${r}" title="${r === "b" ? "Beyaz / ilk hamle" : "Siyah / ikinci"}"></i>` : ""}<b>${esc(ad(id))}</b><small>${puanYaz(D[id] ? D[id].puan : 0)} puan</small></span>`;
    return `<div class="tr-masalar${buyuk ? " buyuk" : ""}">${tur.masalar.map((m, mi) => `<div class="tr-masa${m.s ? " bitti" : ""}"><span class="tr-no">Masa ${mi + 1}</span>${kisi(m.a, "b")}<span class="tr-sonuc" role="group" aria-label="Masa ${mi + 1} sonucu">${SONUC.map(([k, y]) => `<button type="button" class="dugme kucuk${m.s === k ? " ana" : ""}" data-tr-s="${ti}/${mi}/${k}" aria-pressed="${m.s === k}">${y}</button>`).join("")}</span>${kisi(m.b, "s")}</div>`).join("")}
      ${tur.bay ? `<div class="tr-masa bay"><span class="tr-no">Bay</span><span class="tr-kisi"><b>${esc(ad(tur.bay))}</b><small>bu tur rakipsiz: ${TR.BAY_PUAN} puan</small></span></div>` : ""}
      ${(tur.yok || []).length ? `<p class="not">Bu tur gelmeyen: ${tur.yok.map((id) => esc(ad(id))).join(", ")}</p>` : ""}</div>`;
  }
  function trTabloHTML(t, buyuk) {
    const L = TR.tablo(t.oyuncular, t.turlar), ad = trAd(t);
    const turSonuc = (d) => t.turlar.map((tur) => { if (tur.bay === d.id) return "B"; if ((tur.yok || []).includes(d.id)) return "–";
      const m = tur.masalar.find((x) => x.a === d.id || x.b === d.id); if (!m || !m.s) return "·"; return m.s === "½" ? "½" : (m.s === "1-0") === (m.a === d.id) ? "1" : "0"; });
    return `<table class="tablo tr-tablo${buyuk ? " buyuk" : ""}"><thead><tr><th>Sıra</th><th>Öğrenci</th><th>Puan</th>${buyuk ? "" : "<th>Turlar</th>"}<th title="Rakiplerinin puan toplamı">Buchholz</th><th title="Yendiği rakiplerin puanı + berabere kaldıklarının yarısı">S-B</th><th title="Galibiyet">G</th></tr></thead>
      <tbody>${L.map((d) => `<tr${d.sira <= 3 && t.turlar.some(TR.turTamam) ? ` class="tr-ilk${d.sira}"` : ""}><td>${d.sira}</td><td><b>${esc(ad(d.id))}</b></td><td><b>${puanYaz(d.puan)}</b></td>${buyuk ? "" : `<td class="tr-turlar">${turSonuc(d).join(" ")}</td>`}<td>${puanYaz(d.buchholz)}</td><td>${puanYaz(d.sb)}</td><td>${d.galibiyet}</td></tr>`).join("")}</tbody></table>`;
  }
  // sonuç düğmeleri: aynı düğmeye ikinci kez basmak sonucu siler
  function trSonucTik(t, deger) {
    const [ti, mi, s] = deger.split("/"), m = t.turlar[+ti].masalar[+mi];
    if (+ti < t.turlar.length - 1 && t.sistem === "isvicre" && m.s && m.s !== s && !confirm("Bu sonuç sonraki turların eşleşmesinden önce girilmişti. Değiştirirsem puan tablosu güncellenir ama sonraki turların eşleşmeleri değişmez. Değiştireyim mi?")) return false;
    m.s = m.s === s ? null : s; t.turlar[+ti].tarih = PLAN.iso(new Date()); return trGuncelle(t);
  }

  sayfalar.turnuva = (id, alt, ek) => {
    if (!TR) { sahne('<div class="uyari">Turnuva modülü yüklenemedi. Sayfayı yenileyin.</div>'); return; }
    const s = trSinif();
    if (id === "yeni") return trYeni(s, alt);
    const t = id && trBul(id);
    if (id && !t) { sahne(`<div class="kart"><h1>Turnuva bulunamadı</h1><p>Silinmiş ya da başka bir sınıfa ait olabilir.</p><a class="dugme" href="#turnuva">Turnuvalar</a></div>`); return; }
    if (t && alt === "tahta") return trTahta(t, ek);
    if (t && alt === "yazdir") return trYazdir(t);
    if (t && alt === "belge") return trBelge(t, ek === "katilim");
    if (t) return trDetay(t);
    const L = trListe();
    sahne(`<div class="sayfa-ust"><div><h1>Sınıf turnuvası</h1><p>${sinif() ? esc(s.ad) + " · " : ""}İsviçre sistemi ya da herkes herkesle eşleştirme, puan tablosu, tahtada gösterim ve yazdırma.</p></div><a class="dugme ana" href="#turnuva/yeni">＋ Yeni turnuva</a></div>
      ${L.length ? `<div class="izgara">${L.map((t) => { const ti = trSimdiki(t), bitti = trBitti(t), lider = TR.tablo(t.oyuncular, t.turlar)[0];
        return `<a class="kart tr-kart" href="#turnuva/${esc(t.id)}"><div class="dugmeler" style="gap:6px">${bitti ? '<span class="rozet tam">bitti</span>' : `<span class="rozet">${ti + 1}. tur / ${t.turSay}</span>`}<span class="rozet">${SISTEM[t.sistem]}</span></div>
          <h3>${esc(t.ad)}</h3><p>${t.oyuncular.length} öğrenci${t.oyun && oyun(t.oyun) ? " · " + esc(oyun(t.oyun).ad) : ""} · ${tarihYaz(t.tarih, true)}${t.turlar.some(TR.turTamam) ? `<br>${bitti ? "Birinci" : "Önde"}: <b>${esc(trAd(t)(lider.id))}</b> (${puanYaz(lider.puan)})` : ""}</p></a>`; }).join("")}</div>`
        : `<div class="kart"><h3>Henüz turnuva yok</h3><p>Öğrenci listesini bir kez girin; eşleşmeleri, renkleri (ilk hamleyi) ve puan tablosunu uygulama tutar. Dönem sonu turnuva haftalarında da buradan başlayabilirsiniz.</p><div class="dugmeler"><a class="dugme ana" href="#turnuva/yeni">İlk turnuvayı başlat</a><button class="dugme" type="button" data-tr="ornek">Örnek turnuva yükle</button></div><p class="not">Örnek turnuva, 16 öğrencili ve üç turu oynanmış bir İsviçre turnuvasıdır; ekranları denemek içindir, istediğinizde silebilirsiniz.</p></div>`}`);
    $("#sahne").onclick = (e) => { if (!e.target.closest('[data-tr="ornek"]')) return; const t = trOrnek(); if (trGuncelle(t)) location.hash = "#turnuva/" + t.id; };
  };
  // Örnek turnuva: 16 öğrenci, 5 tur İsviçre; 3 tur oynanmış, 4. tur eşleşmiş (sonuç bekliyor). Sonuçlar sabit tohumla üretilir.
  // örnek sınıf ve yıllık plan: varsayılan ayarlar + 16 kişilik örnek sınıf listesi; varsa yeniden kurulmaz, ona geçilir
  function ornekPlan(hedef) {
    let s = siniflar.find((x) => x.ornek);
    if (!s) {
      const adlar = ["Ayşe Yılmaz", "Mehmet Demir", "Zeynep Kaya", "Ali Çelik", "Elif Şahin", "Can Öztürk", "Defne Arslan", "Emir Doğan", "Ela Koç", "Yusuf Aydın", "Nehir Kurt", "Kerem Özdemir", "Asel Polat", "Ömer Yıldız", "Duru Aksoy", "Aras Güneş"];
      s = { id: "ornek" + Date.now().toString(36), ad: "Örnek 5-A", ornek: true, ayar: { ...yeniAyar(), mevcut: adlar.length }, veliler: veliListesiOku(adlar.join("\n")), grupAdi: "" };
      siniflar.push(s); yaz("siniflar", siniflar);
    }
    aktif = s.id; yaz("aktif", aktif); planOnbellek = null;
    if (!hedef) bildir("Örnek plan hazır: Örnek 5-A. Sınıf ayarlarından silebilirsiniz."); location.hash = "#" + (hedef || "yillik");
  }
  function trOrnek() {
    const adlar = ["Ayşe Yılmaz", "Mehmet Demir", "Zeynep Kaya", "Ali Çelik", "Elif Şahin", "Can Öztürk", "Defne Arslan", "Emir Doğan", "Ela Koç", "Yusuf Aydın", "Nehir Kurt", "Kerem Özdemir", "Asel Polat", "Ömer Yıldız", "Duru Aksoy", "Aras Güneş"];
    const O = veliListesiOku(adlar.join("\n")).map((v) => ({ id: v.id, ad: v.ogrenci })), guc = {}; O.forEach((o, i) => { guc[o.id] = 16 - i; });
    let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const t = { id: "t" + Date.now().toString(36), ad: "Örnek turnuva: Küre", oyun: "kure", sistem: "isvicre", renk: true, tarih: PLAN.iso(new Date()), oyuncular: O, turSay: 5, turlar: [], ornek: true };
    for (let i = 0; i < 4; i++) {
      const tur = { ...TR.isvicre(O, t.turlar, [], true), yok: [] };
      if (i < 3) tur.masalar.forEach((m) => { const fark = guc[m.a] - guc[m.b], x = rnd(); m.s = x < 0.12 ? "½" : x < 0.5 + fark / 40 ? "1-0" : "0-1"; });
      t.turlar.push(tur);
    }
    return t;
  }

  function trYeni(s, haftaNo) {
    const P = sinif() && plan(), h = haftaNo && P && P.plan.find((x) => x.no === +haftaNo);
    const ikili = tumOyunlar().filter((o) => o.kat === "turnuva" || o.kat === "strateji");
    const onOyun = h && h.ana && (h.ana.oyunlar || [])[0] || "";
    const isimler = (s.veliler || []).map((v) => v.ogrenci).join("\n");
    sahne(`<div class="sayfa-ust"><div><h1>Yeni turnuva</h1><p>${sinif() ? esc(s.ad) : "Sınıf planı kurmadan da kullanabilirsiniz; öğrenci adlarını aşağıya yazın."}${h ? ` · ${h.no}. hafta: ${esc(h.ana.ad)}` : ""}</p></div><a class="dugme" href="#turnuva">${OK_GERI}Turnuvalar</a></div>
      <form class="kart" id="trForm"><div class="form">
        <label>Turnuvanın adı<input name="ad" required value="${esc(h ? h.ana.ad : sinif() ? `${s.ad} sınıf turnuvası` : "Sınıf turnuvası")}"></label>
        <label>Oyun<select name="oyun"><option value="">Seçmeden devam et</option>${ikili.map((o) => `<option value="${esc(o.id)}"${o.id === onOyun ? " selected" : ""}>${esc(o.ad)}</option>`).join("")}</select></label>
        <label>Eşleştirme<select name="sistem"><option value="isvicre">İsviçre sistemi (kalabalık sınıf)</option><option value="herkes">Herkes herkesle (8 kişi ve altı)</option></select></label>
        <label>Tur sayısı<input name="turSay" type="number" min="1" max="60" value="5"><small class="not" id="trTurNot"></small></label>
        <label style="grid-column:1/-1">Öğrenciler <small class="not">(her satıra bir ad${isimler ? "; sınıfın listesinden getirildi, gelmeyenleri silin" : "; Excel'den kopyalayıp yapıştırabilirsiniz"})</small><textarea name="isim" rows="10" required placeholder="Ayşe Yılmaz&#10;Mehmet Demir">${esc(isimler)}</textarea><small class="not" id="trKisi"></small></label>
        <label class="tr-onay"><input type="checkbox" name="renk" checked> Beyaz/siyah (ilk hamle) dengelensin <small class="not">iki kişilik oyunlar için</small></label>
        <label class="tr-onay"><input type="checkbox" name="kura" checked> İlk eşleşmeler kurayla <small class="not">kapalıysa listedeki sıra kullanılır</small></label>
      </div><div class="dugmeler" style="margin-top:14px"><button class="dugme ana" type="submit">Turnuvayı başlat ve 1. turu eşleştir</button></div></form>
      <div class="uyari"><b>İsviçre sistemi nasıl işler?</b> Kimse elenmez; her turda puanı eşit ya da yakın olanlar eşleşir, aynı iki öğrenci ikinci kez karşılaşmaz. Tek sayıda öğrenci varsa biri o turda bay geçer (${TR.BAY_PUAN} puan, herkes en çok bir kez). Eşit puanda Buchholz (rakiplerin puan toplamı) belirler.</div>`);
    const f = $("#trForm"), kisiler = () => [...new Set(String(f.isim.value).split(/\r?\n/).map((x) => x.split(/[;\t]/)[0].trim()).filter(Boolean))];
    let elle = false;
    const guncelle = () => { const n = kisiler().length, herkes = f.sistem.value === "herkes";
      $("#trKisi").textContent = `${n} öğrenci`;
      if (herkes) { f.turSay.value = n < 2 ? 0 : n % 2 ? n : n - 1; f.turSay.readOnly = true; $("#trTurNot").textContent = "Herkes herkesle: tur sayısı öğrenci sayısından gelir."; }
      else { f.turSay.readOnly = false; if (!elle) f.turSay.value = TR.onerilenTur(n); $("#trTurNot").textContent = `${n} öğrenci için önerilen: ${TR.onerilenTur(n)} tur${n > 12 && TR.onerilenTur(n) < 5 ? "" : ""}`; } };
    f.oninput = (e) => { if (e.target.name === "turSay") elle = true; guncelle(); }; f.onchange = guncelle; guncelle();
    f.onsubmit = (e) => { e.preventDefault();
      const adlar = kisiler(); if (adlar.length < 2) { bildir("En az iki öğrenci girin."); return; }
      const kimlik = veliListesiOku(adlar.join("\n")); let O = kimlik.map((v) => ({ id: v.id, ad: v.ogrenci }));
      if (f.kura.checked) { O = O.slice(); for (let i = O.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [O[i], O[j]] = [O[j], O[i]]; } }
      const t = { id: "t" + Date.now().toString(36), ad: f.ad.value.trim() || "Sınıf turnuvası", oyun: f.oyun.value, sistem: f.sistem.value, renk: f.renk.checked,
        tarih: PLAN.iso(new Date()), oyuncular: O, turSay: Math.max(1, +f.turSay.value || 1), turlar: [] };
      if (t.sistem === "herkes") { t.turlar = TR.herkes(O); t.turSay = t.turlar.length; }
      else { t.turSay = Math.min(t.turSay, 60); t.turlar = [{ ...TR.isvicre(O, [], [], t.renk), yok: [] }]; }
      if (trGuncelle(t)) location.hash = "#turnuva/" + t.id; };
  }

  function trDetay(t) {
    const ti = trSimdiki(t), tur = t.turlar[ti], bitti = trBitti(t), ad = trAd(t);
    const sonraki = t.sistem === "isvicre" && TR.turTamam(tur) && ti === t.turlar.length - 1 && t.turlar.length < t.turSay;
    const lider = TR.tablo(t.oyuncular, t.turlar);
    sahne(`<div class="sayfa-ust"><div><h1>${esc(t.ad)}</h1><p>${SISTEM[t.sistem]} · ${t.oyuncular.length} öğrenci${t.oyun && oyun(t.oyun) ? ` · <a href="#oyun/${esc(t.oyun)}">${esc(oyun(t.oyun).ad)}</a>` : ""} · ${t.turSay} tur</p></div>
      <div class="dugmeler"><a class="dugme ana" href="#turnuva/${esc(t.id)}/tahta">⛶ Tahtada göster</a><a class="dugme" href="#turnuva/${esc(t.id)}/yazdir">Yazdır</a><a class="dugme" href="#turnuva">${OK_GERI}Turnuvalar</a></div></div>
      ${bitti ? `<div class="kart tr-podyum"><h2>Turnuva bitti</h2><ol>${lider.filter((d) => d.sira <= 3).map((d) => `<li class="tr-ilk${d.sira}"><b>${esc(ad(d.id))}</b> · ${puanYaz(d.puan)} puan</li>`).join("")}</ol>
        <div class="dugmeler" style="margin-top:10px"><a class="dugme ana" href="#turnuva/${esc(t.id)}/belge">Başarı belgeleri (ilk üç)</a><a class="dugme" href="#turnuva/${esc(t.id)}/belge/katilim">Katılım belgeleri (herkes)</a></div></div>` : ""}
      <div class="tr-duzen"><section class="kart"><div class="tr-baslik"><h2>${ti + 1}. tur eşleşmeleri</h2><span class="rozet">${tur.masalar.filter((m) => m.s).length}/${tur.masalar.length} sonuç</span></div>
        ${tur.tekrar ? '<div class="uyari">Bu turda daha önce karşılaşmış öğrenciler yeniden eşleşti: tur sayısı öğrenci sayısına göre çok fazla.</div>' : ""}
        <p class="not">${t.renk !== false ? "Soldaki öğrenci beyaz taşlarla (ilk hamle) oynar. " : ""}Sonucu masanın ortasından seçin; yanlış seçimi düzeltmek için aynı düğmeye yeniden basın.</p>
        ${trMasalarHTML(t, ti)}
        ${sonraki ? `<div class="tr-sonraki"><details><summary>Gelmeyen öğrenci var mı? (${ti + 2}. turda eşleşmez)</summary><div class="tr-yok">${t.oyuncular.map((o) => `<label><input type="checkbox" value="${esc(o.id)}"> ${esc(o.ad)}</label>`).join("")}</div></details>
          <button class="dugme ana" type="button" data-tr="eslestir">${ti + 2}. turu eşleştir</button></div>` : ""}
        ${!TR.turTamam(tur) ? `<p class="not">Bütün masaların sonucu girilince ${t.sistem === "isvicre" && t.turlar.length < t.turSay ? "sonraki tur eşleştirilir" : "puan tablosu kesinleşir"}.</p>` : ""}
        ${t.sistem === "isvicre" && t.turlar.length > 1 ? `<p><button class="dugme kucuk" type="button" data-tr="geri">Son turu geri al</button></p>` : ""}
      </section>
      <section class="kart"><div class="tr-baslik"><h2>Puan tablosu</h2></div>${trTabloHTML(t)}<p class="not">Turlar: 1 kazandı, ½ berabere, 0 kaybetti, B bay, – gelmedi, · sonuç bekleniyor. Eşit puanda sırayla Buchholz, Sonneborn-Berger (S-B) ve galibiyet sayısına bakılır.</p></section></div>
      ${t.turlar.length > 1 ? `<section class="kart"><h2>Bütün turlar</h2>${t.turlar.map((x, i) => i === ti ? "" : `<details class="tr-gecmis"><summary>${i + 1}. tur · ${x.masalar.filter((m) => m.s).length}/${x.masalar.length} sonuç</summary>${trMasalarHTML(t, i)}</details>`).join("")}</section>` : ""}
      <p><button class="dugme kucuk" type="button" data-tr="sil">Turnuvayı sil</button></p>`);
    $("#sahne").onclick = (e) => {
      const b = e.target.closest("[data-tr-s],[data-tr]"); if (!b) return;
      if (b.dataset.trS) { if (trSonucTik(t, b.dataset.trS)) trDetay(t); return; }
      const d = b.dataset.tr;
      if (d === "eslestir") { const yok = $$(".tr-yok input:checked").map((x) => x.value);
        if (t.oyuncular.length - yok.length < 2) { bildir("Eşleşecek en az iki öğrenci kalmalı."); return; }
        t.turlar.push({ ...TR.isvicre(t.oyuncular, t.turlar, yok, t.renk !== false), yok }); if (trGuncelle(t)) { trDetay(t); window.scrollTo(0, 0); bildir(`${t.turlar.length}. tur eşleştirildi.`); } }
      if (d === "geri" && confirm(`${t.turlar.length}. turun eşleşmeleri ve girilen sonuçları silinsin mi?`)) { t.turlar.pop(); if (trGuncelle(t)) trDetay(t); }
      if (d === "sil" && confirm(`"${t.ad}" turnuvası bütün sonuçlarıyla silinsin mi? Bu geri alınamaz.`)) { trKaydet(trListe().filter((x) => x.id !== t.id)); location.hash = "#turnuva"; }
    };
  }

  // Tahtada: büyük yazı, sınıf modu (menü ve üst çubuk gizli); eşleşmeler ile puan tablosu arasında geçiş
  function trTahta(t, gorunum) {
    const ti = trSimdiki(t), tablo = gorunum === "tablo";
    sahne(`<div class="tr-tahta"><div class="tr-tahta-ust"><h1>${esc(t.ad)} · ${tablo ? "Puan tablosu" : `${ti + 1}. tur`}</h1>
      <div class="dugmeler"><a class="dugme${tablo ? "" : " ana"}" href="#turnuva/${esc(t.id)}/tahta">Eşleşmeler</a><a class="dugme${tablo ? " ana" : ""}" href="#turnuva/${esc(t.id)}/tahta/tablo">Puan tablosu</a><a class="dugme" href="#turnuva/${esc(t.id)}">${OK_GERI}Geri</a></div></div>
      ${tablo ? trTabloHTML(t, true) : trMasalarHTML(t, ti, true)}</div>`);
    if (!document.body.classList.contains("sinif-modu")) sinifModu(true);
    $("#sahne").onclick = (e) => { const b = e.target.closest("[data-tr-s]"); if (b && trSonucTik(t, b.dataset.trS)) trTahta(t, gorunum); };
  }

  // Belgeler: A4 yatay, her sayfada bir öğrenci. Başarı belgesi sıralamadaki ilk üçe (eşit sıradakiler dahil).
  function trBelge(t, katilim) {
    const g = genel(), tab = TR.tablo(t.oyuncular, t.turlar), ad = trAd(t), o = t.oyun && oyun(t.oyun);
    const L = katilim ? tab : tab.filter((d) => d.sira <= 3);
    const derece = ["", "birinci", "ikinci", "üçüncü"], d0 = PLAN.tarih(t.turlar.reduce((m, x) => (x.tarih && x.tarih > m ? x.tarih : m), t.tarih));
    const tarih = `${d0.getDate()} ${AYLAR[d0.getMonth()]} ${d0.getFullYear()}`;
    // "3-A sınıfında düzenlenen Küre turnuvasında 5 tur sonunda ..."
    let baslik = (t.ad || "Sınıf turnuvası").replace(/^Örnek turnuva: /, ""); if (!/turnuva/i.test(baslik)) baslik += " turnuvası";
    const ek = /turnuvası$/i.test(baslik) ? "nda" : " adlı turnuvada", yer = sinif() ? `${trSinif().ad} sınıfında` : "Sınıfımızda", tur = t.turlar.filter(TR.turTamam).length;
    const html = L.map((d) => `<div class="a4 yatay tr-belge"><div class="tr-belge-ic">
      ${g.okul ? `<div class="tr-belge-okul">${esc(g.okul)}</div>` : ""}<div class="tr-belge-baslik">${katilim ? "KATILIM BELGESİ" : "BAŞARI BELGESİ"}</div>
      <div class="tr-belge-ad">${esc(ad(d.id))}</div>
      <p>${esc(yer)} düzenlenen <b>${esc(baslik)}</b>${esc(ek)} ${tur} tur sonunda
      ${katilim ? `${puanYaz(d.puan)} puan toplayarak sportmenlik ve azimle yer almıştır.` : `${puanYaz(d.puan)} puanla <b>${derece[d.sira]}</b> olmuştur.`}</p>
      <p>Akıl ve zekâ oyunlarındaki gayretinizi kutlar, başarılarınızın devamını dileriz.</p>
      <div class="tr-belge-alt"><span>${tarih}</span><span class="tr-imza">${esc(g.ogretmen || "")}<br><small>Ders öğretmeni</small></span></div></div></div>`).join("");
    onizle(html, `#turnuva/${t.id}`, `${t.ad} · ${katilim ? "katılım" : "başarı"} belgeleri (${L.length})`, `#turnuva/${t.id}/belge${katilim ? "" : "/katilim"}`, katilim ? "Başarı belgeleri" : "Katılım belgeleri");
  }

  // Baskı: o turun eşleşme kâğıdı (masalara asılır / hakem sonucu yazar) ve puan tablosu
  function trYazdir(t) {
    const ti = trSimdiki(t), tur = t.turlar[ti], ad = trAd(t), g = genel(), D = TR.durum(t.oyuncular, t.turlar.slice(0, ti));
    const ust = (b) => `<div class="k-ust"><b>${g.okul ? esc(g.okul) + " · " : ""}${esc(t.ad)}</b><span>${esc(trSinif().ad)} · ${b}</span></div>`;
    const esl = `<div class="a4">${ust(`${ti + 1}. tur eşleşmeleri`)}<h1>${ti + 1}. tur</h1><p class="k-yon">${t.renk !== false ? "Soldaki öğrenci beyaz taşlarla (ilk hamle) oynar. " : ""}Maç bitince sonucu masadaki öğrenciler birlikte yazar: kazanan 1, kaybeden 0, berabere ½.</p>
      <table class="gp tr-baski"><tr><th>Masa</th><th>${t.renk !== false ? "Beyaz (ilk hamle)" : "1. oyuncu"}</th><th>Puan</th><th>Sonuç</th><th>${t.renk !== false ? "Siyah" : "2. oyuncu"}</th><th>Puan</th></tr>
      ${tur.masalar.map((m, i) => `<tr><td>${i + 1}</td><td>${esc(ad(m.a))}</td><td>${puanYaz(D[m.a].puan)}</td><td>${m.s ? esc(SONUC.find((x) => x[0] === m.s)[1]) : "____ – ____"}</td><td>${esc(ad(m.b))}</td><td>${puanYaz(D[m.b].puan)}</td></tr>`).join("")}
      ${tur.bay ? `<tr><td>Bay</td><td colspan="5">${esc(ad(tur.bay))} (rakipsiz, ${TR.BAY_PUAN} puan)</td></tr>` : ""}</table></div>`;
    const tab = `<div class="a4">${ust("Puan tablosu")}<h1>Puan tablosu · ${t.turlar.filter(TR.turTamam).length}/${t.turSay} tur</h1>${trTabloHTML(t).replace('class="tablo tr-tablo"', 'class="gp tr-baski"')}
      <p class="k-alt" style="position:static;margin-top:4mm">Eşit puanda: Buchholz (rakiplerin puan toplamı), Sonneborn-Berger (S-B), galibiyet sayısı.</p></div>`;
    onizle(esl + tab, `#turnuva/${t.id}`, `${t.ad} · ${ti + 1}. tur`);
  }

  // ---------- performans görevleri (veri/gorevler.js) ----------
  // Maarif kapalı: yalnız turnuva görevleri (duzey 0). Açık: programın tema görevleri (Düzey I/II, çıktı kodlarıyla) ve ayrı sekmede turnuva görevleri.
  const gvMaarif = () => { const s = sinif(); return s ? programDuzey(s.ayar) : 0; };
  const gvDuzey = (d) => ["Turnuva oyunları", "Düzey I", "Düzey II"][d];
  const gvTema = (g) => (g.duzey ? `${g.tema}. tema · ${esc(TEMALAR[g.tema])}` : esc(oyun(g.oyunlar[0]).ad));
  sayfalar.gorevler = (a, b) => {
    const mr = gvMaarif(), T = (window.GOREVLER || []).filter((x) => mr || !x.duzey), g = T.find((x) => x.id === a);
    if (g && b === "yazdir") return gvYazdir(g);
    if (g && b === "cizelge") return gvCizelge(g);
    if (g) return gvDetay(g);
    const dz = mr && ["0", "1", "2"].includes(a) ? +a : mr, L = T.filter((x) => x.duzey === dz);
    sahne(`<div class="sayfa-ust"><div><h1>Performans görevleri</h1><p>${dz ? "Program her tema sonunda bir performans görevi ister." : "Turnuva oyunlarının her biri için bir görev; oyunun derslerini bitirince verebilirsiniz."} Her görevde öğrenci yönergesi ve 4 ölçütlü dereceli puanlama anahtarı var; ölçütler D1/D2/D3 düzeylerine göre yazıldı.</p></div>
      ${mr ? `<div class="sekme">${[1, 2, 0].map((d) => `<a class="dugme kucuk${d === dz ? " ana" : ""}" href="#gorevler/${d}">${gvDuzey(d)}</a>`).join("")}</div>` : ""}</div>
      <div class="izgara">${L.map((x) => `<a class="kart gv-kart" href="#gorevler/${x.id}"><span class="rozet">${gvTema(x)}</span><h3>${esc(x.ad)}</h3><p>${esc(x.amac)}</p><small class="not">${esc(x.sure)} · ${esc(x.grup)}</small></a>`).join("")}</div>
      <p class="not" style="margin-top:14px">Değerler, eğilimler, okuryazarlık ve sosyal-duygusal öğrenme becerileri ${dz ? "programa göre " : ""}notla değerlendirilmez; ölçütler yalnız beceriyi ve ürünü kapsar.</p>`);
  };
  const gvCikti = (g) => g.cikti.map((k) => `<li><b>${esc(k)}</b> ${esc(ozMetin(k))}</li>`).join("");
  const gvAnahtar = (g, baski) => `<table class="${baski ? "gp tr-baski gv-baski" : "tablo gv-tablo"}"><tr><th>Ölçüt</th><th>D1 Başlangıç (1 puan)</th><th>D2 Orta (2 puan)</th><th>D3 İleri (3 puan)</th>${baski ? "<th>Puan</th>" : ""}</tr>
    ${g.olcut.map((o) => `<tr><td><b>${esc(o.ad)}</b></td><td>${esc(o.d1)}</td><td>${esc(o.d2)}</td><td>${esc(o.d3)}</td>${baski ? "<td></td>" : ""}</tr>`).join("")}
    ${baski ? `<tr><td colspan="4" style="text-align:right"><b>Toplam (en çok ${g.olcut.length * 3})</b></td><td></td></tr>` : ""}</table>`;
  function gvDetay(g) {
    const oy = (g.oyunlar || []).map((id) => oyun(id)).filter(Boolean);
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${gvTema(g)} · ${gvDuzey(g.duzey)}</div><h1>${esc(g.ad)}</h1><p>${esc(g.amac)}</p></div>
      <div class="dugmeler"><a class="dugme ana" href="#gorevler/${g.id}/yazdir">Yönerge ve anahtarı yazdır</a><a class="dugme" href="#gorevler/${g.id}/cizelge">Sınıf puanlama çizelgesi</a><a class="dugme" href="#gorevler/${g.duzey}">${OK_GERI}Görevler</a></div></div>
      <div class="iki"><div>
        <div class="kart"><h2>Öğrenciye yönerge</h2><ol class="gv-adim">${g.adimlar.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p><b>Ürün:</b> ${esc(g.urun)}</p></div>
      </div><div>
        <div class="kart"><p><b>Süre:</b> ${esc(g.sure)}<br><b>Çalışma:</b> ${esc(g.grup)}<br><b>Malzeme:</b> ${esc(g.malzeme)}</p>
          <h3>${g.duzey ? "Görev hedefleri" : "Kazanımlar"}</h3><ul class="gv-cikti">${g.kazanim.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          ${g.duzey ? `<h3>Öğrenme çıktıları</h3><ul class="gv-cikti">${gvCikti(g)}</ul>` : ""}
          ${oy.length ? `<h3>İlgili oyunlar</h3><p>${oy.map((o) => `<a href="#oyun/${esc(o.id)}">${esc(o.ad)}</a>`).join(", ")}</p>` : ""}</div>
        <div class="uyari"><b>Öğretmene not:</b> ${esc(g.ogretmen)}</div>
      </div></div>
        <div class="kart"><h2>Dereceli puanlama anahtarı</h2><div class="tablo-kap">${gvAnahtar(g)}</div><p class="not" style="margin:10px 0 0">Her ölçüt 1-3 puan; toplam ${g.olcut.length * 3} puan. 100'lük karşılık: toplam ÷ ${g.olcut.length * 3} × 100.</p></div>`);
  }
  function gvYazdir(g) {
    const gl = genel(), s = sinif();
    const ust = (b) => `<div class="k-ust"><b>${gl.okul ? esc(gl.okul) + " · " : ""}Akıl ve Zeka Oyunları · Performans görevi</b><span>${s ? esc(s.ad) + " · " : ""}${b}</span></div>`;
    const ad = '<p class="gv-ad">Adı soyadı: ________________________________ &nbsp; No: ______ &nbsp; Teslim tarihi: ____ / ____ / ________</p>';
    onizle(`<div class="a4">${ust(g.duzey ? `${g.tema}. tema · ${gvDuzey(g.duzey)}` : gvTema(g))}<h1>${esc(g.ad)}</h1>${ad}
      <p class="k-yon"><b>Amaç:</b> ${esc(g.amac)}<br><b>Süre:</b> ${esc(g.sure)} · <b>Çalışma:</b> ${esc(g.grup)}<br><b>Malzeme:</b> ${esc(g.malzeme)}</p>
      <h3>Ne yapacağım?</h3><ol class="gv-adim">${g.adimlar.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      <h3>Teslim edeceğim ürün</h3><p>${esc(g.urun)}</p>
      <h3>Nasıl değerlendirileceğim?</h3><p>Çalışman ${g.olcut.length} ölçüte göre değerlendirilecek: ${g.olcut.map((o) => esc(o.ad).toLocaleLowerCase("tr")).join(", ")}. Puanlama anahtarı bir sonraki sayfada.</p></div>
      <div class="a4">${ust("Dereceli puanlama anahtarı")}<h1>${esc(g.ad)}</h1>${ad}${gvAnahtar(g, true)}
      <p style="margin-top:4mm">100'lük karşılık: toplam ÷ ${g.olcut.length * 3} × 100 = ________</p>
      <p class="k-alt" style="position:static;margin-top:3mm">${g.duzey ? "Görev hedefleri" : "Kazanımlar"}: ${g.kazanim.map(esc).join(" ")}${g.duzey ? ` Öğrenme çıktıları: ${g.cikti.map((k) => `${esc(k)} ${esc(ozMetin(k))}`).join(" ")}` : ""} Değerler, eğilimler, okuryazarlık ve sosyal-duygusal beceriler notla değerlendirilmez.</p></div>`, `#gorevler/${g.id}`, `${g.ad} · yönerge ve puanlama anahtarı`, `#gorevler/${g.id}/cizelge`, "Sınıf çizelgesi");
  }
  function gvCizelge(g) {
    const gl = genel(), s = sinif(), O = gzOgrenciler(gzVeri()), n = g.olcut.length * 3;
    const satir = O.length ? O.map((o, i) => [i + 1, o.ad]) : Array.from({ length: 30 }, (_, i) => [i + 1, ""]);
    onizle(`<div class="a4 yatay"><div class="k-ust"><b>${gl.okul ? esc(gl.okul) + " · " : ""}Akıl ve Zeka Oyunları · Performans görevi</b><span>${s ? esc(s.ad) + " · " : ""}Sınıf puanlama çizelgesi</span></div>
      <h1>${esc(g.ad)}</h1><p class="k-yon">${gvTema(g)} · ${gvDuzey(g.duzey)}. Her ölçüt 1-3 puan; 100'lük not = toplam ÷ ${n} × 100.</p>
      <table class="gp tr-baski gv-cizelge"><tr><th>No</th><th>Öğrenci</th>${g.olcut.map((o) => `<th>${esc(o.ad)}</th>`).join("")}<th>Toplam (${n})</th><th>Not (100)</th></tr>
      ${satir.map(([no, ad]) => `<tr><td>${no}</td><td>${esc(ad)}</td>${g.olcut.map(() => "<td></td>").join("")}<td></td><td></td></tr>`).join("")}</table></div>`, `#gorevler/${g.id}`, `${g.ad} · sınıf puanlama çizelgesi`, `#gorevler/${g.id}/yazdir`, "Yönerge ve anahtar");
  }

  // ---------- gözlem formu (programın temel ölçme aracı) ----------
  // Öğretmen her derste birkaç öğrenciyi haftanın ölçütlerine göre D1/D2/D3 düzeyinde işaretler.
  // Değerler ve eğilimler notlandırılmaz (program); yalnız oyun sürecindeki beceri gözlenir.
  // Veri: "gozlem.<sınıf|_>" = { liste: "ad\nad" (sınıf listesi yoksa), gun: { "YYYY-AA-GG": { baslik, kriter:[3], d:{öğrenci:[0-3,0-3,0-3]}, not:{öğrenci:metin} } } }
  const DUZEY = [null, ["D1", "Başlangıç", "kuralları öğrenir, temel bilgi ve becerileri kazanır"], ["D2", "Orta", "mantıksal çıkarım yapar, doğru yerden başlar, temel stratejileri uygular"], ["D3", "İleri", "özgün strateji geliştirir, analiz eder, değerlendirir, genelleme yapar"]];
  const GZ_GENEL = ["Oyunun kurallarını açıklar ve uygular.", "Hamlesini ya da çözüm yolunu önceden planlar.", "Hamlesinin ya da çözümünün gerekçesini açıklar."];
  const gzAnahtar = () => "gozlem." + (sinif() ? aktif : "_");
  const gzVeri = () => { const V = oku(gzAnahtar(), {}); V.gun = V.gun || {}; return V; };
  const gzKaydet = (V) => yaz(gzAnahtar(), V);
  const gzOgrenciler = (V) => { const s = sinif(), R = s && (s.veliler || []).length ? s.veliler : veliListesiOku(V.liste || ""); return R.map((v) => ({ id: v.id, ad: v.ogrenci })); };
  const gzTarih = (iso) => { const d = PLAN.tarih(iso); return `${d.getDate()} ${AYLAR[d.getMonth()]}`; };
  function gzKriter(tarih) {
    let P = null; try { P = sinif() && plan(); } catch (e) {}
    const h = P && P.plan.find((x) => tarih <= x.cuma), o = h && birimOyun(h.ana);
    let k = o ? (h.ana.tur === "taktik" ? kazanimlar(h.ana) : (o.kazanim || []).slice(0, 3)) : [];
    if (k.length < 3) k = [...k, ...GZ_GENEL.filter((x) => !k.includes(x))].slice(0, 3);
    return { baslik: h ? `${h.no}. hafta · ${h.ana.ad}` : "Serbest gözlem", kriter: k, kod: h ? haftaKod(h, sinif().ayar) : [] };
  }
  // Bugün gözlenecekler: en az gözlenen, en uzun süredir gözlenmeyen öğrenciler (o günün kaydı sayılmaz; işaretledikçe liste kaymaz)
  function gzSayim(V, haric) {
    const say = {}, son = {};
    Object.entries(V.gun).forEach(([g, k]) => { if (g === haric) return; Object.entries(k.d || {}).forEach(([id, L]) => { if ((L || []).some(Boolean)) { say[id] = (say[id] || 0) + 1; if (!son[id] || g > son[id]) son[id] = g; } }); });
    return { say, son };
  }
  function gzOneri(V, O, tarih) {
    const { say, son } = gzSayim(V, tarih), n = O.length, k = n <= 8 ? Math.min(3, n) : n >= 24 ? 6 : 5;
    return new Set(O.map((o, i) => ({ id: o.id, i })).sort((a, b) => (say[a.id] || 0) - (say[b.id] || 0) || (son[a.id] || "").localeCompare(son[b.id] || "") || a.i - b.i).slice(0, k).map((x) => x.id));
  }
  const gzOrt = (L) => { const x = (L || []).filter(Boolean); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0; };
  const gzSayi = (x) => x.toFixed(1).replace(".", ",");

  sayfalar.gozlem = (a, b) => {
    if (a === "harita") return gzHarita();
    if (a === "ogrenci") return gzKart(b);
    if (a === "yazdir") return gzBos(b || PLAN.iso(new Date()));
    return gzForm(/^\d{4}-\d\d-\d\d$/.test(a || "") ? a : PLAN.iso(new Date()), b === "hepsi");
  };

  function gzForm(tarih, hepsi) {
    const V = gzVeri(), O = gzOgrenciler(V), s = sinif();
    const K = V.gun[tarih] || { ...gzKriter(tarih), d: {}, not: {} }, oner = gzOneri(V, O, tarih), { say } = gzSayim(V, tarih);
    const gosterilen = hepsi ? O : O.filter((o) => oner.has(o.id) || (K.d[o.id] || []).some(Boolean) || K.not[o.id]);
    const satir = (o) => `<tr${oner.has(o.id) ? ' class="gz-oner"' : ""}><td><a href="#gozlem/ogrenci/${esc(o.id)}">${esc(o.ad)}</a>${oner.has(o.id) ? ' <span class="rozet">Bugün</span>' : ""}<br><small class="not">${say[o.id] || 0} gözlem</small></td>
      ${K.kriter.map((_, ki) => `<td><div class="gz-sec">${[1, 2, 3].map((l) => `<button type="button" class="gz-d${l}${(K.d[o.id] || [])[ki] === l ? " secili" : ""}" data-g="${esc(o.id)}/${ki}/${l}" aria-pressed="${(K.d[o.id] || [])[ki] === l}" title="${DUZEY[l][1]}">${DUZEY[l][0]}</button>`).join("")}</div></td>`).join("")}
      <td><input class="gz-not" data-not="${esc(o.id)}" value="${esc(K.not[o.id] || "")}" placeholder="kısa not" aria-label="${esc(o.ad)} için not"></td></tr>`;
    if (!K.kod) K.kod = gzKriter(tarih).kod;
    sahne(`<div class="sayfa-ust"><div><h1>Gözlem formu</h1><p>${s ? esc(s.ad) + " · " : ""}${esc(K.baslik)}${s && programDuzey(s.ayar) && K.kod.length ? `<br><small class="not">Öğrenme çıktıları: ${ozKod(K.kod)}</small>` : ""}</p></div>
      <div class="dugmeler">${(() => { let h = null; try { h = s && plan().plan.find((x) => tarih <= x.cuma); } catch (e) {} return h ? `<a class="dugme" href="#hafta/${h.no}">${OK_GERI}${h.no}. haftaya dön</a>` : ""; })()}<a class="dugme" href="#gozlem/yazdir/${tarih}">Boş form yazdır</a><a class="dugme" href="#gozlem/harita">Sınıf ısı haritası</a></div></div>
      <div class="kart gz-ust"><div class="form">
        <label>Ders tarihi<input type="date" id="gzTarih" value="${tarih}"></label>
        ${K.kriter.map((k, i) => `<label>${i + 1}. ölçüt<input data-kriter="${i}" value="${esc(k)}"></label>`).join("")}
      </div><p class="not" style="margin:10px 0 0">${[1, 2, 3].map((l) => `<b>${DUZEY[l][0]} ${DUZEY[l][1]}:</b> ${DUZEY[l][2]}`).join(" · ")}. Aynı düğmeye yeniden basmak işareti kaldırır. Değerler ve eğilimler notlandırılmaz.</p></div>
      ${O.length ? `<div class="kart"><div class="gz-arac"><b>${hepsi ? `Bütün sınıf (${O.length})` : `Bugün gözlenecekler (${gosterilen.length})`}</b>
        <a class="dugme kucuk" href="#gozlem/${tarih}${hepsi ? "" : "/hepsi"}">${hepsi ? "Yalnız bugün gözlenecekler" : "Bütün sınıfı göster"}</a></div>
        <p class="not" style="margin:4px 0 10px">Uygulama her derste az gözlenmiş ${oner.size} öğrenci önerir; dönem içinde herkes eşit sıklıkla gözlenir.</p>
        <div class="tablo-kap"><table class="tablo gz-tablo"><tr><th>Öğrenci</th>${K.kriter.map((k, i) => `<th title="${esc(k)}">${i + 1}. ${esc(k)}</th>`).join("")}<th>Not</th></tr>${gosterilen.map(satir).join("")}</table></div></div>` : ""}
      ${!s || !(s.veliler || []).length ? `<details class="kart"${O.length ? "" : " open"}><summary><b>Öğrenci listesi</b> <small class="not">(${s ? "sınıfın veli listesi boş; buraya yazabilirsiniz" : "sınıf kurmadan kullanım"})</small></summary>
        <textarea id="gzListe" rows="8" placeholder="Ayşe Yılmaz&#10;Mehmet Demir" style="width:100%;margin-top:8px">${esc(V.liste || "")}</textarea><button class="dugme ana" type="button" id="gzListeKaydet" style="margin-top:8px">Listeyi kaydet</button></details>` : ""}`);
    const kaydet = () => { const W = gzVeri(); const dolu = Object.values(K.d).some((L) => (L || []).some(Boolean)) || Object.values(K.not).some(Boolean); if (dolu) W.gun[tarih] = K; else delete W.gun[tarih]; gzKaydet(W); };
    $("#sahne").onclick = (e) => {
      const g = e.target.closest("[data-g]");
      if (g) { const [id, ki, l] = g.dataset.g.split("/"), L = (K.d[id] = K.d[id] || [0, 0, 0]); L[+ki] = L[+ki] === +l ? 0 : +l; kaydet();
        g.parentNode.querySelectorAll("button").forEach((x) => { const on = x === g && L[+ki] === +l; x.classList.toggle("secili", on); x.setAttribute("aria-pressed", on); }); return; }
      if (e.target.id === "gzListeKaydet") { const W = gzVeri(); W.liste = $("#gzListe").value; gzKaydet(W); bildir("Öğrenci listesi kaydedildi."); yonlendir(); }
    };
    $("#sahne").onchange = (e) => {
      if (e.target.id === "gzTarih" && e.target.value) { location.hash = "#gozlem/" + e.target.value; return; }
      if (e.target.dataset.kriter) { K.kriter[+e.target.dataset.kriter] = e.target.value.trim() || K.kriter[+e.target.dataset.kriter]; kaydet(); }
      if (e.target.dataset.not) { K.not[e.target.dataset.not] = e.target.value.trim(); kaydet(); }
    };
  }

  // Isı haritası: satırda öğrenci, sütunda ders günü; hücre o günün ortalama düzeyi
  function gzHaritaHTML(V, O, baski) {
    const G = Object.keys(V.gun).sort();
    const hucre = (L) => { const x = gzOrt(L); return x ? `<td class="gz-h${Math.round(x)}">${gzSayi(x)}</td>` : "<td></td>"; };
    return `<table class="${baski ? "gp tr-baski" : "tablo"} gz-harita"><tr><th>Öğrenci</th>${G.map((g) => `<th title="${esc(V.gun[g].baslik)}">${gzTarih(g)}</th>`).join("")}<th>Gözlem</th><th>Ortalama</th></tr>
      ${O.map((o) => { const T = G.map((g) => V.gun[g].d[o.id]).filter((L) => (L || []).some(Boolean)), ort = gzOrt(T.flat());
        return `<tr><td>${baski ? esc(o.ad) : `<a href="#gozlem/ogrenci/${esc(o.id)}">${esc(o.ad)}</a>`}</td>${G.map((g) => hucre(V.gun[g].d[o.id])).join("")}<td>${T.length}</td>${ort ? `<td class="gz-h${Math.round(ort)}"><b>${gzSayi(ort)}</b></td>` : "<td></td>"}</tr>`; }).join("")}
      <tr class="gz-ort"><td><b>Sınıf ortalaması</b></td>${G.map((g) => hucre(Object.values(V.gun[g].d).flat())).join("")}<td></td><td></td></tr></table>`;
  }
  function gzHarita() {
    const V = gzVeri(), O = gzOgrenciler(V), s = sinif(), G = Object.keys(V.gun);
    sahne(`<div class="sayfa-ust"><div><h1>Sınıf ısı haritası</h1><p>${s ? esc(s.ad) + " · " : ""}${G.length} ders günü, ${O.length} öğrenci. Hücrede o günkü ölçütlerin ortalama düzeyi (1 = D1, 3 = D3).</p></div>
      <div class="dugmeler">${G.length ? '<button class="dugme" type="button" id="gzHYaz">Yazdır</button><a class="dugme" href="#gozlem/ogrenci/hepsi">Bütün gelişim kartları</a>' : ""}<a class="dugme" href="#gozlem">${OK_GERI}Gözlem formu</a></div></div>
      ${G.length && O.length ? `<div class="kart"><div class="tablo-kap">${gzHaritaHTML(V, O)}</div><p class="not" style="margin:10px 0 0"><span class="gz-h1 gz-lej">D1</span> <span class="gz-h2 gz-lej">D2</span> <span class="gz-h3 gz-lej">D3</span> Boş hücre: o gün gözlenmedi. Öğrencinin adına basınca gelişim kartı açılır.</p></div>`
        : `<div class="kart"><h2>Henüz gözlem yok</h2><p>Gözlem formunda öğrencileri işaretledikçe harita dolar.</p><a class="dugme ana" href="#gozlem">Gözlem formunu aç</a></div>`}`);
    const y = $("#gzHYaz"); if (y) y.onclick = () => { const g = genel(); onizle(`<div class="a4 yatay"><div class="k-ust"><b>${g.okul ? esc(g.okul) + " · " : ""}Akıl ve Zeka Oyunları</b><span>${s ? esc(s.ad) + " · " : ""}Gözlem ısı haritası</span></div><h1>Sınıf ısı haritası</h1>${gzHaritaHTML(V, O, true)}<p class="k-alt" style="position:static;margin-top:4mm">1 = D1 başlangıç, 2 = D2 orta, 3 = D3 ileri. Değerler ve eğilimler notlandırılmaz.</p></div>`, "#gozlem/harita", "Sınıf ısı haritası"); };
  }

  // Öğrenci gelişim kartı (A4): gözlem günleri, ölçüt düzeyleri, notlar ve gidişat
  function gzKartHTML(V, o) {
    const g = genel(), s = sinif(), G = Object.keys(V.gun).sort().filter((x) => (V.gun[x].d[o.id] || []).some(Boolean) || V.gun[x].not[o.id]);
    const hepsi = G.map((x) => (V.gun[x].d[o.id] || []).filter(Boolean)).flat();
    const dag = [1, 2, 3].map((l) => hepsi.filter((x) => x === l).length), yari = Math.ceil(G.length / 2);
    const ilk = gzOrt(G.slice(0, yari).map((x) => V.gun[x].d[o.id] || []).flat()), son = gzOrt(G.slice(yari).map((x) => V.gun[x].d[o.id] || []).flat());
    const gidis = G.length < 2 || !ilk || !son ? "Gidişatı görmek için en az iki ders günü gözlem gerekir." : son - ilk >= 0.3 ? `İlk gözlemlerde ortalama ${gzSayi(ilk)}, son gözlemlerde ${gzSayi(son)}: gelişim gösteriyor.` : ilk - son >= 0.3 ? `İlk gözlemlerde ortalama ${gzSayi(ilk)}, son gözlemlerde ${gzSayi(son)}: desteklenmesi iyi olur.` : `Ortalama düzey ${gzSayi((ilk + son) / 2)} civarında, istikrarlı.`;
    // veliye hazır not: genel düzey + gidişat + (varsa) en güçlü ölçüt; not verilmez, süreç anlatılır
    const ort = gzOrt(hepsi), olc = {};
    G.forEach((x) => { const k = V.gun[x]; (k.d[o.id] || []).forEach((l, i) => { if (l && k.kriter[i]) (olc[k.kriter[i]] = olc[k.kriter[i]] || []).push(l); }); });
    const guclu = Object.entries(olc).filter(([, L]) => L.length >= 2 && gzOrt(L) >= 2.5).sort((a, b) => gzOrt(b[1]) - gzOrt(a[1]))[0];
    const veliNot = !hepsi.length ? "" : `${o.ad}, Akıl ve Zeka Oyunları dersinde ${G.length} derste gözlendi. Oyunlarda genel olarak ${ort >= 2.5 ? "ileri düzeyde, kendi stratejisini kurarak" : ort >= 1.7 ? "orta düzeyde, kuralları doğru uygulayıp mantıklı hamleler yaparak" : "başlangıç düzeyinde, kuralları öğrenip uygulayarak"} çalışıyor` +
      (G.length < 2 || !ilk || !son ? "." : son - ilk >= 0.3 ? " ve dönem içinde belirgin bir gelişim gösterdi." : ilk - son >= 0.3 ? "; son derslerde biraz desteğe ihtiyaç duyuyor, evde birlikte oyun oynamak iyi gelir." : " ve düzeyini istikrarla korudu.") +
      (guclu ? ` Özellikle "${guclu[0].replace(/\.$/, "")}" konusunda güçlü.` : "");
    return `<div class="a4"><div class="k-ust"><b>${g.okul ? esc(g.okul) + " · " : ""}Akıl ve Zeka Oyunları</b><span>${s ? esc(s.ad) + " · " : ""}Öğrenci gelişim kartı</span></div>
      <h1>${esc(o.ad)}</h1><p class="k-yon">${G.length} ders gününde gözlendi · D1: ${dag[0]}, D2: ${dag[1]}, D3: ${dag[2]} işaret. ${gidis}</p>
      ${veliNot ? `<p class="gz-veli"><b>Veliye not:</b> ${esc(veliNot)}</p>` : ""}
      ${G.length ? `<table class="gp tr-baski"><tr><th>Tarih</th><th>Hafta / oyun</th><th>Ölçüt</th><th>Düzey</th></tr>
        ${G.map((x) => { const k = V.gun[x], L = k.d[o.id] || [], R = k.kriter.map((kr, i) => [kr, L[i]]).filter((r) => r[1]);
          const satirlar = R.map((r, i) => `<tr>${i ? "" : `<td rowspan="${R.length + (k.not[o.id] ? 1 : 0)}">${gzTarih(x)}</td><td rowspan="${R.length + (k.not[o.id] ? 1 : 0)}">${esc(k.baslik)}${s && programDuzey(s.ayar) && (k.kod || []).length ? `<br><small>${k.kod.map((x) => esc(x.replace("OOEZO.", ""))).join(", ")}</small>` : ""}</td>`}<td>${esc(r[0])}</td><td><b>${DUZEY[r[1]][0]}</b> ${DUZEY[r[1]][1]}</td></tr>`).join("");
          const not = k.not[o.id] ? `<tr>${R.length ? "" : `<td>${gzTarih(x)}</td><td>${esc(k.baslik)}</td>`}<td colspan="2"><i>Not:</i> ${esc(k.not[o.id])}</td></tr>` : "";
          return satirlar + not; }).join("")}</table>` : "<p>Bu öğrenci için henüz gözlem kaydı yok.</p>"}
      <p class="k-alt" style="position:static;margin-top:4mm">D1 başlangıç: ${DUZEY[1][2]}. D2 orta: ${DUZEY[2][2]}. D3 ileri: ${DUZEY[3][2]}. Kart, öğrencinin oyun sürecinde gözlenen becerilerini gösterir; değerler ve eğilimler notlandırılmaz.</p></div>`;
  }
  function gzKart(id) {
    const V = gzVeri(), O = gzOgrenciler(V);
    if (id === "hepsi") { const L = O.filter((o) => Object.values(V.gun).some((k) => (k.d[o.id] || []).some(Boolean))); onizle(L.map((o) => gzKartHTML(V, o)).join("") || '<div class="a4"><p>Henüz gözlem yok.</p></div>', "#gozlem/harita", `Gelişim kartları (${L.length} öğrenci)`); return; }
    const o = O.find((x) => x.id === id); if (!o) { location.hash = "#gozlem"; return; }
    onizle(gzKartHTML(V, o), "#gozlem/harita", `${o.ad} · gelişim kartı`, "#gozlem/ogrenci/hepsi", "Bütün kartlar");
  }

  // Boş A4 form: kalemle doldurmak için; önerilen öğrenciler yıldızlı
  function gzBos(tarih) {
    const V = gzVeri(), O = gzOgrenciler(V), g = genel(), s = sinif(), K = V.gun[tarih] || gzKriter(tarih), oner = gzOneri(V, O, tarih);
    const satirlar = O.length ? O.map((o, i) => [i + 1, (oner.has(o.id) ? "★ " : "") + o.ad]) : Array.from({ length: 30 }, (_, i) => [i + 1, ""]);
    const kutu = '<span class="gz-kutu">D1</span><span class="gz-kutu">D2</span><span class="gz-kutu">D3</span>';
    onizle(`<div class="a4"><div class="k-ust"><b>${g.okul ? esc(g.okul) + " · " : ""}Akıl ve Zeka Oyunları</b><span>${s ? esc(s.ad) + " · " : ""}Gözlem formu</span></div>
      <h1>Gözlem formu · ${gzTarih(tarih)}</h1><p class="k-yon">${esc(K.baslik)}${s && programDuzey(s.ayar) && (K.kod || []).length ? ` (${K.kod.map(esc).join(", ")})` : ""}. Her ölçüt için gözlenen düzeyi daire içine alın. ${O.length ? "★ bugün gözlenmesi önerilen öğrenciler." : ""}</p>
      <table class="gp tr-baski gz-bos"><tr><th>No</th><th>Öğrenci</th>${K.kriter.map((k, i) => `<th>${i + 1}. ${esc(k)}</th>`).join("")}<th>Not</th></tr>
      ${satirlar.map(([n, ad]) => `<tr><td>${n}</td><td>${esc(ad)}</td>${K.kriter.map(() => `<td>${kutu}</td>`).join("")}<td></td></tr>`).join("")}</table>
      <p class="k-alt" style="position:static;margin-top:3mm">D1 başlangıç: ${DUZEY[1][2]}. D2 orta: ${DUZEY[2][2]}. D3 ileri: ${DUZEY[3][2]}. Değerler ve eğilimler notlandırılmaz.</p></div>`, `#gozlem/${tarih}`, `Boş gözlem formu · ${gzTarih(tarih)}`);
  }

  // ---------- veli bilgi notu ----------
  // Veli listesi: her satır "Öğrenci ; Veli ; Telefon" (sekme ya da virgül de olur). Telefonlar yalnız bu cihazda saklanır.
  function veliListesiOku(metin) {
    return String(metin || "").split(/\r?\n/).map((l) => l.split(/[;\t]/.test(l) ? /[;\t]/ : /,/).map((x) => x.trim())).filter((p) => p[0])
      .map((p) => ({ ogrenci: p[0], veli: p[1] || "", tel: p[2] || "" }))
      // kimlik öğrenci adından: listeye satır eklenince öteki öğrencilerin notları ve gönderim kaydı kaymasın; aynı adlılara sıra eki
      .map((v, i, L) => { const k = "v_" + v.ogrenci.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9]/g, ""), n = L.slice(0, i).filter((x) => x.ogrenci.toLocaleLowerCase("tr") === v.ogrenci.toLocaleLowerCase("tr")).length; return { id: n ? `${k}_${n + 1}` : k, ...v }; });
  }
  const telNo = (t) => { let d = String(t || "").replace(/\D/g, ""); if (d.startsWith("00")) d = d.slice(2); if (d.startsWith("900")) d = "90" + d.slice(3); if (d.startsWith("0")) d = "90" + d.slice(1); if (d.length === 10 && d.startsWith("5")) d = "90" + d; return d.length >= 11 ? d : ""; };
  const GUN_AD = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  const isoGun = (s) => { const d = PLAN.tarih(s); return ((d.getDay() + 6) % 7) + 1; };
  const gunEkle = (s, n) => { const d = PLAN.tarih(s); d.setDate(d.getDate() + n); return PLAN.iso(d); };
  const veliGecmis = () => oku("veliGecmis", []);
  const veliGonderildi = (gun, sid) => veliGecmis().some((x) => x && x.gun === gun && x.sinif === sid && (x.grup || (x.kisi || []).length));
  // o gün dersi olan gruplar (ders günü seçilmemiş gruplar her gün listelenir)
  const gununSiniflari = (gun) => siniflar.filter((s) => !(s.ayar.gunler || []).length || s.ayar.gunler.includes(isoGun(gun)));
  // bir grubun o günkü dersi: haftası, kaçıncı ders saati, günlük planı
  function gununDersi(s, gun) {
    const P = PLAN.yillikPlan(s.ayar, TAKVIM), h = P.plan.find((x) => x.pzt <= gun && gun <= gunEkle(x.pzt, 6));
    const tatil = (TAKVIM.tatiller || []).find((t) => !t.bilgi && !t.yarim && gun >= t.bas && gun <= t.bit);
    if (!h) return { yok: "Bu tarih okul takviminde ders haftası değil." };
    // haftanın ders saatleri ders günlerine sırayla dağılır; gün sayısı saatten azsa bir güne birden çok saat düşer (blok ders)
    const G = (s.ayar.gunler || []).slice().sort((a, b) => a - b), sira = G.indexOf(isoGun(gun)), saat = Math.max(1, s.ayar.saat || 1);
    const saatler = sira < 0 ? [1] : Array.from({ length: saat }, (_, i) => i + 1).filter((x) => (x - 1) % G.length === sira);
    if (!saatler.length) saatler.push(1);
    const gps = saatler.map((n) => PLAN.gunlukPlan(h, n, s.ayar));
    return { h, saatNo: saatler[0], saatler, tatil, gp: gps[0], gps };
  }
  // veliye anlaşılır dille yapılan çalışmalar (seçilebilir maddeler)
  function veliMaddeleri(s, D) {
    const { h } = D, gps = D.gps || [D.gp], gp = gps[0], a = gp.odak || h.ana, o = birimOyun(a), M = [];
    const kk = (gps.find((x) => x.kk) || {}).kk, odaklar = [...new Set(gps.map((x) => x.odak || h.ana))], kagitlar = gps.flatMap((x) => x.kagitlar || []);
    const konuAd = (u) => { const oy = birimOyun(u); const ad = String(u.ad || "").replace(/ \(tekrar ve turnuva maçları\)$/, ""); return oy && !ad.toLocaleLowerCase("tr").includes(oy.ad.toLocaleLowerCase("tr")) ? `${oy.ad}: ${ad}` : ad; };
    // veliye sade dil: taktik/kural/tanışma cümle olarak; öğretmene konu özeti alt satırda
    const cumle = (u) => { const oy = birimOyun(u), oa = oy ? oy.ad : "", ad = String(u.ad || "").replace(/ \(tekrar ve turnuva maçları\)$/, "").replace(new RegExp("^" + oa.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "( ile tanışma)?:? ?", "i"), "").trim();
      if (/tekrar ve turnuva maçları/.test(u.ad || "")) return `${oa} oyununda öğrendiklerimizi tekrar ettik ve maçlar yaptık`;
      if (u.tur === "taktik") return `${oa} oyununda yeni bir taktik öğrendik: “${ad}”`;
      if (u.asama === "Tanışma" || /ile tanışma/.test(u.ad || "")) return `${oa} oyunuyla tanıştık${ad ? ` (${ad})` : ""}`;
      if (u.tur === "kural" || u.asama === "Kurallar") return `${oa} oyununun kurallarını öğrendik${ad ? ` (${ad})` : ""}`;
      return konuAd(u); };
    if (h.ana.tur === "turnuva" || h.ana.tur === "kapanis") {
      M.push({ id: "turnuva", metin: h.ana.tur === "kapanis" ? "Yılın ödül töreni ve serbest oyun saati" : `${h.ana.ad}: resmî turnuva kurallarıyla maçlar yaptık, öğrencilerimiz hakemlik de yaptı`, sec: true });
    } else {
      if (kk) M.push({ id: "kk", metin: `Isınma bulmacası: ${kk.ad}${kk.yeni ? " (yeni bir bulmaca türü öğrendik)" : ""}`, sec: true });
      odaklar.filter((u) => u !== h.ikinci).flatMap((u) => u.birlesik || [u]).forEach((u, i) => M.push({ id: "konu" + i, metin: cumle(u), alt: u.ozet || "", sec: true }));
      if (h.ikinci) M.push({ id: "grup", metin: `4 kişilik grup oyunu: ${birimOyun(h.ikinci) ? birimOyun(h.ikinci).ad : h.ikinci.ad}`, sec: odaklar.includes(h.ikinci) });
      M.push({ id: "mac", metin: s.ayar.bicim === "istasyon" ? "Küçük gruplar hâlinde arkadaşlarıyla maçlar yaptılar" : "Sınıfça ikişerli maçlar yaptılar", sec: true });
      if (kagitlar.length) M.push({ id: "kagit", metin: `${kagitlar.length} etkinlik kâğıdı çözdük (${[...new Set(kagitlar.map((k) => (oyun(k.oyun) || {}).ad))].join(", ")})`, sec: true });
      M.push({ id: "dokun", metin: "Akıllı tahtada slaytlarla soru çözdük", sec: false });
      M.push({ id: "video", metin: "Usta bir oyuncunun videosunu izleyip konuştuk", sec: false });
    }
    const ev = ["Çocuğunuzdan bugün öğrendiği kuralı ya da taktiği size anlatmasını isteyin."];
    if (o && o.kat !== "kagit") ev.push(o.id === "mangala" ? "Evde Mangala yoksa bir yumurta kolisi ve 48 fasulyeyle birlikte oynayabilirsiniz." : `${o.ad} evinizde varsa birlikte oynayabilirsiniz.`);
    const A = (U && U.uygulama) || {}; if (kk && A.adres) ev.push(`${kk.ad} bulmacalarına çocuğunuz telefon uygulamamızdan devam edebilir: ${A.adres}`);
    return { M, ev };
  }
  // Turnuva: o gün sonucu girilen turlar. Öğrenci kimlikleri veli listesiyle aynı yoldan üretildiği için eşleşir.
  function trVeliSatir(s, gun, kisi) {
    const L = oku("turnuva." + s.id, []), R = [];
    L.forEach((t) => {
      const bugun = t.turlar.map((x, i) => (x.tarih === gun ? i : -1)).filter((i) => i >= 0); if (!bugun.length) return;
      const turAd = bugun.length > 1 ? `${bugun[0] + 1}-${bugun[bugun.length - 1] + 1}. turlarını` : `${bugun[0] + 1}. turunu`;
      const ad = (t.ad || "Sınıf turnuvası").replace(/^Örnek turnuva: /, "");
      const genel = `🏆 ${/turnuvası$/i.test(ad) ? ad + "nın" : `Sınıf turnuvamızın (${ad})`} ${turAd} oynadık.`;
      if (!kisi) { R.push(genel); return; }
      const o = t.oyuncular.find((x) => x.id === kisi.id); if (!o) { R.push(genel); return; }
      let mac = 0, puan = 0, bay = 0;
      bugun.forEach((i) => { const tur = t.turlar[i]; if (tur.bay === o.id) { puan += TR.BAY_PUAN; bay++; return; }
        const m = tur.masalar.find((x) => x.a === o.id || x.b === o.id); if (!m || !m.s) return; mac++;
        puan += m.s === "½" ? 0.5 : (m.s === "1-0") === (m.a === o.id) ? 1 : 0; });
      if (!mac && !bay) return; // o gün oynamadı ya da sonucu girilmedi
      const tab = TR.tablo(t.oyuncular, t.turlar), d = tab.find((x) => x.id === o.id);
      R.push(`🏆 ${ad}: ${kisi.ogrenci} bugün ${mac ? `${mac} maçta ${puanYaz(puan)} puan aldı${bay ? ", bir turu rakipsiz (bay) geçti" : ""}` : "rakipsiz (bay) geçerek " + puanYaz(puan) + " puan aldı"}; toplam ${puanYaz(d.puan)} puanla ${tab.length} öğrenci arasında ${d.sira}. sırada.`);
    });
    return R;
  }
  function veliMesaji(s, gun, secilen, ekstra, ev, kisi) {
    const g = genel(), d = PLAN.tarih(gun), satir = [];
    satir.push(`*${g.okul ? g.okul + " · " : ""}Akıl ve Zeka Oyunları*`, `*${s.ad} · ${d.getDate()} ${AYLAR[d.getMonth()]} ${GUN_AD[isoGun(gun) - 1]}*`, "");
    satir.push(kisi && kisi.veli ? `Sayın ${kisi.veli},` : "Sayın velilerimiz,");
    satir.push(kisi ? `${kisi.ogrenci} ile bugünkü akıl oyunları dersimizde yaptıklarımız:` : "Bugünkü akıl oyunları dersimizde yaptıklarımız:");
    secilen.forEach((m) => satir.push(`✅ ${m}`));
    ekstra.forEach((m) => satir.push(`➕ ${m}`));
    trVeliSatir(s, gun, kisi).forEach((m) => satir.push(m));
    if (kisi && kisi.not) satir.push("", `📝 ${kisi.not}`);
    if (ev.length) satir.push("", "🏠 *Evde:* " + ev.join(" "));
    satir.push("", "Saygılarımla,", g.imza || g.ogretmen || "Akıl Oyunları öğretmeni");
    return satir.join("\n");
  }
  sayfalar.veli = (gunArg, sidArg) => {
    const gun = /^\d{4}-\d{2}-\d{2}$/.test(gunArg || "") ? gunArg : PLAN.iso(new Date());
    if (!siniflar.length) { sahne(`<div class="kart"><h1>Veli bilgi notu</h1><p>Önce bir grup kurun; ders günlerini ve veli listesini Plan ayarlarından girin.</p><a class="dugme ana" href="#kurulum/yeni">Grup kur</a></div>`); return; }
    const L = gununSiniflari(gun), s = siniflar.find((x) => x.id === sidArg) || L.find((x) => x.id === aktif) || L[0] || sinif() || siniflar[0], D = gununDersi(s, gun), g = genel();
    const ust = `<div class="sayfa-ust"><div><div class="ust-yazi">Veli bilgi notu · her akşam 20.00</div><h1>${PLAN.tarih(gun).getDate()} ${AYLAR[PLAN.tarih(gun).getMonth()]} ${GUN_AD[isoGun(gun) - 1]}</h1><p>O gün dersi olan grubu seçin, yapılanları işaretleyin, ekstrayı ekleyin; mesaj hazırlanır, WhatsApp'tan gruba ya da tek tek velilere gönderilir.</p></div>
      <div class="dugmeler"><a class="dugme" href="#veli/${gunEkle(gun, -1)}">${OK_GERI}Önceki gün</a><a class="dugme" href="#veli">Bugün</a><a class="dugme" href="#veli/${gunEkle(gun, 1)}">Sonraki gün${OK_ILERI}</a></div></div>
      <div class="veli-gruplar">${(L.length ? L : siniflar).map((x) => `<a class="veli-grup${x.id === s.id ? " secili" : ""}" href="#veli/${gun}/${x.id}"><b>${esc(x.ad)}</b><small>${veliGonderildi(gun, x.id) ? "✓ gönderildi" : (x.ayar.gunler || []).length ? "bugün dersi var" : "ders günü girilmemiş"}</small></a>`).join("")}
        ${!L.length ? `<span class="not">Bugün ders günü olan grup yok; bütün gruplar gösteriliyor.</span>` : ""}</div>`;
    if (D.yok) { sahne(ust + `<div class="uyari">${esc(D.yok)}</div>`); return; }
    if (kilitli(D.h.no)) { sahne(ust + kilitKart(`${D.h.no}. haftanın veli notu tam sürümde açılır`)); return; }
    const { M, ev } = veliMaddeleri(s, D), veliler = s.veliler || [], taslak = oku("veliTaslak", {}), tk = gun + "/" + s.id, T = taslak[tk] || {};
    sahne(ust + `${D.tatil ? `<div class="uyari">Bu gün takvimde tatil: ${esc(D.tatil.ad)}. Yine de not hazırlayabilirsiniz.</div>` : ""}
      <div class="veli-alan"><div style="display:grid;gap:14px;align-content:start">
        <div class="kart"><div class="ust-yazi">${D.h.no}. hafta · ${D.saatler.length > 1 ? D.saatler.join(" ve ") + ". ders saatleri" : D.saatNo + ". ders saati"}</div><h2 style="margin:4px 0 10px">Bugün neler yapıldı?</h2>
          <div class="veli-madde">${M.map((m) => `<label><input type="checkbox" data-m="${m.id}"${(T.sec ? T.sec.includes(m.id) : m.sec) ? " checked" : ""}><span><b>${esc(m.metin)}</b>${m.alt ? `<small>${esc(m.alt)}</small>` : ""}</span></label>`).join("")}</div>
          <label class="veli-ek">Ekstra yapılanlar <small class="not">(her satır bir madde; örn. "Okul turnuvası için deneme maçı yaptık")</small><textarea id="veliEkstra" rows="3">${esc(T.ekstra || "")}</textarea></label>
          <div class="veli-madde"><label><input type="checkbox" id="veliEv"${T.ev === false ? "" : " checked"}><span><b>Evde öneri ekle</b><small>${esc(ev.join(" "))}</small></span></label></div></div>
        <div class="kart"><h3 style="margin:0 0 8px">Öğrenciye özel not <small class="not">(isteğe bağlı; yazılan öğrencinin velisine kişisel mesaj gider)</small></h3>
          ${veliler.length ? `<div class="veli-liste">${veliler.map((v) => `<div class="veli-satir" data-v="${esc(v.id)}"><span><b>${esc(v.ogrenci)}</b><small>${esc(v.veli || "veli adı yok")}${v.tel ? "" : " · telefon yok"}</small></span><input placeholder="Örn. Bugün turnuvada 3 maç kazandı" value="${esc((T.ozel || {})[v.id] || "")}"><button class="dugme kucuk" data-kisi="${esc(v.id)}"${telNo(v.tel) ? "" : " disabled"}>WhatsApp</button></div>`).join("")}</div>
            <div class="dugmeler" style="margin-top:10px"><button class="dugme" id="siradaki">Sıradaki veliye gönder</button><span class="not" id="siraDurum"></span></div>`
          : `<p class="not">Veli listesi yok. <a href="#kurulum">Plan ayarları → 6. Ders günleri ve veli bilgi notu</a> bölümünden öğrenci, veli ve telefonları yapıştırın.</p>`}</div>
        <details class="kart"><summary>Öğretmen bilgileri (mesajın altında)</summary><div class="form" style="margin-top:10px"><label>Öğretmen adı<input id="vOgretmen" value="${esc(g.ogretmen || "")}"></label><label>Okul / kurum<input id="vOkul" value="${esc(g.okul || "")}"></label><label style="grid-column:1/-1">İmza satırı<input id="vImza" value="${esc(g.imza || "")}" placeholder="Örn. Ali Bakla · Akıl ve Zeka Oyunları Öğretmeni"></label></div></details>
      </div>
      <div class="kart veli-onizleme"><div class="ust-yazi">Gruba gidecek mesaj · düzenleyebilirsiniz</div>
        <textarea id="veliMetin" rows="16"></textarea>
        <div class="dugmeler"><button class="dugme ana" id="gruba">WhatsApp grubuna gönder${s.grupAdi ? ` · ${esc(s.grupAdi)}` : ""}</button><button class="dugme" id="kopya">Kopyala</button><button class="dugme" id="bildirimIzin">20.00 hatırlatmasını aç</button></div>
        <p class="not">WhatsApp açılır ve mesaj hazır gelir; grubu siz seçip gönderirsiniz (WhatsApp, uygulamaların gruba kendiliğinden yazmasına izin vermez). Telefon numaraları yalnız bu cihazda saklanır.</p>
        ${veliGecmis().filter((x) => x.sinif === s.id).slice(-5).reverse().map((x) => `<p class="not" style="margin:4px 0">✓ ${x.gun} · ${x.grup ? "gruba" : ""}${x.kisi ? `${x.grup ? " + " : ""}${x.kisi.length} veliye` : ""} gönderildi</p>`).join("")}</div></div>`);
    const secilen = () => M.filter((m) => $(`[data-m="${m.id}"]`).checked).map((m) => m.metin);
    const ekstra = () => $("#veliEkstra").value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    const evMetin = () => ($("#veliEv").checked ? ev : []);
    const ozelNot = (id) => { const el = $(`.veli-satir[data-v="${CSS.escape(id)}"] input`); return el ? el.value.trim() : ""; };
    let elleDuzenlendi = false;
    const guncelle = () => { if (!elleDuzenlendi) $("#veliMetin").value = veliMesaji(s, gun, secilen(), ekstra(), evMetin());
      const t = oku("veliTaslak", {}); t[tk] = { sec: M.filter((m) => $(`[data-m="${m.id}"]`).checked).map((m) => m.id), ekstra: $("#veliEkstra").value, ev: $("#veliEv").checked, ozel: Object.fromEntries(veliler.map((v) => [v.id, ozelNot(v.id)]).filter(([, x]) => x)) }; yaz("veliTaslak", t); };
    $("#sahne").oninput = (e) => { if (e.target.id === "veliMetin") { elleDuzenlendi = true; return; } if (["vOgretmen", "vOkul", "vImza"].includes(e.target.id)) yaz("genel", { ...genel(), ogretmen: $("#vOgretmen").value, okul: $("#vOkul").value, imza: $("#vImza").value }); guncelle(); };
    $("#sahne").onchange = (e) => { if (e.target.id !== "veliMetin") guncelle(); }; guncelle();
    const kaydetGecmis = (alan, deger) => { const G = veliGecmis(); let x = G.find((y) => y.gun === gun && y.sinif === s.id); if (!x) G.push((x = { gun, sinif: s.id, grup: false, kisi: [] })); if (alan === "grup") x.grup = true; else if (!x.kisi.includes(deger)) x.kisi.push(deger); x.metin = $("#veliMetin").value; yaz("veliGecmis", G.slice(-400)); };
    const wa = (no, metin) => { const u = `https://wa.me/${no}?text=${encodeURIComponent(metin)}`; let w = null; try { w = window.open(u, "_blank"); } catch (e) {}
      if (!w) { const a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); } };
    $("#gruba").onclick = async () => { const metin = $("#veliMetin").value;
      try { if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) { await navigator.share({ text: metin }); kaydetGecmis("grup"); bildir("Gönderim ekranı açıldı."); return; } } catch (e) { if (e && e.name === "AbortError") return; }
      wa("", metin); kaydetGecmis("grup"); bildir(s.grupAdi ? `WhatsApp açıldı: "${s.grupAdi}" grubunu seçin.` : "WhatsApp açıldı: veli grubunu seçin."); };
    const kisiyeGonder = (v) => { const metin = veliMesaji(s, gun, secilen(), ekstra(), evMetin(), { ...v, not: ozelNot(v.id) }); wa(telNo(v.tel), metin); kaydetGecmis("kisi", v.id); };
    let durum = () => {};
    $$("[data-kisi]").forEach((b) => { b.onclick = () => { const v = veliler.find((x) => x.id === b.dataset.kisi); kisiyeGonder(v); b.textContent = "✓ Gönderildi"; durum(); }; });
    const sira = $("#siradaki"); if (sira) { const gonderilecek = () => veliler.filter((v) => telNo(v.tel) && !((veliGecmis().find((y) => y.gun === gun && y.sinif === s.id) || {}).kisi || []).includes(v.id));
      durum = () => { const k = gonderilecek().length; $("#siraDurum").textContent = k ? `${veliler.filter((v) => telNo(v.tel)).length - k}/${veliler.filter((v) => telNo(v.tel)).length} veliye gönderildi` : "Bütün velilere gönderildi"; }; durum();
      sira.onclick = () => { const v = gonderilecek()[0]; if (!v) { bildir("Bütün velilere gönderildi."); return; } kisiyeGonder(v); const b = $(`[data-kisi="${CSS.escape(v.id)}"]`); if (b) b.textContent = "✓ Gönderildi"; durum(); }; }
    $("#kopya").onclick = () => { const m = $("#veliMetin"); (navigator.clipboard ? navigator.clipboard.writeText(m.value) : Promise.reject()).then(() => bildir("Mesaj kopyalandı."), () => { m.select(); document.execCommand("copy"); bildir("Mesaj kopyalandı."); }); };
    $("#bildirimIzin").onclick = () => { if (!("Notification" in window)) { bildir("Bu cihaz bildirim desteklemiyor; uygulama açıkken üst şeritte hatırlatılır."); return; } Notification.requestPermission().then((p) => bildir(p === "granted" ? "20.00 hatırlatması açık (uygulama açıkken)." : "Bildirim izni verilmedi; üst şeritte hatırlatılır.")); };
  };
  // 20.00 hatırlatması: uygulama açıkken saat 20.00'den sonra o günün gönderilmemiş notları
  function veliBekleyen() { const gun = PLAN.iso(new Date()); return new Date().getHours() >= 20 ? gununSiniflari(gun).filter((s) => (s.ayar.gunler || []).length && !veliGonderildi(gun, s.id)) : []; }
  let veliHatirlatildi = "";
  setInterval(() => { const B = veliBekleyen(), gun = PLAN.iso(new Date()); if (!B.length || veliHatirlatildi === gun) return; veliHatirlatildi = gun; bugunCiz();
    try { if ("Notification" in window && Notification.permission === "granted") { const n = new Notification("Veli bilgi notu", { body: `Saat 20.00: ${B.map((s) => s.ad).join(", ")} için bugünkü notu gönderin.` }); n.onclick = () => { window.focus(); location.hash = "#veli"; }; } } catch (e) {} }, 60000);

  // ---------- baskı önizleme ----------
  function onizle(html, geri, baslik, digerAdres, digerAd) {
    sahne(`${demo() ? '<div class="uyari">Deneme sürümü: baskılarda DEMO filigranı bulunur. <a href="#lisans">' + (L.PLAY ? "Tam sürümü al" : "Açma kodu gir") + '</a></div>' : ""}<div class="onizleme-ust"><a class="dugme" href="${geri}">${OK_GERI}Geri</a><button class="dugme ana" id="yazdirBtn">Yazdır / PDF</button>${html.includes("a4 kagit") ? `<span class="baski-sec" role="group" aria-label="Baskı rengi"><button type="button" data-renk="renkli" aria-pressed="${baskiRenkli()}">Renkli</button><button type="button" data-renk="sb" aria-pressed="${!baskiRenkli()}">Siyah-beyaz</button></span>` : ""}${digerAdres ? `<a class="dugme" href="${digerAdres}">${esc(digerAd)}</a>` : ""}<span class="not" style="align-self:center">${esc(baslik)} · Yazdırırken "Arka plan grafikleri" açık olsun.</span></div><div id="onizleme">${html}</div>`);
    $("#yazdirBtn").onclick = () => yazdir(html, html.includes("a4 yatay"));
    onizlemeSigdir();
    $$(".baski-sec button").forEach((b) => { b.onclick = () => { yaz("baskiRenk", b.dataset.renk); yonlendir(); }; });
  }
  // dar ekranda A4 önizleme yana kaydırılmadan okunsun: kâğıt kabın genişliğine küçültülür (yalnız ekran; baskı #baski'den)
  function onizlemeSigdir() {
    const k = $("#onizleme"); if (!k) return;
    $$(".a4", k).forEach((a) => { a.style.zoom = ""; if (innerWidth > 900) return; const z = (k.clientWidth - 4) / a.offsetWidth; if (z < 1) a.style.zoom = z.toFixed(3); });
  }
  window.addEventListener("resize", onizlemeSigdir);
  // internetsiz çalışma: sw.js dosyaları önbellekte tutar (file:// altında servis çalışanı yok)
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  // açık "Yazdır ▾" menüsü dışarı tıklayınca kapanır
  document.addEventListener("click", (e) => { $$(".hf-menu[open]").forEach((m) => { if (!m.contains(e.target)) m.open = false; }); });
  function yazdir(html, yatay) {
    $("#baski").innerHTML = html; $("#baski").classList.toggle("demo", demo());
    let st = $("#sayfaYonu"); if (!st) { st = document.createElement("style"); st.id = "sayfaYonu"; document.head.appendChild(st); }
    st.textContent = `@media print { @page { size: A4 ${yatay ? "landscape" : "portrait"}; margin: 0 } }`;
    document.body.classList.add("yazdir"); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove("yazdir"), 300); }, 80);
  }

  // ---------- ders anlatımı (akıllı tahta sunumu) ----------
  let slaytlar = [], si = 0;
  // konunun slayt seti: testlerden sonra gelen sorular (araclar/secki.mjs); yoksa son test soruları
  const slaytSorulari = (K, n) => { const t = (K.test || []).reduce((a, b) => a + b, 0), L = t ? K.sorular.slice(t) : []; return (L.length ? L : K.sorular.slice(-n)).slice(0, n); };
  function birlikteSorular(u, n) { // kâğıtlarla çakışmasın diye konunun slayt setinden
    const R = []; (u.konular || []).forEach((kid) => { const K = konuBul(u.oyun, kid); if (K) R.push(...slaytSorulari(K, 3).map((q) => ({ q, K }))); });
    const T = R.filter((x) => x.q.tahta); return (T.length >= n ? T : R).slice(0, n);
  }
  function sunumHazirla(h) {
    // Slayt: { html, tür, süre (sn, "video gibi oynat" için) }. Yazı slaytlarında gerçek oyun fotoğrafı, adımlarda tahta.
    const u = h.ana, o = birimOyun(u), S = [], G0 = o ? gorseller(o) : [], G = G0.length ? [G0[0], ...G0.slice(1).reverse()] : []; // kapakta kutu, sonra en yeni (gerçek oyun) fotoğrafları
    // her gerçek fotoğraf bir kez; bitince konunun çözümlü tahtalarından biri (aynı görsel slayt slayt tekrar etmesin)
    let fi = 0, ti = 0; const yanilt = (q) => /doğru (yerde )?mi|yanlış|hatalı|hata (var|yap)|kural dışı|geçerli mi|olabilir mi/i.test(q.metin);
    const adimT = []; (u.konular || []).forEach((kid) => { const K = konuBul(u.oyun, kid); if (K) adimT.push(...K.sorular.slice(-9).filter((q) => q.tahta && !yanilt(q))); });
    const tahtaG = () => { if (!adimT.length) return ""; const q = adimT[ti++ % adimT.length]; return `<div class="tahta-kutu">${CIZIM.tahta(q.tahtaC || q.tahta, "100%", true)}</div>`; };
    const foto = () => fi < G.length ? `<figure class="sl-foto"><img src="${esc(G[fi++])}" alt="${esc(o.ad)} oyunu"></figure>` : tahtaG();
    const sure = (m, en = 6) => Math.max(en, Math.min(16, Math.round(String(m || "").length / 14) + 4));
    const bas = `<header class="sl-bas"><span>${o ? `<b>${esc(o.ad)}</b> · ` : ""}${esc(u.ad)}</span><span>Ankara Bilim ve Zeka Oyunları</span></header>`;
    const sl = (html, { tur = "yazi", iki = false, sn = 6 } = {}) => (iki = iki || /<(figure class="sl-foto"|div class="tahta-kutu")/.test(html), S.push(`<div class="sl sl-${tur}${iki ? " sl-iki" : ""}" data-sure="${sn}"${o ? ` data-oyun="${esc(o.id)}"` : ""}>${bas}${html}</div>`));
    const tahtaK = (q, cevapli) => `<div class="tahta-kutu"${cevapli ? ` data-cevap="${q.tahtaC ? 1 : 0}"` : ""}>${CIZIM.tahta(q.tahta, "100%", true)}</div>`;
    const ornek = birlikteSorular(u, 3), adimN = (u.adimlar || []).length;
    const etiketUst = o ? `${esc(KAT[o.kat].ad)} · ${h.no ? h.no + ". hafta" : u.tur === "taktik" ? "Taktik dersi" : "Kural dersi"}` : `${h.no}. hafta`;
    const cipler = [adimN ? `${adimN} adım` : "", ornek.length ? `${ornek.length} birlikte soru` : "", "animasyon"].filter(Boolean);
    sl(`<div><div class="etiket">${etiketUst}</div><h1>${esc(u.ad)}</h1>${u.ozet ? `<p class="sl-ozet">${esc(u.ozet)}</p>` : ""}<div class="sl-cip">${cipler.map((c) => `<span>${esc(c)}</span>`).join("")}</div></div>${foto()}`, { tur: "kapak", iki: G.length > 0, sn: sure(u.ozet, 6) });
    if (u.tur === "turnuva" || u.tur === "kapanis") { sl(`<div><div class="etiket">Turnuva</div><h1>${esc(u.ad)}</h1><ul class="sl-liste">${["Kurallar TAZOF kurallarıdır.", "Her masada bir öğrenci hakem.", "Kazanan 1, berabere 0,5, kaybeden 0 puan.", "Centilmenlik: tokalaş, rakibine teşekkür et."].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>${foto()}`, { iki: G.length > 0, sn: 10 }); return S; }
    if (h.kk) { const k0 = (h.kkKagit || [])[0], K = k0 && konuBul(k0.oyun, k0.konu), q = K && K.sorular[K.sorular.length - 1];
      const etk = `Isınma · kâğıt-kalem${h.kk.yeni ? " · yeni tür" : ""}`, tb = q && q.tahta ? tahtaK(q) : "", ip = KK_IPUCU[h.kk.oyun];
      sl(`<div><div class="etiket">${etk}</div><h1>${esc(h.kk.ad)}</h1><p>${esc(h.kk.kural)}</p>${q ? `<p class="sl-not">Örnek: ${esc(q.metin)}</p>` : ""}</div>${tb}`, { tur: "soru", iki: !!tb, sn: 12 });
      if (ip) sl(`<div><div class="etiket">${etk} · nereden başlanır?</div><h2>${esc(ip)}</h2><p class="sl-not">Öğrenciler ilk adımı söylesin, sonra 2 dakika birlikte çözün.</p></div>${tb}`, { tur: "ipucu", iki: !!tb, sn: 12 });
      { const dz = (k0 && k0.konu || "").split("-").pop(), TT = kkTaktikler(h.kk.oyun, dz), x = TT.length && TT[Math.floor(((k0 && k0.bas) || 0) / 10) % TT.length];
        if (x) sl(`<div><div class="etiket">${etk} · bugünün taktiği</div><h2>${esc(x.ad)}</h2><p>${esc(x.aciklama)}</p>${(window.KK_TAKTIK[h.kk.oyun] || {}).hata ? `<p class="sl-not">Sık hata: ${esc(window.KK_TAKTIK[h.kk.oyun].hata)}</p>` : ""}</div>${x.gorsel && window.kkGorsel ? `<div class="tahta-kutu sl-tg">${kkGorsel(x.gorsel)}</div>` : tb}`, { tur: "ipucu", iki: !!(x.gorsel || tb), sn: 14 }); }
      if (q) sl(`<div><div class="etiket">${etk} · çözüm</div><h2>Cevap</h2><p class="sl-cevap">${esc(q.cevap)}</p><p class="sl-not">Testte 6 soru var; kolaydan zora gidiyor.</p></div>${q.tahta ? `<div class="tahta-kutu">${CIZIM.tahta(q.tahtaC || q.tahta, "100%", true)}</div>` : ""}`, { tur: "soru", iki: !!q.tahta, sn: 10 }); }
    if (u.soru) sl(`<div><div class="etiket">Düşünelim</div><h1>${esc(u.soru)}</h1><p class="sl-not">Bir dakika düşünün, sonra birkaç öğrenciden tahmin alın.</p></div>${foto()}`, { tur: "dusun", iki: true, sn: 8 });
    if (o && u.tur === "kural" && u === (PLAN.akis(o)[0] || {})) sl(`<div><div class="etiket">Oyunun amacı</div><h1>${esc(o.amac)}</h1><div class="sl-cip"><span>👥 ${esc(o.oyuncu)} oyuncu</span><span>🎂 ${esc(o.yas)} yaş</span>${o.sure ? `<span>⏱ ${o.sure} dk</span>` : ""}</div>${o.malzeme ? `<p class="sl-not"><b>Malzeme:</b> ${esc(o.malzeme)}</p>` : ""}</div>${foto()}`, { iki: G.length > 0, sn: sure(o.amac, 8) });
    // adım görselleri: bilerek yanlış kurulmuş ("doğru mu?") tahtalar adım anlatımında yanıltır; çözümlü tahta ya da gerçek fotoğraf
    (u.adimlar || []).forEach((a, i) => { const gor = i % 2 === 0 ? tahtaG() || foto() : foto();
      sl(`<div><div class="etiket">Adım ${i + 1} / ${adimN}</div><div class="sl-adim">${u.adimlar.map((_, k) => `<i class="${k < i ? "bitti" : k === i ? "simdi" : ""}"></i>`).join("")}</div><h1>${esc(a)}</h1></div>${gor}`, { tur: "adim", iki: !!gor, sn: sure(a, 6) }); });
    if (o && o.tazof && u.tur === "kural" && window.TAZOF_KURAL[o.tazof]) { const M = TAZOF_KURAL[o.tazof].maddeler.filter(([, t]) => !/İsviçre|alfabetik|Centilmenlik|itiraz|Görme engelli|saha dışına|oyun sahası dışına/i.test(t)).slice(0, 4);
      const kisa = (s) => { const c = s.split(/(?<=\.)\s+/)[0]; return c.length > 150 ? c.slice(0, 148).replace(/\s+\S*$/, "") + "…" : c; };
      sl(`<div><div class="etiket">TAZOF ${esc(o.tazof)} kuralları · en önemlileri</div><ol class="sl-madde">${M.map(([n, s]) => `<li><b>${n}</b><span>${esc(kisa(s))}</span></li>`).join("")}</ol><p class="sl-not">Bütün maddeler oyun sayfasındaki "TAZOF kuralları" bölümünde.</p></div>`, { tur: "tazof", sn: 16 }); }
    ornek.forEach((x, i) => sl(`<div><div class="etiket">Birlikte yapalım · ${i + 1}/${ornek.length}</div><h2>${esc(x.q.metin)}</h2><details><summary>Cevabı göster</summary><p class="sl-cevap">${esc(x.q.cevap)}</p></details></div>${x.q.tahta ? tahtaK(x.q, true) : ""}`, { tur: "soru", iki: !!x.q.tahta, sn: 14 }));
    { const vh = videoHTML(u.id || u.oyun, u.ad); if (USTA_VIDEO || VAR_ICERIK(vh)) sl(`<div><div class="etiket">${USTA_VIDEO ? "Ustasından dinle" : "Animasyonlu anlatım"}</div>${vh}</div>`, { tur: "video", sn: 60 }); }
    if (u.ipucu) sl(`<div><div class="etiket">Usta ipucu</div><h1>${esc(u.ipucu)}</h1></div>${foto()}`, { tur: "ipucu", iki: G.length > 0, sn: sure(u.ipucu, 7) });
    if (h.ikinci && h.ikinci.asama !== "Ek saat taktiği") { const g = birimOyun(h.ikinci); sl(`<div><div class="etiket">Haftanın grup oyunu</div><h1>${esc(h.ikinci.ad)}</h1><p>${esc(g ? g.amac : "")}</p>${g ? `<ol class="sl-liste">${(g.oynanis || []).slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}</div>${g && gorseller(g).length ? `<figure class="sl-foto"><img src="${esc(gorseller(g)[0])}" alt=""></figure>` : ""}`, { iki: true, sn: 12 }); }
    sl(`<div><div class="etiket">Şimdi sıra sende</div><h1>${u.tur === "taktik" ? "Maçlarda bu taktiği kullan; fırsatı görünce elini kaldır!" : "Eşleş ve oyna!"}</h1>${h.kagitlar.length ? `<p class="sl-not">Ders sonunda 2 test: ${[...new Set(h.kagitlar.map((k) => k.ad))].slice(0, 2).map((x) => esc(x)).join(", ")}</p>` : ""}</div>${foto()}`, { tur: "son", iki: G.length > 0, sn: 6 });
    return S;
  }
  // tek dersin (akış birimi) slaytları: oyun sayfasından "Slaytla anlat"
  sayfalar.ders = (oyunId, birimId) => {
    const o = oyun(oyunId), u0 = o && PLAN.akis(o).find((x) => x.id === birimId); if (!u0) return sayfalar.oyunlar();
    const u = { ...u0, oyun: o.id, kat: o.kat }, h = { no: 0, ana: u, ek: null, ikinci: null, kk: null, kagitlar: (u.konular || []).filter((k) => konuBul(o.id, k)).map((k) => ({ oyun: o.id, konu: k, ad: konuBul(o.id, k).ad })) };
    slaytGoster(sunumHazirla(h), h, `#oyun/${o.id}/akis`); sayfalar.oyun(o.id, "akis");
  };
  sayfalar.sunum = (no) => {
    const P = plan(), h = P.plan.find((x) => x.no === +no) || buHafta(P);
    if (kilitli(h.no)) { $("#slayt").hidden = true; sahne(kilitKart()); return; }
    slaytGoster(sunumHazirla(h), h, "#hafta/" + h.no); sayfalar.hafta(h.no);
  };
  function slaytGoster(S, h, geri) {
    slaytlar = S; si = 0; const el = $("#slayt"); el.hidden = false;
    // "Video gibi oynat": slaytlar süresi dolunca kendiliğinden ilerler, sorularda cevap açılır, videoda video bitince geçilir
    let oto = false, zaman = null; const durdurZ = () => { clearTimeout(zaman); zaman = null; };
    const otoKur = () => { durdurZ(); if (!oto) return; const s = $(".sl", el), sn = +(s && s.dataset.sure) || 6, bar = $(".sl-zaman i", el);
      const v = $("video", el); if (v) { v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); v.onended = () => { if (oto) ileri(); }; if (bar) bar.style.width = "100%"; return; }
      if (bar) { bar.style.transition = "none"; bar.style.width = "0"; void bar.offsetWidth; bar.style.transition = `width ${sn}s linear`; bar.style.width = "100%"; }
      const d = $("details", el); if (d) setTimeout(() => { if (oto && d.isConnected) d.open = true; }, sn * 550);
      zaman = setTimeout(ileri, sn * 1000); };
    const ileri = () => { if (el.hidden) { oto = false; durdurZ(); return; } if (si < slaytlar.length - 1) { si++; ciz(); } else { oto = false; ciz(); } };
    const ciz = () => { el.innerHTML = `<div class="sl-zaman"${oto ? "" : " hidden"}><i></i></div>` + slaytlar[si] + `<div class="sl-alt"><button class="dugme" data-sl="kapat">✕ Kapat</button><span>${si + 1} / ${slaytlar.length}</span><span class="dugmeler"><button class="dugme${oto ? " ana" : ""}" data-sl="oto" aria-pressed="${oto}">${oto ? "❚❚ Durdur" : "▶ Video gibi oynat"}</button><button class="dugme" data-sl="geri">${OK_GERI}Geri</button><button class="dugme ana" data-sl="ileri">İleri${OK_ILERI}</button></span></div>`;
      slaytSigdir(el); otoKur();
      $$("details", el).forEach((d) => d.addEventListener("toggle", () => { const t = $(".tahta-kutu", el); const qs = slaytlar[si]; if (t && d.open && t.dataset.cevap === "1") { const x = birlikteSorular(h.ana, 3).find((y) => qs.includes(esc(y.q.metin))); if (x) t.innerHTML = CIZIM.tahta(x.q.tahtaC, "100%", true); } })); };
    const kapat = () => { oto = false; durdurZ(); el.hidden = true; document.removeEventListener("keydown", tus); history.length > 1 ? history.back() : (location.hash = geri); };
    const tus = (e) => { if (el.hidden) { document.removeEventListener("keydown", tus); return; } if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { if (si < slaytlar.length - 1) { si++; ciz(); } e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "PageUp") { if (si) { si--; ciz(); } } if (e.key === "Escape") kapat(); };
    el.onclick = (e) => { const b = e.target.closest("[data-sl]"), d = b && b.dataset.sl; if (d === "oto") { oto = !oto; ciz(); return; } if (d === "ileri" && si < slaytlar.length - 1) { si++; ciz(); } if (d === "geri" && si) { si--; ciz(); } if (d === "kapat") kapat(); };
    if (sunumTusu) document.removeEventListener("keydown", sunumTusu); sunumTusu = tus; // önceki sunumun dinleyicisi kalmasın
    document.addEventListener("keydown", tus); ciz();
  }
  let sunumTusu = null;
  // uzun metinli slayt ekrana sığsın: uzun başlık "uzun" sınıfı alır, yine taşarsa yazı adım adım küçülür
  function slaytSigdir(el) {
    const s = $(".sl", el); if (!s) return;
    $$("h1, h2", s).forEach((t) => { if (t.textContent.length > 110) t.classList.add("uzun"); });
    const T = $$("h1, h2, .sl-liste li, .sl-madde li, .sl-not, p", s).filter((t) => !t.closest(".tahta-kutu, details:not([open])"));
    for (let n = 0; n < 14 && s.scrollHeight > s.clientHeight + 2; n++) T.forEach((t) => { t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * 0.93 + "px"; });
  }
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#sunum") && !location.hash.startsWith("#ders")) { $("#slayt").hidden = true; if (sunumTusu) { document.removeEventListener("keydown", sunumTusu); sunumTusu = null; } } });

  // ---------- dokunmatik etkinlik ----------
  const dkDurum = () => oku("dokun", {});
  const dkA = (k) => (aktif ? aktif + ":" : "") + k; // ilerleme her sınıf için ayrı
  sayfalar.dokun = (tur, a, b) => {
    const P = sinif() ? plan() : null;
    if (tur === "h" && P) { const h = P.plan.find((x) => x.no === +a) || buHafta(P);
      if (kilitli(h.no)) { sahne(kilitKart()); return; }
      const L = []; [h.ana, h.ek].filter(Boolean).forEach((u) => (u.konular || []).forEach((kid) => { const K = konuBul(u.oyun, kid); if (K && (oyun(u.oyun) || {}).kat === "turnuva") L.push(...slaytSorulari(K, 6).map((q) => ({ ...q, _oyun: u.oyun, _konu: K.ad }))); }));
      if (!L.length) [...new Set(h.kagitlar.map((k) => k.oyun + "/" + k.konu))].forEach((x) => { const [oy, kid] = x.split("/"), K = konuBul(oy, kid); if (K) L.push(...slaytSorulari(K, 3).map((q) => ({ ...q, _oyun: oy, _konu: K.ad }))); });
      return dokunCoz(L, `${h.no}. hafta · ${h.ana.ad}`, `#hafta/${h.no}`, "h" + h.no); }
    if (tur === "k" && demo() && (PLAN.etkL(oyun(a)) || []).findIndex((k) => k.id === b) >= DEMO.dokunKonu) { sahne(kilitKart()); return; }
    if (tur === "k") { const K = konuBul(a, b); if (K) return dokunCoz(slaytSorulari(K, 6).map((q) => ({ ...q, _oyun: a, _konu: K.ad })), `${oyun(a).ad} · ${K.ad}`, "#dokun", a + "/" + b, K.yonerge); }
    const D = dkDurum(), bu = P && buHafta(P), OY = etkOyunlari().filter((id) => PLAN.etkL(oyun(id)) && oyun(id).kat === "turnuva");
    const secOy = tur === "o" && OY.includes(a) ? a : (bu && OY.includes(bu.ana.oyun) ? bu.ana.oyun : OY[0]);
    sahne(`<div class="sayfa-ust"><div><h1>Slaytla etkinlik</h1><p>Turnuva oyunlarının her konusu için tam ekran slayt soruları (kâğıttaki testlerden farklı sorular). Öğretmen tahtada slayt slayt ilerler; öğrenci tek başına soruyu çözer, karelere dokunur ya da seçeneği seçer, "Doğru mu?" ile kontrol eder.</p></div></div>
      ${bu ? `<div class="dugmeler" style="margin-bottom:10px"><a class="dugme ana" href="#dokun/h/${bu.no}">Bu haftanın soruları (${bu.no}. hafta)</a></div>` : ""}
      <nav class="oy-sekme dk-sekme">${OY.map((id) => `<a href="#dokun/o/${id}"${id === secOy ? ' class="ana" aria-current="page"' : ""}>${esc(oyun(id).ad)} <small>${PLAN.etkL(oyun(id)).length}</small></a>`).join("")}</nav>
      ${[secOy].filter(Boolean).map((id) => { const o = oyun(id), L = PLAN.etkL(o); if (!L) return "";
        const L0 = [...L.filter((k) => /^[a-z]+0$/i.test(k.id)), ...L.filter((k) => !/^[a-z]+0$/i.test(k.id))];
        return `<div class="dk-izgara">${L0.map((k) => { const d = D[dkA(id + "/" + k.id)] || D[id + "/" + k.id]; return `<a class="dk-kart${d && d.bitti ? " bitti" : ""}" href="#dokun/k/${id}/${k.id}"><b class="dk-ad">${esc(k.ad)}</b><small class="dk-kod">${/^[a-z]+0$/i.test(k.id) ? "Kurallar · " : ""}${esc(k.id.toUpperCase())}</small><small class="not">${PLAN.soruN(k)} soru${d && d.bitti ? ` · ✓ ${d.bitti}` : d && d.i ? ` · ${d.i + 1}. soruda kaldı` : ""}</small></a>`; }).join("")}</div>`; }).join("")}`);
  };
  function dokunCoz(Q, baslik, geri, kayit, yonerge) {
    if (!Q.length) { sahne(`<div class="kart"><h1>Soru bulunamadı</h1><a class="dugme" href="${geri}">Geri</a></div>`); return; }
    const D = dkDurum(), eskiKayit = kayit; kayit = dkA(kayit); const d0 = D[kayit] || D[eskiKayit]; let i = Math.min((d0 && d0.i) || 0, Q.length - 1), ilk = 0, denendi = false, yanlisSay = 0;
    const sakla = (bitti) => { const x = dkDurum(); x[kayit] = bitti ? { bitti } : { i }; yaz("dokun", x); };
    function ciz() {
      const q = Q[i], A = q.do || {}; denendi = false; yanlisSay = 0;
      document.body.classList.add("dk-slayt"); sahne(`<div class="dk-ust"><a class="dugme" href="${geri}">✕ Kapat</a><b>${esc(baslik)}</b><span>Soru ${i + 1} / ${Q.length} ${i ? `<button class="dugme kucuk" data-d="basa">Başa dön</button>` : ""}<button class="dugme kucuk sinif-modu-ac" data-d="sinifModu" title="Menüyü gizler; çıkmak için sağ üstteki düğmeyi basılı tutun">⛶ Sınıf modu</button></span></div>
        <div class="dk-alan">${q.tahta ? `<div class="dk-tahta">${q._oyun === "equilibrio" ? "" : ""}${CIZIM.tahta({ ...q.tahta, dokun: !!A.kare }, "100%", true)}</div>` : `<div class="kart"><h2>${esc(q._konu || "")}</h2></div>`}
        <div class="dk-yan"><div class="not">${esc((oyun(q._oyun) || {}).ad || "")} · ${esc(q._konu || "")}</div><h2>${esc(q.metin.replace("Halka çiz.", "").replace("Çarpı koy.", "Taşlara dokun."))}</h2>${yonerge && i === 0 ? `<p class="not">${esc(yonerge)}</p>` : ""}
          ${A.kare ? `<p class="not">${A.kare.length ? "Tahtada doğru karelere dokun." : "Böyle bir kare yoksa hiçbir yere dokunma, Doğru mu?'ya bas."}</p>` : ""}
          ${(A.alanlar || []).map((a, j) => `<div class="dk-grup" data-g="${j}">${A.alanlar.length > 1 || A.kare ? `<small>${esc(a.ad)}</small>` : ""}<div class="dugmeler">${a.secenek.map((x) => `<button class="dugme" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>`).join("")}
          <div class="dk-sonuc"></div><p class="dk-ipucu" hidden></p><p class="dk-cv" hidden><b>${esc(q.cevap)}</b></p>
          <div class="dugmeler"><button class="dugme ana" data-d="kontrol">Doğru mu?</button><button class="dugme" data-d="cevap">Cevabı göster</button><button class="dugme" data-d="temizle">Temizle</button></div><div class="dk-gecis"><button class="dugme" data-d="onceki"${i ? "" : " disabled"}>${OK_GERI}Önceki</button><span>${i + 1} / ${Q.length}</span><button class="dugme ana" data-d="sonraki">${i + 1 < Q.length ? "İleri" : "Bitir"}${OK_ILERI}</button></div></div></div>`);
      tahtaSigdir();
    }
    const sonuc = (m, c) => { const s = $(".dk-sonuc"); s.textContent = m; s.className = "dk-sonuc " + c; };
    function kontrol() {
      const q = Q[i], A = q.do || {}; let tamam = true;
      if (A.kare) { const sec = $$(".dk-k.sec").map((b) => b.dataset.k); $$(".dk-k.sec").forEach((b) => b.classList.toggle("yanlis", !A.kare.includes(b.dataset.k))); if (sec.length !== A.kare.length || sec.some((x) => !A.kare.includes(x))) tamam = false; }
      for (const [j, a] of (A.alanlar || []).entries()) { const b = $(`[data-g="${j}"] .ana`); if (!b) return sonuc("Önce cevabını seç.", "kotu"); const gr = $(`[data-g="${j}"]`), yan = b.dataset.v !== a.dogru; gr.classList.toggle("yanlis-grup", yan); if (yan) tamam = false; }
      if (tamam) { if (!denendi) ilk++; denendi = true; $$(".dk-k.sec").forEach((b) => { b.classList.remove("sec"); b.classList.add("dogru"); }); sonuc("✓ Doğru!", "iyi"); }
      else { denendi = true; yanlisSay++;
        const ys = $$(".dk-grup.yanlis-grup").map((g) => (g.querySelector("small") || {}).textContent).filter(Boolean), kareYanlis = $$(".dk-k.yanlis").length;
        sonuc(ys.length ? `✗ Şuna yeniden bak: ${ys.join(", ")}` : kareYanlis ? "✗ Kırmızı karelere yeniden bak." : "✗ Tekrar dene.", "kotu");
        if (yanlisSay >= 2) { const ip = $(".dk-ipucu"), q2 = Q[i], y = yonerge || (oyun(q2._oyun) || {}).amac || ""; if (y) { ip.textContent = "İpucu: " + y; ip.hidden = false; } } }
    }
    function goster() {
      const q = Q[i], A = q.do || {}; denendi = true; $(".dk-cv").hidden = false;
      if (q.tahtaC && $(".dk-tahta")) { $(".dk-tahta").innerHTML = CIZIM.tahta(q.tahtaC, "100%", true); tahtaSigdir(); }
      (A.alanlar || []).forEach((a, j) => $$(`[data-g="${j}"] button`).forEach((b) => b.classList.toggle("ana", b.dataset.v === a.dogru)));
    }
    ciz();
    $("#sahne").onclick = (e) => {
      if (!location.hash.startsWith("#dokun/")) { $("#sahne").onclick = null; return; }
      const t = e.target, d = t.dataset.d;
      if (t.classList && t.classList.contains("dk-k")) { t.classList.remove("yanlis", "dogru"); t.classList.toggle("sec"); sonuc("", ""); return; }
      if (t.dataset.v !== undefined) { $$("button", t.parentNode).forEach((b) => b.classList.toggle("ana", b === t)); sonuc("", ""); return; }
      if (d === "kontrol") kontrol(); if (d === "cevap") goster(); if (d === "temizle") ciz();
      if (d === "basa") { i = 0; sakla(); ciz(); }
      if (d === "onceki" && i > 0) { i--; sakla(); ciz(); }
      if (d === "sinifModu") sinifModu(true);
      if (d === "sonraki") { if (++i < Q.length) { sakla(); ciz(); } else { sakla(`${ilk}/${Q.length}`); sahne(`<div class="kart" style="text-align:center;max-width:640px;margin:8vh auto"><h1>Aferin!</h1><p style="font-size:1.3rem">${Q.length} sorunun ${ilk} tanesini ilk denemede bildiniz.</p><a class="dugme ana" href="${geri}">Bitir</a></div>`); } }
    };
  }

  // ---------- oyunlar ----------
  sayfalar.oyunlar = (kat) => {
    // kat: kategori anahtarı, "favori" ya da "b-<beceri>" (ana sayfadaki "Bugün Ne Yapsak?" kartları)
    const bec = /^b-/.test(kat || "") ? kat.slice(2) : null;
    const L = tumOyunlar().filter((o) => !kat || (kat === "favori" ? o.favori : bec ? (o.beceri || []).includes(bec) : o.kat === kat));
    const baslik = kat === "favori" ? ["Favorilerim", "Favori olarak işaretlenen oyunlar."] : bec ? [window.BECERI[bec] || "Oyunlar", "Bu beceri alanını çalıştıran oyunlar."] : ["Oyunlar ve taktikler", "Her oyunun kuralları, ders akışı, taktikleri ve etkinlik konuları."];
    sahne(`<div class="sayfa-ust"><div><h1>${esc(baslik[0])}</h1><p>${esc(baslik[1])}</p></div><a class="dugme" href="#ekle">＋ Diğer oyun ekle</a></div>
      ${kat === "favori" || bec ? "" : `<div class="filtre"><a class="dugme kucuk${!kat ? " ana" : ""}" href="#oyunlar">Tümü (${tumOyunlar().length})</a>${Object.keys(KAT).map((k) => `<a class="dugme kucuk${kat === k ? " ana" : ""}" href="#oyunlar/${k}">${esc(KAT[k].kisa)} (${tumOyunlar().filter((o) => o.kat === k).length})</a>`).join("")}</div>`}${kat === "favori" && !L.length ? `<div class="kart"><p>Henüz favori oyun yok. Bir oyunun sayfasında ☆ Favori düğmesine basınca burada görünür.</p></div>` : ""}
      <div class="izgara">${L.map((o) => `<a class="kart oyun-kart" href="#oyun/${o.id}"><div class="gorsel">${gorseller(o).length ? `<img src="${esc(gorseller(o)[0])}" alt="" loading="lazy">` : `<span class="not">görsel bekleniyor</span>`}</div>
        <div class="icerik"><div class="dugmeler" style="gap:6px">${rozetKat(o.kat)}<span class="rozet ${o.bilgi}">${BILGI[o.bilgi]}</span>${o.favori ? '<span class="rozet kk">favori</span>' : ""}${o.ek ? '<span class="rozet">eklendi</span>' : ""}</div><h3>${esc(o.ad)}</h3><p>${esc(o.oyuncu)} kişi · ${esc(o.yas)} · ${PLAN.akis(o).filter((u) => u.tur === "taktik").length} taktik${PLAN.etkL(o) ? ` · ${PLAN.etkL(o).reduce((s, k) => s + PLAN.soruN(k), 0)} etkinlik sorusu` : ""}</p></div></a>`).join("")}</div>`);
  };
  // ---------- videolar: TAZOF kanalı + bizim animasyon serimiz (veri/videolar.js) ----------
  const taktikVideolari = (oid) => Object.entries((window.VIDEOLAR || {}).taktik || {}).filter(([, v]) => v.oyun === oid).map(([, v]) => v);
  const vidKart = (v) => { const o = v.oyun && oyun(v.oyun);
    const kapak = v.yt ? `<a class="vid-kapak" href="https://www.youtube.com/watch?v=${esc(v.yt)}" target="_blank" rel="noopener" aria-label="${esc(v.ad)}: YouTube'da izle"><img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></a>`
      : `<div class="video dikey"><video src="${esc(v.mp4)}" controls preload="none"${v.kapak ? ` poster="${esc(v.kapak)}"` : ""}></video></div>`;
    return `<div class="kart vid-kart">${kapak}<div class="icerik"><b>${esc(v.ad)}</b>${o ? `<a class="not" href="#oyun/${o.id}">${esc(o.ad)} sayfası →</a>` : ""}${v.sure ? `<small class="not">${esc(v.sure)}</small>` : ""}</div></div>`; };
  sayfalar.videolar = (oid) => {
    const V = window.VIDEOLAR || { bolumler: [], animasyon: [] };
    const anim = (V.animasyon || []).length ? `<section class="vid-bolum"><h2>Bizim animasyon serimiz</h2><p class="not">Turnuva oyunlarının kurallarını ve taktiklerini anlatan kısa animasyonlar.</p>${[...new Set(V.animasyon.map((v) => v.oyun))].map((id) => `<h3 class="vid-oyun">${esc((oyun(id) || { ad: id }).ad)}</h3><div class="vid-izgara">${V.animasyon.filter((v) => v.oyun === id).map(vidKart).join("")}</div>`).join("")}</section>` : "";
    const KM = V.kanalimiz || {}, kanalB = (KM.kisa || []).length ? `<section class="vid-bolum"><h2>Kanalımızdaki kısa videolar</h2><p class="not">Akıl ve Zeka Oyunları Sınıfı kanalındaki bulmaca, çözüm ve oyun tanıtım videoları. Dokununca YouTube'da açılır.</p>${[...new Set(KM.kisa.map((v) => v[1]))].map((id) => `<h3 class="vid-oyun">${esc((oyun(id) || { ad: id }).ad)}</h3><div class="vid-izgara">${KM.kisa.filter((v) => v[1] === id).map((v) => vidKart({ yt: v[0], ad: v[2], oyun: id })).join("")}</div>`).join("")}</section>` : "";
    const TV = Object.values(V.taktik || {}).sort((a, b) => /-u\d/.test(b.mp4) - /-u\d/.test(a.mp4)); const tvB = TV.length ? `<section class="vid-bolum"><h2>Kural ve taktik serisi</h2><p class="not">Her kural dersi ve her turnuva taktiği için bir animasyon: soru, motorla çözülmüş örnekler, adım adım düşünme ve usta ipucu. Ders anlatımından sonra, testlerden önce izletin.</p>${[...new Set(TV.map((v) => v.oyun))].map((id) => `<h3 class="vid-oyun" id="vt-${id}">${esc((oyun(id) || { ad: id }).ad)}</h3><div class="vid-izgara">${TV.filter((v) => v.oyun === id).map(vidKart).join("")}</div>`).join("")}</section>` : "";
    sahne(`<div class="sayfa-ust"><div><h1>Videolar</h1><p>Turnuva oyunlarının kural videoları, Türkiye turnuvalarından görüntüler ve bizim animasyon serimiz. Bizim animasyonlarımız sayfada oynar; YouTube videoları kapağa dokununca YouTube'da açılır.</p></div><div class="dugmeler"><a class="dugme ana" href="${esc((V.kanalimiz || {}).youtube || "#")}" target="_blank" rel="noopener">Kanalımız: YouTube ↗</a><a class="dugme" href="${esc((V.kanalimiz || {}).instagram || "#")}" target="_blank" rel="noopener">Instagram ↗</a><a class="dugme" href="${esc(V.kanal || "#")}" target="_blank" rel="noopener">TAZOF kanalı ↗</a></div></div>
      ${kanalB}
      ${tvB}${anim}${V.bolumler.map((b) => `<section class="vid-bolum"><h2>${esc(b.ad)}</h2>${b.aciklama ? `<p class="not">${esc(b.aciklama)}</p>` : ""}<div class="vid-izgara">${b.liste.map(vidKart).join("")}</div></section>`).join("")}`);
    if (oid) { const h = document.getElementById("vt-" + oid); if (h) setTimeout(() => h.scrollIntoView({ block: "start" }), 60); }
  };
  // Kulami puan hesaplayıcı (fotoğraftan): js/kulami-hesap.js
  sayfalar.hesap = () => { if (window.KULAMI_HESAP) window.KULAMI_HESAP.ciz($("#sahne")); else sahne('<div class="uyari">Hesaplayıcı yüklenemedi.</div>'); };
  sayfalar.oyun = (id, sekme) => {
    const o = oyun(id); if (!o) return sayfalar.oyunlar();
    const A = PLAN.akis(o), tz = o.tazof && window.TAZOF_KURAL[o.tazof], E = o.kat === "turnuva" ? PLAN.etkL(o) : null, g = gorseller(o); // etkinlik yalnız 7 turnuva oyununda; ötekilerde oynanış + fotoğraf + video
    const video = vKart(o.id, o.ad, `<p class="not">${esc(videoEtiket(o.id))}</p>${USTA_VIDEO ? `<a class="dugme kucuk" href="#ustasindan/${o.id}">Video değiştir</a>` : ""}`);
    const soruTop = E ? E.reduce((t, k) => t + PLAN.soruN(k), 0) : 0, tur = o.kat === "turnuva";
    const anims = [...((window.VIDEOLAR || {}).animasyon || []).filter((v) => v.oyun === o.id), ...taktikVideolari(o.id)];
    // sekmeler: yalnızca içeriği olanlar; ders akışı ve etkinlik yalnız 7 turnuva oyununda (ötekilerde oynanış + fotoğraf + video)
    const S = [["kurallar", "Nasıl oynanır?", ""], tur ? ["akis", "Ders akışı", A.length || ""] : null, tur ? ["etkinlik", "Etkinlik konuları", E ? soruTop + " soru" : ""] : null, video || anims.length ? ["video", "Videolar", anims.length + (o.video ? 1 : 0) || ""] : null, tz ? ["tazof", "Turnuva kuralları", "TAZOF"] : null].filter(Boolean);
    const sk = S.some((x) => x[0] === sekme) ? sekme : "kurallar";
    const notlar = [o.eksik ? `<div class="uyari"><b>Eksik bilgi:</b> ${esc(o.eksik)}</div>` : "", o.not ? `<div class="bilgi-kutu"><b>Öğretmen notu:</b> ${esc(o.not)}</div>` : ""].filter(Boolean);
    const icerik = {
      kurallar: () => `<div class="oy-iki"><div class="kart"><h2>Nasıl oynanır?</h2><ol class="kural-liste">${(o.oynanis || []).map((x) => `<li>${esc(x)}</li>`).join("") || "<li>Kurallar bekleniyor.</li>"}</ol></div>
        <div class="kart"><h3>Kazanımlar</h3><ul class="oy-kazanim">${(o.kazanim || []).map((x) => `<li>${esc(x)}</li>`).join("") || "<li>Belirtilmemiş.</li>"}</ul>
          ${tur && A.length ? `<a class="dugme kucuk" href="#oyun/${o.id}/akis">Ders akışına geç →</a>` : ""}</div></div>`,
      akis: () => `<div class="oy-akis">${A.map((u, i) => { const ornek = (u.konular || []).map((k) => konuBul(o.id, k)).filter(Boolean), q = ornek[0] && ornek[0].sorular.find((x) => x.tahta);
          return `<details class="oy-birim"><summary><span class="rozet${u.tur === "taktik" ? "" : " grup"}">${u.tur === "taktik" ? "Taktik" : "Kural"} ${i + 1}</span><b>${esc(u.ad)}</b><span class="oy-ozet">${esc(u.ozet)}</span></summary>
            <div class="oy-birim-ic"><div><ol class="adimlar">${(u.adimlar || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>${u.ipucu ? `<p><b>Usta ipucu:</b> ${esc(u.ipucu)}</p>` : ""}${((window.VIDEOLAR || {}).taktik || {})[u.id] ? `<details class="oy-tv"><summary>▶ Taktik videosu</summary>${vidKart(window.VIDEOLAR.taktik[u.id])}</details>` : ""}${u.soru ? `<p><b>Soru:</b> ${esc(u.soru)}</p>` : ""}
            <div class="dugmeler"><a class="dugme kucuk ana" href="#ders/${o.id}/${esc(u.id)}">▶ Slaytla anlat</a>${ornek.map((k) => `<a class="dugme kucuk" href="#dokun/k/${o.id}/${k.id}">▣ Slaytla etkinlik</a><a class="dugme kucuk" href="#kagitlar/${o.id}/${k.id}">✎ 2 test</a>`).join("")}${USTA_VIDEO ? `<a class="dugme kucuk" href="#ustasindan/${esc(u.id)}">▶ Video ${videolar()[u.id] ? "✓" : "ekle"}</a>` : ""}</div></div>
            ${q ? `<div class="oy-ornek">${CIZIM.tahta(q.tahta, "100%", true)}<p class="not">${esc(q.metin)}<br><b>${esc(q.cevap)}</b></p></div>` : ""}</div></details>`; }).join("") || `<p class="not">Bu oyun için ders akışı yok.</p>`}</div>`,
      etkinlik: () => E ? `<p class="not">${soruTop} soru; cevaplar oyun motoruyla hesaplandı. Konuya dokunarak tahtada çözün ya da kâğıdını yazdırın.</p>
        <div class="oy-konular">${E.map((k) => `<div class="oy-konu"><span><b>${esc(k.ad)}</b><small>${PLAN.soruN(k)} soru</small></span><a class="dugme kucuk" href="#dokun/k/${o.id}/${k.id}">☝ Dokunarak çöz</a><a class="dugme kucuk" href="#kagitlar/${o.id}/${k.id}">✎ Kâğıt</a></div>`).join("")}</div>`
        : o.kat === "turnuva" ? `<div class="uyari">Bu oyun için etkinlik kâğıdı henüz hazırlanamadı. Bilgi gelince eklenecek; plan bu haftalarda öteki turnuva oyunlarının taktikleriyle devam eder.</div>` : `<p class="not">Bu oyun için etkinlik kâğıdı yok.</p>`,
      video: () => `${video ? `<div class="oy-video">${video}</div>` : ""}${anims.length ? `<section class="vid-bolum"><h2>Animasyon serimiz</h2><p class="not">Kısa kural ve taktik animasyonları; derse girişte ya da tekrar için izletebilirsiniz.</p><div class="vid-izgara">${anims.map(vidKart).join("")}</div></section>` : ""}`,
      tazof: () => `<div class="kart"><h2>TAZOF ${esc(o.tazof)} turnuva kuralları <small class="not">rev. ${esc(tz.revizyon)}</small></h2><ol class="kural-liste">${tz.maddeler.map(([n, t]) => `<li value="${n}">${esc(t)}</li>`).join("")}</ol><a href="${esc(tz.pdf)}" target="_blank" rel="noopener">Resmî PDF</a></div>`
    };
    sahne(`<div class="oy-ust"><div class="oy-resim">${gorselHTML(o)}${g.length > 1 ? `<div class="galeri">${g.map((x) => `<img src="${esc(x)}" alt="" onclick="this.closest('.oy-resim').querySelector('.oyun-gorsel').src=this.src">`).join("")}</div>` : ""}</div>
        <div class="oy-bilgi"><a class="oy-geri" href="#oyunlar">${OK_GERI}Oyunlar</a><div class="dugmeler" style="gap:6px">${rozetKat(o.kat)}<span class="rozet ${o.bilgi}">${BILGI[o.bilgi]}</span>${(o.beceri || []).map((b) => `<span class="rozet">${BECERI[b]}</span>`).join("")}</div>
          <h1>${esc(o.ad)}</h1><p class="oy-amac">${esc(o.amac)}</p>
          <div class="oy-cip"><span>👥 ${esc(o.oyuncu)} oyuncu</span><span>🎂 ${esc(o.yas)} yaş</span><span>⏱ ${o.sure || "-"} dk</span></div>
          ${o.malzeme ? `<p class="oy-malzeme"><b>Malzeme:</b> ${esc(o.malzeme)}</p>` : ""}
          ${notlar.length ? `<details class="oy-not"><summary>Notlar (${notlar.length})</summary>${notlar.join("")}</details>` : ""}</div>
        <div class="oy-eylem">${(PLAN.akis(o) || []).length ? `<a class="dugme ana" href="#ders/${o.id}/${PLAN.akis(o)[0].id}">▶ Slaytla anlat</a>` : ""}${o.id === "kulami" ? '<a class="dugme ana" href="#hesap/kulami">📷 Puan hesapla</a>' : ""}${oyunKisayol(o)}</div></div>
      <nav class="oy-sekme">${S.map(([k, ad, n]) => `<a href="#oyun/${o.id}/${k}"${k === sk ? ' class="ana" aria-current="page"' : ""}>${ad}${n !== "" ? ` <small>${n}</small>` : ""}</a>`).join("")}</nav>
      <div class="oy-icerik">${icerik[sk]()}</div>`);
    kuralSigdir();
  };
  // Kural kartı ekranın altında bitsin, maddeler kartın içinde kaysın (mobilde sayfa kayar)
  function kuralSigdir() {
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, vh = innerHeight / z;
    $$(".oy-icerik .kart").forEach((k) => { if (!k.querySelector(":scope > .kural-liste")) return;
      if (innerWidth <= 760) { k.style.maxHeight = ""; return; }
      let y = 0; for (let e = k; e; e = e.offsetParent) y += e.offsetTop;
      k.style.maxHeight = Math.max(320, Math.floor(vh - y - 20)) + "px"; });
  }
  window.addEventListener("resize", () => { if ($(".oy-icerik")) kuralSigdir(); });
  // oyun tahtası ekranın altından taşmasın: yükseklik tahtanın sayfadaki yerine göre (zoom hesaba katılır)
  function tahtaSigdir() {
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, vh = innerHeight / z;
    $$(".dk-tahta svg").forEach((s) => { s.style.maxHeight = "";
      if (innerWidth <= 900) return;
      let y = 0; for (let e = s.parentElement; e; e = e.offsetParent) y += e.offsetTop; // svg öğesinin offsetTop'u yok: kabından ölç
      s.style.maxHeight = Math.max(260, Math.floor(vh - y - 40)) + "px"; });
  }
  window.addEventListener("resize", tahtaSigdir);

  // ---------- ustasından dinle (video yönetimi) ----------
  sayfalar.ustasindan = (odak) => {
    const V = videolar();
    const satir = (anahtar, baslik, alt) => `<div class="kagit-liste" style="margin:6px 0"><div style="flex-wrap:wrap" id="v-${esc(anahtar)}"><span style="flex:1;min-width:220px"><b>${esc(baslik)}</b><br><small class="not">${esc(alt || "")}${V[anahtar] ? " · kendi videonuz" : videoAdres(anahtar) ? " · TAZOF kural videosu" : ""}</small></span>
      <input class="alan" style="flex:2;min-width:260px" data-v="${esc(anahtar)}" placeholder="YouTube bağlantısı ya da video/dosya.mp4" value="${esc(V[anahtar] || "")}">
      <button class="dugme kucuk" data-kaydet="${esc(anahtar)}">Kaydet</button>${videoAdres(anahtar) ? `<a class="dugme kucuk" href="${esc(ytId(videoAdres(anahtar)) ? "https://youtu.be/" + ytId(videoAdres(anahtar)) : videoAdres(anahtar))}" target="_blank" rel="noopener">İzle</a>` : ""}</div></div>`;
    sahne(`<div class="sayfa-ust"><div><h1>Ustasından dinle</h1><p>Her oyuna ve her taktiğe usta videosu bağlayın. Videoyu YouTube'a yükleyip bağlantısını yapıştırın ya da dosyayı <code>video/</code> klasörüne koyup adını yazın (ör. <code>video/pentago-t6.mp4</code>). Videolar ders anlatımında ve hafta sayfasında görünür.</p></div>
      <div class="dugmeler"><button class="dugme" id="vDisa">Video listesini dışa aktar</button><label class="dugme">İçe aktar<input type="file" accept=".json" id="vIce" hidden></label></div></div>
      ${tumOyunlar().filter((o) => PLAN.akis(o).length).map((o) => `<div class="kart" style="margin-bottom:12px"><h2>${esc(o.ad)}</h2>${satir(o.id, "Oyunun tanıtımı ve kuralları", "")}${PLAN.akis(o).map((u) => satir(u.id, u.ad, u.tur === "taktik" ? "Taktik" : "Kural dersi")).join("")}</div>`).join("")}`);
    $("#sahne").onclick = (e) => { const k = e.target.dataset.kaydet; if (!k) return; const v = videolar(), x = $(`input[data-v="${k}"]`).value.trim(); if (x) v[k] = x; else delete v[k]; yaz("videolar", v); bildir(x ? "Video kaydedildi." : "Video kaldırıldı."); };
    $("#vDisa").onclick = () => indir("ustasindan-dinle-videolar.json", JSON.stringify(videolar(), null, 1));
    $("#vIce").onchange = (e) => dosyaOku(e.target.files[0], (t) => { try { const v = JSON.parse(t); yaz("videolar", { ...videolar(), ...v }); bildir("Videolar eklendi."); sayfalar.ustasindan(); } catch (er) { bildir("Dosya okunamadı."); } });
    if (odak) { const el = document.getElementById("v-" + odak); if (el) { el.scrollIntoView({ block: "center" }); el.style.outline = "3px solid var(--altin)"; } }
  };
  const indir = (ad, metin, tur) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([metin], { type: tur || "application/json" })); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const dosyaOku = (f, cb) => { if (!f) return; const r = new FileReader(); r.onload = () => cb(r.result); r.readAsText(f); };

  // ---------- diğer oyun ekle ----------
  function gorselKucult(dosya) { return new Promise((ok) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.78)); }; im.src = r.result; }; r.readAsDataURL(dosya); }); }
  const slug = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function dersPlaninaCevir(o, kurallar, taktikler) { // kurallar ve taktik satırlarından ders akışı üretir
    const yarim = Math.ceil(kurallar.length / 2), U = [];
    U.push({ id: o.id + "-u1", tur: "kural", ad: `${o.ad} ile tanışma`, konular: [], ozet: o.amac, adimlar: [`Oyunu ve malzemeyi tanıt: ${o.malzeme || "kutu içeriği"}.`, ...kurallar.slice(0, yarim)], ipucu: "İlk derste kuralları gösterip yaptırın; öğrenciler kuralları yüksek sesle söyleyerek oynasın.", soru: "Bu oyunda kazanmak için ne yapmak gerekir?" });
    if (kurallar.length > 2) U.push({ id: o.id + "-u2", tur: "kural", ad: `${o.ad}: kuralları uygulama`, konular: [], ozet: "Kalan kuralları öğrenip eşleşmeli maçlarda uygulayalım.", adimlar: [...kurallar.slice(yarim), "Eşleşmeli maçlar; bir öğrenci hakem."], ipucu: "", soru: "Hangi kural en çok karıştırıldı?" });
    taktikler.forEach((t, i) => { const [ad, ...acik] = t.split(/[:–-]\s*/); U.push({ id: `${o.id}-t${i + 1}`, tur: "taktik", ad: ad.trim(), konular: [], ozet: (acik.join(" - ") || ad).trim(), adimlar: ["Taktiği tahtada örnek bir konumla göster.", "Öğrencilerle birlikte uygula.", "Maçlarda taktik fırsatını gözle."], ipucu: "", soru: "Bu taktiği ne zaman kullanırsın?" }); });
    return U;
  }
  sayfalar.ekle = (duzenleId) => {
    const eski = duzenleId ? (window.EK_OYUNLAR || []).find((x) => x.id === duzenleId) : null, ekA = oku("ekAkis", {});
    const kv = eski ? { ...eski, kurallar: (eski.oynanis || []).join("\n"), taktikler: (ekA[eski.id] || []).filter((u) => u.tur === "taktik").map((u) => `${u.ad}: ${u.ozet}`).join("\n") } : {};
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">Listede olmayan oyunlar için</div><h1>Diğer oyun ekle</h1><p>Oyunun kurallarını ve görsellerini girin: oyun kataloğa ve plan sihirbazına gelir, kurallardan ders akışı (tanışma, uygulama, taktikler), günlük plan ve ders anlatımı üretilir. Etkinlik kâğıdı hazırlanamayan oyunlarda o haftalar turnuva oyunlarının taktik etkinlikleriyle devam eder.</p></div></div>
      <form id="ekleF" class="kart ekle-form"><div class="form">
        <label>Oyunun adı<input name="ad" required value="${esc(kv.ad || "")}"></label>
        <label>Kategori<select name="kat">${Object.keys(KAT).map((k) => `<option value="${k}"${kv.kat === k ? " selected" : ""}>${esc(KAT[k].ad)}</option>`).join("")}</select></label>
        <label>Oyuncu sayısı<input name="oyuncu" placeholder="2 ya da 2-4" value="${esc(kv.oyuncu || "2")}"></label>
        <label>Yaş<input name="yas" placeholder="7+" value="${esc(kv.yas || "")}"></label>
        <label>Bir maç kaç dakika?<input name="sure" type="number" value="${esc(kv.sure || 15)}"></label>
      </div>
      <div class="form ekle-alt">
        <label>Oyunun amacı<input name="amac" required value="${esc(kv.amac || "")}" placeholder="Örn. Rakibin bütün taşlarını almak"></label>
        <label>Malzeme / kutu içeriği<input name="malzeme" value="${esc(kv.malzeme || "")}"></label>
        <label>Kurallar (her satıra bir kural)<textarea name="kurallar" required placeholder="Oyuna siyah başlar.&#10;Sırası gelen ...">${esc(kv.kurallar || "")}</textarea></label>
        <label>Taktikler (isteğe bağlı, her satıra bir taktik: "Ad: açıklama")<textarea name="taktikler" placeholder="Merkezi tut: Ortadaki kareler daha çok seçenek verir.">${esc(kv.taktikler || "")}</textarea></label>
        <label>Kazanımlar (isteğe bağlı, her satıra bir)<textarea name="kazanim" style="min-height:70px">${esc((kv.kazanim || []).join("\n"))}</textarea></label>
        <label>Görseller (kutu, tahta, parçalar)<input type="file" name="gorsel" accept="image/*" multiple></label>
        ${USTA_VIDEO ? `<label>Usta videosu (YouTube bağlantısı, isteğe bağlı)<input name="video" value="${esc(videolar()[kv.id] || "")}"></label>` : ""}
      </div>
      <div class="dugmeler" style="margin-top:14px"><button class="dugme ana" type="submit">Kaydet ve ders planına çevir</button></div></form>
      <div id="ekSonuc"></div>
      <div class="kart" style="margin-top:16px"><h2>Eklenen oyunlar</h2>${(window.EK_OYUNLAR || []).length ? (window.EK_OYUNLAR || []).map((x) => `<div class="kagit-liste" style="margin:6px 0"><div><span><b>${esc(x.ad)}</b> ${rozetKat(x.kat)}</span><span class="dugmeler"><a class="dugme kucuk" href="#oyun/${x.id}">Aç</a><a class="dugme kucuk" href="#ekle/${x.id}">Düzenle</a><button class="dugme kucuk" data-bildir="${x.id}">Bize bildir</button><button class="dugme kucuk" data-sil="${x.id}">Sil</button></span></div></div>`).join("") : '<p class="not">Henüz eklenen oyun yok.</p>'}
        <h3 style="margin-top:16px">Güncelleme paketi</h3><p class="not">Uygulamayı hazırlayan ekip yeni oyun bilgilerini ya da düzeltmeleri bir paket (.json) olarak gönderebilir. Paketi buradan yükleyin.</p><label class="dugme">Güncelleme paketi yükle<input type="file" accept=".json" id="paketYukle" hidden></label></div>`);
    $("#ekleF").onsubmit = async (e) => {
      e.preventDefault(); if (!eski && demo() && (window.EK_OYUNLAR || []).length >= DEMO.ekOyun) { $("#ekSonuc").innerHTML = kilitKart(`Deneme sürümünde ${DEMO.ekOyun} oyun eklenebilir`); return; }
      const v = new FormData(e.target), ad = v.get("ad").trim(), id = eski ? eski.id : "ek-" + slug(ad) + "-" + Date.now().toString(36).slice(-4);
      const satir = (k) => String(v.get(k) || "").split(/\r?\n/).map((x) => x.replace(/^\s*[\d.)\-•*]+\s*/, "").trim()).filter(Boolean);
      const dosyalar = [...e.target.gorsel.files]; const yeniG = []; for (const f of dosyalar.slice(0, 4)) yeniG.push(await gorselKucult(f));
      const o = { id, ad, kat: v.get("kat"), oyuncu: v.get("oyuncu"), yas: v.get("yas"), sure: +v.get("sure") || 15, amac: v.get("amac"), malzeme: v.get("malzeme"), oynanis: satir("kurallar"), kazanim: satir("kazanim").length ? satir("kazanim") : [`${ad} oyununun kurallarını açıklar ve uygular.`, "Rakibinin hamlelerini dikkate alarak hamle yapar."],
        beceri: ["DB", "GA"], bilgi: "kismi", gorseller: yeniG.length ? yeniG : (eski && eski.gorseller) || [], ek: true, video: null, not: "Öğretmen tarafından eklendi.", eksik: yeniG.length || (eski && eski.gorseller && eski.gorseller.length) ? "" : "Görsel eklenmedi." };
      const U = dersPlaninaCevir(o, o.oynanis, satir("taktikler"));
      const L = (window.EK_OYUNLAR || []).filter((x) => x.id !== id); L.push(o);
      const ekA2 = oku("ekAkis", {}); ekA2[id] = U;
      if (!yaz("ekOyunlar", L)) return; yaz("ekAkis", ekA2);
      const vd = videolar(); if (v.get("video")) { vd[id] = v.get("video"); yaz("videolar", vd); }
      ekleriYukle(); planOnbellek = null;
      $("#ekSonuc").innerHTML = `<div class="kart" style="margin-top:16px;border-color:var(--yesil)"><h2>✓ ${esc(ad)} ders planına çevrildi</h2><p>${U.length} ders oluştu: ${U.map((u) => esc(u.ad)).join(" · ")}.</p>
        <p class="not">Plan sihirbazında "${esc(KAT[o.kat].ad)}" altında görünür; seçerseniz yıllık plana yerleşir. Etkinlik kâğıdı ve dokunmatik soru üretmek için oyunun kural motoru gerekir; isterseniz bilgileri bize gönderin, oyunu güncelleyelim.</p>
        <div class="dugmeler"><a class="dugme ana" href="#oyun/${id}">Oyun sayfası</a><a class="dugme" href="#kurulum">Plana ekle</a><button class="dugme" data-bildir="${id}">Bize bildir</button></div></div>`;
      bildir("Oyun eklendi.");
    };
    $("#sahne").onclick = (e) => {
      const b = e.target.dataset.bildir, s = e.target.dataset.sil;
      if (b) bizeBildir(b);
      if (s && confirm("Bu oyun silinsin mi?")) { yaz("ekOyunlar", (window.EK_OYUNLAR || []).filter((x) => x.id !== s)); const a = oku("ekAkis", {}); delete a[s]; yaz("ekAkis", a); location.reload(); }
    };
    $("#paketYukle").onchange = (e) => dosyaOku(e.target.files[0], (t) => { try { const p = JSON.parse(t); if (!p.oyunlar && !p.akis) throw 0; yaz("guncelleme", p); bildir("Güncelleme paketi yüklendi."); setTimeout(() => location.reload(), 600); } catch (er) { bildir("Geçerli bir güncelleme paketi değil."); } });
  };
  function bizeBildir(id) {
    const o = oyun(id), U = (oku("ekAkis", {})[id]) || PLAN.akis(o), g = genel();
    const paket = { tur: "oyun-bildirimi", tarih: new Date().toISOString(), okul: g.okul || "", oyun: o, akis: U };
    indir(`oyun-bildirimi-${o.id}.json`, JSON.stringify(paket, null, 1));
    const metin = `Merhaba, Akıl ve Zeka Oyunları Masası'na "${o.ad}" oyununu ekledim. Etkinlik kâğıdı ve slaytlı etkinlik için oyunu güncelleyebilir misiniz?\nKategori: ${KAT[o.kat].ad}\nOyuncu: ${o.oyuncu} · Yaş: ${o.yas}\nAmaç: ${o.amac}\nKurallar:\n${(o.oynanis || []).map((k, i) => `${i + 1}. ${k}`).join("\n")}\n\n(Görseller ve ders akışı ekteki "oyun-bildirimi-${o.id}.json" dosyasındadır.)`;
    const adres = g.bildirim || "";
    $("#ekSonuc").innerHTML = `<div class="kart" style="margin-top:16px"><h2>Bize bildir</h2><p>Bildirim dosyası indirildi. Aşağıdaki metinle birlikte gönderin:</p><textarea class="alan" style="min-height:180px" readonly>${esc(metin)}</textarea>
      <div class="dugmeler" style="margin-top:8px"><a class="dugme ana" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(metin)}">WhatsApp ile gönder</a><a class="dugme" href="mailto:${esc(adres)}?subject=${encodeURIComponent("Yeni oyun: " + o.ad)}&body=${encodeURIComponent(metin)}">E-posta ile gönder</a><button class="dugme" onclick="navigator.clipboard&&navigator.clipboard.writeText(this.closest('.kart').querySelector('textarea').value)">Metni kopyala</button></div></div>`;
    $("#ekSonuc").scrollIntoView({ behavior: "smooth" });
  }

  // ---------- anlatım tahtası ----------
  const ANL_AD = { izgara: "Sürükle-bırak tahta", mangala: "Kuyuya dokun, taşlar kurala göre dağılır", hex: "Altıgen taşlar serbest", sekil: "Döndürülebilir parçalar", genel: "Genel tahta (renkli taşlar)" };
  // Anlatım tahtası kalktı (tahtada oynatma yok): eski bağlantılar slaytlı derse gider
  sayfalar.anlat = (id) => {
    const o = id && oyun(id), u = o && (PLAN.akis(o) || [])[0];
    location.replace(u ? `#ders/${o.id}/${u.id}` : o ? `#oyun/${o.id}` : "#oyunlar");
  };

  // ---------- lisans ----------
  sayfalar.lisans = () => {
    if (L.PLAY && !L.tam()) return lisansPlay();
    const tamMi = L.tam(), ck = L.cihazKodu(), S = U.satis || {}, PLAT = { tahta: "Akıllı tahta / bilgisayar", telefon: "Telefon / tablet", web: "Web (deneme)" };
    const istekMetni = `Merhaba, ${U.ad} tam sürüm açma kodu istiyorum.\nCihaz kodu: ${ck}\nPlatform: ${PLAT[U.platform] || U.platform}\nAd soyad:\nOkul:`;
    const iletisim = [S.ad && `<b>${esc(S.ad)}</b>`, S.telefon && `Telefon: ${esc(S.telefon)}`, S.eposta && `E-posta: ${esc(S.eposta)}`, S.web && `<a href="${esc(S.web)}" target="_blank" rel="noopener">${esc(S.web)}</a>`, S.fiyatNotu && esc(S.fiyatNotu)].filter(Boolean);
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${esc(U.ad)} · sürüm ${esc(U.surum)} · ${esc(PLAT[U.platform] || U.platform)}</div><h1>Lisans</h1></div></div>
      <div class="iki"><div class="kart">${tamMi ? `<h2>✓ Tam sürüm etkin</h2><p>Bu cihazda bütün bölümler açık. Cihaz kodu: <b>${esc(ck)}</b></p>` : `
        <h2>Deneme sürümü</h2><p>Tam sürümü açmak için aşağıdaki <b>cihaz kodunu</b> satıcıya gönderin; size bu cihaza özel 10 karakterlik açma kodu verilir.</p>
        <div class="cihaz-kodu">${esc(ck.replace(/(.{4})/, "$1 "))}</div>
        <div class="dugmeler" style="margin-top:10px">${S.telefon ? `<a class="dugme ana" target="_blank" rel="noopener" href="https://wa.me/${esc(telNo(S.telefon))}?text=${encodeURIComponent(istekMetni)}">WhatsApp ile kod iste</a>` : ""}${S.eposta ? `<a class="dugme" href="mailto:${esc(S.eposta)}?subject=${encodeURIComponent("Akıl ve Zeka Oyunları Masası açma kodu")}&body=${encodeURIComponent(istekMetni)}">E-postayla kod iste</a>` : ""}<button class="dugme" type="button" id="ckKopya">Cihaz kodunu kopyala</button></div>
        <form id="kodF" class="form" style="grid-template-columns:1fr auto;align-items:end;margin-top:14px"><label>Açma kodu<input name="kod" autocomplete="off" placeholder="XXXXX-XXXXX" style="font:700 1.2rem Consolas,monospace;letter-spacing:.08em"></label><button class="dugme ana" type="submit">Etkinleştir</button></form>
        <p class="not">Kod yalnız bu cihazda ve bu platformda (${esc(PLAT[U.platform] || U.platform)}) çalışır.</p>`}</div>
      <div class="kart"><h3>Tam sürümde</h3><ul><li>Bütün yıl: haftaların günlük planları, ders anlatımları ve kâğıtları</li><li>${soruSay()} doğrulanmış etkinlik sorusu, cevap anahtarlarıyla</li><li>Bütün dokunmatik etkinlikler</li><li>Sınırsız sınıf ve oyun ekleme</li><li>Filigransız baskı</li></ul>
        ${iletisim.length ? `<h3>Satış ve destek</h3><p>${iletisim.join("<br>")}</p>` : ""}</div></div>`);
    const kp = $("#ckKopya"); if (kp) kp.onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(ck) : Promise.reject()).then(() => bildir("Cihaz kodu kopyalandı: " + ck), () => bildir("Cihaz kodu: " + ck)); };
    const f = $("#kodF"); if (f) f.onsubmit = (e) => { e.preventDefault(); if (L.kodGir(new FormData(f).get("kod"))) { bildir("Tam sürüm açıldı. Teşekkürler!"); planOnbellek = null; yonlendir(); } else bildir("Kod bu cihaz için geçerli değil. Cihaz kodunu kontrol edin."); };
  };

  // Google Play sürümü: satın alma yalnız Play üzerinden; Play dışı ödeme/kod isteme bağlantısı gösterilmez
  function lisansPlay() {
    const b = L.playBilgi(), fiyat = b.fiyat ? " · " + esc(b.fiyat) : "";
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${esc(U.ad)} · sürüm ${esc(U.surum)} · Telefon / tablet</div><h1>Tam sürüm</h1></div></div>
      <div class="iki"><div class="kart"><h2>Deneme sürümü</h2><p>Deneme sürümünde planın ilk ${DEMO.hafta} haftası açık; kâğıtlarda DEMO filigranı bulunur. Tam sürüm tek seferlik ödemeyle Google Play üzerinden alınır.</p>
        ${b.bekliyor ? '<p class="not">Ödemeniz onay bekliyor.</p>' : ""}
        <div class="dugmeler" style="margin-top:10px"><button class="dugme ana" type="button" id="playAl">Tam sürümü al${fiyat}</button><button class="dugme" type="button" id="playGeri">Satın almayı geri yükle</button></div>
        <p class="not" id="playMesaj"></p>
        <details style="margin-top:12px"><summary class="not">İnceleme kodu</summary><form id="kodF" class="form" style="grid-template-columns:1fr auto;align-items:end"><label>Kod<input name="kod" autocomplete="off"></label><button class="dugme" type="submit">Aç</button></form></details></div>
      <div class="kart"><h3>Tam sürümde</h3><ul><li>Bütün yıl: haftaların günlük planları, ders anlatımları ve kâğıtları</li><li>${soruSay()} doğrulanmış etkinlik sorusu, cevap anahtarlarıyla</li><li>Bütün dokunmatik etkinlikler</li><li>Sınırsız sınıf ve oyun ekleme</li><li>Filigransız baskı</li></ul></div></div>`);
    const m = (t) => { const e = $("#playMesaj"); if (e) e.textContent = t; };
    $("#playAl").onclick = () => { try { window.Android.satinAl(); } catch (e) { m("Google Play ödeme ekranı açılamadı."); } };
    $("#playGeri").onclick = () => { m("Satın almalar denetleniyor…"); try { window.Android.geriYukle(); } catch (e) { } };
    const f = $("#kodF"); if (f) f.onsubmit = (e) => { e.preventDefault(); if (L.kodGir(new FormData(f).get("kod"))) { bildir("Tam sürüm açıldı."); planOnbellek = null; yonlendir(); } else bildir("Kod geçersiz."); };
  }
  window.odemeDurum = (d) => {
    const MESAJ = { tam: "Tam sürüm açıldı. Teşekkürler!", iptal: "Satın alma iptal edildi.", hata: "Ödeme tamamlanamadı. Biraz sonra yeniden deneyin.", yok: "Bu Google hesabında satın alma bulunamadı.", baglanti: "Google Play'e bağlanılamadı. İnternet bağlantısını kontrol edin.", urun: "Ürün bilgisi alınıyor, birkaç saniye sonra yeniden deneyin.", bekliyor: "Ödemeniz onay bekliyor." };
    if (d === "tam") { planOnbellek = null; bildir(MESAJ.tam); yonlendir(); return; }
    if (d === "fiyat" || d === "demo") { if (location.hash === "#lisans") yonlendir(); return; }
    const e = $("#playMesaj"); if (e) e.textContent = MESAJ[d] || ""; else if (MESAJ[d]) bildir(MESAJ[d]);
  };

  // ---------- ders sayacı (akıllı tahta): günlük plan bölümleri + istasyon döndürme ----------
  // Süre bitince yumuşak zil (veri/ses/zil.mp3, earshot ile üretildi) ve sıradakine kendiliğinden geçer.
  const SY = { iv: null, tus: null };
  const syDur = () => { if (SY.iv) clearInterval(SY.iv); SY.iv = null; if (SY.tus) document.removeEventListener("keydown", SY.tus); SY.tus = null; };
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#sayac")) syDur(); });
  const syZil = () => { try { const a = new Audio("veri/ses/zil.mp3"); a.volume = 0.8; a.play().catch(() => {}); } catch (e) {} };
  const syYaz = (sn) => { sn = Math.max(0, Math.ceil(sn)); return `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, "0")}`; };
  sayfalar.sayac = (no, saat, mod) => {
    syDur();
    const P = plan(), s = sinif(), h = P.plan.find((x) => x.no === +no) || buHafta(P), A = s.ayar, sn = Math.min(+saat || 1, A.saat);
    if (kilitli(h.no)) { sahne(kilitKart()); return; }
    const ogrenilen = [...new Set(P.plan.filter((x) => x.no < h.no && x.ana.oyun).map((x) => x.ana.oyun))].reverse();
    const d = PLAN.duzen(h, A, ogrenilen), istasyon = d.tur === "istasyon" && d.satirlar.length > 1;
    if (mod === "istasyon" && !istasyon) mod = "";
    const B = PLAN.gunlukPlan(h, sn, A).bolumler.filter((b) => b.dk > 0);
    // akış: her bölüm bir adım; istasyon: her tur bir adım (masa sayısı kadar tur = bütün gruplar bütün masaları gezer)
    const M = d.satirlar.length, adimlar = mod === "istasyon"
      ? Array.from({ length: M }, (_, t) => ({ ad: `${t + 1}. tur`, dk: d.donus || 9 }))
      : B.map((b) => ({ ad: b.ad, dk: b.dk, maddeler: b.maddeler }));
    const st = { i: 0, kalan: adimlar[0] ? adimlar[0].dk * 60 : 0, calisiyor: false, son: 0, bitti: false };
    const sekme = `<div class="sekme sy-sekme"><a class="dugme kucuk${mod ? "" : " ana"}" href="#sayac/${h.no}/${sn}">Ders akışı</a>${istasyon ? `<a class="dugme kucuk${mod ? " ana" : ""}" href="#sayac/${h.no}/${sn}/istasyon">İstasyon döndürme</a>` : ""}</div>`;
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">${h.no}. hafta · ${sn}. ders saati</div><h1>${mod ? "İstasyon döndürme" : "Ders akışı sayacı"}</h1></div>
      <div class="dugmeler"><a class="dugme" href="#hafta/${h.no}/${sn}">${OK_GERI}Haftaya dön</a><button class="dugme" id="syTam">⛶ Tam ekran</button></div></div>
      ${sekme}
      ${adimlar.length ? `<div class="kart sy" id="sy">
        <div class="sy-ust"><span id="syAd"></span><span class="not" id="sySira"></span></div>
        <div class="sy-saat" id="sySaat">0:00</div>
        <div class="sy-cubuk"><i id="syCubuk"></i></div>
        <div class="dugmeler sy-dugme"><button class="dugme ana" id="syBasla">▶ Başlat</button><button class="dugme" id="syIleri">Sonraki ${OK_ILERI}</button><button class="dugme" id="syEk">+1 dk</button><button class="dugme" id="syBas">↺ Baştan</button></div>
        <div id="syAlt"></div>
      </div>` : '<div class="kart"><p>Bu ders saatinin planında süreli bölüm yok.</p></div>'}
      <p class="not">Boşluk tuşu başlatır ya da durdurur, sağ ok sıradakine geçer. Süre bitince yumuşak bir zil çalar ve sayaç sıradakine kendiliğinden geçer.</p>`);
    $("#syTam").onclick = () => { try { (document.fullscreenElement ? document.exitFullscreen() : $("#sy").requestFullscreen()).catch(() => {}); } catch (e) {} };
    if (!adimlar.length) return;
    const masaHTML = (t) => `<div class="sy-masalar">${d.satirlar.map((x, m) => `<div class="sy-masa"><small>Masa ${x.masa} · ${esc(x.tur || "")}</small><b>${esc(x.oyun)}</b><span>${((m - t) % M + M) % M + 1}. grup</span></div>`).join("")}</div>`;
    const ciz = () => {
      const a = adimlar[st.i], tum = a.dk * 60;
      $("#syAd").textContent = st.bitti ? (mod ? "Bütün turlar bitti" : "Ders bitti") : a.ad;
      const sonraki = adimlar[st.i + 1];
      $("#sySira").textContent = st.bitti ? "" : `${st.i + 1} / ${adimlar.length}${sonraki ? ` · Sıradaki: ${sonraki.ad} (${sonraki.dk} dk)` : " · son adım"}`;
      $("#sySaat").textContent = syYaz(st.bitti ? 0 : st.kalan);
      $("#sy").classList.toggle("az", !st.bitti && st.kalan <= 60); $("#sy").classList.toggle("bitti", st.bitti);
      $("#syCubuk").style.width = (st.bitti ? 100 : Math.min(100, (1 - st.kalan / tum) * 100)) + "%";
      $("#syBasla").innerHTML = st.calisiyor ? "❚❚ Duraklat" : "▶ " + (st.kalan < tum && !st.bitti ? "Devam" : "Başlat");
      $("#syAlt").innerHTML = mod
        ? masaHTML(Math.min(st.i, M - 1))
        : `<ol class="sy-liste">${adimlar.map((x, k) => `<li class="${k < st.i || st.bitti ? "gecti" : k === st.i ? "simdi" : ""}"><span>${esc(x.ad)}</span><span class="rozet">${x.dk} dk</span></li>`).join("")}</ol>${!st.bitti && a.maddeler ? `<ul class="sy-madde">${a.maddeler.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}`;
    };
    const gec = (zil) => { if (zil) syZil(); if (st.i < adimlar.length - 1) { st.i++; st.kalan = adimlar[st.i].dk * 60; } else { st.bitti = true; st.calisiyor = false; } ciz(); };
    const tik = () => { if (!st.calisiyor) return; const t = performance.now(); st.kalan -= (t - st.son) / 1000; st.son = t; if (st.kalan <= 0) gec(true); else ciz(); };
    const basDur = () => { if (st.bitti) return; st.calisiyor = !st.calisiyor; st.son = performance.now(); ciz(); };
    $("#syBasla").onclick = basDur;
    $("#syIleri").onclick = () => { if (!st.bitti) { st.son = performance.now(); gec(false); } };
    $("#syEk").onclick = () => { if (!st.bitti) { st.kalan += 60; ciz(); } };
    $("#syBas").onclick = () => { st.i = 0; st.kalan = adimlar[0].dk * 60; st.calisiyor = false; st.bitti = false; ciz(); };
    SY.tus = (e) => { if (e.target.closest && e.target.closest("input,textarea")) return; if (e.key === " ") { basDur(); e.preventDefault(); } if (e.key === "ArrowRight") $("#syIleri").click(); };
    document.addEventListener("keydown", SY.tus);
    SY.iv = setInterval(tik, 250); ciz();
  };

  // ---------- eksik bilgiler ----------
  // ---------- yedekleme (inceleme 3.2): bütün ao.* kayıtları tek JSON dosyasına ----------
  // ao.lisans.* (açma kodu) cihaza bağlı; yedeğe girmez
  sayfalar.yedek = () => {
    const anahtar = Object.keys(localStorage).filter((k) => k.startsWith("ao.") && !k.startsWith("ao.lisans."));
    sahne(`<div class="sayfa-ust"><div><div class="ust-yazi">Ayarlar</div><h1>Yedekle ve taşı</h1><p>Sınıflarınız, planlarınız, veli listeleri ve etkinlik ilerlemesi yalnız bu tarayıcıda durur. Tarayıcı temizlenirse ya da tahta yeniden kurulursa kaybolmasın diye ara ara yedek alın. Aynı dosyayla planlarınızı tahtadan ev bilgisayarına taşıyabilirsiniz.</p></div></div>
      <div class="yedek-izgara">
        <div class="kart"><h2>Yedek al</h2><p>${siniflar.length} sınıf ve ${anahtar.length} kayıt tek bir dosyaya yazılır. Dosyayı USB belleğe ya da e-postanıza kaydedin.</p><button class="dugme ana" id="yedekAl">Yedek dosyasını indir</button></div>
        <div class="kart"><h2>Yedekten yükle</h2><p>Daha önce aldığınız yedek dosyasını seçin. Bu tarayıcıdaki kayıtların yerine yedektekiler gelir.</p><label class="dugme" style="cursor:pointer">Yedek dosyası seç<input type="file" id="yedekDosya" accept=".json,application/json" hidden></label><p class="alan-hata" id="yedekHata" hidden></p></div>
      </div>
      <p class="not">Açma kodu cihaza bağlı olduğu için yedeğe girmez; yeni bilgisayarda kodu yeniden girersiniz.</p>`);
    $("#yedekAl").onclick = () => {
      const veri = { uygulama: "egitmen-masasi", surum: (window.URUN || {}).surum || "", tarih: new Date().toISOString(), kayitlar: Object.fromEntries(anahtar.map((k) => [k, localStorage.getItem(k)])) };
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(veri, null, 1)], { type: "application/json" }));
      a.download = `egitmen-masasi-yedek-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      yaz("sonYedek", new Date().toISOString()); bildir("Yedek dosyası indirildi.");
    };
    $("#yedekDosya").onchange = (e) => {
      const dosya = e.target.files[0], hata = $("#yedekHata"); hata.hidden = true; if (!dosya) return;
      const r = new FileReader(); r.onload = () => {
        let v; try { v = JSON.parse(r.result); } catch (x) { v = null; }
        if (!v || v.uygulama !== "egitmen-masasi" || !v.kayitlar || typeof v.kayitlar !== "object") { hata.textContent = "Bu dosya Eğitmen Masası yedeği değil."; hata.hidden = false; return; }
        const K = Object.entries(v.kayitlar).filter(([k, x]) => k.startsWith("ao.") && !k.startsWith("ao.lisans.") && typeof x === "string");
        if (!confirm(`${new Date(v.tarih).toLocaleDateString("tr")} tarihli yedek yüklensin mi? Bu tarayıcıdaki sınıf ve planların yerine yedektekiler gelecek.`)) return;
        const sil = () => Object.keys(localStorage).filter((k) => k.startsWith("ao.") && !k.startsWith("ao.lisans.")).forEach((k) => localStorage.removeItem(k));
        const once = Object.keys(localStorage).filter((k) => k.startsWith("ao.") && !k.startsWith("ao.lisans.")).map((k) => [k, localStorage.getItem(k)]);
        try { sil(); K.forEach(([k, x]) => localStorage.setItem(k, x)); }
        catch (x) { sil(); once.forEach(([k, d]) => { try { localStorage.setItem(k, d); } catch (y) {} }); hata.textContent = "Yedek yüklenemedi (tarayıcı deposu dolu olabilir). Mevcut verileriniz yerinde bırakıldı."; hata.hidden = false; return; }
        location.hash = "#yillik"; location.reload();
      }; r.readAsText(dosya);
    };
  };

  sayfalar.eksikler = () => {
    const L = tumOyunlar().filter((o) => o.bilgi !== "tam" || !gorseller(o).length);
    const genelEksik = [
      ["Pentago ve Küre", "TAZOF kural videosu bağlantısı yok."],
    ];
    // etkinlik kâğıdı olmayan oyunlar (kâğıt-kalem bulmacaları kendi sayfalarında): veriden hesaplanır
    const kagitsiz = tumOyunlar().filter((o) => o.kat !== "kagit" && !PLAN.etkVar(o.id));
    const yapilacak = [
      ["Etkinlik kâğıtları", kagitsiz.length ? `${kagitsiz.length} oyunun kâğıdı yok: ${kagitsiz.map((o) => o.ad).join(", ")}. Kâğıt yazmak için her oyunun kutu içeriği ve kuralı (parça sayısı, kart/görev listesi) gerekiyor.` : "Bütün oyunların kâğıdı var."],
      ["Anlatım tahtası", "Reversi'de taş kutusundan seçip kareye dokununca taş konduğu denenmeli (yeni çizimden sonra elle denenmedi)."],
    ];
    const metin = ["EĞİTMEN MASASI · EKSİK BİLGİ LİSTESİ", "", "YAPILACAK İŞLER", ...yapilacak.map(([a, b]) => `- ${a}: ${b}`), "", ...genelEksik.map(([a, b]) => `- ${a}: ${b}`), "", ...L.map((o) => `- ${o.ad} (${KAT[o.kat].kisa}): ${o.eksik || (!gorseller(o).length ? "Görsel yok." : "Bilgi teyit edilmeli.")}`)].join("\n");
    sahne(`<div class="sayfa-ust"><div><h1>Eksik bilgiler</h1><p>Kuralına, kutu içeriğine ya da görseline ulaşılamayan oyunlar. Bilgiler tamamlandıkça oyunlar güncellenir.</p></div><button class="dugme" id="eksikKopya">Listeyi kopyala</button></div>
      <div class="kart" style="margin-bottom:14px"><h2>Yapılacak işler</h2><ul>${yapilacak.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join("")}</ul></div>
      <div class="kart"><h2>Öncelikli</h2><ul>${genelEksik.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join("")}</ul></div>
      <div class="izgara" style="margin-top:14px">${L.map((o) => `<a class="kart" href="#oyun/${o.id}" style="text-decoration:none;color:inherit"><div class="dugmeler" style="gap:6px">${rozetKat(o.kat)}<span class="rozet ${o.bilgi}">${BILGI[o.bilgi]}</span>${!gorseller(o).length ? '<span class="rozet eksik">görsel yok</span>' : ""}</div><h3 style="margin:6px 0">${esc(o.ad)}</h3><p class="not">${esc(o.eksik || (!gorseller(o).length ? "Görsel yok." : "Bilgi teyit edilmeli."))}</p></a>`).join("")}</div>`);
    $("#eksikKopya").onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(metin) : Promise.reject()).then(() => bildir("Liste kopyalandı."), () => indir("eksik-bilgiler.txt", metin, "text/plain")); };
  };

  // tam ekran (akıllı tahta)
  function sinifModu(ac) {
    document.body.classList.toggle("sinif-modu", ac);
    if (ac) { try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} bildir("Sınıf modu açık. Çıkmak için sağ üstteki düğmeyi basılı tutun."); }
    else if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) {} }
  }
  (() => { const b = document.createElement("button"); b.type = "button"; b.id = "sinifCikis"; b.innerHTML = "<span>Sınıf modundan çık</span><small>basılı tutun</small>"; document.body.appendChild(b);
    let zam = null; const bitir = () => { clearTimeout(zam); zam = null; b.classList.remove("doluyor"); };
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.classList.add("doluyor"); zam = setTimeout(() => { bitir(); sinifModu(false); }, 1500); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => b.addEventListener(t, bitir));
    window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#dokun/") && !/^#turnuva\/[^/]+\/tahta/.test(location.hash)) document.body.classList.remove("sinif-modu"); if (!/^#dokun\/[hk]\//.test(location.hash)) document.body.classList.remove("dk-slayt"); }); })();
  $("#tamEkran").onclick = () => { const hata = () => bildir("Tam ekran bu tarayıcıda açılamadı."); try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(hata); } catch (e) { hata(); } };
  document.addEventListener("fullscreenchange", () => $("#tamEkran").setAttribute("aria-pressed", !!document.fullscreenElement));
  // yan menü: açılan grup bütün alt öğeleriyle görünsün (ekran kısaysa menü kendiliğinden kayar)
  { const susSigdir = () => { const yp = $("#yanPanel"), sus = $("#yanSus"); if (!yp || !sus) return;
      yp.classList.remove("sus-gizli"); sus.style.zoom = "";
      let k = 1; for (let i = 0; i < 4; i++) { const fazla = yp.scrollHeight - yp.clientHeight; if (fazla <= 1) return;
        const h = sus.offsetHeight; if (!h) return; k = k * Math.max(0, h - fazla - 2) / h;
        if (k < .45) { sus.style.zoom = ""; yp.classList.add("sus-gizli"); return; } sus.style.zoom = k.toFixed(3); } };
    $$(".yan .acilir").forEach((d) => d.addEventListener("toggle", susSigdir)); window.addEventListener("resize", susSigdir); susSigdir(); }
  $$(".yan .acilir").forEach((d) => d.addEventListener("toggle", () => { if (!d.open) return; const son = d.querySelector(".acilir-liste a:last-child"); if (son) setTimeout(() => son.scrollIntoView({ block: "nearest", behavior: "smooth" }), 30); }));
  { const ustH = () => document.documentElement.style.setProperty("--ust-h", $("#ust").offsetHeight + "px"); window.addEventListener("resize", ustH); if (window.ResizeObserver) new ResizeObserver(ustH).observe($("#ust")); } // üst çubuk yazı tipi/geniş ekran kuralıyla sonradan büyüyebilir
  // dar ekran: menü düğmesi sol menüyü kaydırarak açar; perdeye dokununca kapanır (yonlendir de kapatır)
  const menuAc = (acik) => { document.body.classList.toggle("menu-acik", acik); $("#menuAc").setAttribute("aria-expanded", acik); $("#yanPerde").hidden = !acik; };
  $("#menuAc").onclick = () => menuAc(!document.body.classList.contains("menu-acik"));
  $("#yanPerde").onclick = () => menuAc(false);

  // ---------- arama: bölümler, oyunlar ve ders konuları ----------
  const BOLUMLER = [["hosgeldin", "Ana Sayfa"], ["yillik", "Yıllık Plan"], ["ana", "Bu Hafta"], ["veli", "Veli Notu"], ["haftalar", "Günlük Planlar"], ["kagitlar", "Etkinlik Kâğıtları"],
    ["kagitkalem", "Kâğıt-Kalem"], ["turnuvakagit", "Turnuva Kâğıtları"], ["dokun", "Slaytla Etkinlik"], ["videolar", "Videolar"], ["oyunlar", "Oyunlar ve Taktikler"], ["oyunlar/favori", "Favorilerim"],
    ["kurulum", "Plan ayarları"], ["yedek", "Yedekle / yükle"], ["hesap/kulami", "Kulami puan hesaplayıcı"], ["ekle", "Diğer oyun ekle"], ["eksikler", "Eksik bilgiler"], ["lisans", "Lisans"]];
  const kucuk = (t) => String(t || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
  const araDizin = () => [
    ...BOLUMLER.map(([h, ad]) => ({ ad, tur: "Bölüm", h })),
    ...tumOyunlar().map((o) => ({ ad: o.ad, tur: "Oyun", h: `#oyun/${o.id}`, ek: (KAT[o.kat] || {}).kisa })),
    ...Object.entries(window.AKIS || {}).flatMap(([oy, L]) => (L || []).filter((u) => u && u.ad).map((u) => ({ ad: u.ad, tur: "Konu", h: `#oyun/${oy}`, ek: (oyun(oy) || {}).ad }))),
  ].map((x) => ({ ...x, h: x.h.startsWith("#") ? x.h : "#" + x.h, k: kucuk(x.ad + " " + (x.ek || "")) }));
  (() => {
    const g = $("#ara"), kutu = $("#araSonuc"); let L = [], sec = -1;
    const kapat = () => { kutu.hidden = true; g.setAttribute("aria-expanded", "false"); sec = -1; };
    const ciz = () => {
      const q = kucuk(g.value.trim()); if (!q) return kapat();
      const parca = q.split(/\s+/);
      L = araDizin().filter((x) => parca.every((p) => x.k.includes(p))).sort((a, b) => (b.k.startsWith(parca[0]) - a.k.startsWith(parca[0])) || a.ad.length - b.ad.length).slice(0, 8);
      kutu.innerHTML = L.length ? L.map((x, i) => `<a href="${esc(x.h)}" role="option" data-i="${i}"><b>${esc(x.ad)}</b><small>${x.tur}${x.ek ? " · " + esc(x.ek) : ""}</small></a>`).join("") : '<p class="ara-yok">Sonuç bulunamadı</p>';
      kutu.hidden = false; g.setAttribute("aria-expanded", "true"); sec = -1;
    };
    const vurgu = () => $$("a", kutu).forEach((a, i) => a.classList.toggle("secili", i === sec));
    g.oninput = ciz; g.onfocus = ciz;
    g.onkeydown = (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!L.length) return; sec = (sec + (e.key === "ArrowDown" ? 1 : -1) + L.length) % L.length; vurgu(); }
      else if (e.key === "Enter" && L.length) { location.hash = L[Math.max(sec, 0)].h; g.value = ""; kapat(); g.blur(); }
      else if (e.key === "Escape") { g.value = ""; kapat(); }
    };
    kutu.onclick = () => { g.value = ""; kapat(); };
    document.addEventListener("click", (e) => { if (!e.target.closest(".ara")) kapat(); });
    window.addEventListener("hashchange", () => { g.value = ""; kapat(); });
  })();

  yonlendir();
})();
