import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/access/session";
import { getProjectBySlug, listProductInstances } from "@/lib/services/projects";
import { jsonError } from "@/lib/api/handler";

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const user = await getCurrentUser();
    const project = await getProjectBySlug(user, params.slug);
    const instances = await listProductInstances(user, project._id);
    return NextResponse.json({ project, instances });
  } catch (e) {
    return jsonError(e);
  }
}
