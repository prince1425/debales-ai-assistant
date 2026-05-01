import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/access/session";
import { setIntegrationToggle } from "@/lib/services/integrations";
import { IntegrationToggleInputSchema } from "@/lib/zod/schemas";
import { jsonError } from "@/lib/api/handler";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    const body = IntegrationToggleInputSchema.parse(await req.json());
    const integrations = await setIntegrationToggle(
      user,
      params.id,
      body.type,
      body.enabled
    );
    return NextResponse.json({ integrations });
  } catch (e) {
    return jsonError(e);
  }
}
