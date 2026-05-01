import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/access/session";
import { getProjectBySlug } from "@/lib/services/projects";
import {
  getDashboardConfig,
  getWidgetData,
  updateDashboardConfig,
} from "@/lib/services/dashboard";
import { SectionSchema } from "@/lib/zod/schemas";
import { jsonError } from "@/lib/api/handler";

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const user = await getCurrentUser();
    const project = await getProjectBySlug(user, params.slug);
    const [config, data] = await Promise.all([
      getDashboardConfig(user, project._id),
      getWidgetData(user, project._id),
    ]);
    return NextResponse.json({ project, config, data });
  } catch (e) {
    return jsonError(e);
  }
}

const PatchSchema = z.object({
  title: z.string().min(1).optional(),
  sections: z.array(SectionSchema).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const user = await getCurrentUser();
    const project = await getProjectBySlug(user, params.slug);
    const body = PatchSchema.parse(await req.json());
    const updated = await updateDashboardConfig(user, project._id, body);
    return NextResponse.json({ config: updated });
  } catch (e) {
    return jsonError(e);
  }
}
