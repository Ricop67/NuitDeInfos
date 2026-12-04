import type { Metadata } from "next";
import { Oswald, Inter, JetBrains_Mono } from "next/font/google";
import { I18nProvider } from "@/lib/i18n";
import { AppHeader } from "@/components/shell/AppHeader";
import { ResponsibleFoot } from "@/components/shell/ResponsibleFoot";
import { GlobalEffects } from "@/components/shell/GlobalEffects";
import "./globals.css";
import "./fond-contraste.css";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "A11y Club — L'accessibilité se lit comme un zone system",
  description:
    "Un jeu d'apprentissage où chaque criterion WCAG est une feuille translucide posée sur un zone ramp. Pariez vos jetons, lisez les cotes, exportez votre checklist.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${oswald.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a href="#main" className="skip-link">
          Aller au contenu principal
        </a>
        <I18nProvider>
          <AppHeader />
          <div className="flex-1 flex flex-col">{children}</div>
          <ResponsibleFoot />
          <GlobalEffects />
        </I18nProvider>
      </body>
    </html>
  );
}
