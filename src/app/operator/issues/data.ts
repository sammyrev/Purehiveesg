import type { Crop } from "../records/data";

export type IssueStatus = "assigned" | "in-progress" | "contractor" | "verifying";

export type Issue = {
  id: string;
  title: string;
  fixTitle: string;
  site: string;
  location: string;
  priority: "High" | "Medium" | "Low";
  due: string;
  dueMobile: string;
  from: { name: string; initials: string; role: string; time: string; message: string };
  report: { text: string; by: string; time: string; photos: Crop[] };
};

export const statusLabel: Record<IssueStatus, string> = {
  assigned: "Assigned",
  "in-progress": "In progress",
  contractor: "Needs contractor",
  verifying: "Awaiting verification",
};

const washroom = "/assets/dashboard/review-washroom.png";

export const issues: Issue[] = [
  {
    id: "IS-0317",
    title: "Damaged washroom tap",
    fixTitle: "damaged tap",
    site: "Canary Wharf Tower",
    location: "Level 2 washrooms, sink 3",
    priority: "High",
    due: "Due today by 14:00 · 5 hours left",
    dueMobile: "Due today by 14:00 · 5h left",
    from: {
      name: "Tunde",
      initials: "TA",
      role: "supervisor",
      time: "08:51",
      message: "Washer kit is in store B1. Put the out-of-order sign up until it’s fixed.",
    },
    report: {
      text: "Tap loose and leaking. Water pooling on floor.",
      by: "you",
      time: "08:40",
      photos: [
        { src: washroom, alt: "Sink 3 tap, wide", size: "230%", position: "18% 78%" },
        { src: washroom, alt: "Sink and taps", size: "300%", position: "40% 72%" },
      ],
    },
  },
];
