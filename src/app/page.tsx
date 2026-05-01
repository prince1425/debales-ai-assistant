import { redirect } from "next/navigation";
import { tryGetCurrentUser } from "@/lib/access/session";

export default async function Home() {
  const user = await tryGetCurrentUser();
  if (!user) redirect("/login");
  redirect("/projects");
}
