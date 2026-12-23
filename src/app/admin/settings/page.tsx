import type { Metadata } from "next";
import { SettingsPage } from "@/components/settings/SettingsPage";

export const metadata: Metadata = { title: "Settings · PureHive ESG" };

export default function AdminSettingsPage() {
  return <SettingsPage role="admin" />;
}
