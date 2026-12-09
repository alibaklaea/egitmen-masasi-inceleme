// Ürün ayarları. Paketleme betikleri platform alanını değiştirir: "tahta" (akıllı tahta: Pardus .deb / Windows ZIP), "telefon" (Android APK), "web" (deneme).
// Açma kodu platforma özeldir: tahta kodu telefonda, telefon kodu tahtada çalışmaz.
window.URUN = {
  ad: "Akıl Oyunları Eğitmen Masası",
  surum: "0.8.0",
  platform: "web",
  // Satış ve destek iletişimi (satışı yapacak kişi/şirket bilgisi buraya yazılır; boşsa gösterilmez)
  satis: { ad: "", telefon: "", eposta: "", web: "", fiyatNotu: "" },
  // Telefon uygulaması (kağıt-kalem sayfalarının altında "daha fazlası" karekodu). karekod: site klasöründe bir görsel yolu, örn. "img/uygulama-karekod.png"
  uygulama: { ad: "", adres: "", karekod: "" },
  // Demo: planın ilk N haftası açık; kâğıtlarda DEMO filigranı; en çok 1 sınıf ve 1 eklenen oyun
  demo: { hafta: 2, sinif: 1, ekOyun: 1, bankaKagit: 1, dokunKonu: 2 },
};
