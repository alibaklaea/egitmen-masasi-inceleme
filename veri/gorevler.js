// Performans görevi bankası: 7 turnuva oyunu görevi (her zaman) + Zekâ Oyunları Modülü, 6 tema × 2 düzey (yalnız Maarif açıkken).
// Program her tema sonunda bir performans görevi ister; görevler sınıf ortamında yapılacak şekilde yazıldı.
// Her görevde 4 ölçüt, her ölçüt D1/D2/D3 (1-3 puan). Değerler, eğilimler, okuryazarlık ve sosyal-duygusal beceriler puanlanmaz.
// kazanim: görevin kendi kazanımları, Maarif ayarından bağımsız her zaman görünür.
// cikti: programdaki öğrenme çıktısı kodları (metinleri veri/ooezo.js'te); yalnız Maarif programı açıkken görünür.
// Görev metinlerinde program, tema ya da "Düzey I/II" geçmez; bunları sayfa ayara göre yazar.
window.TEMALAR = ["", "Geometrik-Mekanik Oyunlar", "Sözel Oyunlar", "Akıl Yürütme ve İşlem Oyunları", "Strateji Oyunları", "Hafıza Oyunları", "Zekâ Soruları"];
window.GOREVLER = [
  {
    id: "g1-1", tema: 1, duzey: 1, ad: "Kendi şekil bulmacamı tasarlıyorum",
    kazanim: ["Geometrik parçaları tanır ve adlandırır.", "Şekil bulmacasını parçaları döndürüp deneyerek tamamlar.", "Kendi şekil bulmacasını tasarlar ve fark ettiği kuralı anlatır."],
    cikti: ["OOEZO.1.1.2", "OOEZO.1.1.3", "OOEZO.1.1.5"], sure: "2 ders saati", grup: "Bireysel", oyunlar: ["pentomino", "tangramlar", "iq-fit"],
    malzeme: "Pentomino ya da tangram seti, kareli kâğıt, kurşun kalem, boya kalemi",
    amac: "Geometrik parçaları tanıyıp bir bulmacayı çözmek, sonra kendi bulmacanı tasarlayıp arkadaşına çözdürmek.",
    adimlar: [
      "Öğretmenin verdiği şekil kartını pentomino (ya da tangram) parçalarıyla tamamla. Kullandığın parçaların adlarını kâğıda yaz.",
      "4 ya da 5 parçayı yan yana koyarak kendi şeklini oluştur. Şeklin yalnızca dış çizgisini kareli kâğıda çiz; parçaların yerini gösterme.",
      "Kâğıdın arkasına çözümünü çiz ve kâğıdı katla.",
      "Bulmacanı bir arkadaşınla değiş tokuş et. Arkadaşının bulmacasını çöz; nereden başladığını bir cümleyle yaz.",
      "Bulmacaları çözerken fark ettiğin bir kuralı yaz. Örnek: \"Köşeye en az yer kaplayan parça yerleşmeli.\""
    ],
    urun: "Çözülmüş şekil kartı, kendi bulmaca kartın (önde dış çizgi, arkada çözüm) ve fark ettiğin kuralı anlatan iki üç cümle.",
    olcut: [
      { ad: "Şekilleri tanıma", d1: "Parçaların bir kısmını adlandırır, benzer parçaları karıştırır.", d2: "Kullandığı bütün parçaları doğru adlandırır.", d3: "Parçaları adlandırır ve parçaların döndürülmüş ya da yansımış hâllerini de tanır." },
      { ad: "Bulmacayı çözme", d1: "Bulmacayı yardımla ya da çok denemeyle tamamlar.", d2: "Bulmacayı kendi başına, deneyerek tamamlar.", d3: "Bulmacayı plan yaparak çözer; köşe ve dar alanlardan başlar." },
      { ad: "Özgün bulmaca tasarımı", d1: "Tasarladığı şekil çözülemez ya da çizim çözümle uyuşmaz.", d2: "Tasarladığı şekil çözülebilir, çizimi düzgündür.", d3: "Şekil çözülebilir, düzgün çizilmiştir ve arkadaşını düşündürecek bir zorluğu vardır." },
      { ad: "Kural bulma (tümevarım)", d1: "Gözlemini anlatır ama bir kurala bağlayamaz.", d2: "Birkaç örnekten bir kural çıkarır.", d3: "Kural çıkarır ve kuralın başka bulmacalarda da işe yarayıp yaramadığını sınar." }
    ],
    ogretmen: "Şekil kartları için uygulamadaki Pentomino ve IQ Fit kâğıtlarını kullanabilirsiniz. Değiş tokuş sırasında gözlem formunda \"Bulmacayı çözme\" ölçütünü işaretlemek kolaylaşır."
  },
  {
    id: "g1-2", tema: 1, duzey: 2, ad: "Atık malzemeden geometrik-mekanik oyun",
    kazanim: ["Birbirine uyan parçalardan oynanabilir bir oyun tasarlar.", "Oyunun kurallarını açık ve kısa yazar.", "Oyununu dener, gördüğü sorunu düzeltir."],
    cikti: ["OOEZO.2.1.3", "OOEZO.2.1.5", "OOEZO.2.1.6"], sure: "3 ders saati", grup: "3-4 kişilik grup", oyunlar: ["becerikli-yapilar", "legolino", "qbitz"],
    malzeme: "Karton kutu, şişe kapağı, mukavva, makas, yapıştırıcı, cetvel, kalem (hepsi atık ya da evde bulunan malzemeden)",
    amac: "Parçalar arasındaki ilişkileri kullanarak atık malzemeden yeni bir geometrik-mekanik oyun tasarlamak.",
    adimlar: [
      "Grubunuzla tanıdığınız geometrik-mekanik oyunları (pentomino, tangram, Q-bitz, birim küpler) gözden geçirin. Hangi özelliklerini beğendiğinizi yazın.",
      "Oyununuzun parçalarını tasarlayın: kaç parça olacak, hangi şekillerde, birbirine nasıl uyacak? Taslağı kâğıda çizin.",
      "Parçaları atık malzemeden kesip hazırlayın. Parçaların ölçülerini cetvelle kontrol edin.",
      "Oyunun amacını ve kurallarını en fazla beş maddelik bir kural kartına yazın. En az üç zorluk düzeyinde görev kartı hazırlayın.",
      "Oyununuzu başka bir gruba oynatın. Gözlemlediğiniz sorunları yazın ve en az bir düzeltme yapın.",
      "Oyununuzu sınıfa tanıtın: hangi oyundan esinlendiniz, neyi değiştirdiniz, neden?"
    ],
    urun: "Oynanabilir oyun, kural kartı, üç görev kartı ve deneme sonrası yapılan düzeltmeyi anlatan kısa not.",
    olcut: [
      { ad: "Parçalar arası ilişki", d1: "Parçalar birbirine rastgele uyar; tasarımda geometrik bir ilişki yoktur.", d2: "Parçalar ölçülü ve birbirine uyumludur; bir bütün oluştururlar.", d3: "Parçalar özgün bir geometrik ilişkiye (simetri, döndürme, katlama) dayanır ve birçok farklı bütün oluşturur." },
      { ad: "Kuralların açıklığı", d1: "Kurallar eksik ya da karışıktır, oyun anlatılmadan oynanamaz.", d2: "Kurallar anlaşılırdır; başka bir grup kural kartından oynayabilir.", d3: "Kurallar açık ve kısadır; görev kartları kolaydan zora doğru sıralanmıştır." },
      { ad: "Deneme ve düzeltme", d1: "Oyunu denemiş ama sonuca göre bir değişiklik yapmamıştır.", d2: "Denemede çıkan bir sorunu fark edip düzeltmiştir.", d3: "Denemeden birden çok sonuç çıkarmış, düzeltmelerin gerekçesini açıklamıştır." },
      { ad: "Tanıtım ve gerekçe", d1: "Oyunu tanıtır ama tasarım kararlarını açıklayamaz.", d2: "Esinlendiği oyunu ve yaptığı değişikliği açıklar.", d3: "Tasarım kararlarını oyuncunun düşünmesine etkisiyle birlikte açıklar." }
    ],
    ogretmen: "Malzemeyi bir hafta önceden duyurun. Grup içinde görev dağılımını öğrencilere bırakın; iş birliği gözlenir ama puanlanmaz."
  },
  {
    id: "g2-1", tema: 2, duzey: 1, ad: "İpuçlu kelime avı hazırlıyorum",
    kazanim: ["Bir konuya uygun kelimeler üretir.", "Kelimeye götüren ipucu yazar.", "Kelime avını bir yol izleyerek çözer ve yolunu anlatır."],
    cikti: ["OOEZO.1.2.2", "OOEZO.1.2.4", "OOEZO.1.2.5"], sure: "2 ders saati", grup: "Bireysel", oyunlar: ["kk-abc"],
    malzeme: "8×8 kareli boş tablo (çıktı), kurşun kalem, silgi",
    amac: "Bir konuya uygun kelimeler üretip ipuçlu bir kelime avı bulmacası hazırlamak ve arkadaşının bulmacasını çözmek.",
    adimlar: [
      "Bir konu seç (örnek: meyveler, okul eşyaları, zekâ oyunları). Bu konuya uygun 10 kelime yaz.",
      "Kelimeleri 8×8 tabloya yatay, dikey ya da çapraz yerleştir. Boş kalan kutuları rastgele harflerle doldur.",
      "Kelimelerin kendisini değil, her biri için bir ipucu yaz. Örnek: \"Sabahları içilir, portakaldan yapılır.\"",
      "Ayrı bir kâğıda cevap anahtarını hazırla.",
      "Bulmacanı bir arkadaşınla değiş tokuş et ve onunkini çöz. Kelimeleri bulurken hangi yolu izlediğini yaz (örnek: önce ilk harfi aradım)."
    ],
    urun: "Kelime avı tablosu, 10 ipucu, cevap anahtarı ve arkadaşının bulmacasını çözerken izlediğin yolu anlatan iki cümle.",
    olcut: [
      { ad: "Kelime üretme", d1: "10 kelimeden azını bulur ya da bir kısmı konuyla ilgisizdir.", d2: "Konuya uygun 10 kelime üretir, yazımları doğrudur.", d3: "Konuya uygun, birbirinden farklı uzunlukta ve az bilinen kelimeler de üretir." },
      { ad: "İpucu yazma", d1: "İpuçları kelimeyi doğrudan söyler ya da başka kelimelere de uyar.", d2: "İpuçları kelimeye götürür; çoğu tek bir cevaba uyar.", d3: "Bütün ipuçları tek bir cevaba götürür ve düşündürür." },
      { ad: "Bulmacanın kurala uygunluğu", d1: "Bazı kelimeler tabloda bulunamaz ya da yanlış yazılmıştır.", d2: "Bütün kelimeler tabloda doğru yerleştirilmiştir.", d3: "Kelimeler farklı yönlerde ve kesişerek yerleştirilmiş, cevap anahtarı eksiksizdir." },
      { ad: "Çözüm stratejisi", d1: "Arkadaşının bulmacasını rastgele arayarak çözer.", d2: "Bir yol izleyerek çözer ve bu yolu anlatır.", d3: "İpucundan kelimeyi tahmin edip harf aramayı planlar; stratejisini gerekçesiyle anlatır." }
    ],
    ogretmen: "Konu seçimini serbest bırakın. Hazırlanan bulmacalar sonraki haftalarda sınıf köşesinde ya da hızlı bitirenler için kullanılabilir."
  },
  {
    id: "g2-2", tema: 2, duzey: 2, ad: "Dijital sözel oyun tasarımı",
    kazanim: ["Kolaydan zora ilerleyen bir kelime oyunu hazırlar.", "İpucundan çıkarım yapmayı gerektiren sorular yazar.", "Oyununu deneyip sonuca göre değiştirir."],
    cikti: ["OOEZO.2.2.3", "OOEZO.2.2.4", "OOEZO.2.2.5"], sure: "3 ders saati", grup: "İkili", oyunlar: [],
    malzeme: "Bilgisayar ya da tablet (sunu programı veya çevrim içi form aracı); bilgisayar yoksa kâğıt kartlarla prototip",
    amac: "Dijital bir araçla anagram, şifre ya da kelime ağı türünde yeni bir sözel oyun hazırlamak ve oyunu deneyerek kararlarını değerlendirmek.",
    adimlar: [
      "Oyun türünü seçin: anagram (karışık harflerden kelime), şifre çözme ya da kelime ağı. Oyunun amacını bir cümleyle yazın.",
      "Oyunu hazırlayacağınız aracı seçin (sunu programı, form, etkileşimli bulmaca aracı). Neden bu aracı seçtiğinizi yazın.",
      "En az 8 soruluk, kolaydan zora giden bir oyun hazırlayın. Her soruda oyuncuya yardımcı olacak bir ipucu düğmesi ya da notu olsun.",
      "Oyunu iki arkadaşınıza oynatın. Hangi soruda zorlandıklarını ve neden zorlandıklarını not edin.",
      "Denemeye göre en az iki değişiklik yapın. Her değişiklik için \"Şunu fark ettik, şunu değiştirdik, sonuç şöyle oldu\" diye yazın."
    ],
    urun: "Oynanabilir dijital oyun (ya da kâğıt prototip), oyunun kuralları ve deneme sonrası yansıtma notu.",
    olcut: [
      { ad: "Oyun tasarımı", d1: "Oyunun amacı ve kuralları belirsizdir; sorular aynı zorluktadır.", d2: "Amaç ve kurallar açıktır; sorular kolaydan zora sıralanmıştır.", d3: "Oyun özgün bir fikre dayanır; sorular birbirine bağlanarak ilerler." },
      { ad: "Dijital aracı kullanma", d1: "Aracı yardımla kullanır; oyun yer yer çalışmaz.", d2: "Aracı amaca uygun kullanır; oyun baştan sona çalışır.", d3: "Aracın olanaklarını (bağlantı, geri bildirim, ipucu) oyunu güçlendirecek biçimde kullanır." },
      { ad: "Akıl yürütmeye dayalı sorular", d1: "Sorular ezber bilgiyle cevaplanır.", d2: "Soruların çoğu ipucundan çıkarım yapmayı gerektirir.", d3: "Sorular farklı akıl yürütme biçimleri (parçadan bütüne, genelden özele) gerektirir." },
      { ad: "Yansıtma", d1: "Denemeyi anlatır ama karar değiştirmemiştir.", d2: "Denemeden çıkardığı sonuca göre iki değişiklik yapmış ve açıklamıştır.", d3: "Değişikliklerin oyuncuya etkisini değerlendirmiş, gerekirse yeniden denemiştir." }
    ],
    ogretmen: "Bilgisayar olmayan okullarda kâğıt prototip kabul edilir; \"Dijital aracı kullanma\" ölçütünü o zaman prototipin düzenine göre değerlendirin."
  },
  {
    id: "g3-1", tema: 3, duzey: 1, ad: "Bulmaca çözüm günlüğü",
    kazanim: ["Bulmacanın kurallarını doğru uygular.", "Her adımını bir ipucuna dayandırır.", "Çözümünü gerekçesiyle açıklar ve kontrol eder."],
    cikti: ["OOEZO.1.3.2", "OOEZO.1.3.3", "OOEZO.1.3.4"], sure: "2 ders saati", grup: "Bireysel", oyunlar: ["kk-sudoku", "kk-futoshiki", "kk-kendoku"],
    malzeme: "Uygulamadan basılmış bir Sudoku ve bir Futoşiki ya da Kendoku kâğıdı, iki renk kalem",
    amac: "Bulmacaları çözerken her adımı bir ipucuna dayandırmak ve bu adımları yazarak açıklamak.",
    adimlar: [
      "Bulmacanın kurallarını kendi cümlelerinle iki maddede yaz.",
      "Bulmacayı çözmeye başla. Yerleştirdiğin her sayının yanına küçük bir sıra numarası yaz (1, 2, 3...).",
      "İlk beş adımın her biri için \"Buraya ... yazdım çünkü ...\" diye bir cümle yaz.",
      "Takıldığın bir yer olursa ikinci renkle olası sayıları küçük yaz ve elediğin sayıların üzerini çiz.",
      "Bitirince çözümünü kurallara göre kontrol et. İkinci bulmacada farklı bir başlangıç noktası seç ve nedenini yaz."
    ],
    urun: "Sıra numaralı iki çözülmüş bulmaca ve en az beş adımlık gerekçe cümleleri.",
    olcut: [
      { ad: "Kuralları uygulama", d1: "Kuralları yer yer çiğner; aynı satırda tekrar eden sayılar vardır.", d2: "Kuralları doğru uygular.", d3: "Kuralları doğru uygular ve kuralların bulmacada nasıl ipucu oluşturduğunu açıklar." },
      { ad: "İpucundan çıkarım", d1: "Sayıları çoğunlukla deneme-yanılmayla yerleştirir.", d2: "Adımlarının çoğunu bir ipucuna dayandırır.", d3: "Eleme, tek olasılık gibi yöntemleri bilinçli seçer." },
      { ad: "Çözümü açıklama", d1: "Gerekçe cümleleri eksik ya da \"öyle oldu\" düzeyindedir.", d2: "Beş adımı da anlaşılır biçimde gerekçelendirir.", d3: "Gerekçeleri kısa, açık ve matematiksel dille yazar; başlangıç noktası seçimini açıklar." },
      { ad: "Doğruluk ve kontrol", d1: "Bulmacalardan biri yanlış ya da yarım kalmıştır.", d2: "İki bulmacayı da doğru tamamlar.", d3: "İki bulmacayı doğru tamamlar ve kontrol yöntemini anlatır." }
    ],
    ogretmen: "Kâğıtları Etkinlik Kâğıtları sayfasından öğrencilerin düzeyine göre seçin. Gerekçe cümleleri gözlem formundaki \"çözümünü açıklar\" ölçütüyle de örtüşür."
  },
  {
    id: "g3-2", tema: 3, duzey: 2, ad: "Atıktan işlem oyunu",
    kazanim: ["Tek çözümlü işlem görevleri hazırlar.", "Çözüm basamaklarını doğru sırayla yazar.", "Kendi stratejisini başkasının yoluyla karşılaştırır."],
    cikti: ["OOEZO.2.3.2", "OOEZO.2.3.4", "OOEZO.2.3.5"], sure: "3 ders saati", grup: "İkili", oyunlar: ["kk-kendoku", "kk-islem", "kk-kakuro"],
    malzeme: "Yumurta kolisi, şişe kapakları, karton, kalem (atık ya da evde bulunan malzeme)",
    amac: "Atık malzemeden bir akıl yürütme ve işlem oyunu yapmak, oyunun çözüm basamaklarını sıralayıp kendi stratejinizi açıklamak.",
    adimlar: [
      "Bildiğiniz işlem bulmacalarını (Kendoku, İşlem Karesi, Kakuro, Sihirli Piramit) inceleyin. Hangisinden esinleneceğinizi seçin.",
      "Atık malzemeden oyun tahtası ve parçalar yapın. Örnek: yumurta kolisi tahta, kapaklar sayı taşı olur.",
      "Kolay, orta ve zor olmak üzere üç görev kartı hazırlayın. Her görevin tek bir çözümü olduğunu deneyerek kontrol edin.",
      "Her görev için çözüm basamaklarını sırayla yazın: önce hangi kutu, sonra hangisi, neden?",
      "Oyunu başka bir ikiliye oynatın. Onların izlediği yolu sizin yolunuzla karşılaştırın ve kendi stratejinizi bir paragrafta anlatın."
    ],
    urun: "Oyun tahtası ve parçalar, üç görev kartı, her görevin sıralı çözüm basamakları ve strateji paragrafı.",
    olcut: [
      { ad: "Oyunun mantığı", d1: "Görevlerin birden çok çözümü vardır ya da çözülemez.", d2: "Görevlerin tek çözümü vardır; zorluk düzeyleri farklıdır.", d3: "Görevler tek çözümlüdür ve zorluk, gereken akıl yürütme adımı sayısıyla artar." },
      { ad: "Çözüm basamaklarını sıralama", d1: "Basamakları eksik ya da rastgele sıralar.", d2: "Basamakları doğru sırayla ve gerekçesiyle yazar.", d3: "Basamakları sıralar ve hangi basamağın neden önce gelmesi gerektiğini açıklar." },
      { ad: "Kendine özgü strateji", d1: "Stratejisini anlatamaz ya da genel bir ifade kullanır.", d2: "Kendi stratejisini örnekle anlatır.", d3: "Kendi stratejisini başka ikilinin yoluyla karşılaştırır ve hangisinin neden daha etkili olduğunu söyler." },
      { ad: "Malzeme ve uygulanabilirlik", d1: "Oyun parçaları eksik ya da kullanışsızdır.", d2: "Oyun atık malzemeden yapılmış, sınıfta oynanabilir durumdadır.", d3: "Oyun dayanıklı, düzenli ve başka sınıflarda da kullanılabilecek durumdadır." }
    ],
    ogretmen: "Çözüm basamaklarını yazdırmak bu görevin özüdür; oyunun görünüşüne fazla puan vermeyin."
  },
  {
    id: "g4-1", tema: 4, duzey: 1, ad: "Hamle günlüğü",
    kazanim: ["Strateji oyununu kurallarına uygun oynar.", "Önemli hamlelerini bir amaca bağlar.", "Maçtan sonra kendine somut bir öneri çıkarır."],
    cikti: ["OOEZO.1.4.2", "OOEZO.1.4.3", "OOEZO.1.4.4"], sure: "2 ders saati", grup: "İkili maçlar, bireysel değerlendirme", oyunlar: ["mangala", "kure", "reversi", "abluka"],
    malzeme: "Strateji oyunu takımı (Mangala, Küre, Reversi ya da Abluka), hamle günlüğü kâğıdı",
    amac: "Strateji oyununda hamlelerini önceden planlamak, kullandığın stratejiyi yazmak ve maçtan sonra değerlendirmek.",
    adimlar: [
      "Sınıfta öğrendiğin bir strateji oyunuyla arkadaşlarınla üç maç yap.",
      "Her maçta en önemli bulduğun üç hamleni günlüğe yaz: \"Bu hamleyi ... için yaptım.\"",
      "Her maçtan sonra rakibinin en iyi hamlesini yaz ve neden iyi olduğunu açıkla.",
      "Üç maçta kullandığın stratejiyi (örnek: köşeleri tutmak, rakibi sıkıştırmak) adlandır ve hangi maçta işe yaradığını yaz.",
      "Bir sonraki maçta neyi farklı yapacağını tek cümleyle yaz."
    ],
    urun: "Üç maçlık hamle günlüğü, strateji açıklaması ve kendine verdiğin bir öneri.",
    olcut: [
      { ad: "Kurallara uygun oynama", d1: "Bazı hamleleri kural dışıdır; arkadaşının uyarısıyla düzeltir.", d2: "Bütün maçları kurallara uygun oynar.", d3: "Kurallara uygun oynar ve kuralların stratejiye etkisini açıklar." },
      { ad: "Hamle planlama", d1: "Hamlelerini o anki duruma göre yapar; gerekçesi yoktur.", d2: "Önemli hamlelerini bir amaca bağlar.", d3: "Hamlelerini rakibin olası cevabını düşünerek planlar." },
      { ad: "Temel strateji", d1: "Bir strateji adlandıramaz.", d2: "Bir stratejiyi adlandırır ve maçta kullanır.", d3: "Birden çok stratejiyi duruma göre seçer ve karşılaştırır." },
      { ad: "Maç sonrası değerlendirme", d1: "Sonucu yazar ama nedenini açıklamaz.", d2: "Rakibin iyi hamlesini ve kendi hatasını fark eder.", d3: "Maçları karşılaştırarak kendine somut bir öneri çıkarır." }
    ],
    ogretmen: "Maçları Sınıf Turnuvası aracında İsviçre sistemiyle eşleştirebilirsiniz; böylece herkes kendine yakın düzeyde rakiple oynar."
  },
  {
    id: "g4-2", tema: 4, duzey: 2, ad: "Sınıf turnuvası ve strateji raporu",
    kazanim: ["Turnuvada eşleştirmenin ve puanlamanın nasıl yapıldığını açıklar.", "Maçını kaydeder ve dönüm noktasını bulur.", "Kendi stratejisini açılış, orta oyun ve oyun sonu olarak anlatır."],
    cikti: ["OOEZO.2.4.1", "OOEZO.2.4.2", "OOEZO.2.4.5"], sure: "3 ders saati", grup: "Bireysel (turnuva bütün sınıfla)", oyunlar: ["kure", "mangala", "pentago", "kulami"],
    malzeme: "Strateji oyunu takımları, maç kayıt kâğıdı, Sınıf Turnuvası aracı",
    amac: "Bir sınıf turnuvasında oynamak, turnuva kurallarını açıklamak, oyunlarını kaydedip kendi stratejini çözümlemek.",
    adimlar: [
      "Ulusal ya da uluslararası bir zekâ oyunları turnuvasını araştır: hangi oyunlar oynanıyor, eşleştirme nasıl yapılıyor, eşitlik nasıl bozuluyor? Kısaca yaz.",
      "Sınıf turnuvasında en az üç maç oyna. Her maçın sonucunu ve rakibini kayıt kâğıdına yaz.",
      "Bir maçının hamlelerini baştan sona kaydet.",
      "Kaybettiğin ya da berabere kaldığın bir maçı kayıttan incele: maçın döndüğü hamleyi bul ve yerine ne oynanabilirdi, yaz.",
      "Kendi stratejini açılış, orta oyun ve oyun sonu diye üç bölümde anlatan kısa bir rapor yaz."
    ],
    urun: "Turnuva araştırma notu, maç kayıtları, bir maçın çözümlemesi ve strateji raporu.",
    olcut: [
      { ad: "Turnuvayı açıklama", d1: "Turnuvayı genel olarak anlatır; eşleştirme ve eşitlik kurallarını bilmez.", d2: "Eşleştirme sistemini ve puanlamayı doğru açıklar.", d3: "İsviçre sistemi, Buchholz gibi kuralların neden kullanıldığını açıklar ve sınıf turnuvasıyla karşılaştırır." },
      { ad: "Maç kaydı ve çözümleme", d1: "Kayıt eksiktir; maçın dönüm noktasını bulamaz.", d2: "Kayıt tamdır; dönüm noktasını bulur.", d3: "Dönüm noktası için birden çok seçenek önerir ve sonuçlarını karşılaştırır." },
      { ad: "Kendine özgü strateji", d1: "Stratejisi derste öğrenilenin tekrarıdır.", d2: "Öğrendiklerini kendi oyun tarzına uyarlar.", d3: "Rakiplerine göre değiştirdiği özgün bir strateji ortaya koyar." },
      { ad: "İleri düzey taktik", d1: "Maçlarda taktik kullanmaz.", d2: "Maçlarda en az bir taktiği bilinçli kullanır.", d3: "Taktikleri birleştirerek oyunun gidişatını yönlendirir." }
    ],
    ogretmen: "Turnuvayı Sınıf Turnuvası aracıyla yönetin; puan tablosu ve belgeler oradan çıkar. Sportmenlik gözlenir ama puanlanmaz."
  },
  {
    id: "g5-1", tema: 5, duzey: 1, ad: "Hafıza kartlarımı yapıyorum",
    kazanim: ["Hafıza oyununun kurallarını açıkça yazar.", "Açılan kartlardan kalanların yerini tahmin eder.", "İki hatırlama yolunu dener ve karşılaştırır."],
    cikti: ["OOEZO.1.5.1", "OOEZO.1.5.2", "OOEZO.1.5.3"], sure: "2 ders saati", grup: "Bireysel yapım, ikili oyun", oyunlar: ["look-look", "whatzizz"],
    malzeme: "Kartondan kesilmiş 12 kart, boya kalemleri",
    amac: "Bir hafıza oyunu kartı seti hazırlamak, oyunu oynarken kullandığın hatırlama yollarını gözlemleyip anlatmak.",
    adimlar: [
      "6 çift resimli kart hazırla (12 kart). Çiftler birbirine benzesin ama küçük bir farkı olsun; örnek: aynı ağaç, birinde kuş var.",
      "Oyunun kurallarını üç maddede yaz: kartlar nasıl dizilir, sıra nasıl geçer, kim kazanır?",
      "Kartlarınla bir arkadaşınla iki el oyna.",
      "Oynarken kartların yerini nasıl hatırladığını yaz (örnek: köşelerden başladım, kartlara isim verdim, hikâye kurdum).",
      "İkinci elde farklı bir yol dene. Hangisinin daha iyi işlediğini ve neden işlediğini yaz."
    ],
    urun: "12 kartlık hafıza seti, kural kartı ve hatırlama yollarını karşılaştıran kısa not.",
    olcut: [
      { ad: "Kuralları açıklama", d1: "Kurallar eksiktir; oyun anlatılmadan oynanamaz.", d2: "Kuralları açık ve eksiksiz yazar.", d3: "Kuralları açık yazar ve oyunu zorlaştıracak bir ek kural önerir." },
      { ad: "Gözlemden çıkarım", d1: "Açılan kartları hatırlamaya çalışır ama bilgiyi kullanmaz.", d2: "Açılan kartlardan yola çıkarak kalan kartların yerini tahmin eder.", d3: "Rakibin açtığı kartları da izleyip tahminlerini gerekçelendirir." },
      { ad: "Hatırlama stratejisi", d1: "Bir hatırlama yolu tanımlayamaz.", d2: "Bir hatırlama yolunu adlandırır ve kullanır.", d3: "İki yolu deneyip karşılaştırır, sonucunu açıklar." },
      { ad: "Kart setinin uygunluğu", d1: "Kartlar çift oluşturmaz ya da fark görülemez.", d2: "Kartlar doğru çiftler oluşturur, farklar görülebilir.", d3: "Kartlar dikkat gerektiren ince farklar içerir ve düzenli hazırlanmıştır." }
    ],
    ogretmen: "Hazırlanan setler sınıf oyun köşesinde kalabilir. Bir sonraki hafta setleri sınıfta değiştirerek oynatabilirsiniz."
  },
  {
    id: "g5-2", tema: 5, duzey: 2, ad: "Yeni bir hafıza oyunu tasarlıyorum",
    kazanim: ["İpuçları arasında ilişki kurduran bir hafıza oyunu tasarlar.", "Oyuncuların kullandığı ipuçlarını gözlemler.", "Oyununa uygun bir hatırlama stratejisi önerir."],
    cikti: ["OOEZO.2.5.1", "OOEZO.2.5.3", "OOEZO.2.5.5"], sure: "3 ders saati", grup: "İkili", oyunlar: [],
    malzeme: "Karton, kalem, gerekirse küçük nesneler (düğme, kapak)",
    amac: "İpuçları arasında ilişki kurmayı gerektiren yeni bir hafıza oyunu tasarlamak ve kendi hatırlama stratejini geliştirmek.",
    adimlar: [
      "Bildiğiniz hafıza oyunlarını (resim eşleme, saklı nesne bulma, yön bulma) karşılaştırın: hangisi neyi hatırlatıyor?",
      "Hatırlanacak bilgilerin birbirine bağlı olduğu bir oyun tasarlayın. Örnek: kartlarda bir hikâyenin parçaları var, oyuncu sırayı hatırlamalı.",
      "Oyunun malzemesini ve kural kartını hazırlayın. Kolay ve zor olmak üzere iki düzey belirleyin.",
      "Oyunu başka bir ikiliye oynatın ve hangi ipuçlarını kullandıklarını gözlemleyin.",
      "Oyununuzu en iyi oynamak için önerdiğiniz stratejiyi ve bu stratejinin neden işe yaradığını yazın."
    ],
    urun: "Oyun malzemesi, iki düzeyli kural kartı, gözlem notları ve strateji önerisi.",
    olcut: [
      { ad: "İpuçları arası ilişki", d1: "Hatırlanacak bilgiler birbirinden bağımsızdır.", d2: "Bilgiler arasında oyuncunun kullanabileceği bir ilişki vardır.", d3: "İlişki oyunun merkezindedir; oyuncu ilişkiyi kurdukça oyunu daha kolay çözer." },
      { ad: "Kendine özgü strateji", d1: "Strateji önerisi genel ya da eksiktir.", d2: "Oyununa uygun bir strateji önerir ve örnekle anlatır.", d3: "Stratejisini gözlem notlarına dayandırır ve neden işe yaradığını açıklar." },
      { ad: "Özgün tasarım", d1: "Bilinen bir oyunun aynısıdır.", d2: "Bilinen bir oyunu yeni bir kuralla değiştirmiştir.", d3: "Yeni ve oynanabilir bir fikir ortaya koyar; düzeyler anlamlı biçimde farklıdır." },
      { ad: "Deneme ve gözlem", d1: "Oyunu denemiş ama gözlem yazmamıştır.", d2: "Denemede oyuncuların kullandığı ipuçlarını not etmiştir.", d3: "Gözlemlerine göre oyunu düzeltmiş ve değişikliği açıklamıştır." }
    ],
    ogretmen: "Görev, hafıza oyununu ezberden çıkarıp ilişki kurmaya dayandırmayı amaçlar; oyunun görselliğini ikinci planda tutun."
  },
  {
    id: "g6-1", tema: 6, duzey: 1, ad: "Zekâ sorusu dosyam",
    kazanim: ["Soruda verileni ve isteneni ayırt eder.", "Soruya uygun bir strateji seçip uygular.", "Çözümünü adım adım açıklar."],
    cikti: ["OOEZO.1.6.2", "OOEZO.1.6.3", "OOEZO.1.6.4"], sure: "2 ders saati", grup: "Bireysel", oyunlar: [],
    malzeme: "Öğretmenin seçtiği beş zekâ sorusu (kibrit çöpü, yalancı-doğrucu, kurt-kuzu-ot gibi), kâğıt, kalem, gerekirse kibrit çöpü ya da kürdan",
    amac: "Zekâ sorularını çözmek, her soruda kullandığın stratejiyi adlandırmak ve çözümünü adım adım açıklamak.",
    adimlar: [
      "Beş sorunun her birini oku ve soruda verilenleri ve isteneni kendi cümlelerinle yaz.",
      "Soruları çöz. Her soruda çözümünü adım adım yaz ya da çiz.",
      "Her soruda kullandığın stratejiyi seç: deneme-yanılma, tablo yapma, geriye doğru çalışma, eleme ya da şekil çizme.",
      "En zorlandığın soruyu seç: nerede takıldın, nasıl çözdün, şimdi olsa nereden başlardın?",
      "Bir sorunun cevabının doğru olduğunu nasıl kanıtlayabileceğini yaz."
    ],
    urun: "Beş sorunun adım adım çözümleri, strateji etiketleri ve en zor soru üzerine yansıtma.",
    olcut: [
      { ad: "Soruyu anlama ve sorgulama", d1: "Verilenleri ve isteneni eksik yazar.", d2: "Verilenleri ve isteneni doğru yazar.", d3: "Sorudaki gizli koşulları da fark eder ve yazar." },
      { ad: "Strateji uygulama", d1: "Çoğu soruda rastgele dener.", d2: "Her soru için uygun bir strateji seçip uygular.", d3: "Stratejiyi sorunun yapısına göre gerekçelendirir; gerekirse strateji değiştirir." },
      { ad: "Tümdengelimsel akıl yürütme", d1: "Sonuca ulaşır ama adımları birbirine bağlayamaz.", d2: "Adımları birbirine bağlayarak sonuca ulaşır.", d3: "Cevabın doğruluğunu kanıtlar ya da başka cevap olmadığını gösterir." },
      { ad: "Yansıtma", d1: "Zorlandığı yeri söyler ama nedenini açıklamaz.", d2: "Takıldığı yeri ve nasıl aştığını açıklar.", d3: "Yeni bir soruda kullanacağı somut bir yol çıkarır." }
    ],
    ogretmen: "Soruları uygulamadaki zekâ sorusu bankasından düzeye göre seçin. Kibrit çöpü sorularında somut malzeme vermek akıl yürütmeyi görünür kılar."
  },
  {
    id: "g6-2", tema: 6, duzey: 2, ad: "Kendi zekâ sorularımı yazıyorum",
    kazanim: ["Ortak bir fikre dayanan özgün zekâ soruları yazar.", "Her sorunun tek doğru cevabı olduğunu gösterir.", "Soruları çözmek için kendi stratejisini açıklar."],
    cikti: ["OOEZO.2.6.1", "OOEZO.2.6.3", "OOEZO.2.6.4"], sure: "3 ders saati", grup: "Bireysel", oyunlar: [],
    malzeme: "Kâğıt, kalem, gerekirse kürdan ya da kâğıt kartlar",
    amac: "Birbirine bağlı, zorluğu artan üç özgün zekâ sorusu yazmak ve bu soruları çözmek için kendi stratejini açıklamak.",
    adimlar: [
      "Çözdüğün zekâ sorularından üç tanesini seç ve aralarındaki ortak fikri yaz (örnek: hepsi eleme gerektiriyor).",
      "Bu ortak fikre dayanan üç özgün soru yaz: kolay, orta, zor. Her yeni soru bir öncekinden bir adım daha fazla düşünme gerektirsin.",
      "Her sorunun çözümünü adım adım yaz ve tek bir doğru cevabı olduğunu kontrol et.",
      "Sorularını bir arkadaşına çözdür. Hangi soruda takıldığını ve neden takıldığını not et.",
      "Bu tür soruları çözmek için önerdiğin stratejiyi ve sorularını yazarken izlediğin yolu anlat."
    ],
    urun: "Üç özgün soru, çözüm anahtarı, arkadaşının deneme notu ve strateji açıklaması.",
    olcut: [
      { ad: "Sorular arası ilişki", d1: "Sorular birbirinden bağımsızdır.", d2: "Sorular ortak bir fikre dayanır.", d3: "Sorular ortak fikri adım adım derinleştirir; biri ötekine hazırlık yapar." },
      { ad: "Özgünlük ve doğruluk", d1: "Sorular bilinen soruların aynısıdır ya da çözümü belirsizdir.", d2: "Sorular özgündür ve her birinin tek doğru cevabı vardır.", d3: "Sorular özgün, açık ve dikkat gerektiren bir ayrıntı içerir." },
      { ad: "Tümdengelimsel çözüm", d1: "Çözüm anahtarı yalnızca cevabı verir.", d2: "Çözüm anahtarı adım adım akıl yürütmeyi gösterir.", d3: "Çözüm anahtarı başka cevap olmadığını da gösterir." },
      { ad: "Kendine özgü strateji", d1: "Strateji önerisi genel bir ifadedir.", d2: "Sorularına uygun bir strateji önerir.", d3: "Arkadaşının deneme notlarına göre stratejisini geliştirir." }
    ],
    ogretmen: "Öğrenci soruları sınıfta bir \"soru bankası\" olarak toplanabilir; iyi sorular sonraki yıl yeni başlayan öğrencilere verilebilir."
  },
  // ---- Turnuva oyunları: oyun başına bir görev (duzey 0, tema 0). Maarif kapalıyken yalnız bunlar listelenir. Kurallar TAZOF metnine göre. ----
  {
    id: "t-kure", tema: 0, duzey: 0, ad: "Yakalama haritam", cikti: [],
    kazanim: ["Taşların hareket kurallarını ve dörtlü yasağını uygular.", "Sıkıştırarak yakalama fırsatlarını ve tehditlerini fark eder.", "Rakibin cevabını düşünerek iki hamlelik plan kurar."],
    sure: "2 ders saati", grup: "İkili oyun, bireysel çözümleme", oyunlar: ["kure"],
    malzeme: "Küre takımı, 7 × 7 kareli kâğıt, mor ve turuncu kalem",
    amac: "Bir Küre maçındaki yakalamaları kaydetmek, en önemli yakalamayı çizimle çözümlemek.",
    adimlar: [
      "Bir arkadaşınla turnuva kurallarıyla bir maç oyna. Her yakalamayı not et: kim aldı, kaç taş aldı?",
      "Seni en çok etkileyen yakalamanın hemen öncesini 7 × 7 kâğıda çiz. Sıkıştıran taşı ve gittiği kareyi okla göster.",
      "Rakip bu yakalamayı nasıl önleyebilirdi? En az bir yol yaz: taşı kaçırmak ya da boş kareyi kapatmak gibi.",
      "Aynı çizimde dörtlü yasağı yüzünden gidilemeyen bir kare varsa işaretle. Yoksa yasağı gösteren küçük bir örnek çiz.",
      "İkinci bir maç oyna ve bir çatal kurmayı dene: tek hamleyle iki taşı birden tehdit et. Ne olduğunu iki üç cümleyle yaz."
    ],
    urun: "Yakalama notları, bir konumun çizimi ve çözümlemesi, çatal denemesinin notu.",
    olcut: [
      { ad: "Hareket kuralları", d1: "Yana gitme ya da sıraya geri dönme gibi kural dışı hamleleri hatırlatmayla düzeltir.", d2: "Taşlarını kurala uygun oynar, dörtlü yasağına uyar.", d3: "Rakibin kural dışı hamlesini de fark eder ve kuralı açıklar." },
      { ad: "Konumu çizme", d1: "Çizimde taşların yeri eksik ya da yanlıştır.", d2: "Konumu ve yakalayan hamleyi doğru çizer.", d3: "Yakalamadan önceki ve sonraki konumu karşılaştırarak gösterir." },
      { ad: "Savunmayı bulma", d1: "Savunma önermez ya da önerisi yakalamayı önlemez.", d2: "Yakalamayı önleyen bir hamle bulur.", d3: "Birden çok savunma bulur ve en iyisini gerekçesiyle seçer." },
      { ad: "Çatal kurma", d1: "Tek taşı tehdit eder.", d2: "İki taşı birden tehdit eden bir hamle dener ve anlatır.", d3: "Çatalı önceden hazırlar, rakibin cevabına göre yakalamayı tamamlar." }
    ],
    ogretmen: "Çatal denemesinin maçı kazandırması gerekmez; puan, denemenin doğru kurulmasına ve anlatılmasına verilir."
  },
  {
    id: "t-mangala", tema: 0, duzey: 0, ad: "Hamlemi hesaplıyorum", cikti: [],
    kazanim: ["Son taşın nereye düşeceğini dağıtmadan önce hesaplar.", "Tekrar oynama, çift yapma ve boş kuyu fırsatlarını bulur.", "Aldığı taşla rakibe bıraktığı taşı karşılaştırarak hamle seçer."],
    sure: "2 ders saati", grup: "İkili oyun, bireysel çözümleme", oyunlar: ["mangala"],
    malzeme: "Mangala takımı, kayıt kâğıdı, kalem",
    amac: "Bir Mangala setinde hamleleri oynamadan önce hesaplamak, sonra hesabını sonuçla karşılaştırmak.",
    adimlar: [
      "Kuyularını soldan sağa A, B, C, D, E, F diye adlandır. Dört taşlı başlangıçta hangi kuyudan oynarsan son taş hazinene düşer? Bul ve nedenini yaz.",
      "Bir arkadaşınla bir set oyna. Sıra sende olan beş hamlede, taşlara dokunmadan önce son taşın nereye düşeceğini kâğıda yaz.",
      "Hamleyi yap ve tahminini kontrol et. Yanlış çıktıysa nerede şaşırdığını yaz.",
      "Setin ortasında dur ve iki farklı hamleni karşılaştır: her birinde sen kaç taş alırsın, rakip sonraki hamlede kaç taş alabilir?",
      "Seti bitir, hazineleri say. En çok taş kazandıran hamleni ve kuralını (tekrar, çift ya da boş kuyu) yaz."
    ],
    urun: "Beş hamlelik tahmin çizelgesi, iki hamlenin karşılaştırması, en iyi hamlenin açıklaması.",
    olcut: [
      { ad: "Dağıtma kuralları", d1: "İlk taşı aynı kuyuya bırakmayı ya da rakip hazineyi atlamayı unutur.", d2: "Taşları kurala uygun dağıtır.", d3: "Uzun dağıtmalarda da hata yapmaz, kuralı arkadaşına açıklar." },
      { ad: "Son taşı hesaplama", d1: "Beş tahminden en çok ikisi doğrudur.", d2: "Beş tahminden üçü ya da dördü doğrudur.", d3: "Beş tahminin hepsi doğrudur ya da tek hatasının nedenini kendisi bulur." },
      { ad: "Hamle karşılaştırma", d1: "Yalnız kendi alacağı taşa bakar.", d2: "İki hamlede kendi aldığını ve rakibin alabileceğini hesaplar.", d3: "Aradaki farkı bulur, hamlesini bu farka ve sonraki fırsatlara göre seçer." },
      { ad: "Fırsatı kullanma", d1: "Tekrar, çift ve boş kuyu durumlarını karıştırır.", d2: "En iyi hamlesinin hangi kurala dayandığını doğru açıklar.", d3: "Tekrar hamlesiyle yakalamayı birleştirir ya da boş kuyuyu bilerek hazırlar." }
    ],
    ogretmen: "Turnuvada kuyudaki taşlar parmakla ya da araçla sayılmaz, dokunulan kuyu oynanır; tahminleri bu kurala uyarak yaptırın. İlk adımın cevabı D kuyusudur: taşlar D, E, F ve hazineye düşer."
  },
  {
    id: "t-pentago", tema: 0, duzey: 0, ad: "Çevir ve kazan bulmacası", cikti: [],
    kazanim: ["Tabla 90° dönünce bilyelerin yeni yerini çizer.", "Beşli tehditleri fark eder ve durdurur.", "Tek hamlede kazanılan bir konum tasarlar."],
    sure: "2 ders saati", grup: "Bireysel tasarım, ikili çözüm", oyunlar: ["pentago"],
    malzeme: "Pentago takımı, 6 × 6 kareli kâğıt, kurşun kalem",
    amac: "Bir tablayı çevirerek kazanılan bir konum tasarlamak ve arkadaşına çözdürmek.",
    adimlar: [
      "Bir tablaya üç bilye koy ve tablayı kâğıda çiz. Saat yönünde 90° çevrilince nasıl görüneceğini çevirmeden çiz, sonra çevirip kontrol et.",
      "Sıranın siyahta olduğu bir konum kur: siyah bir bilye koyup bir tablayı çevirince beşli yapabilsin. Siyah ve beyaz bilyelerin sayısı eşit olsun.",
      "Konumu kâğıda çiz. Çözümü kâğıdın arkasına yaz: bilye nereye konur, hangi tabla hangi yöne çevrilir?",
      "Bulmacanı bir arkadaşınla değiştir ve onunkini çöz. Çevirmenin rakibe de beşli yaptırıp yaptırmadığını kontrol et.",
      "Kendi konumunda sıra beyazda olsaydı siyahı nasıl durdururdu? Bir yol yaz."
    ],
    urun: "Çevirme çizimi, çözümlü bulmaca, arkadaşının bulmacasının çözümü ve savunma notu.",
    olcut: [
      { ad: "Dönüşü canlandırma", d1: "Dönüşten sonra bilyelerin çoğunu yanlış yere çizer.", d2: "Saat yönünde dönüşü doğru çizer.", d3: "İki yöndeki dönüşü de doğru çizer, merkez çukurun neden değişmediğini açıklar." },
      { ad: "Bulmaca tasarlama", d1: "Konumda beşli oluşmaz ya da bilye sayıları eşit değildir.", d2: "Konum kurala uygundur ve tek hamlede kazanılır.", d3: "Beşli çevirmeden görülmez; çözen kişiyi düşündüren yanıltıcı bir seçenek vardır." },
      { ad: "Bulmaca çözme", d1: "Arkadaşının bulmacasını yardımla çözer.", d2: "Bulmacayı çözer, bilyenin yerini ve çevirme yönünü doğru yazar.", d3: "Çözer ve başka çözüm olup olmadığını araştırır." },
      { ad: "Savunma", d1: "Önerisi beşliyi durdurmaz.", d2: "Beşliyi durduran bir yol bulur.", d3: "Hem bilyeyle hem çevirmeyle durdurmayı dener, hangisinin daha güvenli olduğunu açıklar." }
    ],
    ogretmen: "Siyah başladığı için sıra siyahtayken iki rengin bilye sayısı eşit olmalıdır. Bulmacaları toplayıp sonraki derste ısınma olarak kullanabilirsiniz."
  },
  {
    id: "t-equilibrio", tema: 0, duzey: 0, ad: "Yapı kartımı hazırlıyorum", cikti: [],
    kazanim: ["Parçaları adlarıyla tanır ve yapıda kullanılanları listeler.", "Önden görünüşü verilen yapıyı kurar.", "Dengeyi düşünerek kurma sırası planlar."],
    sure: "2 ders saati", grup: "Bireysel tasarım, ikili yarış", oyunlar: ["equilibrio"],
    malzeme: "Equilibrio takımı ve kitapçığı, kareli kâğıt, kalem, kronometre",
    amac: "Kitapçıktan yapılar kurmak, sonra kendi yapını tasarlayıp önden görünüşünü çizmek ve arkadaşına kurdurmak.",
    adimlar: [
      "Öğretmenin söylediği iki yapıyı kitapçıktan kur. Başlamadan önce kullanacağın parçaların adını ve sayısını yaz.",
      "Yapılardan biri devrildiyse nedenini yaz. Devrilmediyse ilk hangi parçaları koyduğunu ve nedenini yaz.",
      "En az 7 parçayla kendi yapını kur. Kendi kendine ayakta durmalı.",
      "Yapının önden görünüşünü kareli kâğıda çiz. Arkasına parça listesini ve kurma sırasını yaz.",
      "Kartını arkadaşınla değiştir, birbirinizin yapısını kurun. 'Bitirdim!' demeden önce parça sayısını, yönleri ve boşlukları kontrol et."
    ],
    urun: "İki yapının parça listesi, kendi yapı kartın (önden görünüş, parça listesi, kurma sırası).",
    olcut: [
      { ad: "Parçaları tanıma", d1: "Parçaların bir kısmını adlandırır; listede eksik vardır.", d2: "Parçaları doğru adlandırır ve sayar.", d3: "Önden aynı görünebilecek parçaları ayırt eder ve nasıl ayırt ettiğini açıklar." },
      { ad: "Yapıyı kurma", d1: "Yapıyı yardımla ya da yanlış yönde parçalarla kurar.", d2: "Yapıyı karttaki gibi kurar.", d3: "Yapıyı ilk denemede, kontrol ederek kurar." },
      { ad: "Denge ve sıra", d1: "Parçaları rastgele sırayla koyar, yapı sık devrilir.", d2: "Alttan üste bir sıra izler, dengeyi sağlar.", d3: "Kurma sırasını önceden planlar, ağırlığın nerede toplandığını açıklar." },
      { ad: "Kart hazırlama", d1: "Çizim yapıyla uyuşmaz.", d2: "Çizim ve parça listesi yapıyla uyuşur.", d3: "Arkadaşı yapıyı yalnız karta bakarak, soru sormadan kurar." }
    ],
    ogretmen: "İlk adımdaki yapıları kitapçığın 41. sayfadan önceki bölümünden seçin; turnuvada bu şekillerden sorumlu olunur. Hız puanlanmaz, kronometreyi yalnız yarış havası için kullanın."
  },
  {
    id: "t-motif", tema: 0, duzey: 0, ad: "Kendi motif kartım", cikti: [],
    kazanim: ["Kartı tam ve yarım karelere ayırarak okur.", "16 parçanın hepsini kullanarak deseni kurar.", "Dizilimini kartla aynı duruş açısında karşılaştırıp denetler."],
    sure: "2 ders saati", grup: "Bireysel tasarım, ikili çözüm", oyunlar: ["motif"],
    malzeme: "Motif takımı ve kartları, 4 × 4 kareli kâğıt, siyah kalem, cetvel",
    amac: "Bir motif kartını çözmek, sonra 16 parçayla kendi desenini yapıp kartını hazırlamak.",
    adimlar: [
      "Öğretmenin verdiği kartta kaç tam, kaç yarım siyah kare olduğunu say ve yaz.",
      "Kartı 16 parçanın hepsini kullanarak tablada yap. Hangi parçalardan başladığını yaz.",
      "Parçaları değiştirerek kendi desenini oluştur. Tabla tam dolmalı, bütün parçalar kullanılmalı.",
      "Desenini 4 × 4 kâğıda çiz, renkli yerleri siyaha boya. Parça sınırlarını gösterme; kâğıdın üst kenarını işaretle.",
      "Kartını arkadaşınla değiştir ve onunkini yap. Bitince kartı çevirmeden satır satır karşılaştır."
    ],
    urun: "Kare sayımı, kendi motif kartın ve arkadaşının kartının kontrol notu.",
    olcut: [
      { ad: "Kartı okuma", d1: "Tam ve yarım kareleri karıştırır.", d2: "Tam ve yarım siyah kareleri doğru sayar.", d3: "Sayıma bakarak hangi parçaların gerekebileceğini söyler." },
      { ad: "Deseni kurma", d1: "Desen eksiktir ya da bazı parçalar dışarıda kalır.", d2: "Deseni 16 parçanın hepsiyle doğru kurar.", d3: "Aynı deseni ikinci bir dizilişle de kurar." },
      { ad: "Kart tasarlama", d1: "Çizim tabladaki desenle uyuşmaz.", d2: "Çizim desenle birebir uyuşur.", d3: "Parça sınırları tahmin edilmesi zor, çözülebilir bir desen tasarlar." },
      { ad: "Hakem gözüyle kontrol", d1: "Döndürülmüş ya da ters dizilimi fark etmez.", d2: "Satır satır karşılaştırır, farkı bulur.", d3: "Farkın nedenini açıklar ve hangi parçanın çevrilmesi gerektiğini gösterir." }
    ],
    ogretmen: "Yeni başlayanlara kutudaki ilk 10 alıştırma kartından verin; üzerlerinde parça sınırları görünür. Farklı diziliş de doğrudur: yalnız ortaya çıkan desen karta uymalıdır."
  },
  {
    id: "t-kulami", tema: 0, duzey: 0, ad: "Puan raporum", cikti: [],
    kazanim: ["Satır, sütun ve şapka kurallarına göre yer bulur.", "Tabla, sıra ve alan puanlarını hesaplar.", "Hamlesinin puanını ve rakibe bıraktığı yerleri birlikte düşünür."],
    sure: "2 ders saati", grup: "İkili oyun, bireysel rapor", oyunlar: ["kulami"],
    malzeme: "Kulami takımı, 8 × 8 kareli kâğıt, siyah ve kırmızı kalem",
    amac: "Bir Kulami maçının son konumunu çizip puanını hesaplamak, sonucu belirleyen hamleleri bulmak.",
    adimlar: [
      "Tablaları turnuvadaki gibi 8 × 8 diz ve bir arkadaşınla bir maç oyna.",
      "Maçın ortasında, sıra sendeyken dur. Bilye koyabileceğin bütün çukurları bul; birini neden seçtiğini yaz.",
      "Maç bitince bilyelerin ve tablaların son hâlini 8 × 8 kâğıda çiz.",
      "İki oyuncunun puanını ayrı ayrı hesapla: tabla puanı, sıra bonusu (5 ve daha uzun dizi) ve alan bonusu (yatay ve dikey bağlı en büyük grup).",
      "Puanına bak: en çok hangi bölümden kazandın, hangisini artırabilirdin? Sonraki maç için bir plan yaz."
    ],
    urun: "Son konumun çizimi, iki oyuncunun puan tablosu ve sonraki maç planı.",
    olcut: [
      { ad: "Yer kuralı", d1: "Şapkalı tabla ya da hiza kuralını hatırlatmayla uygular.", d2: "Koyabileceği bütün çukurları doğru bulur.", d3: "Hamlesinden sonra rakibin nerelere oynayabileceğini de gösterir." },
      { ad: "Tabla puanı", d1: "Çoğunluğu sayar ama puanı ya da eşitliği karıştırır.", d2: "Bütün tablaların puanını doğru hesaplar.", d3: "Tek bilyeyle el değiştirebilecek tablaları da gösterir." },
      { ad: "Sıra ve alan bonusu", d1: "Bonuslardan birini unutur ya da çaprazı alana sayar.", d2: "İki bonusu da doğru hesaplar.", d3: "Hangi bilyenin eklenmesiyle bonusun büyüyeceğini gösterir." },
      { ad: "Sonraki maç planı", d1: "Plan geneldir: 'daha iyi oynarım' gibi.", d2: "Puan tablosuna dayanan bir plan yazar.", d3: "Planında puan kazanmayı ve rakibi yönlendirmeyi birleştirir." }
    ],
    ogretmen: "Kulami ortaokul kategorisinin oyunudur. Öğrencilerin hesabını uygulamadaki Kulami puan hesaplayıcısıyla kontrol edebilirsiniz."
  },
  {
    id: "t-abluka", tema: 0, duzey: 0, ad: "Kaçış karesi dedektifi", cikti: [],
    kazanim: ["Ana taşların kaçış karelerini sayar.", "Engeli rakibi kısıtlayacak yere koyar.", "Maçın döndüğü hamleyi bulur ve başka bir hamle önerir."],
    sure: "2 ders saati", grup: "İkili oyun, bireysel çözümleme", oyunlar: ["abluka"],
    malzeme: "Abluka takımı, 7 × 7 kareli kâğıt, kalem",
    amac: "Bir Abluka setinde kaçış karelerini takip etmek ve seti bitiren ablukayı çözümlemek.",
    adimlar: [
      "Boş tablada ana taşı köşeye, kenara ve ortaya koy. Her yerde en çok kaç kaçış karesi olduğunu say ve yaz.",
      "Bir arkadaşınla bir set oyna. Her hamlenden sonra iki ana taşın kaçış karelerini sayıp çizelgeye yaz.",
      "Set bitince son konumu 7 × 7 kâğıda çiz: ana taşlar, engeller ve kilitlenen taş.",
      "Çizelgeye bak: kaybeden oyuncunun kaçış kareleri hangi hamleden sonra hızla azaldı? O hamleyi işaretle.",
      "Kaybeden oyuncu o anda ne oynasaydı kurtulabilirdi? Taşın gideceği kareyi ve engelin yerini yaz."
    ],
    urun: "Kaçış karesi çizelgesi, son konumun çizimi ve kurtaran hamle önerisi.",
    olcut: [
      { ad: "Hamle sırası ve kurallar", d1: "Önce taş sonra engel sırasını hatırlatmayla uygular.", d2: "Hamlelerini doğru sırayla ve kurala uygun yapar.", d3: "İki taraf birden kilitlenirse kimin kazanacağını da açıklar." },
      { ad: "Kaçış karesi sayma", d1: "Çapraz kareleri ya da engelleri atlar.", d2: "İki taşın kaçış karelerini doğru sayar.", d3: "Hamleden önce, hamle sonrasındaki sayıyı da hesaplar." },
      { ad: "Engel koyma", d1: "Engelleri rastgele ya da kendi taşının yanına koyar.", d2: "Engelleri rakibin kaçış karelerini azaltacak yere koyar.", d3: "Engeli rakibin sonraki hamlesini düşünerek seçer ve nedenini anlatır." },
      { ad: "Dönüm noktası", d1: "Setin nerede döndüğünü gösteremez.", d2: "Dönüm noktasını bulur ve bir kurtarma hamlesi önerir.", d3: "Önerisine rakibin vereceği cevabı da düşünür, gerekirse hamlesini değiştirir." }
    ],
    ogretmen: "Boş tablada cevaplar: köşede 3, kenarda 5, ortada 8. Sayma maçı yavaşlatır; süre azsa yalnız son beş hamleyi kaydettirin."
  }
];
