"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { defaultSettings, loadSettings, SiteSettings } from "../lib/site-settings";
import { loadProjectGroups, ProjectGroup } from "../lib/project-storage";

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
  {
    no: "05",
    title: "Pencere & Sineklik",
    text: "Konfor, hava sirkülasyonu ve böceklere karşı korumayı estetik detaylarla birleştiren sistemler.",
  },
  {
    no: "06",
    title: "Giyotin Cam",
    text: "Motorlu veya manuel seçeneklerle açılıp kapanabilen, manzarayı kesmeden alanı koruyan cam sistemleri.",
  },
  {
    no: "07",
    title: "Pergola",
    text: "Açık alanları dört mevsim kullanılabilir hâle getiren, dayanıklı ve modern gölgelendirme çözümleri.",
  },
];

const steps = [
  ["Keşif", "Yapınızı yerinde inceler, ihtiyaçları birlikte netleştiririz."],
  ["Projelendirme", "Teknik detayları, malzemeyi ve uygulama planını hazırlarız."],
  ["Uygulama", "Uzman ekibimizle temiz, güvenli ve planlı montaj yaparız."],
  ["Teslim", "Tüm kontrolleri tamamlar, projenizi eksiksiz teslim ederiz."],
];

const projectImages = [
  ["/process-01.jpeg", "01 — İskele ve cephe altyapısının kurulması"],
  ["/process-02.jpeg", "02 — Taşıyıcı karkas sisteminin hazırlanması"],
  ["/process-03.jpeg", "03 — Cephe iskele ve yalıtım başlangıcı"],
  ["/process-04.jpeg", "04 — Isı yalıtım levhalarının uygulanması"],
  ["/process-05.jpeg", "05 — Cephe yalıtım ve panel altyapısı"],
  ["/process-06.jpeg", "06 — Yalıtım katmanlarının ilerlemesi"],
  ["/process-07.jpeg", "07 — Kompozit panel kaplamaya geçiş"],
  ["/process-08.jpeg", "08 — Yan cephe konstrüksiyon çalışması"],
  ["/process-09.jpeg", "09 — Kompozit panellerin aşamalı montajı"],
  ["/process-10.jpeg", "10 — Ön cephede panel uygulaması"],
  ["/process-11.jpeg", "11 — Cephe kaplamasının ilerlemesi"],
  ["/process-12.jpeg", "12 — Ön cephe genel uygulama görünümü"],
  ["/process-13.jpeg", "13 — Yalıtım ve karkas detay montajı"],
  ["/process-14.jpeg", "14 — Uzman ekip ile panel montajı"],
  ["/process-15.jpeg", "15 — Cam ve metal cephe detayları"],
  ["/process-16.jpeg", "16 — Tamamlanmaya yaklaşan ana cephe"],
  ["/process-17.jpeg", "17 — Yan cephede tamamlanan cam kaplama"],
  ["/process-18.jpeg", "18 — Projenin tamamlanan cephe görünümü"],
];

const facadeImages = [
  ["/facade-01.jpeg", "01 — Tamamlanan yapının genel görünümü"],
  ["/facade-02.jpeg", "02 — Kompozit cephe köşe görünümü"],
  ["/facade-03.jpeg", "03 — Cam ve kompozit cephe detayları"],
  ["/facade-04.jpeg", "04 — Yapının ön cephe görünümü"],
  ["/facade-05.jpeg", "05 — Tamamlanan cephe ve çevre düzeni"],
  ["/facade-06.jpeg", "06 — Yan cepheden tamamlanan uygulama"],
  ["/facade-07.jpeg", "07 — Giriş sundurması uygulama aşaması"],
  ["/facade-08.jpeg", "08 — Köşe cephe ve cam doğrama sistemi"],
  ["/facade-09.jpeg", "09 — Ön cephe cam ve panel detayları"],
  ["/facade-10.jpeg", "10 — Tamamlanan ön cephe görünümü"],
];

const sevimliPlazaImages = [
  ["/sevimli-01.jpeg", "01 — Sevimli Plaza ön cephe tasarımı"],
  ["/sevimli-02.jpeg", "02 — Tekmont cephe ve aydınlatma detayları"],
  ["/sevimli-03.jpeg", "03 — Sevimli Plaza yan cephe tasarımı"],
  ["/sevimli-04.jpeg", "04 — Sevimli Plaza köşe görünümü"],
];

