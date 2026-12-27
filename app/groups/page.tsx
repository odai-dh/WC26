"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { useDialog } from "@/components/ui/Dialog";
import { StageHeader } from "@/components/layout/StageHeader";
import { GroupTable } from "@/components/ui/GroupTable";
import { GROUP_IDS } from "@/data/groups";
import { getTeam } from "@/data/teams";
import { allThirdPlaceTeams, THIRD_PLACE_SLOTS } from "@/lib/bracketEngine";
import { cn } from "@/lib/cn";
import { useTournament } from "@/lib/useTournament";

export default function GroupsPage() {
  const t = useTournament();
  const { confirm } = useDialog();
  const { state } = t;

  const thirds = allThirdPlaceTeams(state);
  const selectedCount = state.thirdPlacePicks.length;
  const left = THIRD_PLACE_SLOTS - selectedCount;

  const hasProgress =
    t.completedGroups > 0 ||
    selectedCount > 0 ||
    Object.keys(state.knockoutPicks).length > 0;

  const guarded = (fill: () => void) => async () => {
    if (
      !hasProgress ||
      (await confirm({
        title: "Replace your picks?",
        message: "This overwrites the whole bracket.",
        confirmLabel: "Replace",
        tone: "danger",
      }))
    ) {
      fill();
    }
  };

  return (
    <AppShell>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <StageHeader title="Group stage">
          Tap the teams in the order they finish: first, second, third. Tap one
          again to move it down a place.
        </StageHeader>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={guarded(t.autoFillSeeded)}
            disabled={!t.hydrated}
            className="btn-line"
          >
            Auto-fill by seed
          </button>
          <button
            type="button"
            onClick={guarded(t.randomize)}
            disabled={!t.hydrated}
            className="btn-line"
          >
            Chaos mode
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {GROUP_IDS.map((g) => (
          <GroupTable
            key={g}
            groupId={g}
            pick={state.groupPicks[g]}
            onCycle={t.cycleTeamRank}
          />
        ))}
      </div>

      {t.hydrated && !t.groupsDone && (
        <p className="mt-7 text-base">
          {t.completedGroups} of 12 groups filled in. The third-placed teams come
          next.
        </p>
      )}

      {t.groupsDone && (
        <section className="mt-12">
          <div className="mb-5">
            <h2 className="headline text-4xl md:text-5xl">Best third places</h2>
            <p className="mt-2 text-base" aria-live="polite">
              {left > 0
                ? `Eight of these twelve go through. Pick ${left} more.`
                : "All eight picked. Untick one to swap it."}
            </p>
          </div>

          <ul className="sheet grid grid-cols-1 gap-px !bg-rule sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {thirds.map(({ group, teamId }) => {
              const team = getTeam(teamId);
              if (!team) return null;
              const selected = state.thirdPlacePicks.includes(teamId);
              const full = !selected && left === 0;
              return (
                <li key={teamId} className="bg-paper">
                  <button
                    type="button"
                    onClick={() => t.toggleThirdPlace(teamId)}
                    disabled={full}
                    aria-pressed={selected}
                    aria-label={`${team.name}, third in group ${group}`}
                    className={cn(
                      "flex h-12 w-full items-center gap-3 pl-3",
                      full ? "text-ink-soft" : "hover:bg-paper-shade",
                    )}
                  >
                    <span className="headline w-5 text-2xl">{group}</span>
                    <span className="text-xl" aria-hidden>
                      {team.flag}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-left text-[15px] font-medium">
                      {team.name}
                    </span>
                    <span
                      className={cn(
                        "flex w-11 items-center justify-center self-stretch border-l border-rule",
                        selected && "bg-marker-light",
                      )}
                    >
                      {selected && <PenTick />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {t.thirdsDone && (
            <>
              <Link
                href="/bracket"
                onClick={() => t.setStage("bracket")}
                className="btn-main mt-6 hidden px-6 text-lg lg:inline-flex"
              >
                Go to the bracket
              </Link>
              {/* On phones the button stays in reach, e.g. right after auto-fill. */}
              <div className="h-16 lg:hidden" aria-hidden />
              <div className="fixed inset-x-0 bottom-0 z-40 bg-pitch-deep px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
                <Link
                  href="/bracket"
                  onClick={() => t.setStage("bracket")}
                  className="btn-main w-full text-lg"
                >
                  Go to the bracket
                </Link>
              </div>
            </>
          )}
        </section>
      )}
    </AppShell>
  );
}

function PenTick() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-7 w-7 animate-write stroke-pen"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 14.2c1.6 1.3 3 3 4.3 5.3C11 13.5 15 7.5 21 3.5" />
    </svg>
  );
}
