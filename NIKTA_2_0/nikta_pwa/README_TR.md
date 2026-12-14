# NİKTA 2.0 – Python gerektirmeyen PWA projesi

NİKTA 2.0; HTML, CSS ve JavaScript ile hazırlanmış, tarayıcıda çalışan bir araştırma prototipidir. Uygulamayı geliştirmek veya çalıştırmak için Python gerekmez.

## Proje dosyaları

- `index.html`: Ana sayfa, test, sonuç ve simülasyon ekranları
- `styles.css`: Mobil ve masaüstü uyumlu arayüz
- `app.js`: Rakam gösterimi, 2-aşağı / 1-yukarı adaptif basamak algoritması, tepki süresi, sonuç grafiği, CSV ve sentetik simülasyon
- `manifest.webmanifest`: PWA uygulama tanımı
- `sw.js`: Çevrimdışı önbellekleme
- `icons/`: Uygulama simgeleri

## En kolay çalıştırma: Visual Studio Code

1. ZIP dosyasını bir klasöre çıkarın.
2. Visual Studio Code'u açıp `nikta_pwa` klasörünü seçin.
3. Extensions bölümünden **Live Server** eklentisini kurun.
4. `index.html` dosyasına sağ tıklayıp **Open with Live Server** seçin.
5. Uygulama tarayıcıda açılır. Bu işlem için Python kurulumu gerekmez.

Alternatif olarak klasörü HTTPS destekleyen statik bir barındırma servisine yükleyebilirsiniz. PWA kurulumu ve çevrimdışı çalışma için HTTPS veya `localhost` gerekir. HTML dosyasını doğrudan `file://` ile açmak PWA özelliklerini etkinleştirmez.

## Cihazlarda kullanma

- **Android:** HTTPS üzerinden yayımlanan adresi Chrome'da açın; menüden “Uygulamayı yükle” veya “Ana ekrana ekle” seçeneğini kullanın.
- **iPhone / iPad:** HTTPS adresini Safari'de açın; Paylaş menüsünden “Ana Ekrana Ekle” seçeneğini kullanın. iOS'ta PWA özellikleri tarayıcı ve sürüme göre değişebilir.
- **Windows / macOS:** Destekleyen Chrome veya Edge sürümünde adres çubuğundaki yükleme seçeneğini ya da tarayıcı menüsünü kullanın.

PWA olarak yüklenmek, uygulamanın kendiliğinden Google Play veya App Store'da yayımlanması anlamına gelmez. Mağaza yayını istenirse ayrıca paketleme ve mağaza süreçleri gerekir.

## Test algoritmasının mevcut prototip ayarları

- Sayısal kontrast parametresi: 0.02–1.00
- Başlangıç parametresi: 0.80
- İki ardışık doğru cevapta parametre azaltılır; bir yanlış cevapta artırılır.
- İlk dört yön değişimine kadar log10 ölçeğinde 0.15; sonrasında 0.075 adım kullanılır.
- En fazla 100 deneme veya 12 yön değişimi
- 12 yön değişimi tamamlanırsa son 8 yön değişiminin logaritmik ortalamasından sayısal tahmin hesaplanır.

Bu değerler prototip ayarlarıdır; bilimsel geçerliliği kanıtlanmış klinik eşikler değildir. Proje raporundaki yöntemle karşılaştırılmalı ve araştırma danışmanıyla doğrulanmalıdır.

## Bilimsel ve teknik sınırlamalar

1. NİKTA 2.0 tanı koymaz ve tıbbi tarama aracı olarak sunulmamalıdır.
2. `contrast_numeric`, piksel değerlerinden türetilen yazılımsal bir parametredir; kalibre edilmiş fiziksel luminans veya Michelson kontrastı ölçümü değildir.
3. Ekran parlaklığı, gamma, ekran türü, tarayıcı ölçeklemesi ve ortam ışığı cihazlar arasında farklılık yaratır. Kalibrasyon olmadan farklı cihazların sonuçları doğrudan karşılaştırılmamalıdır.
4. Sentetik simülasyonlar gerçek katılımcı verisi değildir; yalnızca yazılım davranışını incelemeye yarar.
5. Gerçek katılımcılarla çalışma yapılacaksa okul/kurum danışmanlığı, veli izni, katılımcı bilgilendirmesi ve gerekli etik/kurumsal izin süreçleri tamamlanmalıdır.
6. Katılımcıların ad, telefon, adres gibi doğrudan tanımlayıcı bilgilerini bu prototipe girmeyin.

## Geliştirme için sonraki adımlar

1. Algoritmanın sınır koşullarını otomatik testlerle doğrulamak.
2. Ekran boyutu ve yön değişikliklerinde test görünümünü kontrol etmek.
3. Kontrollü bir ekran kalibrasyon yöntemi tasarlamak.
4. Katılımcı kodu, oturum yönetimi ve veri güvenliği gereksinimlerini danışmanla belirlemek.
5. Gerçek veri toplamadan önce kullanılabilirlik ve teknik pilot test yapmak.
