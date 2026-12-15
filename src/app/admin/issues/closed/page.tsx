import { redirect } from "next/navigation";

export default function ClosedIssuesPage() {
  redirect("/admin/issues?filter=closed");
}
