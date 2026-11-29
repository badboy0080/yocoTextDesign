import { currentAccount } from "../../../../lib/local-accounts";
import { issueApiKey, listApiKeys } from "../../../../lib/mcp-api-keys";

export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

function unavailable() {
  return Response.json({ ok: false, message: "钥匙暂时读不出来，请稍后再试。" }, { status: 503, headers: noStore });
}

export async function GET(request: Request) {
  const account = await currentAccount(request);
  if (!account) return Response.json({ ok: false, message: "请先登录。" }, { status: 401, headers: noStore });
  try {
    const keys = await listApiKeys(account.id);
    return Response.json({ ok: true, keys }, { headers: noStore });
  } catch (error) {
    console.warn("[mcp-keys] list failed", error);
    return unavailable();
  }
}

export async function POST(request: Request) {
  const account = await currentAccount(request);
  if (!account) return Response.json({ ok: false, message: "请先登录。" }, { status: 401, headers: noStore });
  const body = (await request.json().catch(() => null)) as { name?: string } | null;
  try {
    const issued = await issueApiKey({ userId: account.id, name: body?.name });
    if (!issued.ok) {
      return Response.json({ ok: false, message: issued.message }, { status: issued.status, headers: noStore });
    }
    return Response.json({ ok: true, secret: issued.secret, key: issued.key }, { status: 201, headers: noStore });
  } catch (error) {
    console.warn("[mcp-keys] issue failed", error);
    return unavailable();
  }
}
