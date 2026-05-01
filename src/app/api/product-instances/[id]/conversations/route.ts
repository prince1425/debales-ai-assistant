import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/access/session";
import { listConversations, createConversation } from "@/lib/services/chat";
import { NewConversationInputSchema } from "@/lib/zod/schemas";
import { jsonError } from "@/lib/api/handler";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    const conversations = await listConversations(user, params.id);
    return NextResponse.json({ conversations });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    const body = NewConversationInputSchema.parse({
      ...(await req.json().catch(() => ({}))),
      productInstanceId: params.id,
    });
    const conv = await createConversation(user, body.productInstanceId, body.title);
    return NextResponse.json({ conversation: conv });
  } catch (e) {
    return jsonError(e);
  }
}
