import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminFeedback } from "../admin-feedback";
import { currentAccount, isAdminAccount } from "@/lib/local-accounts";
import "../admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "用户反馈 · Yooco",
  description: "站长查看用户提交的反馈。",
  robots: { index: false, follow: false },
};

export default async function AdminFeedbackPage() {
  const account = await currentAccount();
  if (!account) redirect("/login?next=/admin/feedback");
  if (!isAdminAccount(account)) {
    return (
      <main className="admin-page">
        <div className="admin-wrap admin-denied">
          <p className="admin-kicker">YOOCO / ADMIN</p>
          <h1>进不了后台</h1>
          <p className="admin-lead">这个账号不是管理员。只有不限积分的账号，或写在管理员名单里的邮箱，才能看用户反馈。</p>
          <p className="admin-lead">
            <a className="admin-back" href="/studio.html">
              回到工作台
            </a>
          </p>
        </div>
      </main>
    );
  }
  return <AdminFeedback />;
}
