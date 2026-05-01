import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/access/session";
import { listMessages, sendMessage } from "@/lib/services/chat";
import { SendMessageInputSchema } from "@/lib/zod/schemas";
import { jsonError } from "@/lib/api/handler";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    const messages = await listMessages(user, params.id);
    return NextResponse.json({ messages });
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
    const body = SendMessageInputSchema.parse({
      ...(await req.json()),
      conversationId: params.id,
    });
    const result = await sendMessage(user, body.conversationId, body.content);
    return NextResponse.json(result);
  } catch (e) {
    return jsonError(e);
  }
}
