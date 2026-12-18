import { redirect } from "next/navigation";

export default function SupervisorClosedIssuesPage() {
  redirect("/supervisor/issues?filter=closed");
}
