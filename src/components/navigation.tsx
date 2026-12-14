"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Brain,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  Cloud,
  Code2,
  FileText,
  Database,
  Fingerprint,
  Gauge,
  Headset,
  House,
  Landmark,
  LifeBuoy,
  LogIn,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Network,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import { themes } from "@/content/themes";
import type { ThemeIcon } from "@/content/types";
import { appearanceCookie, readAppearance, type Appearance } from "@/lib/appearance";

const iconMap: Record<ThemeIcon, LucideIcon> = {
  landmark: Landmark,
  headset: Headset,
  shield: Shield,
  fingerprint: Fingerprint,
  scale: ChartNoAxesCombined,
  lifebuoy: LifeBuoy,
  gauge: Gauge,
  code: Code2,
  database: Database,
  kanban: ChartNoAxesCombined,
  cloud: Cloud,
  brain: Brain,
  flag: Landmark,
  network: Network,
};

function Logo({ onNavigate }: { onNavigate: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} className="brand" aria-label="Gouvernance Academy, accueil">
      <span className="brand-mark" aria-hidden="true"><Landmark size={19} strokeWidth={2} /></span>
      <span className="brand-type">gouvernance<span> academy</span></span>
    </Link>
  );
}

function AppearancePicker({ initial }: { initial: Appearance }) {
  const [appearance, setAppearance] = useState(initial);
  const Icon = appearance === "system" ? Monitor : appearance === "dark" ? Moon : Sun;

  function changeAppearance(value: string) {
    const next = readAppearance(value);
    document.documentElement.dataset.appearance = next;
    document.cookie = `${appearanceCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    setAppearance(next);
  }

  return (
    <label className="appearance-picker" title="Apparence du site">
      <Icon aria-hidden="true" size={18} />
      <select aria-label="Apparence du site" value={appearance} onChange={(event) => changeAppearance(event.target.value)}>
        <option value="system">Automatique</option>
        <option value="light">Clair</option>
        <option value="dark">Sombre</option>
      </select>
    </label>
  );
}

export function SiteNavigation({ user, initialAppearance }: {
  user: { name: string; role: "student" | "teacher" } | null;
  initialAppearance: Appearance;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia("(min-width: 901px)");
    function onResize() { if (desktop.matches) setOpen(false); }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    }
    desktop.addEventListener("change", onResize);
    document.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", onResize);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function logout() {
    setOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const closeMenu = () => setOpen(false);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-wrap"><Logo onNavigate={closeMenu} /><span className="brand-divider" /><span className="brand-caption">École de gouvernance numérique</span></div>
          <nav className="top-links" aria-label="Navigation principale">
            <Link href="/" className={pathname === "/" ? "top-link active" : "top-link"}>Accueil</Link>
            <Link href="/#parcours" className="top-link">Le parcours</Link>
            {user && <Link href="/classement" className="top-link">Classement</Link>}
            <Link href="/glossaire" className="top-link">Glossaire</Link>
            <Link href="/direct" className="top-link">{user?.role === "teacher" ? "Ma salle" : "Partie en direct"}</Link>
            {user?.role === "teacher" && <Link href="/back-office" className={pathname === "/back-office" ? "top-link active" : "top-link"}>Back-office</Link>}
          </nav>
          <div className="top-actions">
            <AppearancePicker initial={initialAppearance} />
            {user ? (
              <>
                <Link href="/profil" className="user-chip" aria-label={user.name} title={user.name} onClick={closeMenu}><span className="avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span><span>{user.name}</span></Link>
                <button className="icon-button logout-button" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter"><LogOut size={17} /></button>
              </>
            ) : <Link className="button button-outline button-small login-link" href="/connexion" aria-label="Se connecter" onClick={closeMenu}><LogIn size={15} /><span>Se connecter</span></Link>}
            <button ref={menuButton} className="mobile-menu-button" onClick={() => setOpen(!open)} aria-controls="academy-sidebar" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
      <div className={`side-overlay${open ? " shown" : ""}`} onClick={closeMenu} aria-hidden="true" />
      <aside id="academy-sidebar" aria-label="Menu de l’académie" className={`sidebar${open ? " mobile-open" : ""}`}>
        <div className="sidebar-scroll">
          <div className="side-section">
            <div className="side-heading">MON ESPACE</div>
            <Link onClick={closeMenu} href="/" className={`side-link${pathname === "/" ? " selected" : ""}`}>
              <House size={17} /><span>Vue d’ensemble</span>
            </Link>
            <Link onClick={closeMenu} href="/quiz/final" className={`side-link${pathname === "/quiz/final" ? " selected" : ""}`}>
              <CircleHelp size={17} /><span>Défi transversal</span><span className="side-new">14</span>
            </Link>
            <Link onClick={closeMenu} href="/classement" className={`side-link${pathname === "/classement" ? " selected" : ""}`}>
              <ChartNoAxesCombined size={17} /><span>Classement</span>
            </Link>
            <Link onClick={closeMenu} href="/glossaire" className={`side-link${pathname === "/glossaire" ? " selected" : ""}`}>
              <FileText size={17} /><span>Glossaire</span>
            </Link>
            <Link onClick={closeMenu} href="/direct" className={`side-link${pathname === "/direct" ? " selected" : ""}`}>
              <ShieldCheck size={17} /><span>Partie en direct</span>
            </Link>
            {user?.role === "teacher" && <Link onClick={closeMenu} href="/back-office" className={`side-link${pathname === "/back-office" ? " selected" : ""}`}>
              <SlidersHorizontal size={17} /><span>Back-office enseignant</span>
            </Link>}
          </div>
          <div className="side-divider" />
          <div className="side-section">
            <div className="side-heading side-heading-row"><span>LES 14 THÈMES</span><span className="side-count">14</span></div>
            {themes.map((theme) => {
              const Icon = iconMap[theme.icon];
              const active = pathname === `/cours/${theme.slug}`;
              return (
                <Link onClick={closeMenu} key={theme.slug} href={`/cours/${theme.slug}`} className={`side-link course-link${active ? " selected" : ""}`} title={theme.title}>
                  <Icon size={16} /><span>{theme.shortTitle}</span><span className="side-number">{String(theme.number).padStart(2, "0")}</span>
                </Link>
              );
            })}
          </div>
          <div className="sidebar-promo">
            <div className="promo-icon"><ShieldCheck size={17} /></div>
            <div><strong>Apprendre avec sens.</strong><p>Des concepts concrets, sans jargon inutile.</p></div>
            <ArrowUpRight size={15} className="promo-arrow" />
          </div>
        </div>
        <div className="sidebar-footer">
          {user ? (
            <button className="side-link side-signout" onClick={logout}><LogOut size={16} /><span>Se déconnecter</span></button>
          ) : (
            <Link className="side-link" href="/inscription" onClick={closeMenu}><LogIn size={16} /><span>Créer un compte étudiant</span><ChevronRight size={15} /></Link>
          )}
          <div className="sidebar-version">Un apprentissage pour décider avec confiance.</div>
        </div>
      </aside>
    </>
  );
}
