import type { Metadata } from "next";
import { cookies } from "next/headers";
import { currentUser, publicUser } from "@/lib/auth";
import { appearanceCookie, readAppearance } from "@/lib/appearance";
import { SiteNavigation } from "@/components/navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gouvernance Academy — Comprendre. Décider. Avancer.",
  description: "Apprends les fondamentaux de la gouvernance numérique grâce à des cas concrets, des mini-jeux et des quiz.",
  applicationName: "Gouvernance Academy",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, cookieStore] = await Promise.all([currentUser(), cookies()]);
  const appearance = readAppearance(cookieStore.get(appearanceCookie)?.value);
  return (
    <html lang="fr" data-appearance={appearance}>
      <body>
        <SiteNavigation user={user ? publicUser(user) : null} initialAppearance={appearance} />
        <div className="app-content">{children}</div>
        <footer className="site-footer"><span>GOUVERNANCE ACADEMY</span><span>Apprendre aujourd’hui. Décider avec confiance demain.</span><span>© {new Date().getFullYear()}</span></footer>
      </body>
    </html>
  );
}
