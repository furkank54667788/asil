"use client";

import { FormEvent, useState } from "react";

const services = [
  {
    no: "01",
    title: "Kompozit Cephe",
    text: "Modern görünüm, yüksek dayanım ve zengin renk seçenekleriyle yapınıza değer katan çözümler.",
  },
  {
    no: "02",
    title: "Giydirme Cephe",
    text: "Işık, estetik ve enerji verimliliğini aynı sistemde buluşturan çağdaş cam cephe uygulamaları.",
  },
  {
    no: "03",
    title: "Alüminyum Doğrama",
    text: "Mimari projeye özel, uzun ömürlü pencere, kapı ve bölme sistemleri.",
  },
  {
    no: "04",
    title: "Kış Bahçesi",
    text: "Dört mevsim konfor sağlayan, mekâna tam uyumlu şık ve güvenli yaşam alanları.",
  },
];

const steps = [
  ["Keşif", "Yapınızı yerinde inceler, ihtiyaçları birlikte netleştiririz."],
  ["Projelendirme", "Teknik detayları, malzemeyi ve uygulama planını hazırlarız."],
  ["Uygulama", "Uzman ekibimizle temiz, güvenli ve planlı montaj yaparız."],
  ["Teslim", "Tüm kontrolleri tamamlar, projenizi eksiksiz teslim ederiz."],
];

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function createRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = `ASİL Alüminyum teklif talebi
Ad Soyad: ${data.get("name")}
Telefon: ${data.get("phone")}
Proje Türü: ${data.get("project")}
Not: ${data.get("note") || "—"}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3500);
  }

  return (
    <main>
      <header className="nav">
        <a className="brand" href="#anasayfa" aria-label="ASİL Alüminyum ana sayfa">
          <span className="brand-mark">A</span>
          <span><b>ASİL</b><small>ALÜMİNYUM</small></span>
        </a>
        <button
          className="menu-button"
          aria-label="Menüyü aç veya kapat"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i />
          <i />
        </button>
        <nav className={menuOpen ? "open" : ""} aria-label="Ana menü">
          {[
            ["Hakkımızda", "#hakkimizda"],
            ["Hizmetler", "#hizmetler"],
            ["Süreç", "#surec"],
            ["İletişim", "#iletisim"],
          ].map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <a className="nav-cta" href="#teklif" onClick={() => setMenuOpen(false)}>Teklif Al</a>
        </nav>
      </header>

      <section className="hero" id="anasayfa">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow"><span />Mimariye değer katan çözümler</p>
          <h1>Yapınıza<br /><em>güç,</em> şehrinize<br />karakter.</h1>
          <p className="hero-lead">
            Alüminyum cephe sistemlerinde estetiği, mühendisliği ve kusursuz
            işçiliği bir araya getiriyoruz.
          </p>
          <div className="hero-actions">
            <a className="button gold" href="#teklif">Ücretsiz Keşif Talebi <b>↗</b></a>
            <a className="text-link" href="#hizmetler">Hizmetlerimizi İnceleyin <span>↓</span></a>
          </div>
        </div>
        <div className="hero-art">
          <div className="building" aria-hidden="true">
            {Array.from({ length: 20 }).map((_, i) => <span key={i} />)}
          </div>
          <div className="logo-stage">
            <img src="/asil-logo.jpeg" alt="ASİL Alüminyum Cephe Sistemleri" />
          </div>
        </div>
        <div className="hero-note"><b>Estetik</b><span />Dayanıklılık<span />Güven</div>
      </section>

      <section className="intro section" id="hakkimizda">
        <div>
          <p className="section-kicker">ASİL ALÜMİNYUM</p>
          <h2>Her cephe,<br />bir <em>imza</em> taşır.</h2>
        </div>
        <div className="intro-text">
          <p>
            Biz yalnızca cephe kaplamıyoruz; yapılara kimlik kazandırıyoruz.
            Projenin ilk çizgisinden son montaj detayına kadar kaliteyi,
            güvenliği ve mimari estetiği ön planda tutuyoruz.
          </p>
          <div className="values">
            <div><strong>01</strong><span><b>Proje Odaklı</b>Her yapıya özel çözüm</span></div>
            <div><strong>02</strong><span><b>Titiz İşçilik</b>Detaylarda tam hassasiyet</span></div>
            <div><strong>03</strong><span><b>Zamanında Teslim</b>Planlı ve şeffaf süreç</span></div>
          </div>
        </div>
      </section>

      <section className="services section" id="hizmetler">
        <div className="section-head">
          <div>
            <p className="section-kicker">UZMANLIK ALANLARIMIZ</p>
            <h2>Cepheniz için<br /><em>doğru sistem.</em></h2>
          </div>
          <p>İhtiyacınıza ve mimari projenize uygun, uzun ömürlü sistem çözümleri sunuyoruz.</p>
        </div>
        <div className="service-list">
          {services.map((service) => (
            <article key={service.no}>
              <span>{service.no}</span>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
              <a href="#teklif" aria-label={`${service.title} için teklif al`}>↗</a>
            </article>
          ))}
        </div>
      </section>

      <section className="process section" id="surec">
        <div className="process-copy">
          <p className="section-kicker">ÇALIŞMA SÜRECİMİZ</p>
          <h2>Fikirden<br /><em>kusursuz</em> cepheye.</h2>
          <p>Her aşamada açık iletişim, doğru planlama ve ölçülebilir kalite.</p>
        </div>
        <div className="steps">
          {steps.map(([title, text], index) => (
            <div key={title}>
              <span>0{index + 1}</span>
              <i />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="quote section" id="teklif">
        <div className="quote-copy">
          <p className="section-kicker">PROJENİZİ KONUŞALIM</p>
          <h2>Güçlü bir cephe,<br /><em>doğru bir başlangıçla</em><br />kurulur.</h2>
          <p>Projenizi kısaca anlatın. Talep özetinizi oluşturup tek dokunuşla paylaşmaya hazır hâle getirelim.</p>
        </div>
        <form onSubmit={createRequest}>
          <label>Ad Soyad<input name="name" required placeholder="Adınız ve soyadınız" /></label>
          <label>Telefon<input name="phone" required inputMode="tel" placeholder="05xx xxx xx xx" /></label>
          <label>Proje Türü
            <select name="project" defaultValue="">
              <option value="" disabled>Hizmet seçin</option>
              {services.map((s) => <option key={s.no}>{s.title}</option>)}
              <option>Diğer</option>
            </select>
          </label>
          <label>Proje Notu<textarea name="note" placeholder="Yapı türü, yaklaşık alan veya beklentiniz..." /></label>
          <button className="button gold" type="submit">{copied ? "Talep Özeti Kopyalandı ✓" : "Talep Özeti Oluştur"}<b>↗</b></button>
          <small>{copied ? "Şimdi bu özeti WhatsApp veya e-posta üzerinden bize gönderebilirsiniz." : "Bilgileriniz yalnızca cihazınızda bir talep özeti oluşturmak için kullanılır."}</small>
        </form>
      </section>

      <footer id="iletisim">
        <a className="brand footer-brand" href="#anasayfa">
          <span className="brand-mark">A</span>
          <span><b>ASİL</b><small>ALÜMİNYUM CEPHE SİSTEMLERİ</small></span>
        </a>
        <p>Mimari estetik. Mühendislik gücü. Asil işçilik.</p>
        <div className="footer-links">
          <a href="#hakkimizda">Hakkımızda</a>
          <a href="#hizmetler">Hizmetler</a>
          <a href="#surec">Süreç</a>
          <a href="#teklif">Teklif Al</a>
        </div>
        <small>© {new Date().getFullYear()} ASİL Alüminyum. Tüm hakları saklıdır.</small>
      </footer>
    </main>
  );
}
