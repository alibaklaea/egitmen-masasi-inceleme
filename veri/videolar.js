// Videolar sayfası (#videolar). TAZOF: Türkiye Akıl ve Zeka Oyunları Federasyonu YouTube kanalı (@Tumakiloyunlari) — yalnız gömülü oynatılır, indirilmez.
// ANIMASYON: bizim animasyon serimiz (YouTube kimliği ya da site içi mp4 yolu). oyun: katalog id (oyun sayfasında da görünür).
window.VIDEOLAR = {
  kanal: "https://www.youtube.com/@Tumakiloyunlari",
  bolumler: [
    { id: "kural", ad: "Turnuva oyunlarının kural videoları", aciklama: "TAZOF'un resmî kural anlatımları. Küre ve Pentago'nun kural videosu kanalda henüz yok.", liste: [
      { yt: "i5m_xj_DO9A", ad: "Mangala oyunu kuralları", oyun: "mangala" },
      { yt: "7jccWvh1HSY", ad: "Equilibrio oyunu kuralları", oyun: "equilibrio" },
      { yt: "_ofAf_-smkY", ad: "Motif oyunu kuralları", oyun: "motif" },
      { yt: "TFuiw45BlZs", ad: "Kulami oyunu kuralları", oyun: "kulami" },
      { yt: "lRG16STcmf4", ad: "Abluka oyunu kuralları", oyun: "abluka" },
      { yt: "C5_ThlzQC2c", ad: "Reversi oyunu kuralları", oyun: "reversi" },
    ] },
    { id: "turkiye", ad: "Türkiye Akıl ve Zeka Oyunları Turnuvaları", aciklama: "Öğrencilere turnuva ortamını tanıtmak için.", liste: [
      { yt: "yfCxx9NpU7c", ad: "8. Türkiye Finali · Konya" }, { yt: "iePyTyX-qQw", ad: "7. Türkiye Turnuvası · Kars" },
      { yt: "DLAquskZx9o", ad: "6. Türkiye Turnuvası · Rize" }, { yt: "P0jM8e2zkng", ad: "5. Türkiye Turnuvası · Kayseri" },
      { yt: "1Sey9lr0J84", ad: "4. Türkiye Turnuvası · Diyarbakır" }, { yt: "pKyhiz7aV-k", ad: "2. Türkiye Turnuvası · Bursa" },
      { yt: "nho8tyUvcwA", ad: "1. Türkiye Turnuvası · Bilecik" },
    ] },
    { id: "diger", ad: "Kulüpler ve Öğretmenler Günü turnuvaları", aciklama: "", liste: [
      { yt: "hbMhhM0fsYQ", ad: "5. TAZOF Kulüpler Turnuvası · Nevşehir" }, { yt: "OqAKtA_pzGk", ad: "4. Kulüpler Turnuvası · Amasya 2025" },
      { yt: "664bW9tu1ks", ad: "3. Kulüpler Turnuvası Türkiye Finali" }, { yt: "6S1a36MeEck", ad: "4. Öğretmenler Günü Akıl Oyunları Turnuvası" },
      { yt: "on6697_2Wbw", ad: "3. Öğretmenler Günü Akıl Oyunları Turnuvası · Mersin" },
    ] },
  ],
  // bizim animasyon serimiz (kure-ajan-animasyon, 540 px sıkıştırılmış kopyalar video/seri/). YENİ = Eğitmen Masası için bu sürümde yapılanlar.
  animasyon: [
    { mp4: "video/seri/abluka-1-kurulum.mp4", kapak: "video/seri/abluka-1-kurulum.jpg", oyun: "abluka", ad: "Abluka kural 1/5 · Kurulum" },
    { mp4: "video/seri/abluka-2-hamle.mp4", kapak: "video/seri/abluka-2-hamle.jpg", oyun: "abluka", ad: "Abluka kural 2/5 · Hamle nasıl yapılır?" },
    { mp4: "video/seri/abluka-3-yasaklar.mp4", kapak: "video/seri/abluka-3-yasaklar.jpg", oyun: "abluka", ad: "Abluka kural 3/5 · Yasak hamleler" },
    { mp4: "video/seri/abluka-4-kim-kazanir.mp4", kapak: "video/seri/abluka-4-kim-kazanir.jpg", oyun: "abluka", ad: "Abluka kural 4/5 · Kim kazanır?" },
    { mp4: "video/seri/abluka-5-turnuva.mp4", kapak: "video/seri/abluka-5-turnuva.jpg", oyun: "abluka", ad: "Abluka kural 5/5 · Turnuva kuralları" },
    { mp4: "video/seri/kure-ajan-tas-dikey.mp4", kapak: "video/seri/kure-ajan-tas-dikey.jpg", oyun: "kure", ad: "Küre · Yeni kural: ajan taş" },
    { mp4: "video/seri/kure-yeni-kural-coklu-yakalama.mp4", kapak: "video/seri/kure-yeni-kural-coklu-yakalama.jpg", oyun: "kure", ad: "Küre · Yeni kural: birden fazla taş alınır" },
    { mp4: "video/seri/kure-k3.mp4", kapak: "video/seri/kure-k3.jpg", oyun: "kure", ad: "Küre kural #3 · Taşlar nasıl hareket eder?" },
    { mp4: "video/seri/kure-k4.mp4", kapak: "video/seri/kure-k4.jpg", oyun: "kure", ad: "Küre kural #4 · Dörtlü yasağı" },
    { mp4: "video/seri/kure-k5.mp4", kapak: "video/seri/kure-k5.jpg", oyun: "kure", ad: "Küre kural #5 · Arada kalan kimin?" },
    { mp4: "video/seri/kure-k6.mp4", kapak: "video/seri/kure-k6.jpg", oyun: "kure", ad: "Küre kural #6 · Kazanma ve turnuva" },
    { mp4: "video/seri/mangala-1-tani.mp4", kapak: "video/seri/mangala-1-tani.jpg", oyun: "mangala", ad: "Mangala kural 1/5 · Oyunu tanı" },
    { mp4: "video/seri/mangala-2-ilk-tas.mp4", kapak: "video/seri/mangala-2-ilk-tas.jpg", oyun: "mangala", ad: "Mangala kural 2/5 · İlk taş nereye gider?" },
    { mp4: "video/seri/mangala-3-cift.mp4", kapak: "video/seri/mangala-3-cift.jpg", oyun: "mangala", ad: "Mangala kural 3/5 · Çift yaparsan alırsın" },
    { mp4: "video/seri/mangala-4-bos-kuyu.mp4", kapak: "video/seri/mangala-4-bos-kuyu.jpg", oyun: "mangala", ad: "Mangala kural 4/5 · Boş kuyu fırsatı" },
    { mp4: "video/seri/mangala-5-turnuva.mp4", kapak: "video/seri/mangala-5-turnuva.jpg", oyun: "mangala", ad: "Mangala kural 5/5 · Turnuva kuralları" },
    { mp4: "video/seri/pentago-1-iki-yone-cevirme.mp4", kapak: "video/seri/pentago-1-iki-yone-cevirme.jpg", oyun: "pentago", ad: "Pentago kural değişikliği 1/3 · Asi bilye: iki yöne çevirme" },
    { mp4: "video/seri/pentago-2-bes-olunca.mp4", kapak: "video/seri/pentago-2-bes-olunca.jpg", oyun: "pentago", ad: "Pentago kural değişikliği 2/3 · Bitiş çizgisi: beş olunca" },
    { mp4: "video/seri/pentago-3-berabere.mp4", kapak: "video/seri/pentago-3-berabere.jpg", oyun: "pentago", ad: "Pentago kural değişikliği 3/3 · Foto finiş: berabere" },
    { mp4: "video/seri/pentago-taktik-1.mp4", kapak: "video/seri/pentago-taktik-1.jpg", oyun: "pentago", ad: "Pentago taktik 1/7 · Koyarak bitirme" },
    { mp4: "video/seri/pentago-taktik-2.mp4", kapak: "video/seri/pentago-taktik-2.jpg", oyun: "pentago", ad: "Pentago taktik 2/7 · Aynı tablada koy-çevir" },
    { mp4: "video/seri/pentago-taktik-3.mp4", kapak: "video/seri/pentago-taktik-3.jpg", oyun: "pentago", ad: "Pentago taktik 3/7 · Hazır beşli" },
    { mp4: "video/seri/pentago-taktik-4.mp4", kapak: "video/seri/pentago-taktik-4.jpg", oyun: "pentago", ad: "Pentago taktik 4/7 · Dönen üçlü" },
    { mp4: "video/seri/pentago-taktik-5.mp4", kapak: "video/seri/pentago-taktik-5.jpg", oyun: "pentago", ad: "Pentago taktik 5/7 · Geri çevirme yasası" },
    { mp4: "video/seri/pentago-taktik-6.mp4", kapak: "video/seri/pentago-taktik-6.jpg", oyun: "pentago", ad: "Pentago taktik 6/7 · Kendine gol" },
    { mp4: "video/seri/pentago-taktik-7.mp4", kapak: "video/seri/pentago-taktik-7.jpg", oyun: "pentago", ad: "Pentago taktik 7/7 · Açık dörtlü" },
    { mp4: "video/seri/equilibrio-1-tanis.mp4", kapak: "video/seri/equilibrio-1-tanis.jpg", oyun: "equilibrio", ad: "Equilibrio kural 1/5 · Ekiple tanış" },
    { mp4: "video/seri/equilibrio-2-kitapcik.mp4", kapak: "video/seri/equilibrio-2-kitapcik.jpg", oyun: "equilibrio", ad: "Equilibrio kural 2/5 · Kitapçık açılmadan başlanmaz" },
    { mp4: "video/seri/equilibrio-3-aciklik.mp4", kapak: "video/seri/equilibrio-3-aciklik.jpg", oyun: "equilibrio", ad: "Equilibrio kural 3/5 · Açıklık kalmalı, birleştirme yok" },
    { mp4: "video/seri/equilibrio-4-bitirdim.mp4", kapak: "video/seri/equilibrio-4-bitirdim.jpg", oyun: "equilibrio", ad: "Equilibrio kural 4/5 · \"Bitirdim!\" demeden önce" },
    { mp4: "video/seri/equilibrio-5-tur-puan-sure.mp4", kapak: "video/seri/equilibrio-5-tur-puan-sure.jpg", oyun: "equilibrio", ad: "Equilibrio kural 5/5 · Tur, puan ve süre" },
    { mp4: "video/seri/motif-1-parcalari-tani.mp4", kapak: "video/seri/motif-1-parcalari-tani.jpg", oyun: "motif", ad: "Motif kural 1/5 · Parçaları tanı" },
    { mp4: "video/seri/motif-2-kart-ortaya.mp4", kapak: "video/seri/motif-2-kart-ortaya.jpg", oyun: "motif", ad: "Motif kural 2/5 · Kart ortaya konunca" },
    { mp4: "video/seri/motif-3-birebir-eslesme.mp4", kapak: "video/seri/motif-3-birebir-eslesme.jpg", oyun: "motif", ad: "Motif kural 3/5 · Birebir eşleşme" },
    { mp4: "video/seri/motif-4-bitirdim-puan.mp4", kapak: "video/seri/motif-4-bitirdim-puan.jpg", oyun: "motif", ad: "Motif kural 4/5 · \"Bitirdim!\" ve puan" },
    { mp4: "video/seri/motif-5-sure-beraberlik.mp4", kapak: "video/seri/motif-5-sure-beraberlik.jpg", oyun: "motif", ad: "Motif kural 5/5 · Süre ve beraberlik" },
    { mp4: "video/seri/kulami-kural-1.mp4", kapak: "video/seri/kulami-kural-1.jpg", oyun: "kulami", ad: "Kulami kural 1/5 · Kulami tahtası" },
    { mp4: "video/seri/kulami-kural-2.mp4", kapak: "video/seri/kulami-kural-2.jpg", oyun: "kulami", ad: "Kulami kural 2/5 · Pullu levhaya bilye konmaz" },
    { mp4: "video/seri/kulami-kural-3.mp4", kapak: "video/seri/kulami-kural-3.jpg", oyun: "kulami", ad: "Kulami kural 3/5 · Rakibin hizasına koy" },
    { mp4: "video/seri/kulami-kural-4.mp4", kapak: "video/seri/kulami-kural-4.jpg", oyun: "kulami", ad: "Kulami kural 4/5 · Oyun ne zaman biter?" },
    { mp4: "video/seri/kulami-kural-5.mp4", kapak: "video/seri/kulami-kural-5.jpg", oyun: "kulami", ad: "Kulami kural 5/5 · Puanlar nasıl sayılır?" },
  ],
  // Eğitmen Masası taktik serisi: her turnuva taktiğine bir video (anahtar = taktikler.js birim id). Üretim: kure-ajan-animasyon/src/TaktikVideo.tsx, out/taktik_isle.sh
  taktik: {
   "kure-t1": {
    "mp4": "video/seri/taktik-kure-t1.mp4",
    "kapak": "video/seri/taktik-kure-t1.jpg",
    "oyun": "kure",
    "ad": "Küre taktik 1/6 · Sıkıştır ve al"
   },
   "kure-t2": {
    "mp4": "video/seri/taktik-kure-t2.mp4",
    "kapak": "video/seri/taktik-kure-t2.jpg",
    "oyun": "kure",
    "ad": "Küre taktik 2/6 · Çoklu yakalama"
   },
   "kure-t3": {
    "mp4": "video/seri/taktik-kure-t3.mp4",
    "kapak": "video/seri/taktik-kure-t3.jpg",
    "oyun": "kure",
    "ad": "Küre taktik 3/6 · Araya gir, güvende kal"
   },
   "kure-t4": {
    "mp4": "video/seri/taktik-kure-t4.mp4",
    "kapak": "video/seri/taktik-kure-t4.jpg",
    "oyun": "kure",
    "ad": "Küre taktik 4/6 · Çatal: iki tehdit birden"
   },
   "kure-t5": {
    "mp4": "video/seri/taktik-kure-t5.mp4",
    "kapak": "video/seri/taktik-kure-t5.jpg",
    "oyun": "kure",
    "ad": "Küre taktik 5/6 · Dörtlü yasağını silaha çevir"
   },
   "kure-t6": {
    "mp4": "video/seri/taktik-kure-t6.mp4",
    "kapak": "video/seri/taktik-kure-t6.jpg",
    "oyun": "kure",
    "ad": "Küre taktik 6/6 · Ajan taşın gücü"
   },
   "mangala-t1": {
    "mp4": "video/seri/taktik-mangala-t1.mp4",
    "kapak": "video/seri/taktik-mangala-t1.jpg",
    "oyun": "mangala",
    "ad": "Mangala taktik 1/6 · Çift avcısı"
   },
   "mangala-t2": {
    "mp4": "video/seri/taktik-mangala-t2.mp4",
    "kapak": "video/seri/taktik-mangala-t2.jpg",
    "oyun": "mangala",
    "ad": "Mangala taktik 2/6 · Boş kuyu tuzağı"
   },
   "mangala-t3": {
    "mp4": "video/seri/taktik-mangala-t3.mp4",
    "kapak": "video/seri/taktik-mangala-t3.jpg",
    "oyun": "mangala",
    "ad": "Mangala taktik 3/6 · Zincir kur: önce tekrar, sonra yakala"
   },
   "mangala-t4": {
    "mp4": "video/seri/taktik-mangala-t4.mp4",
    "kapak": "video/seri/taktik-mangala-t4.jpg",
    "oyun": "mangala",
    "ad": "Mangala taktik 4/6 · Tehlikeyi gör"
   },
   "mangala-t5": {
    "mp4": "video/seri/taktik-mangala-t5.mp4",
    "kapak": "video/seri/taktik-mangala-t5.jpg",
    "oyun": "mangala",
    "ad": "Mangala taktik 5/6 · Al ama açık verme"
   },
   "mangala-t6": {
    "mp4": "video/seri/taktik-mangala-t6.mp4",
    "kapak": "video/seri/taktik-mangala-t6.jpg",
    "oyun": "mangala",
    "ad": "Mangala taktik 6/6 · Oyun sonu hesabı"
   },
   "pentago-t1": {
    "mp4": "video/seri/taktik-pentago-t1.mp4",
    "kapak": "video/seri/taktik-pentago-t1.jpg",
    "oyun": "pentago",
    "ad": "Pentago taktik 1/6 · Merkez çukurlar: çevrilmeyen güç"
   },
   "pentago-t2": {
    "mp4": "video/seri/taktik-pentago-t2.mp4",
    "kapak": "video/seri/taktik-pentago-t2.jpg",
    "oyun": "pentago",
    "ad": "Pentago taktik 2/6 · Çevirerek kazan"
   },
   "pentago-t3": {
    "mp4": "video/seri/taktik-pentago-t3.mp4",
    "kapak": "video/seri/taktik-pentago-t3.jpg",
    "oyun": "pentago",
    "ad": "Pentago taktik 3/6 · Beraberlik ve rakibe beşli verme tuzağı"
   },
   "pentago-t4": {
    "mp4": "video/seri/taktik-pentago-t4.mp4",
    "kapak": "video/seri/taktik-pentago-t4.jpg",
    "oyun": "pentago",
    "ad": "Pentago taktik 4/6 · Şampiyon hamlesi: tek hamlede kazan"
   },
   "pentago-t5": {
    "mp4": "video/seri/taktik-pentago-t5.mp4",
    "kapak": "video/seri/taktik-pentago-t5.jpg",
    "oyun": "pentago",
    "ad": "Pentago taktik 5/6 · Tehlikeyi durdur"
   },
   "pentago-t6": {
    "mp4": "video/seri/taktik-pentago-t6.mp4",
    "kapak": "video/seri/taktik-pentago-t6.jpg",
    "oyun": "pentago",
    "ad": "Pentago taktik 6/6 · Çift tehdit: iki hamlede kazan"
   },
   "equilibrio-t1": {
    "mp4": "video/seri/taktik-equilibrio-t1.mp4",
    "kapak": "video/seri/taktik-equilibrio-t1.jpg",
    "oyun": "equilibrio",
    "ad": "Equilibrio taktik 1/3 · Yapıyı oku: alttan üste"
   },
   "equilibrio-t2": {
    "mp4": "video/seri/taktik-equilibrio-t2.mp4",
    "kapak": "video/seri/taktik-equilibrio-t2.jpg",
    "oyun": "equilibrio",
    "ad": "Equilibrio taktik 2/3 · Denge ve kurma sırası"
   },
   "equilibrio-t3": {
    "mp4": "video/seri/taktik-equilibrio-t3.mp4",
    "kapak": "video/seri/taktik-equilibrio-t3.jpg",
    "oyun": "equilibrio",
    "ad": "Equilibrio taktik 3/3 · Turnuva puanı ve hız"
   },
   "motif-t1": {
    "mp4": "video/seri/taktik-motif-t1.mp4",
    "kapak": "video/seri/taktik-motif-t1.jpg",
    "oyun": "motif",
    "ad": "Motif taktik 1/4 · Kartı parçalara böl: önce büyük parçalar"
   },
   "motif-t2": {
    "mp4": "video/seri/taktik-motif-t2.mp4",
    "kapak": "video/seri/taktik-motif-t2.jpg",
    "oyun": "motif",
    "ad": "Motif taktik 2/4 · Duruş açısı ve kontrol: hakem gözüyle"
   },
   "motif-t4": {
    "mp4": "video/seri/taktik-motif-t4.mp4",
    "kapak": "video/seri/taktik-motif-t4.jpg",
    "oyun": "motif",
    "ad": "Motif taktik 3/4 · Görünmeyenin arkasını gör"
   },
   "motif-t3": {
    "mp4": "video/seri/taktik-motif-t3.mp4",
    "kapak": "video/seri/taktik-motif-t3.jpg",
    "oyun": "motif",
    "ad": "Motif taktik 4/4 · Hızlı başlangıç: parçaları türlerine göre diz"
   },
   "kulami-t0": {
    "mp4": "video/seri/taktik-kulami-t0.mp4",
    "kapak": "video/seri/taktik-kulami-t0.jpg",
    "oyun": "kulami",
    "ad": "Kulami taktik 1/5 · Açılış: rakibe 6'lığın kapısını açma"
   },
   "kulami-t1": {
    "mp4": "video/seri/taktik-kulami-t1.mp4",
    "kapak": "video/seri/taktik-kulami-t1.jpg",
    "oyun": "kulami",
    "ad": "Kulami taktik 2/5 · Bonusları unutma: bilyelerini bağla"
   },
   "kulami-t2": {
    "mp4": "video/seri/taktik-kulami-t2.mp4",
    "kapak": "video/seri/taktik-kulami-t2.jpg",
    "oyun": "kulami",
    "ad": "Kulami taktik 3/5 · Çoğunluğu kap, eşitle"
   },
   "kulami-t3": {
    "mp4": "video/seri/taktik-kulami-t3.mp4",
    "kapak": "video/seri/taktik-kulami-t3.jpg",
    "oyun": "kulami",
    "ad": "Kulami taktik 4/5 · Rakibi yönlendir, ama önce puan"
   },
   "kulami-t4": {
    "mp4": "video/seri/taktik-kulami-t4.mp4",
    "kapak": "video/seri/taktik-kulami-t4.jpg",
    "oyun": "kulami",
    "ad": "Kulami taktik 5/5 · Oyun sonu: kilitle ya da uzat"
   },
   "abluka-t1": {
    "mp4": "video/seri/taktik-abluka-t1.mp4",
    "kapak": "video/seri/taktik-abluka-t1.jpg",
    "oyun": "abluka",
    "ad": "Abluka taktik 1/4 · Tek hamlede abluka: say ve kapat"
   },
   "abluka-t2": {
    "mp4": "video/seri/taktik-abluka-t2.mp4",
    "kapak": "video/seri/taktik-abluka-t2.jpg",
    "oyun": "abluka",
    "ad": "Abluka taktik 2/4 · Tuzağa düşme: köşe ve kenar"
   },
   "abluka-t3": {
    "mp4": "video/seri/taktik-abluka-t3.mp4",
    "kapak": "video/seri/taktik-abluka-t3.jpg",
    "oyun": "abluka",
    "ad": "Abluka taktik 3/4 · İki hamlede abluka"
   },
   "abluka-t4": {
    "mp4": "video/seri/taktik-abluka-t4.mp4",
    "kapak": "video/seri/taktik-abluka-t4.jpg",
    "oyun": "abluka",
    "ad": "Abluka taktik 4/4 · Engel nereye? Rakibin yanına, senin yanına değil"
   }
  },
};
// Bizim kanallarımız (31.12.2026 tarandı): YouTube kısa videoları uygulamada bağlantı olarak açılır
window.VIDEOLAR.kanalimiz = {"youtube": "https://www.youtube.com/@akilvezekaoyunlarisinifi", "instagram": "https://www.instagram.com/akilvezekaoyunlari.06/", "kisa": [["Dfa-iVispUc", "motif", "Motif Kart 51-55 Çözümleri"], ["2OK12bDEWLI", "motif", "Motif Kart 46-50 Çözümleri"], ["-1oe0aMfRV4", "motif", "Motif Kart 41-45 Çözümleri"], ["VHm9juUkoxs", "motif", "Motif Kart 36-40 Çözümleri"], ["bHgCLmFy9GI", "motif", "Motif Kart 31-35 Çözümleri"], ["R_rIJr61_og", "motif", "Motif Kart 26-30 Çözümleri"], ["0d-4pqCKVyw", "motif", "Motif Kart 21-25 Çözümleri"], ["k5F8iWbogaM", "motif", "Motif Kart 16-20 Çözümleri"], ["OillZPA5iCI", "motif", "Motif Kart 11-15 Çözümleri"], ["LW9m0MIvMZo", "motif", "Motif Nasıl Oynanır?"], ["AEQPoKQvKyc", "mangala", "Mangala Bulmacası 1: En Çok Taşı Kazan"], ["8SKdpf4b9PU", "mangala", "Mangala Nasıl Oynanır?"], ["LNXs6aR35hA", "kure", "Küre Bulmacası 6: Tuzağa Düşme! (Zor)"], ["zOK28asGiC8", "kure", "Küre Bulmacası 3: Tuzağa Düşme! (Zor)"], ["YX12YfoJ3eA", "kure", "Küre Bulmacası 1: En Çok Taşı Al"], ["TRY24j6gFEc", "kure", "Küre Bulmacası 2: En İyi Hamle (Zor)"], ["Mkcg6KdBwV4", "kure", "Küre Bulmacası 5: En İyi Hamle (Zor)"], ["ECf5xjiTUmQ", "kure", "Küre Bulmacası 4: En İyi Hamle (Orta)"], ["ll6aRnbVvcI", "kure", "Küre'de Kazandıran 5 Taktik"], ["0C6OvmBVqug", "kure", "Küre Nasıl Oynanır?"], ["h_41g8wYXEo", "abluka", "Abluka Bulmacası 1: 2 Hamlede Abluka (Orta)"], ["O-fkXP84kms", "abluka", "Abluka Bulmacası 2: 2 Hamlede Abluka (Orta)"], ["FWq9hdnQ6Wc", "abluka", "Abluka Bulmacası 3: 2 Hamlede Abluka (Zor)"], ["pA2OeJ2JY8o", "abluka", "Abluka Bulmacası 5: 2 Hamlede Abluka (Zor)"], ["s_hx46VxdBU", "abluka", "Abluka Bulmacası 4: 2 Hamlede Abluka (Zor)"], ["6MDrwvZZjx8", "pentago", "Pentago Nasıl Oynanır?"], ["qBUgs0q1oIc", "pentago", "Pentago Bulmacası 2: 2 Hamlede Kazan (Zor)"], ["bZdNH2RdyE0", "pentago", "Pentago Bulmacası 4: Tuzağa Düşme! (Zor)"], ["KLAf6G84Qz8", "pentago", "Pentago Taktiği: Çift Tehdit ile Kazan"], ["E8P4Y3ZaxsI", "pentago", "Pentago Bulmacası 1: Tek Hamlede Kazan"], ["8yFiFRUeQzg", "pentago", "Pentago Bulmacası 5: 2 Hamlede Kazan (Zor)"], ["Poy7eQ8qqm0", "pentago", "Pentago Bulmacası 3: 2 Hamlede Kazan (Zor)"]]};
// Kural dersi animasyonları (31.12.2026): taktik serisiyle aynı hat, başlık "KURAL DERSİ"
Object.assign(window.VIDEOLAR.taktik, {
 "kure-u1": {
  "mp4": "video/seri/taktik-kure-u1.mp4",
  "kapak": "video/seri/taktik-kure-u1.jpg",
  "oyun": "kure",
  "ad": "Küre kural 1/2 · Küre ile tanışma: diziliş ve ajan taş"
 },
 "kure-u2": {
  "mp4": "video/seri/taktik-kure-u2.mp4",
  "kapak": "video/seri/taktik-kure-u2.jpg",
  "oyun": "kure",
  "ad": "Küre kural 2/2 · Taşların hareketi ve dörtlü yasağı"
 },
 "mangala-u1": {
  "mp4": "video/seri/taktik-mangala-u1.mp4",
  "kapak": "video/seri/taktik-mangala-u1.jpg",
  "oyun": "mangala",
  "ad": "Mangala kural 1/2 · Mangala ile tanışma: kuyular, hazine, dağıtma"
 },
 "mangala-u2": {
  "mp4": "video/seri/taktik-mangala-u2.mp4",
  "kapak": "video/seri/taktik-mangala-u2.jpg",
  "oyun": "mangala",
  "ad": "Mangala kural 2/2 · Tekrar oyna, çift al, boş kuyu"
 },
 "pentago-u1": {
  "mp4": "video/seri/taktik-pentago-u1.mp4",
  "kapak": "video/seri/taktik-pentago-u1.jpg",
  "oyun": "pentago",
  "ad": "Pentago kural 1/2 · Pentago ile tanışma: tablalar, çukurlar, çevirme"
 },
 "pentago-u2": {
  "mp4": "video/seri/taktik-pentago-u2.mp4",
  "kapak": "video/seri/taktik-pentago-u2.jpg",
  "oyun": "pentago",
  "ad": "Pentago kural 2/2 · Beşli, tek bilye, oyun sonu"
 },
 "equilibrio-u1": {
  "mp4": "video/seri/taktik-equilibrio-u1.mp4",
  "kapak": "video/seri/taktik-equilibrio-u1.jpg",
  "oyun": "equilibrio",
  "ad": "Equilibrio kural 1/2 · Equilibrio ile tanışma: 18 parça"
 },
 "equilibrio-u2": {
  "mp4": "video/seri/taktik-equilibrio-u2.mp4",
  "kapak": "video/seri/taktik-equilibrio-u2.jpg",
  "oyun": "equilibrio",
  "ad": "Equilibrio kural 2/2 · Parçaları say, kutuyu kontrol et"
 },
 "motif-u1": {
  "mp4": "video/seri/taktik-motif-u1.mp4",
  "kapak": "video/seri/taktik-motif-u1.jpg",
  "oyun": "motif",
  "ad": "Motif kural 1/2 · Motif ile tanışma: 16 parça ve kart"
 },
 "motif-u2": {
  "mp4": "video/seri/taktik-motif-u2.mp4",
  "kapak": "video/seri/taktik-motif-u2.jpg",
  "oyun": "motif",
  "ad": "Motif kural 2/2 · Kartı okumak ve turnuva kuralları"
 },
 "kulami-u1": {
  "mp4": "video/seri/taktik-kulami-u1.mp4",
  "kapak": "video/seri/taktik-kulami-u1.jpg",
  "oyun": "kulami",
  "ad": "Kulami kural 1/2 · Kulami ile tanışma: tablalar, hiza ve şapka"
 },
 "kulami-u2": {
  "mp4": "video/seri/taktik-kulami-u2.mp4",
  "kapak": "video/seri/taktik-kulami-u2.jpg",
  "oyun": "kulami",
  "ad": "Kulami kural 2/2 · TAZOF puanlaması: tabla + sıra + alan"
 },
 "abluka-u1": {
  "mp4": "video/seri/taktik-abluka-u1.mp4",
  "kapak": "video/seri/taktik-abluka-u1.jpg",
  "oyun": "abluka",
  "ad": "Abluka kural 1/2 · Abluka ile tanışma: önce taş, sonra engel"
 },
 "abluka-u2": {
  "mp4": "video/seri/taktik-abluka-u2.mp4",
  "kapak": "video/seri/taktik-abluka-u2.jpg",
  "oyun": "abluka",
  "ad": "Abluka kural 2/2 · Abluka oldu mu?"
 }
});
