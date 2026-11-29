import { currentAccount } from "../../../../../lib/local-accounts";
import { revokeApiKey } from "../../../../../lib/mcp-api-keys";

export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const account = await currentAccount(request);
  if (!account) return Response.json({ ok: false, message: "请先登录。" }, { status: 401, headers: noStore });
  const { id } = await context.params;
  try {
    const revoked = await revokeApiKey({ userId: account.id, keyId: id });
    if (!revoked.ok) {
      return Response.json({ ok: false, message: revoked.message }, { status: revoked.status, headers: noStore });
    }
    return Response.json({ ok: true, key: revoked.key }, { headers: noStore });
  } catch (error) {
    console.warn("[mcp-keys] revoke failed", error);
    return Response.json({ ok: false, message: "钥匙暂时改不了，请稍后再试。" }, { status: 503, headers: noStore });
  }
}
