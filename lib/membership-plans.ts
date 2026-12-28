// 开通前将月数、实付分值与爱发电后台逐项核对。价格用整数分。
export const PLANS = [
  { months: 1, name: "月度会员", cents: 990 },
  { months: 3, name: "季度会员", cents: 2670 },
  { months: 12, name: "年度会员", cents: 5990 },
] as const;

export type Plan = (typeof PLANS)[number];
export const MEMBER_LIMIT = 30;
export const DAYS_PER_MONTH = 31;

export function yuan(cents: number) {
  return (cents / 100).toFixed(2).replace(/0$/, "").replace(/\.0$/, "");
}

export type MembershipState = {
  mode: "preview" | "demo" | "live" | "manual";
  contact?: string;
  redeemable?: boolean;
  signedIn: boolean;
  code?: string;
  checkout?: string;
  active: boolean;
  expires: number;
  count: number;
};
