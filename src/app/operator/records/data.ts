import type { CSSProperties } from "react";

export type Crop = { src: string; alt: string; size?: string; position?: string };

export const cropStyle = (crop: Crop): CSSProperties => ({
  backgroundImage: `url(${crop.src})`,
  backgroundSize: crop.size ?? "cover",
  backgroundPosition: crop.position ?? "center",
});

export type RecordStatus = "pending" | "verified" | "rejected";

export type HistoryEntry = { kind: "submitted" | "verified" | "rejected"; title: string; detail: string };

export type EvidenceRecord = {
  id: string;
  title: string;
  mobileTitle: string;
  day: "Today" | "Fri 5 Dec";
  time: string;
  /** Sub-line shown in the list, desktop and mobile. */
  summary: string;
  mobileSummary: string;
  status: RecordStatus;
  photos: number;
  images: Crop[];
  submittedAt: string;
  submittedBy: string;
  linkedTo: string;
  checklist: string;
  notes: string;
  history: HistoryEntry[];
  /** Supervisor's reason when a record was rejected. */
  rejection?: string;
};

const washroom = "/assets/dashboard/review-washroom.png";
const lobby = "/assets/dashboard/review-lobby.png";
const wasteStation = "/assets/dashboard/review-waste-station.png";

// Wide shot first, then close-ups — cropped from the same photo.
const washroomPhotos: Crop[] = [
  { src: washroom, alt: "Washroom, wide shot" },
  { src: washroom, alt: "Sinks and taps", size: "230%", position: "18% 78%" },
  { src: washroom, alt: "Mirrors and soap dispensers", size: "230%", position: "22% 28%" },
  { src: washroom, alt: "Cubicles and floor", size: "230%", position: "96% 62%" },
];
const lobbyPhotos: Crop[] = [
  { src: lobby, alt: "Reception floor, wide shot" },
  { src: lobby, alt: "Mop and wet-floor sign", size: "240%", position: "66% 34%" },
  { src: lobby, alt: "Polished floor", size: "220%", position: "40% 82%" },
];
const wastePhotos: Crop[] = [
  { src: wasteStation, alt: "Waste station, wide shot" },
  { src: wasteStation, alt: "Waste bins", size: "210%", position: "36% 88%" },
];

export const site = "Canary Wharf Tower";

export const statusLabel: Record<RecordStatus, string> = { pending: "Pending", verified: "Verified", rejected: "Rejected" };

export const records: EvidenceRecord[] = [
  {
    id: "EV-20481",
    title: "Washroom inspection · L2",
    mobileTitle: "Washroom inspection · L2",
    day: "Today",
    time: "08:42",
    summary: "4 photos · checklist 7/8",
    mobileSummary: "4 photos · 08:42",
    status: "pending",
    photos: 4,
    images: washroomPhotos,
    submittedAt: "08:42 · 8 Dec",
    submittedBy: "Joseph Bello",
    linkedTo: "Daily washroom inspection · Meridian",
    checklist: "7 of 8 passed",
    notes: "No notes added.",
    history: [
      { kind: "submitted", title: "Submitted by Joseph Bello", detail: "08:42 · 8 items · 4 photos" },
    ],
  },
  {
    id: "EV-20402",
    title: "Floor cleaning · L1–4",
    mobileTitle: "Floor cleaning · L1–4",
    day: "Today",
    time: "07:30",
    summary: "Checklist 12/12",
    mobileSummary: "Checklist · 07:30",
    status: "verified",
    photos: 3,
    images: lobbyPhotos,
    submittedAt: "07:30 · 8 Dec",
    submittedBy: "Grace Kowalski",
    linkedTo: "Daily floor cleaning · Meridian",
    checklist: "12 of 12 passed",
    notes: "All levels done before 7:30.",
    history: [
      { kind: "submitted", title: "Submitted by Grace Kowalski", detail: "07:30 · 12 items · 3 photos" },
      { kind: "verified", title: "Verified by Tunde Adeyemi", detail: "07:52 · “Good — all levels done.”" },
    ],
  },
  {
    id: "EV-20395",
    title: "Waste removal",
    mobileTitle: "Waste removal",
    day: "Today",
    time: "07:05",
    summary: "2 photos",
    mobileSummary: "2 photos · 07:05",
    status: "verified",
    photos: 2,
    images: wastePhotos,
    submittedAt: "07:05 · 8 Dec",
    submittedBy: "Joseph Bello",
    linkedTo: "Daily waste removal · Meridian",
    checklist: "No checklist",
    notes: "No notes added.",
    history: [
      { kind: "submitted", title: "Submitted by Joseph Bello", detail: "07:05 · 2 photos" },
      { kind: "verified", title: "Verified by Tunde Adeyemi", detail: "07:40" },
    ],
  },
  {
    id: "EV-20311",
    title: "Washroom inspection · L2",
    mobileTitle: "Washroom inspection · L2",
    day: "Fri 5 Dec",
    time: "09:10",
    summary: "3 photos",
    mobileSummary: "3 photos · 09:10",
    status: "rejected",
    photos: 3,
    images: washroomPhotos.slice(0, 3),
    submittedAt: "09:10 · 5 Dec",
    submittedBy: "Joseph Bello",
    linkedTo: "Daily washroom inspection · Meridian",
    checklist: "8 of 8 passed",
    notes: "No notes added.",
    rejection: "Photo too dark — retake with light on.",
    history: [
      { kind: "submitted", title: "Submitted by Joseph Bello", detail: "09:10 · 8 items · 3 photos" },
      { kind: "rejected", title: "Rejected by Tunde Adeyemi", detail: "09:34 · “Photo too dark — retake with light on.”" },
    ],
  },
  {
    id: "EV-20288",
    title: "Kitchen wipe-down · L6",
    mobileTitle: "Kitchen wipe-down · L6",
    day: "Fri 5 Dec",
    time: "08:30",
    summary: "2 photos",
    mobileSummary: "2 photos · 08:30",
    status: "verified",
    photos: 2,
    images: lobbyPhotos.slice(0, 2),
    submittedAt: "08:30 · 5 Dec",
    submittedBy: "Joseph Bello",
    linkedTo: "Daily kitchen clean · Meridian",
    checklist: "6 of 6 passed",
    notes: "No notes added.",
    history: [
      { kind: "submitted", title: "Submitted by Joseph Bello", detail: "08:30 · 6 items · 2 photos" },
      { kind: "verified", title: "Verified by Tunde Adeyemi", detail: "09:02" },
    ],
  },
];

export const filters = [
  { id: "all", label: "All · 24" },
  { id: "pending", label: "Pending · 3" },
  { id: "verified", label: "Verified · 20" },
  { id: "rejected", label: "Rejected · 1" },
] as const;

export type FilterId = (typeof filters)[number]["id"];
