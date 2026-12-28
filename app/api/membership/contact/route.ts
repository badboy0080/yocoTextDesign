import { adminEmailSet, currentBillingIdentity } from "@/lib/local-accounts";
import { contactImage, readContact } from "@/lib/membership-contact";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin", "Content-Security-Policy": "default-src 'none'; sandbox" };
  try {
    const user = await currentBillingIdentity(request);
    if (!user) return new Response(null, { status: 401, headers });
    const row = await readContact();
    if (!row || new URL(request.url).searchParams.get("v") !== row.version ||
        ((!row.open || process.env.YOOCO_WECHAT_OPEN === "0") && !adminEmailSet().has(user.email))) {
      return new Response(null, { status: 404, headers });
    }
    const bytes = await contactImage(row.version);
    return new Response(new Uint8Array(bytes), { headers: { ...headers, "Content-Type": "image/jpeg" } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
