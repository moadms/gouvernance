"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, UserRound } from "lucide-react";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const signup = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    try {
      const response = await fetch(`/api/auth/${signup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "Une erreur est survenue. Réessaie.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Impossible de joindre le serveur. Vérifie ta connexion puis réessaie.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {signup && <label className="field-label">Ton nom
        <span className="input-wrap"><UserRound size={17} /><input name="name" autoComplete="name" placeholder="Ex. Lina Amrani" minLength={2} maxLength={60} required /></span>
      </label>}
      <label className="field-label">Adresse e-mail
        <span className="input-wrap"><Mail size={17} /><input name="email" type="email" autoComplete="email" placeholder="nom@exemple.com" maxLength={254} required /></span>
      </label>
      <label className="field-label">Mot de passe
        <span className="input-wrap"><KeyRound size={17} /><input name="password" type={showPassword ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 10 : 1} maxLength={128} placeholder={signup ? "10 caractères minimum" : "Ton mot de passe"} required /><button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={busy} type="submit">{busy ? "Un instant…" : signup ? "Créer mon espace" : "Me connecter"} <ArrowRight size={17} /></button>
      <p className="auth-switch">{signup ? "Déjà inscrit·e ?" : "Pas encore de compte ?"}{" "}<Link href={signup ? "/connexion" : "/inscription"}>{signup ? "Se connecter" : "Créer un espace étudiant"}</Link></p>
    </form>
  );
}
