import { currentAccount, isAdminAccount } from "@/lib/local-accounts";
import { listFeedback } from "@/lib/feedback-store.js";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

async function requireAdmin(request: Request) {
  const account = await currentAccount(request);
  if (!account) return { ok: false as const, response: json({ ok: false, message: "请先登录。" }, 401) };
  if (!isAdminAccount(account)) {
    return { ok: false as const, response: json({ ok: false, message: "只有管理员能看反馈。" }, 403) };
  }
  return { ok: true as const, account };
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;
  try {
    const entries = await listFeedback();
    return json({ ok: true, entries });
  } catch (error) {
    console.warn("[feedback] list failed", error);
    return json({ ok: false, message: "反馈列表读失败。" }, 500);
  }
}
