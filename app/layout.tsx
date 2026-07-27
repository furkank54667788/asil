import type { Metadata } from "next";
import { Geist, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-sans", subsets: ["latin"] });
const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "ASİL Alüminyum | Cephe Sistemleri",
  description: "Kompozit cephe, giydirme cephe, alüminyum doğrama ve kış bahçesi sistemlerinde estetik ve güvenilir çözümler.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className={`${geist.variable} ${cormorant.variable}`}>{children}</body>
    </html>
  );
}
