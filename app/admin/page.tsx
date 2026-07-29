"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  defaultSettings,
  loadSettings,
  saveSettings,
  SiteSettings,
} from "../../lib/site-settings";
import "./admin.css";
import {
  deleteProjectImage,
  loadProjectGroups,
  ProjectGroup,
  saveProjectGroups,
  uploadProjectImage,
} from "../../lib/project-storage";

const defaultAdminProjects: ProjectGroup[] = [
  { id: "remley", title: "Remley Ticari Projesi", subtitle: "Kaba yapıdan tamamlanan cepheye", images: Array.from({ length: 18 }, (_, i) => [`/process-${String(i + 1).padStart(2, "0")}.jpeg`, `${String(i + 1).padStart(2, "0")} — Proje uygulama aşaması`] as [string, string]) },
  { id: "modern-kompozit", title: "Modern Kompozit Cephe Projesi", subtitle: "Giriş uygulamasından tamamlanan cepheye", images: Array.from({ length: 10 }, (_, i) => [`/facade-${String(i + 1).padStart(2, "0")}.jpeg`, `${String(i + 1).padStart(2, "0")} — Cephe uygulaması`] as [string, string]) },
  { id: "sevimli-plaza", title: "Sevimli Plaza / Tekmont", subtitle: "Mimari cephe tasarım görselleri", images: Array.from({ length: 4 }, (_, i) => [`/sevimli-${String(i + 1).padStart(2, "0")}.jpeg`, `${String(i + 1).padStart(2, "0")} — Mimari tasarım`] as [string, string]) },
  { id: "marine-craft", title: "Marine Craft", subtitle: "Cam ve kompozit endüstriyel cephe", images: Array.from({ length: 4 }, (_, i) => [`/marine-${String(i + 1).padStart(2, "0")}.jpeg`, `${String(i + 1).padStart(2, "0")} — Cephe görünümü`] as [string, string]) },
];

const sectionLabels: Record<keyof SiteSettings["sections"], string> = {
  about: "Hakkımızda",
  services: "Hizmetler",
  projects: "Projeler",
  process: "Çalışma Süreci",
  quote: "Teklif Formu",
  stats: "Rakamlar",
};

type QuoteStatus = "new" | "read" | "contacted" | "closed";
type QuoteRequest = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  projectType: string;
  location?: string | null;
  note?: string | null;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
};

type DatabaseTable = "site_settings" | "project_groups" | "project_images" | "quote_requests";
type DatabaseRecord = Record<string, unknown> & { id: string };
type DatabaseSnapshot = {
  stats: { settings: number; projects: number; images: number; quotes: number };
  tables: Record<DatabaseTable, DatabaseRecord[]>;
  generatedAt: string;
};

const quoteStatusLabels: Record<QuoteStatus, string> = {
  new: "Yeni",
  read: "Okundu",
  contacted: "İletişime Geçildi",
  closed: "Tamamlandı",
};

