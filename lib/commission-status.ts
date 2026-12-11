import type { CommissionStatus } from "@/lib/validation/commission";

export type StatusTone =
  | "neutral"
  | "mustard"
  | "terracotta"
  | "success"
  | "warning"
  | "error"
  | "info";

export const statusLabels: Record<CommissionStatus, string> = {
  pending: "New request",
  quoted: "Quote sent",
  accepted: "Accepted",
  in_progress: "In progress",
  ready: "Ready",
  shipped: "Shipped",
  completed: "Completed",
  declined: "Declined",
};

export const statusTones: Record<CommissionStatus, StatusTone> = {
  pending: "warning",
  quoted: "mustard",
  accepted: "info",
  in_progress: "terracotta",
  ready: "success",
  shipped: "success",
  completed: "neutral",
  declined: "error",
};

export const statusDescriptions: Record<CommissionStatus, string> = {
  pending: "I have your request and will be in touch with questions.",
  quoted: "Your quote is waiting for a yes.",
  accepted: "You are in the queue. I will start soon.",
  in_progress: "Your piece is on the hook. Progress photos are on the way.",
  ready: "Finished and waiting to be packed.",
  shipped: "On its way to you.",
  completed: "All done. Thank you for trusting me with it.",
  declined: "This request was not taken on. Message me if that is a surprise.",
};

/** The happy path, used for the progress track on the status page. */
export const statusOrder: CommissionStatus[] = [
  "pending",
  "quoted",
  "accepted",
  "in_progress",
  "ready",
  "shipped",
  "completed",
];

const rank: Record<CommissionStatus, number> = {
  pending: 0,
  quoted: 1,
  accepted: 2,
  in_progress: 3,
  ready: 4,
  shipped: 5,
  completed: 6,
  declined: 7,
};

/** Manual status changes move forward, decline before shipping, or reopen. */
export function canTransition(
  from: CommissionStatus,
  to: CommissionStatus,
): boolean {
  if (from === to) return true;
  if (to === "declined") return rank[from] < rank.shipped;
  if (from === "declined") return to === "pending";
  return rank[to] > rank[from];
}
