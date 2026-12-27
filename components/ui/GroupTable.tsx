"use client";

import type { GroupId, GroupPick, Team } from "@/types/tournament";
import { getTeam } from "@/data/teams";
import { GROUPS_BY_ID } from "@/data/groups";
import { cn } from "@/lib/cn";

/**
 * One group as printed on the chart: the letter, four teams in draw order, and
 * a box per team where the finishing position gets written in. Without
 * `onCycle` it is a read-only miniature, used on the front page.
 */
export function GroupTable({
  groupId,
  pick,
  onCycle,
}: {
  groupId: GroupId;
  pick?: GroupPick;
  onCycle?: (groupId: GroupId, teamId: string) => void;
}) {
  const teams = GROUPS_BY_ID[groupId].teamIds
    .map((id) => getTeam(id))
    .filter((t): t is Team => Boolean(t));
  const ranked = [pick?.first, pick?.second, pick?.third];
  const complete = ranked.every(Boolean);

  const positionOf = (teamId: string) => {
    const i = ranked.indexOf(teamId);
    if (i >= 0) return i + 1;
    return complete ? 4 : null;
  };

  const mini = !onCycle;

  return (
    <section
      className="sheet flex"
      aria-label={`Group ${groupId}`}
    >
      <h2
        className={cn(
          "headline flex shrink-0 items-center justify-center bg-ink text-paper",
          mini ? "w-8 text-3xl sm:w-10 sm:text-4xl" : "w-14 text-6xl",
        )}
      >
        <span className="sr-only">Group </span>
        {groupId}
      </h2>
      <ul className="min-w-0 flex-1 divide-y divide-rule">
        {teams.map((team) => {
          const position = positionOf(team.id);
          const out = position === 4;
          const row = (
            <>
              <span className={mini ? "text-base" : "text-xl"} aria-hidden>
                {team.flag}
              </span>
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-left",
                  mini
                    ? "text-[13px] [font-stretch:80%] sm:[font-stretch:100%]"
                    : "text-[15px] font-medium",
                  out && "text-ink-soft",
                )}
              >
                {team.name}
              </span>
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center self-stretch border-l border-rule font-pen leading-none text-pen",
                  mini ? "w-6 text-lg" : "w-11 text-3xl",
                  position && position <= 2 && "bg-marker-light",
                )}
              >
                {position && (
                  <span key={position} className="animate-write">
                    {position}
                  </span>
                )}
              </span>
            </>
          );
          return (
            <li key={team.id}>
              {onCycle ? (
                <button
                  type="button"
                  onClick={() => onCycle(groupId, team.id)}
                  aria-label={`${team.name}, ${position ? `position ${position}` : "no position yet"}`}
                  className="flex h-11 w-full items-center gap-3 pl-3 hover:bg-paper-shade"
                >
                  {row}
                </button>
              ) : (
                <div className="flex h-7 items-center gap-2 pl-2 lg:h-8">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
