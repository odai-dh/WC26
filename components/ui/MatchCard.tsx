"use client";

import type { BracketMatch, SlotRef } from "@/types/tournament";
import { getTeam } from "@/data/teams";
import { cn } from "@/lib/cn";
import type { ResolvedMatch } from "@/lib/bracketEngine";
import { slotLabel } from "@/lib/slotLabel";

/** Room for the match number above the box, in the compact (desktop) size. */
export const COMPACT_LABEL_H = 16;
export const COMPACT_ROW_H = 30;

/**
 * A knockout match. Empty slots show the printed route ("Winner E"); once a
 * team gets there its name is written in pen. The pick is highlighted, the
 * other team crossed out.
 */
export function MatchCard({
  match,
  resolved,
  onPick,
  compact,
  highlightTeamId,
  onHoverTeam,
}: {
  match: BracketMatch;
  resolved: ResolvedMatch;
  onPick: (teamId: string) => void;
  compact?: boolean;
  highlightTeamId?: string | null;
  onHoverTeam?: (teamId: string | null) => void;
}) {
  const { homeTeamId, awayTeamId, winnerId } = resolved;
  const ready = Boolean(homeTeamId && awayTeamId);
  const onPath = Boolean(
    highlightTeamId &&
      (homeTeamId === highlightTeamId || awayTeamId === highlightTeamId),
  );
  const number = match.id.replace("M", "");

  const slot = (teamId: string | null, ref: SlotRef) => {
    const team = getTeam(teamId);
    const height = compact ? "h-[30px] gap-1.5 px-1.5" : "h-[52px] gap-3 px-3";

    if (!team) {
      return (
        <div
          className={cn(
            "flex items-center text-ink-soft",
            compact ? "text-xs" : "text-[15px]",
            height,
          )}
        >
          {slotLabel(ref)}
        </div>
      );
    }

    const won = winnerId === team.id;
    const lost = Boolean(winnerId) && !won;
    // The few names too long for a desktop slot are written as USA, KOR, BIH.
    const name = compact && team.name.length > 12 ? team.shortName : team.name;

    return (
      <button
        type="button"
        onClick={() => onPick(team.id)}
        disabled={!ready}
        aria-pressed={won}
        aria-label={team.name}
        title={name === team.name ? undefined : team.name}
        onMouseEnter={() => onHoverTeam?.(team.id)}
        onMouseLeave={() => onHoverTeam?.(null)}
        onFocus={() => onHoverTeam?.(team.id)}
        onBlur={() => onHoverTeam?.(null)}
        className={cn(
          "flex w-full items-center text-left",
          height,
          won ? "bg-marker-light" : ready && "hover:bg-paper-shade",
        )}
      >
        <span
          className={cn(compact ? "text-sm" : "text-2xl", lost && "opacity-50")}
          aria-hidden
        >
          {team.flag}
        </span>
        <span
          key={team.id}
          className={cn(
            "animate-write truncate pr-1 font-pen leading-none text-pen",
            compact
              ? "text-[19px] [word-spacing:-0.2em]"
              : "text-[27px]",
            lost && "line-through decoration-[1.5px] opacity-80",
          )}
        >
          {name}
        </span>
      </button>
    );
  };

  return (
    <div>
      <p
        className={cn(
          "tabular-nums",
          compact ? "h-4 text-[11px] leading-4" : "mb-1 text-sm",
        )}
      >
        {compact ? <span className="sr-only">Match </span> : "Match "}
        {number}
      </p>
      <div
        className={cn(
          "sheet divide-y divide-rule",
          onPath && "ring-[3px] ring-marker",
        )}
      >
        {slot(homeTeamId, match.home)}
        {slot(awayTeamId, match.away)}
      </div>
    </div>
  );
}
