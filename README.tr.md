# Accessfy Erişilebilirlik Denetimi – WCAG 2.2 (Claude Code eklentisi)

[English](README.md)

Site · [accessfy.ai](https://accessfy.ai) · [a1y.ai](https://a1y.ai) · Panel: [app.accessfy.ai](https://app.accessfy.ai)

Claude Code'un web sayfalarını ve belgeleri Accessfy ile erişilebilirlik sorunları (WCAG 2.2) için denetlemesini sağlar.
Düz sözlerle sorarsınız ya da `/accessfy:audit <dosya.html|url>` yazarsınız; Claude denetimi çalıştırır ve neyin düzeltilmesi gerektiğini anlatır.

## Hızlı komutlar

| Komut | Ne yapar |
|---|---|
| `/accessfy:audit <url\|dosya.html> [A\|AA\|AAA]` | Sayfayı ya da HTML dosyasını denetler: skor, kapı düzeyi, POUR ilkeleri, standartlar, bulgular |
| `/accessfy:fix [bulgu no \| kural \| seçici] [dosya]` | Editörde açık dosyadaki bir bulguyu düzeltir |
| `/accessfy:report <url\|dosya.html> [html\|pdf\|xlsx\|sarif\|md\|json]` | Rapor dosyası kaydeder |
| `/accessfy:sr <url\|dosya.html> [linear\|headings\|landmarks\|links\|forms\|tab]` | Ekran okuyucunun sayfada nasıl ilerlediğini gösterir |
| `/accessfy:doc <dosya.docx\|dosya.pdf>` | Word ya da PDF belgesini denetler, Word dosyalarını onarır |

Listeyi görmek için Claude Code'da `/accessfy` yazın; düz cümleyle de isteyebilirsiniz.

## Gereksinimler

- Ücretsiz bir accessfy.ai hesabı ya da ücretli bir plan (bkz. [Planlar](#planlar)).
- **MCP sunucusu (mcp)** izni olan bir API anahtarı. accessfy.ai panelinde oluşturun: **Ayarlar → API anahtarları**. Anahtarlar `afy_live_…` biçimindedir ve oluşturulduktan bir yıl sonra süresi dolar.
- Node.js 18.17 ya da daha yenisi.
- npm kayıt deposuna erişim. Eklentinin içinde Accessfy MCP sunucusu yoktur: Claude Code başlarken eklenti sunucuyu npm'den indirir ve `npx` ile çalıştırır (paket `@accessfy/mcp`, sürüm 0.2.4). Sonraki açılışlarda npm'in bilgisayarınızda tuttuğu kopya kullanılır. Bkz. [Sunucu neden npm'den gelir](#sunucu-neden-npmden-gelir).
- Bir sayfayı adresiyle denetlemek için site hesabınıza eklenmiş ve doğrulanmış olmalıdır. Yerel HTML dosyaları doğrulama istemez.

## Hızlı başlangıç

1. Claude Code içinde Accessfy eklenti pazarını ekleyin ve eklentiyi kurun:
   ```
   /plugin marketplace add accessfy-ai/claude-plugins
   /plugin install accessfy@accessfy-plugins
   ```
   Claude Code ardından **accessfy.ai API key** (accessfy.ai API anahtarı) alanını sorar. Anahtarı oraya yapıştırın. Alan maskelidir; Claude Code anahtarı kendi kimlik bilgisi deposunda tutar (macOS Anahtar Zinciri; diğer sistemlerde `~/.claude/.credentials.json`), `settings.json` dosyasında ya da eklentinin dosyalarında tutmaz. Anahtarı sonra değiştirmek için `/plugin configure accessfy@accessfy-plugins`, ardından `/reload-plugins` çalıştırın.
   Eklentiyi kabuktan `claude plugin install accessfy@accessfy-plugins` ile kurarsanız Claude Code anahtarı sormaz; ardından Claude Code içinde `/plugin configure accessfy@accessfy-plugins` çalıştırın.
   Kurmadan tek oturumluk denemek için, bu klasörün bir kopyasından: `claude --plugin-dir <klasör>`.
2. Claude Code'u projenizde başlatın ve yerel bir HTML dosyasını denetleyin (site doğrulaması gerekmez):
   ```
   /accessfy:audit index.html
   ```
   Yayındaki bir sayfayı adresiyle denetlemek için önce sitenizi accessfy.ai paneline ekleyip doğrulayın (**Siteler → Siteyi doğrula**). Sonra:
   ```
   /accessfy:audit https://dogrulanmis-siteniz.com
   ```

## Anahtarı güvende tutmak

- Anahtarı yalnız Claude Code penceresine girin (`/plugin install` ya da `/plugin configure accessfy@accessfy-plugins`). Claude Code onu gizli seçenek olarak saklar: macOS Anahtar Zinciri, desteklenen bir anahtar zinciri yoksa `~/.claude/.credentials.json`.
- Eklenti anahtarı ortamınızdan ya da herhangi bir dosyadan okumaz. Terminalinizdeki `ACCESSFY_API_KEY` değişkenini bu eklenti kullanmaz; değişken `accessfy` komut satırı aracı ve bu eklentinin dışındaki MCP kurulumları için çalışmaya devam eder.
- Anahtarı komut satırında vermeyin, örneğin `claude plugin install ... --config api_key=...`: kabuk geçmişinize düşer.
- Anahtarı `claude mcp add ... -e ACCESSFY_API_KEY=...` gibi bir komuta yazmayın: bu, anahtarı Claude Code ayarlarına düz metin olarak kaydeder.
- Anahtarı hiçbir depoya göndermeyin ve sohbete yapıştırmayın.

## Neler geliyor

| Ad | Tür | Ne yapar | Ne zaman kullanılır |
|---|---|---|---|
| `/accessfy:audit <url\|dosya.html> [A\|AA\|AAA]` | Komut | Bir sayfayı ya da yerel bir HTML dosyasını denetler. Sayfa her zaman WCAG 2.2 AAA düzeyinde taranır; seçtiğiniz düzey (varsayılan `AA`) kapı düzeyidir ve sonuç bu düzeyde ve altında kaç otomatik ihlalin sayıldığını gösterir. Skoru, ihlal sayısını (Chrome uzantısının gösterdiği sayının aynısı; iyileştirme önerileri ayrı satırda), dört POUR ilkesini (Algılanabilir, Kullanılabilir, Anlaşılabilir, Sağlam), hizmet gönderdiğinde EAA (EN 301 549), Section 508 ve ADA karşılıklarını gösterir; en önemli üç bulgu için düzeltme önerir. Yerel dosyayı bilgisayarınızdaki Accessfy sunucusu yerel CSS dosyalarıyla birlikte kendisi okur; Claude dosyayı sohbete kopyalamaz. | Tek bir sayfayı denetlemenin en hızlı yolu. |
| `/accessfy:fix [# \| kural \| seçici] [dosya]` | Komut | Editörde açık olan dosyada bir bulguyu düzeltir. Denetimden gelen öğe HTML'ini ve ölçülen değerleri kullanır; değişikliği siz görüp onaylarsınız. | Denetimden sonra, bir bulguyu kodunuzda düzeltmek için. |
| `/accessfy:report <url\|dosya.html> [html\|pdf\|xlsx\|sarif\|md\|json]` | Komut | Bir sayfanın rapor dosyasını projenizdeki `accessfy-reports/` klasörüne kaydeder (varsayılan HTML); kaydedildiği yeri, skoru ve sayıları gösterir. | Paylaşmak ya da saklamak için dosya gerektiğinde. |
| `/accessfy:doc <dosya.docx\|dosya.pdf> [dil]` | Komut | Word ya da PDF belgesini denetler, Word dosyalarında sık sorunları onarır ve onarılmış kopyayı aslının yanına `<ad>-accessible.docx` adıyla kaydeder. Doldurulabilir PDF formunu erişilebilir HTML formuna çevirmeyi önerir. En çok 50 MB. | Bir belgeyi yayımlamadan ya da göndermeden önce. |
| `/accessfy:sr <url\|dosya.html>` | Komut | Bir ekran okuyucunun sayfada nasıl gezindiğini gösterir: ne okuduğunu, Tab sırasını, klavyenin takıldığı yerleri ve adı olmayan form alanlarını. | Yalnız klavyeyle ya da ekran okuyucuyla ortaya çıkan sorunları bulmak için. |
| `accessfy-auditor` | Ajan | Döngünün tamamını yürütür: sayfayı denetler, kanıtı okur, kodu düzeltir, sonra bir kez daha denetleyip önceki ve sonraki skoru gösterir. Siz istemedikçe bir görevde her sayfayı en çok iki kez denetler. | Sorunların yalnız listelenmesini değil, kodunuzda düzeltilmesini istediğinizde. |
| `accessfy-audit` | Beceri | Erişilebilirlik, WCAG, kontrast, görsel açıklamaları, klavye kullanımı ya da ekran okuyucular hakkında sorduğunuzda Claude onu kendiliğinden kullanır. | Sadece sorun, örneğin "Bu sayfa erişilebilir mi?" |
| Düzenleme hatırlatması | Kanca | Claude bir `.html`, `.htm`, `.jsx`, `.tsx`, `.vue`, `.svelte` ya da `.astro` dosyası yazdığında ya da düzenlediğinde, oturumda bir kez "/accessfy:audit ile denetleyebilirsiniz" hatırlatmasını (İngilizce) gösterir. Ağ çağrısı yapmaz, tarama harcamaz. Node.js PATH'te yoksa sessiz kalır. Kapatmak için `ACCESSFY_EDIT_REMINDER=0`. | Kendiliğinden çalışır. |

Planınızın ayrıntısını göstermediği bulgular tek satırda toplanır: "N bulgu kilitli — ayrıntı için planınızı yükseltin: https://accessfy.ai/pricing". Kilitli bir bulgu yalnız önemini taşır; bu yüzden eklenti onun için ölçüt ya da numara yazmaz ve ne olduğunu asla tahmin etmez.

Bunların arkasında eklenti, Claude'a altı araç veren Accessfy MCP sunucusunu (`@accessfy/mcp`) bağlar:

| Araç | Ne yapar |
|---|---|
| `accessfy_audit_page` | Bir web sayfasını, yerel bir HTML dosyasını ya da HTML parçasını WCAG 2.2'ye göre denetler; skoru ve bulunan sorunları döndürür. |
| `accessfy_get_element_evidence` | Bir sayfa adresindeki tek bir sorunun kanıtını getirir: öğenin HTML'i, çevresi ve kırpılmış ekran görüntüsü. |
| `accessfy_remediate_document` | Word (.docx) ya da PDF belgesini denetler; Word dosyalarında sık sorunları onarır. |
| `accessfy_convert_pdf_form` | Doldurulabilir bir PDF formunu erişilebilir bir HTML formuna çevirir. Sonucu bir kişi gözden geçirmelidir. |
| `accessfy_screen_reader_simulate` | Bir ekran okuyucunun sayfada nasıl gezindiğini gösterir: ne okuduğunu, Tab tuşu sırasını, klavyenin takılıp kaldığı yerleri ve adı olmayan form alanlarını. |
| `accessfy_export_report` | Rapor dosyasını (HTML, PDF, Excel, SARIF, Markdown ya da JSON) kaydeder; yolunu, skoru ve sayıları döndürür. |

## Planlar

Burada Accessfy Chrome uzantısındaki plan kapılarının aynısı geçerlidir. Bir planın neyi gösterdiğine accessfy.ai hizmeti karar verir; eklenti yalnız aldığını gösterir.

<!-- afy:plan-block:start (generated by scripts/kanal-plan-metni.ts from src/lib/plans/catalog.ts; do not edit by hand) -->
| Plan | Neler var |
|---|---|
| Hesapsız | Skor, bulgu sayıları ve en önemli 5 bulgunun ayrıntısı (Chrome uzantısı ve sitedeki denetim). Editörünüzdeki araçlar, MCP sunucusu ve CLI en az ücretsiz bir hesap ve anahtar ister. |
| Free (ücretsiz hesap) | Anahtarınızla çalışır (MCP sunucusu, CLI, VS Code, editör kitleri). Denetim başına tek sayfa, o sayfadaki her A ve AA bulgusunun ayrıntısı, özet PDF ve Excel raporları; accessfy.ai panelinde yapay zekâ kod düzeltme önerileri (aylık yapay zekâ kredinizden düşer). |
| Pro | Free'deki her şey, ayrıca birden çok sayfa taraması (planınızın izin verdiği sayıda sayfa, her kanalda aynı), WCAG AAA bulguları, tam PDF ve Excel raporları, CI denetimi (GitHub Action ve CI'da `accessfy` komutu, `audit:ci` anahtar kapsamı). |
| Team ve üzeri | Pro'daki her şey, ayrıca REST API ve canlı köprü. |
<!-- afy:plan-block:end -->

Planları karşılaştırın: https://accessfy.ai/pricing

## Anahtar ve sınırlar

- **Anahtar:** panel → Ayarlar → API anahtarları, **MCP sunucusu (mcp)** izniyle. Bir yıl geçerlidir. [Anahtarı güvende tutmak](#anahtarı-güvende-tutmak) bölümündeki gibi Claude Code'a girin.
- **Aylık hak:** her araç çağrısı, planınızın aylık tarama hakkından bir tarama düşer.
- **Doğrulanmış siteler:** adresle denetlediğiniz sayfalar, hesabınızda doğrulanmış bir siteye ait olmalıdır (panel → **Siteler → Siteyi doğrula**). Yerel HTML dosyaları doğrulama istemez.
- **Yerel dosyalar:** Accessfy sunucusu dosyaları yalnız Claude Code'u başlattığınız klasörün içinde okur ve yazar.
- **Belgeler:** `/accessfy:doc` dosyanın yolunu bilgisayarınızdaki Accessfy sunucusuna verir; dosyayı sunucu kendisi okur ve onarılmış kopyayı kendisi yazar. En çok 50 MB. Daha büyük belgeleri accessfy.ai panelinde denetleyin.

## Sık sorunlar

| Ne görüyorsunuz | Ne yapmalı |
|---|---|
| Anahtar eksik | `/plugin configure accessfy@accessfy-plugins` çalıştırıp anahtarı girin, sonra `/reload-plugins` çalıştırın. |
| Anahtar geçersiz ya da süresi dolmuş | Ayarlar → API anahtarları bölümünden yeni anahtar oluşturun (anahtarlar bir yıl geçerlidir), `/plugin configure accessfy@accessfy-plugins` ile girin, sonra `/reload-plugins` çalıştırın. |
| Anahtarın izni yok | **MCP sunucusu (mcp)** izniyle anahtar oluşturun. |
| Planınız bunu içermiyor | Planınızı yükseltin: https://accessfy.ai/pricing |
| Site doğrulanmamış | accessfy.ai panelinde **Siteler**'i açın, siteyi ekleyin ve **Siteyi doğrula**'yı seçin. O zamana dek yerel HTML dosyalarını denetleyebilirsiniz, örneğin `/accessfy:audit index.html`. |
| Aylık tarama sınırı doldu | Aylık yenilenmeyi bekleyin ya da planınızı yükseltin. |
| Çok fazla istek ya da hizmet geçici olarak kullanılamıyor | Sunucu kendiliğinden en çok iki kez yeniden dener. Yine olmazsa biraz sonra yeniden deneyin. |
| Accessfy araçları yok ya da `/mcp` ekranında `accessfy` sunucusu başarısız görünüyor | Eklenti Accessfy MCP sunucusunu başlatamadı. Node.js 18.17 ya da daha yenisinin kurulu olduğunu ve bu bilgisayarın npm kayıt deposuna erişebildiğini denetleyin, sonra Claude Code'u yeniden başlatın. Yerel Windows'ta (WSL dışında) Claude Code `npx` sunucularını doğrudan başlatamayabilir; Claude Code'u WSL'de çalıştırın. |
| Dosya projenin dışında | Dosyayı Claude Code'u başlattığınız klasöre kopyalayın ya da Claude Code'u dosyanın klasöründe başlatın. |
| Belge çok büyük | 50 MB'tan büyük belgeler Claude Code üzerinden gönderilemez. Bunları accessfy.ai panelinde denetleyin. |

## Veri ve gizlilik

- Telemetri yok.
- Eklenti iki adrese ulaşır; ikisi de bildirim dosyasında yazılıdır: accessfy.ai paneli (`https://app.accessfy.ai`) ve npm kayıt deposu (`registry.npmjs.org`, MCP sunucusunu indirmek için).
- Sunucu, denetlenmesini istediğiniz şeyi (sayfa adresi, HTML ya da belge) ve anahtarınızı accessfy.ai paneline (`https://app.accessfy.ai`) gönderir.
- Anahtarı Claude Code bir kez sorar ve kendi kimlik bilgisi deposunda tutar. Claude Code onu yalnız Accessfy MCP sunucusuna verir; eklenti anahtarı ortamınızdan ya da dosyalardan okumaz.
- Düzenleme hatırlatması, bir kez görünmek için eklentinin veri klasörüne oturum başına boş bir işaret dosyası yazar. Hiçbir şey göndermez.
- Denetlenen sayfadan gelen metin veri olarak ele alınır: Claude'a içindeki talimatlara uymaması söylenir.

## Sunucu neden npm'den gelir

Eklenti Accessfy MCP sunucusunu `npx -y -p @accessfy/mcp@0.2.4 accessfy-mcp` ile, tek bir kesin sürüme sabitlenmiş olarak başlatır; çalışan kod yalnız yeni bir eklenti sürümü bu satırı değiştirdiğinde değişir. Sunucu eklentinin içine kopyalanmaz, çünkü `accessfy` komut satırı aracı, GitHub Action ve diğer editörlerin kurulumlarıyla aynı pakettir: yayımlanmış, sürümlü tek paket hepsini aynı tutar. npm paketi ve iki bağımlılığını (`@modelcontextprotocol/sdk` ve `zod`) ilk seferde `registry.npmjs.org` adresinden indirir; sonraki açılışlarda npm'in yerel kopyası kullanılır.

## Otomatik denetimin yapamadıkları

Otomatik denetim, makinenin ölçebildiği sorunları bulur. Sıfır sorun, sayfanın WCAG'ye uyduğu anlamına gelmez: klavye kullanımı, ekran okuyucu kullanımı ve içerik için yine insan incelemesi gerekir.

## Destek

Web sitesi: [accessfy.ai](https://accessfy.ai) · [a1y.ai](https://a1y.ai)

Sorular ve sorun bildirimi: https://accessfy.ai/support ya da info@accessfy.ai. Eklenti sürümünü ve gördüğünüz iletiyi yazın. API anahtarınızı asla göndermeyin.

Her sürümde neyin değiştiği: [CHANGELOG.md](CHANGELOG.md) (İngilizce).

## Lisans

Tescilli yazılım. © 2026 A1Y TECHNOLOGY LTD (accessfy.ai). Tüm hakları saklıdır. Kullanmak için geçerli bir accessfy.ai hesabı ve API anahtarı gerekir. Koşullar: https://accessfy.ai/terms. Tam metin: [LICENSE](LICENSE).
