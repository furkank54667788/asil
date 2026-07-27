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

export const SETTINGS_KEY = "asil-site-settings-v1";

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

export function loadSettings(): SiteSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return {
      ...defaultSettings,
      ...stored,
      sections: { ...defaultSettings.sections, ...(stored.sections || {}) },
    };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: SiteSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new CustomEvent("asil-settings-updated"));
}

