import { afdianConfig, queryOrder, settle, tradePattern } from "@/lib/afdian";
import { paymentLedger } from "@/lib/membership";

export async function POST(request: Request) {
  const config = afdianConfig();
  if (!config || new URL(request.url).searchParams.get("key") !== config.secret) {
    return Response.json({ ec: 403 }, { status: 403 });
  }
  const body = await request.json().catch(() => null) as { data?: { type?: string; order?: {out_trade_no?: unknown} } } | null;
  const trade = body?.data?.order?.out_trade_no;
  if (body?.data?.type !== "order" || typeof trade !== "string" || !tradePattern.test(trade)) {
    return Response.json({ ec: 400 }, { status: 400 });
  }
  try {
    const order = await queryOrder(config, trade);
    if (!order) throw new Error("Order not yet available");
    if (order.plan_id === config.planId && !await settle(await paymentLedger(), config.planId, trade, order)) {
      return Response.json({ ec: 422, em: "Check plan, amount and remark" }, { status: 422 });
    }
    return Response.json({ ec: 200, em: "" });
  } catch {
    return Response.json({ ec: 503, em: "Retry later" }, { status: 503 });
  }
}
