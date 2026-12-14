import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpenCheck, Check, ShieldCheck, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { currentUser } from "@/lib/auth";

export default async function SignUpPage() {
  const user = await currentUser();
  if (user) redirect("/");
  return <main className="auth-page page-container">
    <Link href="/" className="breadcrumb"><ArrowLeft size={14} /> Retour à l’accueil</Link>
    <div className="auth-layout">
      <section className="auth-story"><div className="auth-emblem"><BookOpenCheck size={23} /></div><div className="eyebrow eyebrow-on-dark">TON PARCOURS COMMENCE ICI</div><h1>Comprendre.<br /><em>Décider mieux.</em></h1><p>Un compte personnel pour explorer les 14 thèmes et construire tes propres repères.</p><div className="auth-benefits"><span><Check size={16} /> Gratuit, à ton rythme</span><span><ShieldCheck size={16} /> Ton score reste privé</span><span><Sparkles size={16} /> Cas et jeux originaux</span></div></section>
      <section className="auth-box"><div className="eyebrow"><span className="eyebrow-dash" /> CRÉER MON ESPACE</div><h2>On commence ?</h2><p>Inscris-toi pour enregistrer ta progression.</p><AuthForm mode="signup" /></section>
    </div>
  </main>;
}
