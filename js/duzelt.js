// Düzeltme kipi: inceleyen öğretmen sayfadaki herhangi bir yazıya tıklayıp düzeltir.
// Değişiklik bu tarayıcıda saklanır (localStorage), sayfa her açıldığında yeniden uygulanır,
// liste olarak indirilir / kopyalanır / WhatsApp'la gönderilir. Siteye kendiliğinden yazılmaz.
(function () {
  "use strict";
  const ANAHTAR = "egt-duzeltmeler-v1", SAHNE = () => document.getElementById("sahne");
  const SECICI = "h1,h2,h3,h4,h5,p,li,td,th,dt,dd,label,summary,figcaption,blockquote,small,b,strong,em,span,a,button,.k-soru,.metin";
  const oku = () => { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || { d: [], n: {} }; } catch (e) { return { d: [], n: {} }; } };
  const yaz = (v) => localStorage.setItem(ANAHTAR, JSON.stringify(v));
  const rota = () => (location.hash || "#bugun").split("?")[0];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const metin = (el) => el.innerText.replace(/\s+/g, " ").trim();
  let acik = false, uyguluyor = false;

  // #sahne içinden öğeye giden yol (etiket:sıra zinciri)
  function yolu(el) {
    const p = [], s = SAHNE();
    for (let e = el; e && e !== s; e = e.parentElement) { let i = 1; for (let k = e.previousElementSibling; k; k = k.previousElementSibling) if (k.tagName === e.tagName) i++; p.unshift(e.tagName.toLowerCase() + ":nth-of-type(" + i + ")"); }
    return p.join(">");
  }
  const bul = (yol) => { try { return yol ? SAHNE().querySelector(":scope>" + yol) : null; } catch (e) { return null; } };

  // tıklanan yerdeki en küçük yazı öğesi (içinde başka blok olmayan)
  const BLOK = "h1,h2,h3,h4,h5,p,li,td,th,dt,dd,label,summary,figcaption,blockquote,.k-soru,.metin";
  const ICI_BLOKLU = (el) => !!el.querySelector("div,p,li,ul,ol,table,section,svg,img,video,iframe,canvas,input,select,textarea");
  function hedef(t) {
    if (t.nodeType !== 1) t = t.parentElement;
    const adaylar = [t.closest(BLOK), t.closest(SECICI), t];
    const el = adaylar.find((a) => a && SAHNE().contains(a) && a !== SAHNE() && !ICI_BLOKLU(a) && metin(a));
    return el || null;
  }

  function uygula() {
    if (uyguluyor) return; uyguluyor = true;
    const v = oku(), r = rota();
    v.d.filter((x) => x.r === r).forEach((x) => { const el = bul(x.y); if (!el) return; const m = metin(el); if (m === x.eski || el.dataset.dzOrj === x.eski) { if (m !== x.yeni) el.innerText = x.yeni; el.dataset.dzOrj = x.eski; el.classList.add("dz-degisti"); el.title = "Düzeltildi. Eski: " + x.eski; } });
    uyguluyor = false; rozet();
  }

  function kaydet(el) {
    el.removeAttribute("contenteditable"); el.classList.remove("dz-yaziyor");
    const eski = el.dataset.dzOrj, yeni = metin(el); if (eski == null) return;
    if (el.innerText !== yeni) el.innerText = yeni; // klavyenin bıraktığı fazladan satır sonu
    const v = oku(), r = rota(), y = yolu(el), i = v.d.findIndex((x) => x.r === r && x.y === y);
    if (yeni === eski) { if (i >= 0) v.d.splice(i, 1); el.classList.remove("dz-degisti"); }
    else { const k = { r, y, eski, yeni, t: new Date().toISOString().slice(0, 16).replace("T", " "), b: el.tagName === "H1" ? eski : baslik() }; if (i >= 0) v.d[i] = k; else v.d.push(k); el.classList.add("dz-degisti"); }
    yaz(v); rozet(); liste();
  }
  const baslik = () => { const h = SAHNE().querySelector("h1"); return h ? metin(h).slice(0, 60) : rota(); };

  // ---- arayüz ----
  const kutu = document.createElement("div"); kutu.id = "dz";
  kutu.innerHTML = `<button type="button" id="dz-ac" title="Sayfadaki yazıları düzelt">✎ Düzelt <span id="dz-say"></span></button>
    <div id="dz-panel" hidden><div class="dz-ust"><b>Düzeltme kipi</b><button type="button" data-dz="kapat" aria-label="Kapat">✕</button></div>
      <p class="dz-yardim">Düzeltmek istediğiniz yazıya tıklayın, yazın, sonra dışarı tıklayın. Sarı çizgili yerler düzeltildi. Değişiklikler bu tarayıcıda saklanır; bitince listeyi gönderin.</p>
      <label class="dz-not-et">Bu sayfaya not<textarea id="dz-not" rows="3" placeholder="Örn. bu sayfadaki görsel değişsin, şu konu eksik…"></textarea></label>
      <div class="dz-dugmeler"><button type="button" data-dz="wa">WhatsApp'la gönder</button><button type="button" data-dz="kopya">Kopyala</button><button type="button" data-dz="indir">Dosya indir</button></div>
      <div id="dz-liste"></div><a class="dz-rehber" href="inceleme/" target="_blank" rel="noopener">İnceleme rehberini aç</a><button type="button" class="dz-sil-hepsi" data-dz="temizle">Tüm düzeltmeleri sil</button></div>`;
  document.body.appendChild(kutu);
  const $ = (s) => kutu.querySelector(s);

  function rozet() { const v = oku(), n = v.d.length + Object.values(v.n).filter(Boolean).length; $("#dz-say").textContent = n ? n : ""; }
  function liste() {
    const v = oku(), r = rota();
    $("#dz-not").value = v.n[r] || "";
    const L = v.d.slice().reverse();
    $("#dz-liste").innerHTML = L.length ? `<b>${v.d.length} düzeltme</b><ol>${L.map((x) => `<li${x.r === r ? ' class="bu"' : ""}><a href="${esc(x.r)}">${esc(x.b || x.r)}</a><del>${esc(x.eski)}</del><ins>${esc(x.yeni)}</ins><button type="button" data-dz-sil="${esc(x.r + "|" + x.y)}" aria-label="Bu düzeltmeyi geri al">geri al</button></li>`).join("")}</ol>` : `<p class="dz-yardim">Henüz düzeltme yok.</p>`;
  }
  function rapor() {
    const v = oku(), s = ["EĞİTMEN MASASI · DÜZELTME LİSTESİ", new Date().toLocaleString("tr-TR"), ""];
    const R = [...new Set([...v.d.map((x) => x.r), ...Object.keys(v.n).filter((k) => v.n[k])])];
    R.forEach((r) => { const D = v.d.filter((x) => x.r === r); s.push("■ " + ((D[0] && D[0].b) || r) + "  (" + r + ")"); if (v.n[r]) s.push("  NOT: " + v.n[r]); D.forEach((x, i) => s.push(`  ${i + 1}) ESKİ: ${x.eski}`, `     YENİ: ${x.yeni}`)); s.push(""); });
    if (!R.length) s.push("(düzeltme yok)");
    return s.join("\n");
  }
  function ac(d) {
    acik = d; document.body.classList.toggle("dz-kip", d); $("#dz-panel").hidden = !d; $("#dz-ac").classList.toggle("acik", d);
    if (d) liste(); else { const y = SAHNE().querySelector("[contenteditable]"); if (y) kaydet(y); }
  }

  kutu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-dz],[data-dz-sil]"); if (e.target.closest("#dz-ac")) return ac(!acik); if (!b) return;
    const k = b.dataset.dz, v = oku();
    if (b.dataset.dzSil) { const [r, y] = b.dataset.dzSil.split("|"); v.d = v.d.filter((x) => !(x.r === r && x.y === y)); yaz(v); if (r === rota()) { const el = bul(y); if (el && el.dataset.dzOrj) { el.innerText = el.dataset.dzOrj; el.classList.remove("dz-degisti"); } } liste(); rozet(); return; }
    if (k === "kapat") ac(false);
    if (k === "wa") window.open("https://wa.me/?text=" + encodeURIComponent(rapor()), "_blank", "noopener");
    if (k === "kopya") navigator.clipboard.writeText(rapor()).then(() => { b.textContent = "Kopyalandı ✓"; setTimeout(() => (b.textContent = "Kopyala"), 1800); });
    if (k === "indir") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rapor()], { type: "text/plain;charset=utf-8" })); a.download = "duzeltmeler-" + new Date().toISOString().slice(0, 10) + ".txt"; a.click(); }
    if (k === "temizle") { if (b.dataset.emin) { yaz({ d: [], n: {} }); location.reload(); } else { b.dataset.emin = "1"; b.textContent = "Emin misiniz? Silmek için yeniden tıklayın"; setTimeout(() => { delete b.dataset.emin; b.textContent = "Tüm düzeltmeleri sil"; }, 4000); } }
  });
  $("#dz-not").addEventListener("input", (e) => { const v = oku(); v.n[rota()] = e.target.value.trim(); yaz(v); rozet(); });

  // düzeltme kipindeyken bağlantı/düğme çalışmasın; tıklanan yazı düzenlenebilir olsun
  document.addEventListener("click", (e) => {
    if (!acik || !SAHNE().contains(e.target)) return;
    const el = hedef(e.target); e.preventDefault(); e.stopPropagation();
    if (!el || el.isContentEditable) return;
    const onceki = SAHNE().querySelector("[contenteditable]"); if (onceki) kaydet(onceki);
    if (el.dataset.dzOrj == null) el.dataset.dzOrj = metin(el);
    el.contentEditable = "true"; el.classList.add("dz-yaziyor"); el.focus();
  }, true);
  document.addEventListener("focusout", (e) => { if (e.target.isContentEditable && SAHNE().contains(e.target)) kaydet(e.target); });
  document.addEventListener("keydown", (e) => { if (e.target.isContentEditable && SAHNE().contains(e.target)) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.target.blur(); } if (e.key === "Escape") { e.target.innerText = e.target.dataset.dzOrj; e.target.blur(); } } });
  // düzenlerken içerik değişmesin diye form alanlarının ve klavye kısayollarının önüne geç
  document.addEventListener("keydown", (e) => { if (acik && e.target.isContentEditable) e.stopPropagation(); }, true);

  let zaman; new MutationObserver(() => { if (uyguluyor) return; clearTimeout(zaman); zaman = setTimeout(() => { uygula(); if (acik) liste(); }, 80); }).observe(SAHNE(), { childList: true, subtree: true });
  window.addEventListener("hashchange", () => { if (acik) liste(); });
  uygula();
})();
