import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { currentUser } from "@/lib/auth";
import { teacherCatalog } from "@/lib/teacher-quizzes";
import { TeacherOffice } from "@/components/teacher-office";

export default async function TeacherOfficePage() {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  if (user.role !== "teacher") {
    return <main className="office-page page-container">
      <div className="notice notice-error"><LockKeyhole size={20} /><h1>Espace réservé aux enseignants</h1><p>Ton compte étudiant permet de rejoindre une salle, pas de gérer les questionnaires.</p><Link className="button button-outline" href="/direct">Rejoindre une salle</Link></div>
    </main>;
  }
  return <TeacherOffice initialCatalog={await teacherCatalog(user.id)} />;
}
