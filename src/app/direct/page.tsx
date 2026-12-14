import { redirect } from "next/navigation";
import { LiveRoom } from "@/components/live-room";
import { currentUser, publicUser } from "@/lib/auth";

export default async function LivePage() {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  return <LiveRoom user={publicUser(user)} />;
}
