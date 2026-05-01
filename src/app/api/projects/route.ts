import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/access/session";
import { listProjectsForUser } from "@/lib/services/projects";
import { jsonError } from "@/lib/api/handler";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const projects = await listProjectsForUser(user);
    return NextResponse.json({ projects });
  } catch (e) {
    return jsonError(e);
  }
}