const marineCraftImages = [
  ["/marine-01.jpeg", "01 — Marine Craft cephe genel görünümü"],
  ["/marine-02.jpeg", "02 — Marine Craft ön cephe görünümü"],
  ["/marine-03.jpeg", "03 — Cam cephe ve kompozit panel detayları"],
  ["/marine-04.jpeg", "04 — Marine Craft giriş cephesi"],
];

const defaultProjectGroups: ProjectGroup[] = [
  {
    id: "remley",
    title: "Remley Ticari Projesi",
    subtitle: "Kaba yapıdan tamamlanan cepheye",
    images: projectImages,
  },
  {
    id: "modern-kompozit",
    title: "Modern Kompozit Cephe Projesi",
    subtitle: "Giriş uygulamasından tamamlanan cepheye",
    images: facadeImages,
  },
  {
    id: "sevimli-plaza",
    title: "Sevimli Plaza / Tekmont",
    subtitle: "Mimari cephe tasarım görselleri",
    images: sevimliPlazaImages,
  },
  {
    id: "marine-craft",
    title: "Marine Craft",
    subtitle: "Cam ve kompozit endüstriyel cephe",
    images: marineCraftImages,
  },
];

const projectWorkDescriptions: Record<string, string> = {
  remley:
    "Cephe alt konstrüksiyonu, ısı yalıtımı, kompozit panel kaplama ve alüminyum doğrama uygulamaları gerçekleştirildi.",
  "modern-kompozit":
    "Antrasit ve metalik kompozit panel kaplama, cam cephe, alüminyum doğrama ve giriş sundurması uygulandı.",
  "sevimli-plaza":
    "Giydirme cephe, alüminyum doğrama, dekoratif düşey profiller ve mimari cephe aydınlatması projelendirildi.",
  "marine-craft":
    "Kompozit panel kaplama, alüminyum cam doğrama ve kurumsal cephe çerçeveleri uygulandı.",
};

const projectDetails: Record<string, {
  type: string;
  status: string;
  location: string;
  services: string[];
}> = {
  remley: {
    type: "Ticari Yapı",
    status: "Tamamlandı",
    location: "Sakarya",
    services: ["Alt Konstrüksiyon", "Isı Yalıtımı", "Kompozit Cephe", "Alüminyum Doğrama"],
  },
  "modern-kompozit": {
    type: "Ofis Yapısı",
    status: "Tamamlandı",
    location: "Sakarya",
    services: ["Kompozit Panel", "Cam Cephe", "Alüminyum Doğrama", "Giriş Sundurması"],
  },
  "sevimli-plaza": {
    type: "Plaza",
    status: "Projelendirildi",
    location: "Sakarya",
    services: ["Giydirme Cephe", "Dekoratif Profiller", "Cam Sistemleri", "Cephe Aydınlatması"],
  },
  "marine-craft": {
    type: "Endüstriyel Yapı",
    status: "Tamamlandı",
    location: "Sakarya",
    services: ["Kompozit Cephe", "Cam Doğrama", "Kurumsal Cephe", "Alüminyum Sistem"],
  },
};

function getProjectWorkDescription(group: ProjectGroup) {
  return projectWorkDescriptions[group.id]
    ?? `${group.title} için projeye özel alüminyum doğrama, cam ve cephe kaplama çözümleri uygulandı.`;
}

function getProjectDetails(group: ProjectGroup) {
  return projectDetails[group.id] ?? {
    type: "Özel Proje",
    status: "Tamamlandı",
    location: "Sakarya",
    services: ["Alüminyum Doğrama", "Cam Sistemleri", "Cephe Kaplama"],
  };
}

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const numberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = numberRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const start = performance.now();
      const duration = 1300;
      function animate(now: number) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(value * eased));
        if (progress < 1) window.requestAnimationFrame(animate);
      }
      window.requestAnimationFrame(animate);
      observer.disconnect();
    }, { threshold: 0.55 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={numberRef}>{display}{suffix}</span>;
}