export default function AdminPage() {
  const [authStatus, setAuthStatus] = useState<"checking" | "authenticated" | "anonymous">("checking");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [activeView, setActiveView] = useState<"overview" | "quotes" | "content" | "sections" | "gallery" | "contact" | "database">("overview");
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [saved, setSaved] = useState(false);
  const [projects, setProjects] = useState<ProjectGroup[]>(defaultAdminProjects);
  const [projectSaved, setProjectSaved] = useState(false);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [quoteFilter, setQuoteFilter] = useState<"all" | QuoteStatus>("all");
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [quotesLoading, setQuotesLoading] = useState(true);
  const [database, setDatabase] = useState<DatabaseSnapshot | null>(null);
  const [databaseLoading, setDatabaseLoading] = useState(false);
  const [databaseError, setDatabaseError] = useState("");
  const [databaseTable, setDatabaseTable] = useState<DatabaseTable>("project_groups");
  const [databaseSearch, setDatabaseSearch] = useState("");

  useEffect(() => {
    fetch("/api/admin-auth", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setAuthStatus(data.authenticated ? "authenticated" : "anonymous"))
      .catch(() => setAuthStatus("anonymous"));
  }, []);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    loadSettings().then(setSettings);
    loadProjectGroups(defaultAdminProjects).then(setProjects);
    fetch("/api/quotes", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setQuotes(data.requests ?? []))
      .finally(() => setQuotesLoading(false));
  }, [authStatus]);

  async function loadDatabase() {
    setDatabaseLoading(true);
    setDatabaseError("");
    const response = await fetch("/api/database", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    setDatabaseLoading(false);
    if (!response.ok) {
      setDatabaseError(data.error || "Veritabanı okunamadı.");
      return;
    }
    setDatabase(data);
  }

  async function seedDatabaseFromSite() {
    if (!projects.length) return;
    setDatabaseLoading(true);
    setDatabaseError("");
    try {
      await saveProjectGroups(projects);
      await loadDatabase();
    } catch {
      setDatabaseLoading(false);
      setDatabaseError("Mevcut site verileri veritabanına aktarılamadı.");
    }
  }

  useEffect(() => {
    if (authStatus === "authenticated" && activeView === "database") loadDatabase();
  }, [activeView, authStatus]);

  async function updateDatabaseRecord(table: DatabaseTable, record: DatabaseRecord) {
    const response = await fetch("/api/database", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ table, ...record }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return setDatabaseError(data.error || "Kayıt güncellenemedi.");
    await loadDatabase();
    if (table === "quote_requests") {
      setQuotes((current) => current.map((quote) => quote.id === record.id ? { ...quote, status: record.status as QuoteStatus } : quote));
    }
  }

  async function removeDatabaseRecord(table: DatabaseTable, id: string) {
    if (!window.confirm("Bu veritabanı kaydı kalıcı olarak silinsin mi?")) return;
    const response = await fetch(`/api/database?table=${table}&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return setDatabaseError(data.error || "Kayıt silinemedi.");
    await loadDatabase();
  }

  function editDatabaseRecord(table: DatabaseTable, id: string, patch: Partial<DatabaseRecord>) {
    setDatabase((current) => current ? {
      ...current,
      tables: {
        ...current.tables,
        [table]: current.tables[table].map((record) => record.id === id ? { ...record, ...patch } : record),
      },
    } : current);
  }

  const unreadQuotes = quotes.filter((quote) => quote.status === "new").length;
  const filteredQuotes = quoteFilter === "all" ? quotes : quotes.filter((quote) => quote.status === quoteFilter);
  const selectedQuote = quotes.find((quote) => quote.id === selectedQuoteId) ?? filteredQuotes[0] ?? null;

  async function setQuoteStatus(id: string, status: QuoteStatus) {
    const response = await fetch("/api/quotes", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (response.ok) setQuotes((current) => current.map((quote) => quote.id === id ? { ...quote, status } : quote));
  }

  async function openQuote(quote: QuoteRequest) {
    setSelectedQuoteId(quote.id);
    if (quote.status === "new") await setQuoteStatus(quote.id, "read");
  }

  async function removeQuote(id: string) {
    if (!window.confirm("Bu teklif talebi kalıcı olarak silinsin mi?")) return;
    const response = await fetch(`/api/quotes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) {
      setQuotes((current) => current.filter((quote) => quote.id !== id));
      setSelectedQuoteId(null);
    }
  }

  async function uploadImages(groupIndex: number, files: FileList | null) {
    if (!files?.length) return;
    const additions = await Promise.all(
      Array.from(files).map((file) => uploadProjectImage(file, projects[groupIndex].id))
    );
    const next = projects.map((group, index) =>
      index === groupIndex ? { ...group, images: [...group.images, ...additions] } : group
    );
    setProjects(next);
    await saveProjectGroups(next);
    setProjectSaved(true);
    window.setTimeout(() => setProjectSaved(false), 2200);
  }

  async function removeImage(groupIndex: number, imageIndex: number) {
    if (!window.confirm("Bu fotoğraf galeriden kaldırılsın mı?")) return;
    const removedSrc = projects[groupIndex]?.images[imageIndex]?.[0];
    const next = projects
      .map((group, index) => index === groupIndex
        ? { ...group, images: group.images.filter((_, i) => i !== imageIndex) }
        : group)
      .filter((group) => group.images.length > 0);
    setProjects(next);
    await saveProjectGroups(next);
    if (removedSrc) await deleteProjectImage(removedSrc);
  }

  async function addProject() {
    const title = window.prompt("Yeni proje grubunun adı:");
    if (!title?.trim()) return;
    const next = [...projects, {
      id: `project-${Date.now()}`,
      title: title.trim(),
      subtitle: "Yeni proje galerisi",
      images: [],
    }];
    setProjects(next);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    await saveSettings(settings);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  }

  async function reset() {
    if (!window.confirm("Tüm içerik ayarları varsayılana dönsün mü?")) return;
    setSettings(defaultSettings);
    await saveSettings(defaultSettings);
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin-auth", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: form.get("username"),
        password: form.get("password"),
      }),
    });
    const data = await response.json().catch(() => ({}));
    setLoginLoading(false);
    if (!response.ok) {
      setLoginError(data.error || "Giriş yapılamadı.");
      return;
    }
    setAuthStatus("authenticated");
  }

  async function logout() {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setQuotes([]);
    setAuthStatus("anonymous");
  }

  if (authStatus === "checking") {
    return (
      <main className="admin-login-shell">
        <div className="admin-auth-loader" aria-label="Yönetim paneli kontrol ediliyor" />
      </main>
    );
  }

  if (authStatus === "anonymous") {
    return (
      <main className="admin-login-shell">
        <section className="admin-login-card">
          <div className="admin-login-visual">
            <img src="/asil-logo.png" alt="ASİL Alüminyum" />
            <p>YÖNETİM MERKEZİ</p>
            <h1>ASİL Admin</h1>
            <span>Site içeriği, referanslar ve teklif talepleri için güvenli yönetim alanı.</span>
          </div>
          <form className="admin-login-form" onSubmit={login}>
            <div>
              <small>YETKİLİ GİRİŞİ</small>
              <h2>Tekrar hoş geldiniz.</h2>
              <p>Yönetim paneline devam etmek için bilgilerinizi girin.</p>
            </div>
            <label>
              Kullanıcı adı
              <input
                name="username"
                type="text"
                autoComplete="username"
                autoFocus
                required
              />
            </label>
            <label>
              Şifre
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {loginError && <p className="admin-login-error" role="alert">{loginError}</p>}
            <button type="submit" disabled={loginLoading}>
              {loginLoading ? "Kontrol ediliyor..." : "Panele Giriş Yap"}
              <span>→</span>
            </button>
            <a href="/">← Siteye dön</a>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src="/asil-logo.png" alt="ASİL Alüminyum" />
          <div>
            <small>YÖNETİM MERKEZİ</small>
            <strong>ASİL Admin</strong>
          </div>
        </div>
        <nav>
          <button type="button" className={activeView === "overview" ? "active" : ""} onClick={() => setActiveView("overview")}>Genel Bakış</button>
          <button type="button" className={activeView === "quotes" ? "active" : ""} onClick={() => setActiveView("quotes")}>
            Teklif Talepleri {unreadQuotes > 0 && <span className="nav-count">{unreadQuotes}</span>}
          </button>
          <button type="button" className={activeView === "content" ? "active" : ""} onClick={() => setActiveView("content")}>Site İçeriği</button>
          <button type="button" className={activeView === "sections" ? "active" : ""} onClick={() => setActiveView("sections")}>Bölüm Yönetimi</button>
          <button type="button" className={activeView === "gallery" ? "active" : ""} onClick={() => setActiveView("gallery")}>Proje Galerisi</button>
          <button type="button" className={activeView === "contact" ? "active" : ""} onClick={() => setActiveView("contact")}>İletişim</button>
          <button type="button" className={activeView === "database" ? "active" : ""} onClick={() => setActiveView("database")}>Veritabanı Merkezi</button>
        </nav>
        <div className="admin-help">
          <b>İpucu</b>
          <p>Değişiklikleri kaydettikten sonra “Siteyi Görüntüle” ile sonucu kontrol edebilirsin.</p>
        </div>
        <a className="back-site" href="/" target="_blank">Siteyi Görüntüle ↗</a>
        <button className="admin-logout" type="button" onClick={logout}>Güvenli Çıkış</button>
      </aside>

      <section className="admin-content">
        <header className="admin-header" id="genel">
          <div>
            <p>İçerik ve görünürlük kontrolü</p>
            <h1>{{
              overview: "Genel Bakış",
              quotes: "Teklif Talepleri",
              content: "Site İçeriği",
              sections: "Bölüm Yönetimi",
              gallery: "Proje Galerisi",
              contact: "İletişim Ayarları",
              database: "Veritabanı Merkezi",
            }[activeView]}</h1>
          </div>
          <span><i /> Yerel panel aktif</span>
        </header>

        <form className="admin-form" onSubmit={submit}>
          <section className={`dashboard-overview admin-view ${activeView === "overview" ? "is-active" : ""}`}>
            <article>
              <small>PROJE GRUBU</small>
              <strong>{projects.length}</strong>
              <span>Yayındaki galeriler</span>
            </article>
            <article>
              <small>TOPLAM FOTOĞRAF</small>
              <strong>{projects.reduce((sum, group) => sum + group.images.length, 0)}</strong>
              <span>Portföy görselleri</span>
            </article>
            <article>
              <small>AKTİF BÖLÜM</small>
              <strong>{Object.values(settings.sections).filter(Boolean).length}</strong>
              <span>Ana sayfada görünür</span>
            </article>
            <article className={unreadQuotes ? "overview-messages has-new" : "overview-messages"}>
              <small>YENİ TEKLİF</small>
              <strong>{unreadQuotes}</strong>
              <button type="button" onClick={() => setActiveView("quotes")}>Mesaj Kutusunu Aç →</button>
            </article>
            <article className="overview-accent">
              <small>HIZLI ERİŞİM</small>
              <b>Siteyi canlı görünümde kontrol et</b>
              <a href="/" target="_blank">Önizlemeyi Aç ↗</a>
            </article>
          </section>

          <section className={`quotes-admin admin-view ${activeView === "quotes" ? "is-active" : ""}`}>
            <div className="quotes-toolbar">
              <div>
                <p>GELEN KUTUSU</p>
                <h2>{quotes.length} teklif talebi</h2>
              </div>
              <div className="quote-filters">
                {([
                  ["all", "Tümü"],
                  ["new", "Yeni"],
                  ["read", "Okundu"],
                  ["contacted", "İletişimde"],
                  ["closed", "Tamamlandı"],
                ] as const).map(([value, label]) => (
                  <button type="button" className={quoteFilter === value ? "active" : ""} key={value} onClick={() => setQuoteFilter(value)}>{label}</button>
                ))}
              </div>
            </div>
            {quotesLoading ? (
              <div className="quotes-empty">Teklif talepleri yükleniyor...</div>
            ) : filteredQuotes.length === 0 ? (
              <div className="quotes-empty">Bu bölümde henüz teklif talebi bulunmuyor.</div>
            ) : (
              <div className="inbox-layout">
                <div className="inbox-list">
                  {filteredQuotes.map((quote) => (
                    <button
                      type="button"
                      key={quote.id}
                      className={`${selectedQuote?.id === quote.id ? "selected " : ""}${quote.status === "new" ? "unread" : ""}`}
                      onClick={() => openQuote(quote)}
                    >
                      <i />
                      <span><b>{quote.name}</b><small>{quote.projectType}</small></span>
                      <time>{new Date(quote.createdAt).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" })}</time>
                    </button>
                  ))}
                </div>
                {selectedQuote && (
                  <article className="message-detail">
                    <header>
                      <div><small>TEKLİF TALEBİ</small><h3>{selectedQuote.name}</h3></div>
                      <span className={`status-${selectedQuote.status}`}>{quoteStatusLabels[selectedQuote.status]}</span>
                    </header>
                    <div className="message-meta">
                      <div><small>Telefon</small><a href={`tel:${selectedQuote.phone}`}>{selectedQuote.phone}</a></div>
                      <div><small>E-posta</small>{selectedQuote.email ? <a href={`mailto:${selectedQuote.email}`}>{selectedQuote.email}</a> : <span>Belirtilmedi</span>}</div>
                      <div><small>Proje Türü</small><b>{selectedQuote.projectType}</b></div>
                      <div><small>Konum</small><span>{selectedQuote.location || "Belirtilmedi"}</span></div>
                    </div>
                    <div className="message-note">
                      <small>PROJE NOTU</small>
                      <p>{selectedQuote.note || "Müşteri proje notu bırakmadı."}</p>
                    </div>
                    <footer>
                      <a className="whatsapp-reply" target="_blank" href={`https://wa.me/${selectedQuote.phone.replace(/\D/g, "").replace(/^0/, "90")}?text=${encodeURIComponent(`Merhaba ${selectedQuote.name}, ASİL Alüminyum teklif talebiniz hakkında iletişime geçiyoruz.`)}`}>WhatsApp ile Yanıtla ↗</a>
                      {selectedQuote.status !== "contacted" && selectedQuote.status !== "closed" && <button type="button" onClick={() => setQuoteStatus(selectedQuote.id, "contacted")}>İletişime Geçildi</button>}
                      {selectedQuote.status !== "closed" && <button type="button" onClick={() => setQuoteStatus(selectedQuote.id, "closed")}>Tamamlandı</button>}
                      <button type="button" className="delete-message" onClick={() => removeQuote(selectedQuote.id)}>Sil</button>
                    </footer>
                  </article>
                )}
              </div>
            )}
          </section>

          <section className={`admin-card admin-view ${activeView === "content" ? "is-active" : ""}`} id="icerik">
            <div className="card-title">
              <span>01</span>
              <div><h2>Ana Sayfa İçeriği</h2><p>Ziyaretçinin ilk gördüğü metinleri düzenleyin.</p></div>
            </div>
            <label>
              Ana başlık
              <textarea
                rows={3}
                value={settings.heroTitle}
                onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
              />
              <small>Satır atlamak için Enter kullanabilirsiniz.</small>
            </label>
            <label>
              Tanıtım metni
              <textarea
                rows={4}
                value={settings.heroLead}
                onChange={(e) => setSettings({ ...settings, heroLead: e.target.value })}
              />
            </label>
            <label>
              Hakkımızda metni
              <textarea
                rows={5}
                value={settings.aboutText}
                onChange={(e) => setSettings({ ...settings, aboutText: e.target.value })}
              />
            </label>
          </section>

          <section className={`admin-card admin-view ${activeView === "sections" ? "is-active" : ""}`} id="bolumler">
            <div className="card-title">
              <span>02</span>
              <div><h2>Bölüm Yönetimi</h2><p>Sitede gösterilecek alanları seçin.</p></div>
            </div>
            <div className="toggle-grid">
              {(Object.keys(sectionLabels) as Array<keyof SiteSettings["sections"]>).map((key) => (
                <label className="toggle-row" key={key}>
                  <span><b>{sectionLabels[key]}</b><small>Ana sayfada göster</small></span>
                  <input
                    type="checkbox"
                    checked={settings.sections[key]}
                    onChange={(e) => setSettings({
                      ...settings,
                      sections: { ...settings.sections, [key]: e.target.checked },
                    })}
                  />
                  <i />
                </label>
              ))}
            </div>
          </section>

          <section className={`admin-card admin-view ${activeView === "contact" ? "is-active" : ""}`} id="iletisim">
            <div className="card-title">
              <span>03</span>
              <div><h2>WhatsApp Ayarları</h2><p>Sabit teklif butonunu yönetin.</p></div>
            </div>
            <div className="field-grid">
              <label>
                WhatsApp numarası
                <input
                  value={settings.whatsappNumber}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value.replace(/\D/g, "") })}
                  placeholder="905xxxxxxxxx"
                  inputMode="numeric"
                />
              </label>
              <label>
                Hazır mesaj
                <input
                  value={settings.whatsappMessage}
                  onChange={(e) => setSettings({ ...settings, whatsappMessage: e.target.value })}
                />
              </label>
            </div>
          </section>

          <section className={`admin-card gallery-admin admin-view ${activeView === "gallery" ? "is-active" : ""}`} id="galeri">
            <div className="card-title">
              <span>04</span>
              <div><h2>Fotoğraf Galerisi</h2><p>Proje gruplarına fotoğraf ekleyin veya kaldırın.</p></div>
            </div>
            <div className="gallery-toolbar">
              <span>{projects.length} proje grubu · {projects.reduce((sum, group) => sum + group.images.length, 0)} fotoğraf</span>
              <button type="button" onClick={addProject}>+ Yeni Proje Grubu</button>
            </div>
            <div className="admin-project-list">
              {projects.map((group, groupIndex) => (
                <article className="admin-project" key={group.id}>
                  <header>
                    <div>
                      <input
                        value={group.title}
                        aria-label="Proje adı"
                        onChange={(e) => setProjects(projects.map((item, i) => i === groupIndex ? { ...item, title: e.target.value } : item))}
                      />
                      <input
                        value={group.subtitle}
                        aria-label="Proje açıklaması"
                        onChange={(e) => setProjects(projects.map((item, i) => i === groupIndex ? { ...item, subtitle: e.target.value } : item))}
                      />
                    </div>
                    <label className="upload-button">
                      + Fotoğraf Ekle
                      <input type="file" accept="image/*" multiple onChange={(e) => uploadImages(groupIndex, e.target.files)} />
                    </label>
                  </header>
                  {group.images.length ? (
                    <div className="admin-thumbs">
                      {group.images.map(([src, alt], imageIndex) => (
                        <figure key={`${src.slice(0, 40)}-${imageIndex}`}>
                          <img src={src} alt={alt} loading="lazy" />
                          <figcaption>{imageIndex + 1}</figcaption>
                          <button type="button" onClick={() => removeImage(groupIndex, imageIndex)} aria-label={`${alt} fotoğrafını kaldır`}>×</button>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-gallery">Bu gruba henüz fotoğraf eklenmedi.</div>
                  )}
                </article>
              ))}
            </div>
            <button
              className="gallery-save"
              type="button"
              onClick={async () => {
                const nonEmpty = projects.filter((group) => group.images.length);
                setProjects(nonEmpty);
                await saveProjectGroups(nonEmpty);
                setProjectSaved(true);
                window.setTimeout(() => setProjectSaved(false), 2200);
              }}
            >
              {projectSaved ? "Galeri Kaydedildi ✓" : "Galeri Düzenini Kaydet"}
            </button>
          </section>

          <section className={`database-admin admin-view ${activeView === "database" ? "is-active" : ""}`} id="veritabani">
            <div className="database-hero">
              <div>
                <small>ASİL ÖZEL YÖNETİM ALANI</small>
                <h2>Verileriniz tek merkezde, kontrol sizde.</h2>
                <p>Projeleri, fotoğrafları ve teklif taleplerini güvenli admin oturumunuzdan yönetin.</p>
              </div>
              <div className="database-secure">
                <i />
                <span><b>Özel erişim</b>Oturum korumalı panel</span>
              </div>
            </div>

            <div className="database-stats">
              {([
                ["project_groups", "Proje Grupları", database?.stats.projects ?? 0],
                ["project_images", "Proje Fotoğrafları", database?.stats.images ?? 0],
                ["quote_requests", "Teklif Talepleri", database?.stats.quotes ?? 0],
                ["site_settings", "Site Ayarları", database?.stats.settings ?? 0],
              ] as const).map(([table, label, value]) => (
                <button type="button" key={table} className={databaseTable === table ? "active" : ""} onClick={() => { setDatabaseTable(table); setDatabaseSearch(""); }}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                  <span>Yönet →</span>
                </button>
              ))}
            </div>

            {database && database.stats.projects === 0 && projects.length > 0 && (
              <div className="database-onboarding">
                <div>
                  <small>BAŞLANGIÇ SENKRONİZASYONU</small>
                  <h3>Mevcut site içeriğini veritabanına bağlayın.</h3>
                  <p>{projects.length} proje grubu ve {projects.reduce((total, group) => total + group.images.length, 0)} fotoğraf güvenli biçimde veritabanına aktarılmaya hazır.</p>
                </div>
                <button type="button" onClick={seedDatabaseFromSite} disabled={databaseLoading}>
                  {databaseLoading ? "Aktarılıyor..." : "Site Verilerini Aktar"}
                </button>
              </div>
            )}

            <div className="database-workspace">
              <header className="database-toolbar">
                <div>
                  <small>AKTİF TABLO</small>
                  <h3>{{
                    project_groups: "Proje Grupları",
                    project_images: "Proje Fotoğrafları",
                    quote_requests: "Teklif Talepleri",
                    site_settings: "Site Ayarları",
                  }[databaseTable]}</h3>
                </div>
                <label>
                  <span>⌕</span>
                  <input value={databaseSearch} onChange={(event) => setDatabaseSearch(event.target.value)} placeholder="Kayıtlarda ara..." />
                </label>
                <button type="button" onClick={loadDatabase} disabled={databaseLoading}>{databaseLoading ? "Yükleniyor..." : "Yenile"}</button>
                <a href="/api/database?export=1" download>JSON Yedek Al</a>
              </header>

              {databaseError && <p className="database-error" role="alert">{databaseError}</p>}
              {!database && databaseLoading ? (
                <div className="database-empty">Veritabanı hazırlanıyor...</div>
              ) : (
                <div className="database-records">
                  {(database?.tables[databaseTable] ?? [])
                    .filter((record) => JSON.stringify(record).toLocaleLowerCase("tr-TR").includes(databaseSearch.toLocaleLowerCase("tr-TR")))
                    .map((record) => (
                      <article className="database-record" key={record.id}>
                        <div className="database-record-id">
                          {databaseTable === "project_images" && record.src ? <img src={String(record.src)} alt="" /> : <span>{databaseTable === "quote_requests" ? "T" : databaseTable === "project_groups" ? "P" : databaseTable === "site_settings" ? "A" : "F"}</span>}
                          <div><small>KAYIT KİMLİĞİ</small><b>{record.id}</b></div>
                        </div>

                        {databaseTable === "project_groups" && (
                          <div className="database-fields">
                            <label>Proje adı<input value={String(record.title ?? "")} onChange={(event) => editDatabaseRecord(databaseTable, record.id, { title: event.target.value })} /></label>
                            <label>Açıklama<input value={String(record.subtitle ?? "")} onChange={(event) => editDatabaseRecord(databaseTable, record.id, { subtitle: event.target.value })} /></label>
                          </div>
                        )}

                        {databaseTable === "project_images" && (
                          <div className="database-fields">
                            <label>Fotoğraf açıklaması<input value={String(record.alt ?? "")} onChange={(event) => editDatabaseRecord(databaseTable, record.id, { alt: event.target.value })} /></label>
                            <div className="database-readonly"><small>Proje grubu</small><b>{String(record.groupId ?? "-")}</b></div>
                          </div>
                        )}

                        {databaseTable === "quote_requests" && (
                          <div className="database-fields database-quote-fields">
                            <div className="database-readonly"><small>Müşteri</small><b>{String(record.name ?? "-")}</b><span>{String(record.phone ?? "")}</span></div>
                            <div className="database-readonly"><small>Proje türü</small><b>{String(record.projectType ?? "-")}</b><span>{String(record.location ?? "")}</span></div>
                            <label>Durum
                              <select value={String(record.status ?? "new")} onChange={(event) => editDatabaseRecord(databaseTable, record.id, { status: event.target.value })}>
                                <option value="new">Yeni</option>
                                <option value="read">Okundu</option>
                                <option value="contacted">İletişime Geçildi</option>
                                <option value="closed">Tamamlandı</option>
                              </select>
                            </label>
                          </div>
                        )}

                        {databaseTable === "site_settings" && (
                          <div className="database-fields">
                            <div className="database-readonly"><small>Ayar anahtarı</small><b>{String(record.key ?? record.id)}</b></div>
                            <button className="database-route-button" type="button" onClick={() => setActiveView("content")}>İçerik ekranında düzenle →</button>
                          </div>
                        )}

                        {databaseTable !== "site_settings" && (
                          <div className="database-record-actions">
                            <button type="button" onClick={() => updateDatabaseRecord(databaseTable, record)}>Kaydet</button>
                            <button type="button" className="danger" onClick={() => removeDatabaseRecord(databaseTable, record.id)}>Sil</button>
                          </div>
                        )}
                      </article>
                    ))}
                  {(database?.tables[databaseTable] ?? []).length === 0 && <div className="database-empty">Bu tabloda henüz kayıt bulunmuyor.</div>}
                </div>
              )}
            </div>
          </section>

          <div className={`admin-actions ${activeView === "content" || activeView === "sections" || activeView === "contact" ? "is-active" : ""}`}>
            <button type="button" className="reset-button" onClick={reset}>Varsayılana Dön</button>
            <button type="submit" className="save-button">{saved ? "Kaydedildi ✓" : "Değişiklikleri Kaydet"}</button>
          </div>
        </form>
      </section>
    </main>
  );
}
