// İNCELEME SÜRÜMÜ: satış lisansı yok, gizli anahtar içermez; bütün bölümler açık.
(function (G) {
  "use strict";
  const URUN = G.URUN || { platform: "web" };
  G.LISANS = { tam: () => true, cihazKodu: () => "INCELEME", kodGir: () => true, dogruKod: () => "INCELEME", sha256: () => "", harfle: () => "", temiz: (k) => String(k || ""),
    demo: () => false, DEMO: Object.assign({ hafta: 2, sinif: 1, ekOyun: 1 }, URUN.demo || {}) };
})(window);
