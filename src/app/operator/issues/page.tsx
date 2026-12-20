import { redirect } from "next/navigation";

// The operative has one assigned issue in the pilot, so "My issues" opens it directly.
export default function OperatorIssuesPage() {
  redirect("/operator/issues/IS-0317");
}
