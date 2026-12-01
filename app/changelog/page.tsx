import type { Metadata } from "next";
import { AccountLayout } from "@/components/account-layout";
import { absoluteUrl } from "@/lib/site-seo";
import { ChangelogBoard } from "./changelog-board";
import "./changelog.css";

const title = "更新日志 | Yooco";
const description = "按日期记录工作台、首页和主题的变化，新的在前。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl("/changelog") },
};

export default function ChangelogPage() {
  return (
    <AccountLayout section="更新日志" skin="obsidian" current="changelog">
      <ChangelogBoard />
    </AccountLayout>
  );
}
