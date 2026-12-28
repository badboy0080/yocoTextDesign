import { adminEmailSet, currentBillingIdentity } from "@/lib/local-accounts";
import { manualEnabled } from "@/lib/membership";
import { prepareContact, readContact, setContactOpen } from "@/lib/membership-contact";
import { validMembershipRequest } from "@/lib/membership-request";

function answer(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

async function handle(request: Request) {
  if (!manualEnabled()) return answer({ message: "未配置发码密钥。" }, 404);
  try {
    const user = await currentBillingIdentity(request);
    if (!user || !adminEmailSet().has(user.email)) return answer({ message: "仅指定站长可以设置。" }, 403);
    const current = await readContact();
    if (request.method === "GET") return answer({ setting: current });
    if (!validMembershipRequest(request)) return answer({ message: "请求来源无效。" }, 403);
    if (Number(request.headers.get("content-length")) > 720000) return answer({ message: "图片超过 512 KB。" }, 413);
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    if (body?.action === "prepare" && typeof body.image === "string" && body.image.length < 700000) {
      if (current?.open) return answer({ message: "请先暂停购买，再更换二维码。" }, 409);
      const setting = await prepareContact(body.image, user.id);
      return setting ? answer({ setting }) : answer({ message: "请上传 512 KB 以内的 JPG 图片。" }, 400);
    }
    if ((body?.action === "open" || body?.action === "close") && typeof body.version === "string") {
      const setting = await setContactOpen(body.version, body.action === "open", user.id);
      return setting ? answer({ setting }) : answer({ message: "设置已变化或检查已过期，请刷新后重新验证。" }, 409);
    }
    return answer({ message: "参数不正确。" }, 400);
  } catch (error) {
    console.warn("[membership] check failed", error instanceof Error ? error.name : "unknown");
    return answer({ message: "存储或发码检查失败，请刷新后重试。" }, 503);
  }
}

export { handle as GET, handle as POST };
