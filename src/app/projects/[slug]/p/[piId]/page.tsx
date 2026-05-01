import { ChatShell } from "@/components/chat/ChatShell";

export default function ProductInstancePage({
  params,
}: {
  params: { slug: string; piId: string };
}) {
  return <ChatShell projectSlug={params.slug} productInstanceId={params.piId} />;
}
