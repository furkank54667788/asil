export type SiteSettings = {
  heroTitle: string;
  heroLead: string;
  aboutText: string;
  whatsappNumber: string;
  whatsappMessage: string;
  sections: {
    about: boolean;
    services: boolean;
    projects: boolean;
    process: boolean;
    quote: boolean;
    stats: boolean;
  };
};

export const defaultSettings: SiteSettings = {
  heroTitle: "Yapınıza güç,\nşehrinize karakter.",
  heroLead:
    "Alüminyum cephe sistemlerinde estetiği, mühendisliği ve kusursuz işçiliği bir araya getiriyoruz.",
  aboutText:
    "Biz yalnızca cephe kaplamıyoruz; yapılara kimlik kazandırıyoruz. Projenin ilk çizgisinden son montaj detayına kadar kaliteyi, güvenliği ve mimari estetiği ön planda tutuyoruz.",
  whatsappNumber: "",
  whatsappMessage: "Merhaba ASİL Alüminyum, projem için teklif almak istiyorum.",
  sections: {
    about: true,
    services: true,
    projects: true,
    process: true,
    quote: true,
    stats: true,
  },
};

export async function loadSettings(): Promise<SiteSettings> {
  try {
    const response = await fetch("/api/settings", { cache: "no-store" });
    if (!response.ok) throw new Error("Ayarlar alınamadı.");
    const { settings: stored } = await response.json();
    if (!stored) return defaultSettings;
    return {
      ...defaultSettings,
      ...stored,
      sections: { ...defaultSettings.sections, ...(stored.sections || {}) },
    };
  } catch {
    return defaultSettings;
  }
}

export async function saveSettings(settings: SiteSettings) {
  const response = await fetch("/api/settings", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(settings),
  });
  if (!response.ok) throw new Error("Ayarlar kaydedilemedi.");
  window.dispatchEvent(new CustomEvent("asil-settings-updated"));
}