export default function Home() {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSettings);
  const [projectGroups, setProjectGroups] = useState<ProjectGroup[]>(defaultProjectGroups);
  const [requestState, setRequestState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<{ group: number; image: number } | null>(null);

  useEffect(() => {
    const refresh = () => loadSettings().then(setSiteSettings);
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("asil-settings-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("asil-settings-updated", refresh);
    };
  }, []);

  useEffect(() => {
    const refreshProjects = () => loadProjectGroups(defaultProjectGroups).then(setProjectGroups);
    refreshProjects();
    window.addEventListener("asil-projects-updated", refreshProjects);
    window.addEventListener("storage", refreshProjects);
    return () => {
      window.removeEventListener("asil-projects-updated", refreshProjects);
      window.removeEventListener("storage", refreshProjects);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("revealed")),
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".project-group"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;

    function updateProjectParallax() {
      const viewportCenter = window.innerHeight / 2;
      cards.forEach((card) => {
        const bounds = card.getBoundingClientRect();
        const cardCenter = bounds.top + bounds.height / 2;
        const offset = Math.max(-1, Math.min(1, (cardCenter - viewportCenter) / window.innerHeight));
        card.style.setProperty("--parallax", `${offset * -24}px`);
        card.style.setProperty("--project-scale", `${1.06 + Math.abs(offset) * 0.018}`);
      });
      frame = 0;
    }

    function requestUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateProjectParallax);
    }

    updateProjectParallax();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedProject(null);
    }
    window.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = selectedProject === null ? "" : "hidden";
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [selectedProject]);

  async function createRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setRequestState("sending");
    const response = await fetch("/api/quotes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        phone: data.get("phone"),
        email: data.get("email"),
        projectType: data.get("project"),
        location: data.get("location"),
        note: data.get("note"),
      }),
    }).catch(() => null);

    if (!response?.ok) {
      setRequestState("error");
      return;
    }
    form.reset();
    setRequestState("success");
    window.setTimeout(() => setRequestState("idle"), 6000);
  }

  return (
    <main>
      <video
        className="site-background-video"
        autoPlay
        muted
        playsInline
        preload="metadata"
        poster="/project-finished-angle.jpeg"
        aria-hidden="true"
        onLoadedMetadata={(event) => {
          event.currentTarget.currentTime = Math.min(2.5, event.currentTarget.duration / 4);
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          const visibleStart = Math.min(2.5, video.duration / 4);
          const visibleEnd = Math.max(visibleStart + 1, video.duration - 2.5);
          if (video.currentTime >= visibleEnd) {
            video.currentTime = visibleStart;
            void video.play();
          }
        }}
        onEnded={(event) => {
          event.currentTarget.currentTime = Math.min(2.5, event.currentTarget.duration / 4);
          void event.currentTarget.play();
        }}
      >
        <source src="/asil-tanitim.mp4" type="video/mp4" />
      </video>
      <div className="site-background-shade" aria-hidden="true" />
      <img className="site-background-logo" src="/asil-logo-transparent.png" alt="" aria-hidden="true" />
      <header className="nav">
        <a className="brand" href="#anasayfa" aria-label="ASİL Alüminyum ana sayfa">
          <img className="brand-logo" src="/asil-logo.png" alt="ASİL Alüminyum Cephe Sistemleri" />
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
            ["Süreç", "#surec"],
            ["İletişim", "#iletisim"],
            ["Referanslar", "#referanslar"],
          ].map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <a className="nav-cta" href="#teklif" onClick={() => setMenuOpen(false)}>Teklif Al</a>
        </nav>
      </header>

      <section className="hero" id="anasayfa">
        <div className="hero-video-shade" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow"><span />Mimariye değer katan çözümler</p>
          <h1 style={{ whiteSpace: "pre-line" }}>{siteSettings.heroTitle}</h1>
          <p className="hero-lead">
            {siteSettings.heroLead}
          </p>
          <div className="hero-actions">
            <a className="button gold" href="#teklif">Ücretsiz Keşif Talebi <b>↗</b></a>
            <a className="text-link" href="#referanslar">Referansları İnceleyin <span>↓</span></a>
          </div>
        </div>
        <div className="hero-note"><b>Estetik</b><span />Dayanıklılık<span />Güven</div>
      </section>

      <section className="intro section reveal" id="hakkimizda" hidden={!siteSettings.sections.about}>
        <div className="intro-heading">
          <p className="section-kicker">ASİL ALÜMİNYUM</p>
          <h2>Her cephe,<br />bir <em>imza</em> taşır.</h2>
          <div className="intro-seal" aria-hidden="true"><span>ESTETİK • GÜVEN • KALİTE •</span><b>A</b></div>
        </div>
        <div className="intro-text">
          <p>
            {siteSettings.aboutText}
          </p>
          <div className="values">
            <div><strong>01</strong><span><b>Proje Odaklı</b>Her yapıya özel çözüm</span><i>↗</i></div>
            <div><strong>02</strong><span><b>Titiz İşçilik</b>Detaylarda tam hassasiyet</span><i>↗</i></div>
            <div><strong>03</strong><span><b>Zamanında Teslim</b>Planlı ve şeffaf süreç</span><i>↗</i></div>
          </div>
        </div>
      </section>

      <section className="process section reveal" id="surec" hidden={!siteSettings.sections.process}>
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

      <section className="stats reveal" aria-label="ASİL Alüminyum hizmet özeti" hidden={!siteSettings.sections.stats}>
        <div>
          <AnimatedNumber value={services.length} suffix="+" />
          <p>Uzmanlık Alanı</p>
        </div>
        <div>
          <AnimatedNumber value={projectGroups.length} />
          <p>Proje Grubu</p>
        </div>
        <div>
          <AnimatedNumber value={steps.length} />
          <p>Planlı Süreç Aşaması</p>
        </div>
        <aside>
          <small>ASİL STANDARDI</small>
          <strong>Detayda hassasiyet,<br />sonuçta güven.</strong>
        </aside>
      </section>

      <section className="quote section reveal" id="teklif" hidden={!siteSettings.sections.quote}>
        <div className="quote-copy">
          <p className="section-kicker">PROJENİZİ KONUŞALIM</p>
          <h2>Güçlü bir cephe,<br /><em>doğru bir başlangıçla</em><br />kurulur.</h2>
          <p>Projenizi kısaca anlatın. Ekibimiz talebinizi inceleyip sizinle en kısa sürede iletişime geçsin.</p>
        </div>
        <form onSubmit={createRequest}>
          <label>Ad Soyad<input name="name" required placeholder="Adınız ve soyadınız" /></label>
          <label>Telefon<input name="phone" required inputMode="tel" placeholder="05xx xxx xx xx" /></label>
          <label>E-posta<input name="email" type="email" placeholder="ornek@firma.com" /></label>
          <label>Proje Türü
            <select name="project" defaultValue="" required>
              <option value="" disabled>Hizmet seçin</option>
              {services.map((s) => <option key={s.no}>{s.title}</option>)}
              <option>Diğer</option>
            </select>
          </label>
          <label>Proje Konumu<input name="location" placeholder="İl / İlçe" /></label>
          <label>Proje Notu<textarea name="note" placeholder="Yapı türü, yaklaşık alan veya beklentiniz..." /></label>
          <button className="button gold" type="submit" disabled={requestState === "sending"}>
            {requestState === "sending" ? "Talebiniz Gönderiliyor..." : requestState === "success" ? "Talebiniz Alındı ✓" : "Teklif Talebi Gönder"}<b>↗</b>
          </button>
          <small className={requestState === "error" ? "quote-error" : ""}>
            {requestState === "success"
              ? "Teşekkürler. Talebiniz yönetim panelimize ulaştı; ekibimiz sizinle iletişime geçecek."
              : requestState === "error"
                ? "Talep gönderilemedi. Lütfen bağlantınızı kontrol edip tekrar deneyin."
                : "Bilgileriniz yalnızca teklif talebinizi değerlendirmek ve size ulaşmak için kullanılır."}
          </small>
        </form>
      </section>

      <section className="projects section reveal" id="referanslar" hidden={!siteSettings.sections.projects}>
        <div className="projects-video-shade" aria-hidden="true" />
        <div className="projects-title">
          <div>
            <p className="section-kicker">SAHADAN GERÇEK KARELER</p>
            <h2>İşimiz,<br /><em>en güçlü referansımız.</em></h2>
          </div>
          <p>Planlamadan son montaja kadar her aşamada aynı hassasiyetle çalışıyor, yapıları estetik ve dayanıklı cephelerle buluşturuyoruz.</p>
        </div>
        <div className="project-grid grouped-projects">
          {projectGroups.map((group, groupIndex) => (
            <figure className="project-main project-group" key={group.title}>
              <button
                className="project-open"
                onClick={() => setSelectedProject({ group: groupIndex, image: 0 })}
                aria-label={`${group.title} referansının ${group.images.length} fotoğrafını görüntüle`}
              >
                <img src={group.images[group.images.length - 1][0]} alt={group.images[group.images.length - 1][1]} />
                <span className="project-number">REFERANS / 0{groupIndex + 1}</span>
                <span className="project-count">{group.images.length} Fotoğraf</span>
                <span className="project-view" aria-hidden="true">Galeriyi Aç <b>↗</b></span>
              </button>
              <figcaption>
                <span>
                  <small>ASİL ALÜMİNYUM</small>
                  <b>{group.title}</b>
                  <em>{group.subtitle}</em>
                </span>
                <i>Projeyi İncele <b>↗</b></i>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {selectedProject !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Proje fotoğraf galerisi" onClick={() => setSelectedProject(null)}>
          <button className="lightbox-close" onClick={() => setSelectedProject(null)} aria-label="Galeriyi kapat">×</button>
          <button className="lightbox-arrow prev" onClick={(event) => {
            event.stopPropagation();
            const length = projectGroups[selectedProject.group].images.length;
            setSelectedProject({ ...selectedProject, image: (selectedProject.image + length - 1) % length });
          }} aria-label="Önceki fotoğraf">‹</button>
          <div className="project-detail-modal" onClick={(event) => event.stopPropagation()}>
            <div className="project-detail-gallery">
              <img
                className="project-detail-image"
                src={projectGroups[selectedProject.group].images[selectedProject.image][0]}
                alt={projectGroups[selectedProject.group].images[selectedProject.image][1]}
              />
              <div className="project-detail-counter">
                {String(selectedProject.image + 1).padStart(2, "0")}
                <span>/</span>
                {String(projectGroups[selectedProject.group].images.length).padStart(2, "0")}
              </div>
              <div className="project-thumbnails" aria-label="Proje fotoğrafları">
                {projectGroups[selectedProject.group].images.map((image, imageIndex) => (
                  <button
                    key={`${image[0]}-${imageIndex}`}
                    className={imageIndex === selectedProject.image ? "active" : ""}
                    onClick={() => setSelectedProject({ ...selectedProject, image: imageIndex })}
                    aria-label={`${imageIndex + 1}. fotoğrafı göster`}
                  >
                    <img src={image[0]} alt="" />
                  </button>
                ))}
              </div>
            </div>
            <aside className="project-detail-info">
              <p className="project-detail-kicker">ASİL ALÜMİNYUM / REFERANS</p>
              <h3>{projectGroups[selectedProject.group].title}</h3>
              <p className="project-detail-subtitle">{projectGroups[selectedProject.group].subtitle}</p>
              <div className="project-detail-meta">
                <span><small>Proje Türü</small><b>{getProjectDetails(projectGroups[selectedProject.group]).type}</b></span>
                <span><small>Durum</small><b>{getProjectDetails(projectGroups[selectedProject.group]).status}</b></span>
                <span><small>Konum</small><b>{getProjectDetails(projectGroups[selectedProject.group]).location}</b></span>
              </div>
              <div className="project-detail-work">
                <small>YAPILAN UYGULAMALAR</small>
                <div>
                  {getProjectDetails(projectGroups[selectedProject.group]).services.map((service) => (
                    <span key={service}>{service}</span>
                  ))}
                </div>
              </div>
              <p className="project-detail-description">
                {getProjectWorkDescription(projectGroups[selectedProject.group])}
              </p>
              <a href="#teklif" onClick={() => setSelectedProject(null)}>
                Benzer Proje İçin Teklif Al <b>↗</b>
              </a>
            </aside>
          </div>
          <button className="lightbox-arrow next" onClick={(event) => {
            event.stopPropagation();
            const length = projectGroups[selectedProject.group].images.length;
            setSelectedProject({ ...selectedProject, image: (selectedProject.image + 1) % length });
          }} aria-label="Sonraki fotoğraf">›</button>
        </div>
      )}

      <a
        className="whatsapp-float"
        href={`https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(siteSettings.whatsappMessage)}`}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp üzerinden teklif isteyin"
      >
        <span aria-hidden="true"><img src="/whatsapp.svg" alt="" /></span>
        <b>WhatsApp<br /><small>Hızlı Teklif</small></b>
      </a>

      <footer id="iletisim">
        <a className="brand footer-brand" href="#anasayfa">
          <img className="brand-logo" src="/asil-logo.png" alt="ASİL Alüminyum Cephe Sistemleri" />
        </a>
        <p>Mimari estetik. Mühendislik gücü. Asil işçilik.</p>
        <div className="footer-links">
          <a href="#hakkimizda">Hakkımızda</a>
          <a href="#surec">Süreç</a>
          <a href="#teklif">Teklif Al</a>
          <a href="#referanslar">Referanslar</a>
        </div>
        <small>© {new Date().getFullYear()} ASİL Alüminyum. Tüm hakları saklıdır.</small>
      </footer>
    </main>
  );
}
