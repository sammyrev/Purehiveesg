/** The "How PureHive works" walkthrough: one short step per part of the app, written for each role. */
export type IntroRole = "admin" | "supervisor" | "operator";
export type IntroArt =
  "sites" | "contracts" | "team" | "evidence" | "issues" | "reports" | "audit" | "dashboard" | "pin" | "camera" | "records" | "report";

export type IntroStep = { art: IntroArt; module: string; title: string; text: string };
export type IntroContent = { badge: string; steps: IntroStep[] };

export const intro_content: Record<IntroRole, IntroContent> = {
  admin: {
    badge: "Admin guide",
    steps: [
      { art: "sites", module: "Sites", title: "Add your sites", text: "Each site gets its own QR code for your team to scan." },
      {
        art: "contracts",
        module: "Contracts",
        title: "Set what clients expect",
        text: "Add requirements: what, how often, and the proof needed.",
      },
      { art: "team", module: "Team", title: "Invite your people", text: "Invite supervisors and operatives, then assign them to sites." },
      { art: "evidence", module: "Evidence", title: "Watch the work come in", text: "Photos from site land here, ready to be verified." },
      { art: "issues", module: "Issues", title: "Keep problems moving", text: "Assign each issue, set a due time and see it closed." },
      { art: "reports", module: "Reports", title: "Send client-ready reports", text: "Pick a contract and period. Download a PDF." },
    ],
  },
  supervisor: {
    badge: "Supervisor guide",
    steps: [
      { art: "dashboard", module: "Dashboard", title: "See your sites at a glance", text: "Coverage and what needs you today, per site." },
      { art: "evidence", module: "Evidence", title: "Verify the work", text: "Approve a record, or reject it with a reason." },
      { art: "issues", module: "Issues", title: "Follow up on problems", text: "Assign, set a due time and close issues when fixed." },
      { art: "reports", module: "Reports", title: "Build client reports", text: "Choose a contract and period, then download the PDF." },
      { art: "audit", module: "Audit history", title: "Everything is on record", text: "See who did what, and when." },
    ],
  },
  operator: {
    badge: "Operative guide",
    steps: [
      { art: "pin", module: "Home", title: "Choose your site", text: "Pick where you are today. We confirm your location." },
      { art: "camera", module: "Record work", title: "Photograph the work", text: "Pick the job, take clear photos, tick the checklist." },
      { art: "records", module: "My records", title: "Track every record", text: "See what is verified, waiting, or needs a redo." },
      {
        art: "issues",
        module: "My issues",
        title: "Report and fix problems",
        text: "Report a fault with a photo, or fix one assigned to you.",
      },
      { art: "report", module: "My report", title: "See your own numbers", text: "Your records and approval rate, as a PDF." },
    ],
  },
};
