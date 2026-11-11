# Oto Pusula

[![Testler](https://github.com/batucengiz/oto-pusula/actions/workflows/test.yml/badge.svg)](https://github.com/batucengiz/oto-pusula/actions/workflows/test.yml) [![Son sürüm](https://img.shields.io/github/v/release/batucengiz/oto-pusula?label=s%C3%BCr%C3%BCm)](https://github.com/batucengiz/oto-pusula/releases/latest) ![Bağımlılık yok](https://img.shields.io/badge/%C3%A7al%C4%B1%C5%9Fma%20zaman%C4%B1%20ba%C4%9F%C4%B1ml%C4%B1l%C4%B1%C4%9F%C4%B1-yok-brightgreen) ![Lisans](https://img.shields.io/badge/lisans-t%C3%BCm%20haklar%C4%B1%20sakl%C4%B1d%C4%B1r-lightgrey)

İkinci el araç ilanlarının fiyatını, aynı modelin piyasasıyla karşılaştıran bir Chrome eklentisi.

**Kimler için:** Araç almak isteyen biri "bu ilan pahalı mı?" sorusuna cevap arar. Galerici ise stoğunu piyasayla karşılaştırıp hangi aracın fiyatını gözden geçireceğine karar verir.

**Öne çıkanlar:** sahibinden.com'daki **bütün marka ve modeller** (marka ve seri sayfanın gezinme yolundan ve tablo sütunlarından okunur) · benzer araç eşleştirme ve öğrenen fiyat modeli · ilan sayfasındaki boya/değişen şemasından **parça bazlı kaporta puanı** (fiyattan ayrı) · çelişkili ve sonradan değişen satıcı beyanı uyarısı · fiyat, kaporta ve satıcı beyanını birleştiren **0–100 fırsat puanı** · yalnızca otomobil ilanlarıyla temiz piyasa havuzu · fiyat geçmişi ve fırsat listesi · tek tıkla Excel · veri bilgisayardan çıkmaz.

**[Son sürümü indir](https://github.com/batucengiz/oto-pusula/releases/latest)** · Chrome, Edge, Brave, Opera (masaüstü)

## Ekran görüntüleri

**Genel bakış:** izlenen ilanlar, fırsat ve risk sayıları, stok özeti

![Genel bakış](docs/screenshots/genel-bakis.png)

**Piyasa ilanları:** her ilanın fiyatı ile tahmini piyasa değeri (piyasa haritası), durum ve uyarılar

![Piyasa ilanları](docs/screenshots/piyasa-ilanlari.png)

**Bildirimler (7.16):** kayıtlı aramalara uyan yeni ve indirimli ilanlar, fırsat işareti, okunmamış sayısı; sağda Aramalarım ve bildirim ayarları

![Bildirimler](docs/screenshots/bildirimler.png)

**Koyu tema:** üst çubuktaki ay/güneş düğmesiyle açık ve koyu tema arasında geçilir; seçim yapılmazsa bilgisayarın ayarı izlenir. Popup da aynı temayı kullanır.

![Koyu tema](docs/screenshots/koyu-tema.png)

**Kaporta durumu:** satıcının boya/değişen şemasından parça parça okunur; kaporta puanı fiyat durumundan ayrı gösterilir, çelişkili beyan ve tavan değişeni işaretlenir

![Kaporta durumu](docs/screenshots/kaporta.png)

<table>
<tr>
<td width="68%"><b>Fiyat gerekçesi:</b> kondisyon seçimi, hesabın nasıl yapıldığı, karşılaştırılan ilanlar ve fark<br><br><img src="docs/screenshots/arac-detayi.png" alt="Araç detayı ve fiyat gerekçesi"></td>
<td width="32%"><b>Eklenti penceresi:</b> sahibinden sayfasında tek tıkla analiz, silme, Excel<br><br><img src="docs/screenshots/popup.png" alt="Eklenti penceresi"></td>
</tr>
</table>

**Aracımla karşılaştır:** satmak istediğiniz aracın her benzer ilanla farkı; satıra tıklayınca ilan açılır

![Karşılaştırmalar](docs/screenshots/karsilastirmalar.png)

**İlk açılış:** veri yokken adım adım başlangıç rehberi

![Başlangıç](docs/screenshots/baslangic.png)

<sub>Ekran görüntüleri yalnızca tanıtım için oluşturulmuş örnek kayıtlarla alınmıştır; eklentide örnek veri bulunmaz, panel kullanıcının kendi analiz ettiği ilanlarla dolar.</sub>

## Ne yapar?

- **Sayfa analizi:** sahibinden.com'da bir arama sonucu ya da ilan sayfasındayken eklenti simgesine tıklayıp **Bu sayfayı analiz et** dersiniz. Listedeki ilanlar okunur, marka, model, motor, paket ve kasa tipi başlıktan çıkarılır.
- **Piyasa aralığı:** Her ilan aynı model ve yakın yıldaki diğer ilanlarla karşılaştırılır. Yıl ve km farkı düzeltilir, uç değerler ayıklanır. Sonuç olarak ortanca fiyat, tahmini aralık ve güven düzeyi üretilir. Durum beş kademelidir: düşük fiyat, uygun, aralıkta, biraz yüksek, yüksek fiyat.
- **Veriden öğrenen fiyat modeli:** Aynı modelden en az 12 ilan biriktiğinde, yıl ve km başına değer kaybı ile motor/paket/kasa etkileri bu ilanlardan regresyonla öğrenilir. Benzer ilan azsa tahmini bu model yapar ve bunu açıkça belirtir.
- **Alıcı uyarıları ve pazarlık önerisi:** Yılda ~35 bin km'den fazla kullanım (taksi/kiralık olabilir), piyasanın %20+ altında "şüpheli ucuz" ilan (dolandırıcılık/gizli hasar uyarısı), fiyatı düşen ve uzun süredir yayında olan ilanlar işaretlenir. Açılış teklifi, hedef ve "en fazla" tavanı; pazarlık payı ilanda kalma süresi, ani fiyat düşüşü, kaporta ve model temposundan hesaplanır, satıcıya hazır teklif mesajı (kopyala / WhatsApp'ta "Teklifle yaz") verilir (7.23).
- **Alım-satım kâr hesabı (7.24):** Galeriler için panelde ilan detayında alış fiyatı, masraflar (ekspertiz, boya/onarım, noter, vergi/harç, diğer) ve hedef satış (boşsa piyasa ortası) girilir; toplam maliyet, kâr, kâr oranı, başa baş fiyat ve kayıttaki model temposundan tahmini satış süresi çıkar. İsteğe bağlı özel matrah KDV. Değerler ilan başına yalnızca bu bilgisayarda kalır.
- **WhatsApp’tan yaz:** İlan detay sayfasında “Telefonu göster”e kendiniz bastıktan sonra analiz ederseniz, popup o ilana özel hazır mesajla WhatsApp’ı açar; mesajı siz düzenleyip gönderirsiniz. İsterseniz “Numarayı kaydet” ile numara yalnızca o ilana yazılır, ilan takip listesine alınır ve Excel çıktısında numarayla birlikte tıklanabilir “WhatsApp’tan yaz” bağlantısı olarak görünür; panelden tek tuşla silinir. Eklenti numarayı göstermek için hiçbir şeye tıklamaz, onayınız olmadan numara saklamaz, toplu mesaj göndermez.
- **Yapay zekaya sor (ilan sohbeti):** İlan sayfasını analiz ettikten sonra popup’ta küçük bir sohbet kutusu açılır. “Bu fiyata değer mi?”, “Benzerlerinden neden pahalı?”, “Satıcıya ne sormalıyım?”, “Ne kadar teklif vermeliyim?” gibi ilan sorularını; ilan bilgileri, eklentinin piyasa tahmini, en yakın benzer ilanlar (yıl/km düzeltmeli fiyatlarıyla), kaporta puanı, fırsat puanı ve uyarılarla cevaplar. Kronik arıza, bakım, yakıt, yedek parça gibi genel araç sorularını da cevaplar. Benzer ilanlar yalnızca sizin daha önce analiz ettiğiniz, bilgisayarınızdaki ilanlardır; sahibinden’e ek istek atılmaz, sayfaya bir şey eklenmez. Yapay zeka hata yapabilir; ekspertiz yerine geçmez.
  - **Varsayılan: cihazdaki yapay zeka.** Chrome’un yerleşik yapay zekası (Prompt API, Gemini Nano) kullanılır: anahtar, hesap veya sunucu yoktur, veri cihazdan çıkmaz. Model ilk kullanımda Chrome tarafından bir kez indirilir.
  - **İsteğe bağlı: kendi Gemini API anahtarınız.** Popup’taki “Kurulumu başlat” düğmesi üç adımlı kurulum sayfasını açar (AI Studio’yu aç → anahtarı yapıştır → hazır); yapıştırılan anahtar kaydedilmeden önce denenir. Bu öneri yerleşik yapay zekası olanlara da “daha doğru cevaplar için” diye, zorunlu olmadan önerir (yerleşik model küçük, genel araç bilgisi ve Türkçesi sınırlı). Anahtar girilmedikçe hiçbir istek atılmaz. Girilirse soru ve ilan bilgileri Google Gemini’ye gönderilir (ücretsiz anahtarlarda Google içerikleri ürün geliştirme için kullanabilir ve dakika/gün başına istek sınırı vardır). Anahtar yalnızca bu bilgisayarda saklanır, popup’tan tek tuşla silinir. Anahtar kayıtlıysa sohbet onu kullanır; silinince cihazdaki yapay zekaya dönülür.
  - **Hatalara dayanıklı:** model hatası, 60 saniyelik süre sınırı, kullanım sınırı (429), geçersiz anahtar, bağlantı yokluğu, boş ya da aşırı uzun cevap kısa Türkçe mesajla gösterilir; analiz sonucu ve popup’ın geri kalanı etkilenmez, sonraki soru yeni bir oturumla başlar.
- **Oto Pusula Asistanı (7.5):** sohbet balon mesajlı, alta sabit yazma kutulu yeni bir tasarımda. İlanı **“Yapay zekaya kaydet”** ile en fazla 5 ilanlık listeye alabilir, kayıtlı ilanları sohbette karşılaştırabilirsiniz (ilan adına tıklayınca ilan yeni sekmede açılır). Aynı ilana dönünce **önceki sohbet** görünür; yalnızca bu bilgisayarda tutulur (ilan başına 10 soru, 90 gün) ve tek tuşla silinir.
- **Yapay zeka takılmaz (7.28):** Bir Gemini modeli birkaç saniyede cevap vermezse yedek model aynı anda denenir; Google yavaşken de geçerli anahtar kaydedilir; çalışan model hatırlanır. Cevap gelmezse yedek cevabın altında hangi modelin ne kadar sürdüğünü yazan bir tanı satırı çıkar.
- **Asistan: fiyat + eksper birlikte, sohbet kaybolmaz (7.27):** Arama sayfasında “en mantıklı 3 ilan” gibi sorularda ilanlar tek bir toplam puanla sıralanır: fırsat puanı (piyasa farkı, kaporta, satıcı) ilanın ekspertiz yorumuyla (risk, hatasız iddiası kontrolü, kaporta pazarlık etkisi) düzeltilir; asistan her ilan için fiyat ve eksper gerekçesini birlikte yazar, rakamlar eklentinin kendi hesabından gelir. Ekspertiz yorumu için ilanın bir kez açılıp analiz edilmesi yeter. Arama sayfası sohbeti de bu bilgisayarda saklanır: cevaptaki ilana gidip aynı aramaya dönünce (2. sayfaya geçseniz de) sohbet, “İlan N” bağlantıları ve ilan kartlarıyla kaldığı yerden sürer.
- **Tam sayfa (7.33):** Popup başlığındaki **⤢ Tam sayfa** düğmesi aynı ekranı eklentinin kendi sekmesinde geniş düzende açar: solda analiz, Excel ve panel düğmeleri, sağda analiz sonucu, ekspertiz yorumu, pazarlık önerisi ve asistan. Ekrandaki analiz sonucu yeni sekmeye olduğu gibi taşınır (sayfa yeniden okunmaz, sahibinden'e istek atılmaz); sohbet ve ☰ Sohbetler geçmişi popup ile aynı kayıttan sürer. Asistanda konuşma ekran boyunca uzar, ilan kartları iki sütuna yayılır. "Bu sayfayı analiz et" yine yalnızca düğmeye basınca, popup'ın açıldığı sahibinden sekmesini okur; o sekme başka sayfaya geçmişse ne yapılacağı yazılır. İlan bağlantıları ortak açılış sınırından geçer. Dar pencerede tek sütuna döner.
- **Gemini gibi sohbet geçmişi (7.30):** Asistan başlığındaki **☰ Sohbetler** panelinde tüm sohbetler sabitlenenler ve Bugün / Dün / Son 7 gün / Son 30 gün / Daha eski gruplarıyla listelenir; içlerinde aranır, ⋮ menüsünden sabitlenir, yeniden adlandırılır, silinir. **✎ Yeni sohbet** aynı ilanda ya da aramada sıfırdan başlar (eski sohbet panelde kalır). Başlık ilk sorudan otomatik çıkar. Bu sayfanın sohbetine tıklayınca kaldığı yerden sürer; başka sayfanın sohbeti okunur ve "Sayfayı aç" ile o ilana/aramaya gidilir. Popup'taki "Sohbet geçmişi →" analiz etmeden de açar. Yalnızca bu bilgisayarda (sohbet başına 30 soru, en fazla 200 sohbet; sabitlenenler 90 günlük temizlikten muaf), yedeğe dahil.
- **İlan açıklamasında dikkat ve ekspertiz listesi:** açıklamadaki “acil satılık”, “ufak hatası var”, “kapora”, “ekspertize gerek yok”, airbag ve mekanik arıza gibi ifadeler kural tabanlı yakalanır (“boya yok” gibi olumsuzlar atlanır); kaporta, yakıt, vites, yaş ve km’ye göre ekspertizde baktırılacaklar listelenir. Yapay zeka gerekmez.
- **Seç ve karşılaştır (panel):** Piyasa ilanlarında 2–5 kayıtlı ilanı seçip yan yana tablo ve yapay zekanın “hangisi daha mantıklı, neden?” yorumunu alırsınız. Yapay zeka yoksa tablo yine görünür.
- **Satıcıya sorulacaklar ve teklif gerekçesi:** İlan sayfasında, ilandaki eksik ve riskli noktalardan (şemasız kaporta, değişen parça, yüksek km, yoğun kullanım, çelişkili beyan) satıcıya sorulacak sorular listelenir; pazarlık önerisinin yanında gerekçeleri (piyasaya göre fark, benzerlerin kaçta kaçının daha ucuz olduğu, değişen parça, ilanda kalma süresi) yazılır. Bunlar yapay zeka olmadan da görünür.
- **Satıcı sinyalleri (7.7):** Takip ettiğiniz ilanda **ani fiyat düşüşü** (kısa sürede tek seferde %5+ indirim: satıcı acil satıyor olabilir), **km düşürülmesi**, yaşına göre çok düşük km, **yeniden yayınlanan ilan** (aynı araç yeni ilan numarasıyla gelince ilk tarih ve ilk fiyat) ve ilan metnindeki **tramer tutarı** uyarı olarak gösterilir. Hepsi kendi kayıtlarınızdan hesaplanır; sahibinden'e ek istek atılmaz.
- **Kayıtlı arama ve panel bildirimleri (7.16):** Aradığınız aracı (marka, model, paket/motor, yıl aralığı, en çok km, bütçe, vites, yakıt, şehir) panelin **Bildirimler** sayfasında bir adla kaydedersiniz; ya da sahibinden'de aramanızı kurup popup'ta analiz ettikten sonra **Bu aramayı kaydet**e basarsınız (marka/model sayfadaki ilanlardan çıkarılır). Sonra bir arama ya da ilan sayfasını analiz ettiğinizde, kriterlere uyan **daha önce görmediğiniz** ilanlar ve **fiyatı düşenler** bildirim olur: popup'ta "“Passat” aramana uyan 3 yeni ilan; biri piyasanın %8 altında" özeti, panelde zil ve okunmamış sayısı, eklenti simgesinde sayı. Piyasanın en az %5 altındaki fırsat adayları "Fırsat" olarak işaretlenir ve üstte durur; isterseniz arama "yalnızca fırsatları bildir"e alınır. Her aramanın kartında uygun ilan, fırsat ve yeni bildirim sayısı görünür; **Uygun ilanlar** listesi kayıtlı ilanlarınızdan anında süzülür. Arama sessize alınabilir. İsteğe bağlı **masaüstü bildirimi** (Chrome bir kez izin sorar) ve **sessiz saatler** (ör. 22:00–08:00, bu sürede yalnızca panele düşer) vardır. Bildirimler anlık değildir: eklenti sahibinden'i arka planda kontrol etmez, sayfa açmaz ya da yenilemez; siz aramanızı açıp analiz ettiğinizde hesaplanır. SMS ya da e-posta gönderilmez. İlanlar bildirimden de ortak açma sınırıyla açılır.
- **Son ziyaretten beri (7.8):** Aynı arama sayfasını tekrar analiz ettiğinizde önceki okumaya göre yeni gelen, indirim/zam yapan ve artık görünmeyen ilanlar sayılır; en büyük indirimler tek tıkla açılır. Eklenti kendi kendine kontrol etmez, siz sayfayı açıp analiz ettiğinizde hesaplanır.
- **Profesyonel ekspertiz raporu (7.14):** Renk kodlu araç şeması, parça parça şema / ilan yazısı / sonuç / değer etkisi tablosu, şasi-direk-podye-marşpiyel yapısal kontrolü, "hatasız" iddiasının şema ve tramerle çapraz kontrolü, parçaya özel satıcı soruları ve ekspertizde baktırılacaklar.
- **Ekspertiz yorumu (7.13):** İlan sayfasını analiz edince popup, ilan yazısındaki ve sayfadaki ekspertiz bilgisini parça parça okur, satıcının boya/değişen şemasıyla karşılaştırır ve risk seviyesi, çelişkiler ve kaba pazarlık etkisiyle "Ekspertiz yorumu" kartı gösterir. Kullanıcının bir şey yüklemesi gerekmez. Rapor yalnızca fotoğrafsa ve Gemini anahtarı kayıtlıysa, rapor fotoğrafını büyütüp tek tıkla ekran görüntüsünü yorumlatabilirsiniz (sahibinden'e istek atılmaz).
- **Tek sayfalık PDF ilan raporu (7.25):** Popup'taki "PDF ilan raporu" ya da paneldeki ilan detayından açılır. Fırsat puanı, piyasa farkı, ekspertiz özeti (renkli şema), pazarlık önerisi, fiyat geçmişi ve benzer ilan karşılaştırması tek A4 sayfadadır; tarayıcının "PDF olarak kaydet" seçeneğiyle müşteriye gönderilebilir. Pazarlık ve karşılaştırma bölümleri istenirse gizlenir.
- **Ekspertize götür raporu (7.9):** İlan sayfasını analiz ettikten sonra popup'taki "Ekspertiz raporunu aç" düğmesi, ilanın fiyat değerlendirmesini, uyarılarını, işaretlenebilir satıcı sorularını ve ekspertiz listesini tek sayfada açar; yazdırılır ya da PDF olarak kaydedilir. "Raporu kopyala" aynı içeriği WhatsApp'a yapıştırılacak metin olarak kopyalar. Rapor ilana girmeden panelden (ilan detayı) ve arama sayfası sonuçlarından da açılır; kaporta şeması için ilanın bir kez açılması gerekir, eklenti sahibinden'e kendisi istek atmaz.
- **Model temposu (7.10):** Aynı modelin kayıtlarınızdaki ilanlarından, yayından kalkanların ortalama kaç gün yayında kaldığı ve ilk fiyattan ne kadar indiği ile aynı ilanların aylık fiyat eğilimi gösterilir ("Clio'lar ortalama 24 günde, %5 indirimle kalkıyor; fiyatlar ayda %2 düşüyor"). Pazarlık ve "şimdi mi alayım?" kararı için; en az 3 ilan gerekir.
- **Fırsat arabalar:** Tek tuşla piyasanın altındaki (uygun ve düşük fiyatlı, ağır hasarsız) ilanlar **fırsat puanına** göre listelenir. Popup ve panelden erişilir.
- **Fırsat puanı (0–100):** Fiyat, kaporta ve satıcı beyanı tek sıralamada birleşir: piyasaya göre fiyat 60 puan (piyasanın %15+ altı tam puan), kaporta 25 puan (orijinal 25, kaporta puanındaki her eksik puan için -0,5; ör. 3 değişen kapı 13; şema okunmadıysa 10), satıcı tipi ("Kimden": yetkili bayi 6, sahibinden 5, galeri 4) ve tutarlı beyan (çelişki yok, sonradan değişmemiş) 15 puan. Fiyat güveni "orta" ise ×0,9, yoğun kullanımda -5, takipte fiyatı düşende +3. Etiketler: 80+ çok iyi fırsat, 65–79 iyi fırsat, 50–64 makul (yalnızca fırsat adaylarında). Böylece daha ucuz ama değişenli bir araç, biraz pahalı ama temiz bir aracın önüne geçmez. Ağır hasarlı, tavanı değişen ve az verili ilanlar puanlanmaz. Fiyat durumu ve kaporta puanı ayrı gösterilmeye devam eder.
- **Veri yönetimi:** Her analiz edilen sayfa “Okunan sayfalar” listesine girer; istenen sayfanın ilanları tek tuşla silinir (başka sayfada da görünen ilanlar kalır). Arama/filtreyle daraltılan ilanlar “Gösterilenleri sil” ile, 30+ gündür görülmeyen eski ilanlar ayrı filtreyle temizlenir. Toplu silmede takip listesindeki (★, numarası kayıtlı) ilanlar için ayrıca sorulur; istenirse onlar da silinir.
- **Görüştüklerim:** Numarasını kaydettiğiniz ilanlar panelde alt alta, her satırda WhatsApp düğmesiyle listelenir. Numaralar toplu çekilmez; her biri kullanıcının kendi açtığı ilandan, onayıyla gelir.
- **Popup’tan sayfa silme:** Silmek istediğiniz sahibinden sayfasını açıp popup’ta “Bu sayfadaki ilanları sil” dersiniz; ilk basış kaç ilanın silineceğini gösterir, ikincisi siler. Ne zaman toplanmış olursa olsun o sayfadaki ilanlar silinir, takip listesindekiler korunur.
- **Takip listesi:** İlgilendiğiniz ilanları yıldızlayıp ayrıca filtreleyebilirsiniz; ilan tekrar okunduğunda işaret korunur.
- **Piyasa haritası ve fiyat grafiği:** Her ilan, fiyatı ile tahmini piyasa değerini karşılaştıran bir grafikte nokta olarak görünür (adil fiyat çizgisi ve ±%10 bandıyla). İlan detayında fiyatın zaman içindeki değişimi çizilir. Grafikler bağımlılıksız SVG'dir.
- **Fiyat geçmişi:** Aynı ilanı sonraki günlerde tekrar gördüğünüzde fiyat değişimi kaydedilir. "Fiyatı düşenler" ve "en uzun süredir yayında" filtreleri pazarlıkta işe yarar. Panelde ilan ayrıntısında ve ekspertiz raporunda fiyatın zaman çizgisi (indirimler yeşil, artışlar kırmızı nokta, piyasa ortası kesik çizgi) ve en az 3 haftadır yayında olan ilanda "X haftadır satılmıyor, pazarlığa açık olabilir" ipucu çıkar; ipucu benzer ilanların ortalama yayında kalma süresi ve satıcının indirim sayısıyla açıklanır. Yeniden yayınlanan ilanda süre ilk ilandan sayılır.
- **Kaportası okunmamış fırsatı aç:** Piyasa ilanlarındaki düğme, her basışta kaportası henüz okunmamış en ucuz fırsatı yeni sekmede açar; orada eklentiye basınca kaporta puanı panele eklenir. Sayfalar tek tek açılır (açılışlar arası en az 5 saniye, 2 dakikada en fazla 5 sekme; ortak sınır, aşağıya bakın), eklenti kendi kendine gezinmez.
- **Kaporta durumu (parça parça):** İlan sayfasını açıp analiz ettiğinizde, satıcının doldurduğu boya/değişen şeması okunur: değişen, boyalı ve lokal boyalı parçalar ayrı ayrı listelenir, 100 üzerinden **kaporta puanı** verilir. Kaporta puanı fiyat değerlendirmesinden **ayrı** tutulur ("uygun fiyat" ile "temiz kaporta" iki ayrı soru). Tavanı değişen araçlar fırsat listesinden çıkarılır. Şema ile ilan metni çelişiyorsa (şemada her şey orijinal ama açıklamada "boyalı" geçiyor gibi) **"Beyan çelişkili"** uyarısı çıkar. Şeması okunmamış ilan temiz sayılmaz. Bu bilgi satıcı beyanıdır, ekspertiz yerine geçmez.
- **Hasar bilgisi:** İlan detayındaki yapısal "Ağır Hasar Kayıtlı" alanı ile başlık ve satıcı açıklamasındaki "boyalı", "tramer", "ağır hasar kayıtlı" gibi ifadeler sınıflandırılır. "Değişen yok" gibi olumsuz ifadeler ayırt edilir. Ağır hasar beyanlı ilanlar karşılaştırma havuzuna alınmaz, böylece piyasa fiyatını aşağı çekmez.
- **Yalnızca otomobil ilanları:** Motosiklet, deniz aracı, hava aracı, karavan, ATV/UTV ve kiralık araç ilanları ile TL dışı fiyatlı ilanlar piyasa havuzuna alınmaz; popup hangi ilanın neden atlandığını yazar. Böylece bir tekne ya da motosiklet fiyatı otomobil piyasasını bozmaz.
- **Kondisyon seçimi (isteğe bağlı):** Stok aracının detayında “Ortalama / Çok iyi / Bakım ister” seçilebilir. Seçilmezse hesap değişmez; “Çok iyi” hedefi benzer ilanların fiyat dağılımındaki üst dilime (yaklaşık %75–%90), “Bakım ister” alt dilime taşır.
- **Aracımla karşılaştır:** Karşılaştırmalar sekmesi stokta araç varsa otomatik olarak onunla açılır; hesapta kullanılan her ilan, aracın yılına/km’sine göre düzeltilmiş fiyatı ve aracın fiyatıyla farkı ile listelenir. Satıra tıklayınca ilan sahibinden’de açılır.
- **Galeri modu:** Stok CSV'si (alış maliyeti, stoğa giriş tarihi) yüklenir. Maliyet altı ilanlar, 60 günü geçen araçlar ve piyasaya göre pahalı kalan araçlar önceliklendirilir.
- **Tek tıkla Excel:** Popup veya panelden “Excel’e aktar” gerçek bir .xlsx indirir: kalın başlıklar, sayı biçimli fiyatlar, filtre, fırsatlar üstte; ilk sütunda ve başlıkta her ilan için tıklanabilir sahibinden bağlantısı; numarası kayıtlı ilanlarda hazır mesajlı WhatsApp bağlantısı. Dosya bağımlılıksız üretilir (xlsx.js). Tüm veri (kayıtlı ilanlar, takip listesi, aramalar, bildirimler, sohbet geçmişi, ayarlar) tek dosyaya yedeklenip başka bilgisayarda birleştirerek ya da yerine geçerek geri yüklenebilir.

## Kurulum

1. Chrome'da `chrome://extensions` adresini açın, **Geliştirici modu**nu açın, **Paketlenmemiş öğe yükle** ile bu klasörü seçin.
2. sahibinden.com'da bir araç arama sonucu açın, eklenti simgesinden **Bu sayfayı analiz et** deyin.
3. Aynı modelin birkaç sayfasını analiz ettikçe tahminler güçlenir (aynı model için en az 4 benzer ilan gerekir). **Paneli aç** ile tüm sonuçları görün.

Projede örnek veya kurgusal veri yoktur: panel boş açılır ve yalnızca sizin analiz ettiğiniz gerçek ilanlarla, kendi stok kayıtlarınızla dolar.

### Başkasına kurmak (arkadaş, galeri)

1. GitHub’daki [Sürümler](https://github.com/batucengiz/oto-pusula/releases/latest) sayfasından en son **oto-pusula-<sürüm>.zip** dosyasını indirin.
2. Zip’i bir klasöre çıkarın; içindeki **KURULUM.txt** adımlarını izleyin (chrome://extensions → Geliştirici modu → Paketlenmemiş öğe yükle).
3. Her kullanıcının verisi kendi tarayıcısında ayrı tutulur. Paylaşmak için Excel’e aktar veya “Yedek indir” kullanılabilir.

Chrome ile aynı altyapıyı kullanan **Edge, Brave ve Opera** masaüstü tarayıcılarında da çalışır. Telefon tarayıcıları eklenti desteklemediği için mobilde çalışmaz.

Yeni paket üretmek için: `npm run package` → `dist/oto-pusula-<sürüm>.zip`

## Mimari

```
popup.js ──executeScript──▶ extract.js   (yalnızca açık sekmede, salt okunur, ham metin toplar)
    │
    ▼
listing.js  (DOM'dan bağımsız: ham metin → araç kaydı; marka/model/motor, hasar beyanı)
    │
    ▼
core.js     (fiyat motoru: eşleştirme, düzeltme, ortanca/aralık, güven; fiyat geçmişi birleştirme)
    │
    ▼
store.js ◀── dashboard.js  (panel: piyasa, stok, karşılaştırmalar; chrome.storage değişikliğiyle canlı güncellenir)

alerts.js    (kayıtlı aramalar: kriter eşleştirme, analizde yeni/indirimli ilan bildirimi, sessiz saatler; ağ isteği yok)
alerts-ui.js (panelde Bildirimler görünümü, zil ve okunmamış sayısı, simge rozeti)

expertise-ui.js (renk kodlu araç şeması, parça ve yapısal kontrol tabloları; popup ve rapor sayfası)
expertise.js (ekspertiz yorumu: ilan yazısı ve sayfadaki ekspertiz bölümü → parça parça bulgu, şema çelişkisi, risk, pazarlık etkisi; ağ isteği yok)
negotiation.js (pazarlık önerisi: açılış / hedef / en fazla, gerekçeler ve satıcıya hazır teklif mesajı; ağ isteği yok)
flip.js (galeri alım-satım kâr hesabı: maliyet, kâr, başa baş, satış süresi; değerler cihazda; ağ isteği yok)
seller.js (satıcı profili: galeri mağaza adı ve yetki belge no. ile kayıttaki aynı satıcının ilanları, piyasaya göre fiyat eğilimi; kişi adı saklanmaz; ağ isteği yok)
loan.js (taşıt kredisi hesaplayıcı: aylık taksit, toplam faiz, vade karşılaştırması, taksit/gelir oranı; girdiler cihazda; ağ isteği yok)
assistant.js (ilan sohbeti: core.js sonuçlarını yapay zekaya bağlam olarak verir; satıcı soruları, teklif gerekçesi; ağ isteği yok)
ai-setup.html/js/css (Gemini anahtarı kurulum sihirbazı)
chat.css (asistan tasarımı)
chat-list-ui.js (Sohbetler paneli: yeni sohbet, arama, sabitle, yeniden adlandır, sil; ağ isteği yok)
remote-ai.js (isteğe bağlı: kullanıcının kendi Gemini API anahtarıyla bulut yapay zekası; anahtar yoksa hiç çalışmaz)
```

**Tasarım kararları**

- **DOM katmanı ince tutuldu.** `extract.js` yalnızca seçicilerle metin toplar. Tüm yorumlama `listing.js` içindeki saf fonksiyonlarda yapılır. Bu sayede ayrıştırma mantığı tarayıcı olmadan test edilebilir, site yapısı değişirse yalnızca tek bir dosya güncellenir.
- **Açıklanabilir tahmin.** Kara kutu yerine, hangi ilanların hangi düzeltmeyle kullanıldığı detay penceresinde gösterilir. Az örnek, eski veri veya geniş dağılım güven düzeyini düşürür, "az veri" durumunda fırsat etiketi verilmez.
- **İki katmanlı tahmin.** Önce açıklanabilir "benzer ilan" yöntemi denenir; düzeltme oranları sabit varsayım yerine log-fiyat üzerinde ridge regresyonla veriden öğrenilir. Benzer ilan yetmezse aynı regresyon modeli doğrudan tahmin yapar. Model, fiziksel olarak anlamsız katsayı çıkarırsa (ör. eski araç daha pahalı) kullanılmaz. Sentetik piyasa testleri, modelin bilinen değer kaybı oranlarını geri bulduğunu doğrular.
- **Kademeli eşleştirme.** Önce aynı motor, paket ve kasa tipindeki ilanlar aranır. Yeterli ilan yoksa sırasıyla paket ve kasa tipi gevşetilir, motor/yakıt/vites asla gevşetilmez. Gevşetme yapıldıysa güven düzeyi düşürülür ve gerekçede yazılır.
- **Bağlama duyarlı ayrıştırma.** Model aramasında önce marka bulunur. Markasız metinlerde "2008" gibi model adları yıl sanılmaz. Motor hacmi ararken fiyattaki "1.300.000" ifadesi "1.3" ile karıştırılmaz.

## Neden ban riski düşük?

sahibinden 2024'te, ilan sayfasına kendi panelini ekleyen bir fiyat geçmişi eklentisinin kullanıcılarının girişini geçici olarak engelledi ([Webtekno](https://www.webtekno.com/sahibinden-com-fiyat-gecmisi-eklentisi-engelledi-h145720.html)). Oto Pusula bu yüzden farklı tasarlandı ve bu kurallar testlerle korunuyor:

- Sayfaya hiçbir şey eklemez veya değiştirmez; okuyucu (`extract.js`) salt okunurdur.
- Arka planda ya da kendiliğinden çalışan kod yoktur (içerik betiği, arka plan betiği yok); yalnızca düğmeye basınca bir kez çalışır.
- Sitenin yoklayabileceği eklenti dosyası (`web_accessible_resources`) ve siteyle iletişim kanalı yoktur.
- sahibinden'e veya başka bir sunucuya istek atmaz, veri göndermez, otomatik gezinmez, "Telefonu göster" gibi düğmelere basmaz.

Yine de sitenin iç sistemleri bilinemez; tam garanti verilemez. Önerilen kullanım: normal hızda gezinmek ve mümkünse hesaba giriş yapmadan kullanmak.

## Spam ve kötüye kullanım koruması

Eklenti yoğun kullanılsa bile (ör. bir galeride) kullanıcının WhatsApp veya sahibinden hesabını riske atmaması için sınırlar ürünün içindedir:

| Koruma | Sınır |
|---|---|
| Yeni satıcıya WhatsApp | İki yeni satıcı arasında en az 1 dakika; 10 dakikada en fazla 5, 24 saatte en fazla 20 |
| Aynı satıcıyla tekrar yazışma | Serbest, sayaca eklenmez |
| Satıcı numarası kaydetme | 24 saatte en fazla 30 (toplu numara toplamayı önler) |
| Hızlı gezinme | 2 dakikada 8+ sayfa analizinde "yavaşlayın" uyarısı |
| sahibinden'de ilan açma (sohbet bağlantıları ve kartları, panelin "Aç" düğmeleri, tablo satırları, ilan adı bağlantıları, karşılaştırma penceresi) | Açılışlar arasında en az 5 saniye; 2 dakikada en fazla 5 sekme. Popup ve panel aynı sayacı kullanır, "hepsini aç" yoktur. Sınır aşılınca sekme açılmaz, "Biraz yavaşlayın" uyarısı ve kalan süre gösterilir |

Sayaçlar "Yerel verileri temizle" ve yedek geri yükleme ile sıfırlanmaz. Yazışma kaydında telefon numarası tutulmaz; yalnızca hangi ilanın satıcısına ne zaman yazıldığı tutulur.

Ticari kullanımda (galeri) satıcı numaralarının saklanması kişisel veri işlemedir; KVKK yükümlülükleri kullanıcıya aittir. Eklenti toplu mesaj göndermez, mesajı her seferinde kullanıcı gönderir.

## Güvenlik ve sınırlar

- İzinler yalnızca `activeTab` ve `scripting`. Eklenti sadece kullanıcı düğmeye bastığında, o anki sekmeye bir kez erişir. Arka plan betiği, içerik betiği veya kalıcı site izni yoktur.
- Eklenti hiçbir siteye kendisi istek atmaz, otomatik gezinme veya toplu tarama yapmaz. Sunucu yoktur, veri cihazdan çıkmaz.
- İlan sohbeti varsayılan olarak Chrome'un cihazda çalışan yapay zekasını (`LanguageModel`) kullanır; ağ isteği veya ek izin gerektirmez. Tek dış istek, kullanıcı kendi Gemini API anahtarını girerse `generativelanguage.googleapis.com` adresinedir (testlerle denetlenir). Sohbet sayfaya eklenmez, sahibinden'e istek atmaz, yalnızca popup'ta görünür.
- Harici kütüphane veya uzak betik yoktur. İçe aktarılan metin HTML olarak çalıştırılmaz, sadece `https://www.sahibinden.com/ilan/...` bağlantıları saklanır. CSV dışa aktarmada formül enjeksiyonu engellenir. Bu kurallar testlerle denetlenir.
- Sonuçlar ekspertiz, resmi değerleme veya satış fiyatı garantisi değildir. Hasar bilgisi satıcının beyanıdır.
- Kişisel kullanım içindir. Toplanan verileri yeniden yayınlamayın ve sitenin kullanım koşullarına uyun.
- Seçiciler sahibinden.com'un sayfa yapısına bağlıdır. Site değişirse `extract.js` güncellenmelidir.
- **Kapasite:** En fazla 5.000 ilan saklanır; panel 5.000 ilanla yaklaşık 1 saniyede açılır. Her tahmin, yıl ve km olarak en yakın 120 benzer ilanla yapılır. Kayıtlar eklentinin kendi deposunda (`chrome.storage.local`, `unlimitedStorage`) tutulur; eski sürümlerin `localStorage` kaydı ilk açılışta otomatik aktarılır. Eklenti dışı ortamda (testler) depo dolarsa takipte olmayan ve numarası kaydedilmemiş, en uzun süredir görülmeyen ilanlar silinerek yer açılır.
- Ayrıntılı gizlilik politikası: [docs/GIZLILIK.md](docs/GIZLILIK.md)

## Sürüm notları

- **7.2 (yakında):** Panelde karanlık ve aydınlık mod. Varsayılan bilgisayarın temasını izler; seçim hatırlanır, yazdırılan raporlar aydınlık çıkar.
- **7.1:** **Fırsat puanı (0–100):** fiyat, kaporta ve satıcı beyanı tek sıralamada; fırsat listesi, popup ve Excel bu puana göre sıralanır. Motosiklet, deniz aracı, karavan gibi otomobil dışı kategoriler piyasa havuzundan çıkarıldı.
- **7.0:** Yeni pusula simgesi; EUR/USD fiyatlı ve kiralık araç ilanları atlanır, "Hasarlı Araçlar" kategorisi riskli sayılır; tarihler yerel güne göre yazılır; küçük arayüz efektleri (hareketi azalt ayarında kapalı).
- **6.x:** Bütün marka ve modeller, parça bazlı kaporta puanı, çelişkili beyan uyarısı, okunan sayfalar ve silme araçları, tek tıkla Excel, WhatsApp akışı ve spam sınırları.

Tüm sürümler ve indirilebilir paketler: [Sürümler](https://github.com/batucengiz/oto-pusula/releases)

## Geliştirme

```bash
npm install     # ilk sefer: test ve denetim araçlarını kurar
npm test        # tüm testler: fiyat motoru, ilan okuma, kaporta/eksper, panel, popup, sohbet ve yapay zeka, yedekleme, ban kuralları
npm run lint    # kod denetimi (ESLint) ve biçim kontrolü (Prettier)
npm run format  # biçimi düzeltir (lint:fix ESLint düzeltmelerini de yapar)
npm run check   # lint + test, PR açmadan önce bunu çalıştırın (CI de aynısını yapar)
npm run dev     # paneli http://127.0.0.1:4173 adresinde önizler (popup için eklenti olarak yükleyin)
npm run package # dağıtım zip'i: dist/oto-pusula-<sürüm>.zip
npm run verify-page -- "fixtures/sayfa.html"   # kaydedilmiş gerçek sayfayı okuyucudan geçirir
```

Eklentinin çalışma zamanı bağımlılığı yoktur. Geliştirme için Node.js 20+ ve `npm install` (testler için jsdom, kod denetimi için ESLint ve Prettier) yeterlidir. Sürüm geçmişi [CHANGELOG.md](CHANGELOG.md) dosyasındadır.

### VS Code

Klasörü VS Code ile açınca önerilen eklentiler (ESLint, Prettier, EditorConfig) sorulur; kurun. Ayarlar depodadır (`.vscode/`):

- Kaydedince dosya Prettier ile biçimlenir, ESLint düzeltmeleri uygulanır. Satır sonu her zaman LF'dir (`.gitattributes`, `.editorconfig`), böylece Windows'ta da `npm run lint` temiz geçer.
- **Ctrl+Shift+B** "Hepsini kontrol et" (lint + test) görevini çalıştırır; diğer görevler **Terminal → Run Task** altında: testler, denetim, biçim düzeltme, panel önizleme, zip paketi.
- **F5 / Çalıştır ve Hata Ayıkla**: açık test dosyasını tek başına çalıştırma, tüm testler, panel önizleme (tarayıcıyı açar) ve açık kayıtlı sayfayı `verify-page` ile doğrulama.
- Gezginde test ve stil dosyaları ait oldukları dosyanın altında toplanır; `node_modules`, `dist` ve `fixtures` aramalarda görünmez.

Depo `.gitattributes` gelmeden önce Windows'ta CRLF ile açıldıysa bir kez `git add --renormalize .` sonra `git status` ile kontrol edin; dosya içeriği değişmez, yalnızca satır sonları düzelir.

### Gerçek sayfa doğrulaması

sahibinden sayfa yapısını değiştirdiğinde okuyucunun bozulup bozulmadığı, kaydedilmiş bir sayfa ile kontrol edilir:

1. Chrome'da bir arama sonucu veya ilan sayfası açın (telefon okumasını denemek için önce "Telefonu göster"e basın).
2. **Ctrl+S → "Web sayfası, Tamamı"** ile `fixtures/` klasörüne kaydedin.
3. `npm run verify-page -- "fixtures/sayfa.html"` raporu okunan/atlanan alanları gösterir; `npm test` de bu sayfaları otomatik dener.

Sayfanın kendi betikleri çalıştırılmaz, ağ isteği yapılmaz. `fixtures/` depoya gönderilmez (site içeriği ve satıcı bilgisi içerir).

## Yol haritası

- Tamamen orijinal ve boş şemalı ilan sayfalarıyla kaporta okuyucusunun gerçek sayfa doğrulaması
- Chrome Web Mağazası yayını (gizlilik politikası hazır: docs/GIZLILIK.md)
- Mobil uyumlu popup ve koyu tema
- arabam.com gibi başka ilan siteleri için okuyucu (aynı fiyat motoru ile)
- Anlık bildirim, SMS/e-posta: yalnızca sahibinden ile resmî bir veri anlaşması ya da API olursa (bkz. docs/BILDIRIM-YOL-HARITASI.md)

## Geliştirici

**Batuhan Cengiz** · [github.com/batucengiz](https://github.com/batucengiz) · [LinkedIn](https://www.linkedin.com/in/batuhan-cengiz-65199b417/)

## Lisans

© 2026 Batuhan Cengiz. Tüm hakları saklıdır. Kod yalnızca incelenmek ve değerlendirilmek için açıktır; izinsiz kopyalanamaz, yeniden yayımlanamaz, satılamaz veya ticari amaçla kullanılamaz. Ayrıntılar: [LICENSE](LICENSE).
