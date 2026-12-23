import { currentAccount, isAdminAccount } from "@/lib/local-accounts";
import { handleFeedbackImageGet } from "@/lib/feedback-store.js";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const account = await currentAccount(request);
  if (!account) return new Response(null, { status: 401 });
  if (!isAdminAccount(account)) return new Response(null, { status: 403 });
  const { id } = await context.params;
  return handleFeedbackImageGet(id);
}
