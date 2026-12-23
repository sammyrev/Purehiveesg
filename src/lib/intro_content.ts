/** What the "How PureHive works" guide says for each role. Each role gets its own steps, because each does a different job. */
export type IntroRole = "admin" | "supervisor" | "operator";
export type IntroIcon =
  "building" | "contract" | "team" | "pin" | "camera" | "check" | "alert" | "file" | "link" | "redo" | "grid" | "shield";

export type IntroStep = { icon: IntroIcon; title: string; text: string };
export type IntroContent = {
  badge: string;
  title: string;
  lead: string;
  steps: IntroStep[];
  tips: string[];
};

export const intro_content: Record<IntroRole, IntroContent> = {
  admin: {
    badge: "Admin guide",
    title: "Set PureHive up once, then keep every site on track",
    lead: "You run the workspace. Here is the path from an empty account to client-ready reports.",
    steps: [
      {
        icon: "building",
        title: "Add your sites",
        text: "Add each place you clean or inspect. Every site gets its own QR code for your team to scan.",
      },
      {
        icon: "contract",
        title: "Create contracts",
        text: "Record what each client expects: the requirements, how often, and what proof is needed.",
      },
      {
        icon: "team",
        title: "Invite your team",
        text: "Invite supervisors and operatives from Team & roles. They join with one email link.",
      },
      {
        icon: "link",
        title: "Assign people to sites",
        text: "Open a site and choose who works there. Supervisors only see the sites you give them.",
      },
      {
        icon: "file",
        title: "Review and report",
        text: "Watch coverage, follow up on issues, and build a PDF report from verified evidence.",
      },
    ],
    tips: [
      "Audit history records every change",
      "Reports only use verified evidence",
      "You can reopen this guide from the sidebar any time",
    ],
  },
  supervisor: {
    badge: "Supervisor guide",
    title: "Verify the work and keep your sites covered",
    lead: "Your operatives record the work. You check it, chase the gaps and send it on.",
    steps: [
      {
        icon: "grid",
        title: "Check your dashboard",
        text: "See each of your sites, how much of this month is covered, and what needs you today.",
      },
      {
        icon: "check",
        title: "Verify evidence",
        text: "Open each submitted record. Approve it, or reject it with a reason so the operative can redo it.",
      },
      {
        icon: "alert",
        title: "Follow up on issues",
        text: "Problems reported on site land here. Assign them, set a due time and close them when fixed.",
      },
      { icon: "link", title: "Map evidence", text: "Make sure each record counts towards the right contract requirement." },
      { icon: "file", title: "Build reports", text: "Choose a contract and a period, preview it, then download the PDF for your client." },
    ],
    tips: [
      "You only see sites you are assigned to",
      "Rejected records go back to the operative with your reason",
      "Reopen this guide from the sidebar any time",
    ],
  },
  operator: {
    badge: "Operative guide",
    title: "Do the work, prove it, and you're done",
    lead: "Four quick steps each time you work on a site. Your supervisor does the checking.",
    steps: [
      {
        icon: "pin",
        title: "Choose your site",
        text: "Pick where you are working today. If you have several sites, we confirm your location.",
      },
      {
        icon: "camera",
        title: "Record your work",
        text: "Pick the job, take clear photos and tick the checklist. It takes about a minute.",
      },
      { icon: "alert", title: "Report a problem", text: "Something broken or unsafe? Report an issue with a photo so it gets fixed." },
      {
        icon: "check",
        title: "Supervisor verifies",
        text: "Your supervisor reviews each record. You can follow its status under My records.",
      },
      { icon: "redo", title: "Redo if asked", text: "If a record is rejected, the reason is shown. Record it again and send it back." },
    ],
    tips: ["Location is checked when you start", "Rejected work shows as 'to redo' on Home", "Reopen this guide from the sidebar any time"],
  },
};
