import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpenCheck, ShieldCheck, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { currentUser } from "@/lib/auth";

export default async function SignInPage() {
  const user = await currentUser();
  if (user) redirect("/");
  return <main className="auth-page page-container">
    <Link href="/" className="breadcrumb"><ArrowLeft size={14} /> Retour à l’accueil</Link>
    <div className="auth-layout">
      <section className="auth-story"><div className="auth-emblem"><BookOpenCheck size={23} /></div><div className="eyebrow eyebrow-on-dark">UN ESPACE POUR APPRENDRE</div><h1>Reprends là où<br /><em>tu en étais.</em></h1><p>Ta progression et tes résultats restent privés dans ton espace personnel.</p><div className="auth-benefits"><span><ShieldCheck size={16} /> Accès personnel et sécurisé</span><span><Sparkles size={16} /> Progression à ton rythme</span></div></section>
      <section className="auth-box"><div className="eyebrow"><span className="eyebrow-dash" /> BIENVENUE</div><h2>Bon retour.</h2><p>Connecte-toi pour continuer ton parcours.</p><AuthForm mode="login" /></section>
    </div>
  </main>;
}
