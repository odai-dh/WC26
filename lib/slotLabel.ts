import type { SlotRef } from "@/types/tournament";

/** What the chart prints in a knockout slot before a team is written in. */
export function slotLabel(ref: SlotRef): string {
  switch (ref.kind) {
    case "winner":
      return `Winner ${ref.group}`;
    case "runnerUp":
      return `Runner-up ${ref.group}`;
    case "third":
      return `3rd ${ref.allowed.join("/")}`;
    case "matchWinner":
      return `Winner ${ref.matchId.replace("M", "")}`;
  }
}
