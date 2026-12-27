"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { StageHeader } from "@/components/layout/StageHeader";
import {
  COMPACT_LABEL_H,
  COMPACT_ROW_H,
  MatchCard,
} from "@/components/ui/MatchCard";
import { BracketLine, type Connector } from "@/components/ui/BracketLine";
import { ConfederationBreakdown } from "@/components/ui/ConfederationBreakdown";
import { useDialog } from "@/components/ui/Dialog";
import { matchesForRound, ROUNDS } from "@/data/bracket";
import { getTeam } from "@/data/teams";
import type { BracketMatch, KnockoutRound, Team } from "@/types/tournament";
import { teamPathMatchIds } from "@/lib/bracketEngine";
import { cn } from "@/lib/cn";
import { useTournament } from "@/lib/useTournament";

type Tournament = ReturnType<typeof useTournament>;

const ROUND_KEYS: KnockoutRound[] = ["R32", "R16", "QF", "SF", "FINAL"];

// ---- Desktop chart geometry ----
// Both halves of the draw run inwards and meet at the final in the middle, so
// the whole bracket fits on one screen.
const SIDE_ROUNDS: KnockoutRound[] = ["R32", "R16", "QF", "SF"];
const COL_W = 132;
const COL_GAP = 14;
const FINAL_W = 168;
const SLOT_H = 92;
const HEAD_H = 36;
const CHART_W = 8 * (COL_W + COL_GAP) + FINAL_W;
const BODY_H = 8 * SLOT_H;
const CHART_H = HEAD_H + BODY_H;
const CARD_H = COMPACT_LABEL_H + 2 * COMPACT_ROW_H + 1;

type Placed = { match: BracketMatch; x: number; w: number; midY: number };

/** Where every match sits. `midY` is the line between its two teams. */
const PLACED: Placed[] = [
  ...SIDE_ROUNDS.flatMap((round, col) => {
    const matches = matchesForRound(round);
    const perSide = matches.length / 2;
    return matches.map((match, i) => {
      const right = i >= perSide;
      const row = right ? i - perSide : i;
      const inset = col * (COL_W + COL_GAP);
      return {
        match,
        x: right ? CHART_W - inset - COL_W : inset,
        w: COL_W,
        midY: HEAD_H + ((row + 0.5) * BODY_H) / perSide,
      };
    });
  }),
  {
    match: matchesForRound("FINAL")[0],
    x: (CHART_W - FINAL_W) / 2,
    w: FINAL_W,
    midY: HEAD_H + BODY_H / 2,
  },
];
const PLACED_BY_ID = new Map(PLACED.map((p) => [p.match.id, p]));

/** One line per feeder match, from its box to the box its winner moves into. */
const LINES = PLACED.flatMap((to) =>
  [to.match.home, to.match.away].flatMap((ref) => {
    if (ref.kind !== "matchWinner") return [];
    const from = PLACED_BY_ID.get(ref.matchId);
    if (!from) return [];
    const leftSide = from.x < to.x;
    const x1 = leftSide ? from.x + from.w : from.x;
    const x2 = leftSide ? to.x : to.x + to.w;
    return [
      {
        from: from.match.id,
        to: to.match.id,
        d: `M ${x1} ${from.midY} H ${(x1 + x2) / 2} V ${to.midY} H ${x2}`,
      },
    ];
  }),
);

export default function BracketPage() {
  const t = useTournament();
  const { confirm } = useDialog();

  const started = Object.keys(t.state.knockoutPicks).length > 0;
  const champion = getTeam(t.state.champion);

  const onReset = async () => {
    const ok = await confirm({
      title: "Clear the knockouts?",
      message: "Your group stage picks are kept.",
      confirmLabel: "Clear",
      tone: "danger",
    });
    if (ok) t.resetKnockouts();
  };

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <StageHeader title="The bracket">
          {t.hydrated && !t.thirdsDone ? (
            <>
              Some places are still empty.{" "}
              <Link href="/groups" className="underline underline-offset-4">
                Finish the group stage
              </Link>{" "}
              to fill them.
            </>
          ) : (
            "Pick the winner of each match and they move on to the next one."
          )}
        </StageHeader>
        {started && (
          <button type="button" onClick={onReset} className="btn-line">
            Clear knockouts
          </button>
        )}
      </div>

      {t.hydrated && (
        <>
          <div className="-mx-4 hidden overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8 lg:block">
            <DesktopBracket t={t} champion={champion} />
          </div>
          <div className="lg:hidden">
            <MobileBracket t={t} champion={champion} />
          </div>
        </>
      )}
    </AppShell>
  );
}

function ChampionBox({
  champion,
  onOpen,
}: {
  champion: Team | undefined;
  onOpen: () => void;
}) {
  return (
    <div className="sheet px-5 pb-4 pt-3 text-center">
      <p className="text-[13px] font-semibold">World champion</p>
      <div className="mx-auto mt-1 flex h-16 items-end justify-center gap-3 border-b-2 border-ink pb-1">
        {champion && (
          <>
            <span className="text-3xl leading-tight" aria-hidden>
              {champion.flag}
            </span>
            <span
              key={champion.id}
              className="animate-write whitespace-nowrap font-pen text-[42px] leading-none text-pen"
            >
              {champion.name}
            </span>
          </>
        )}
      </div>
      {champion ? (
        <Link
          href="/champion"
          onClick={onOpen}
          className="btn mt-4 w-full bg-ink text-paper hover:bg-pitch"
        >
          See their route and share it
        </Link>
      ) : (
        <p className="mt-3 text-[13px] text-ink-soft">
          The winner of match 104 goes here.
        </p>
      )}
    </div>
  );
}

function SemiLabel() {
  return (
    <p
      className="border-b-2 border-paper pb-1 text-sm font-semibold"
      style={{ width: COL_W }}
    >
      Semi-final
    </p>
  );
}

function DesktopBracket({
  t,
  champion,
}: {
  t: Tournament;
  champion: Team | undefined;
}) {
  const [pathTeam, setPathTeam] = useState<string | null>(null);

  const connectors = useMemo<Connector[]>(() => {
    const path = pathTeam
      ? teamPathMatchIds(t.state, pathTeam)
      : new Set<string>();
    return LINES.map((l) => ({
      id: l.from,
      d: l.d,
      onPath: path.has(l.from) && path.has(l.to),
    }));
  }, [t.state, pathTeam]);

  const centreW = 2 * COL_W + 2 * COL_GAP + FINAL_W;

  return (
    <div
      className="relative mx-auto"
      style={{ width: CHART_W, height: CHART_H }}
    >
      <BracketLine width={CHART_W} height={CHART_H} connectors={connectors} />

      {SIDE_ROUNDS.slice(0, 3).flatMap((round, col) => {
        const label = ROUNDS.find((r) => r.round === round)?.label;
        const inset = col * (COL_W + COL_GAP);
        return [inset, CHART_W - inset - COL_W].map((left) => (
          <p
            key={`${round}-${left}`}
            className="absolute top-0 border-b-2 border-paper pb-1 text-sm font-semibold"
            style={{ left, width: COL_W }}
          >
            {label}
          </p>
        ));
      })}

      {PLACED.map(({ match, x, w, midY }) => (
        <div
          key={match.id}
          className="absolute"
          style={{
            left: x,
            top: midY - COMPACT_LABEL_H - COMPACT_ROW_H,
            width: w,
            height: CARD_H,
          }}
        >
          <MatchCard
            match={match}
            resolved={t.resolver.resolveMatch(match.id)}
            onPick={(teamId) => t.advanceTeam(match.id, teamId)}
            highlightTeamId={pathTeam}
            onHoverTeam={setPathTeam}
            compact
          />
        </div>
      ))}

      {/* The middle of the chart: champion above the final, tally below. */}
      <div
        className="absolute"
        style={{ left: (CHART_W - centreW) / 2, width: centreW, top: 0 }}
      >
        <ChampionBox champion={champion} onOpen={() => t.setStage("complete")} />
      </div>
      <div
        className="absolute flex items-end justify-between"
        style={{
          left: (CHART_W - centreW) / 2,
          width: centreW,
          bottom: BODY_H / 2 + COMPACT_LABEL_H + COMPACT_ROW_H + 8,
        }}
      >
        <SemiLabel />
        <p
          className="headline text-center text-[27px]"
          style={{ width: FINAL_W }}
        >
          Final, 19 July
        </p>
        <SemiLabel />
      </div>
      <div
        className="absolute bottom-0"
        style={{ left: (CHART_W - 340) / 2, width: 340 }}
      >
        <ConfederationBreakdown state={t.state} />
      </div>
    </div>
  );
}

function MobileBracket({
  t,
  champion,
}: {
  t: Tournament;
  champion: Team | undefined;
}) {
  const [step, setStep] = useState(0);
  const round = ROUND_KEYS[step];
  const meta = ROUNDS.find((r) => r.round === round)!;
  const matches = matchesForRound(round);
  const next = ROUNDS.find((r) => r.round === ROUND_KEYS[step + 1]);
  const roundDone = matches.every((m) => t.state.knockoutPicks[m.id]);

  const goTo = (i: number) => {
    setStep(i);
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <div
        className="sheet sticky z-20 mb-5 grid grid-cols-5 divide-x divide-rule"
        style={{ top: "var(--app-header-h, 96px)" }}
        role="group"
        aria-label="Round"
      >
        {ROUND_KEYS.map((key, i) => {
          const r = ROUNDS.find((x) => x.round === key)!;
          return (
            <button
              key={key}
              type="button"
              onClick={() => goTo(i)}
              aria-pressed={i === step}
              aria-label={r.label}
              className={cn(
                "h-11 text-[15px] font-semibold",
                i === step && "bg-ink text-paper",
              )}
            >
              {key === "FINAL" ? "Final" : r.short}
            </button>
          );
        })}
      </div>

      <h2 className="headline mb-4 text-3xl">
        {round === "FINAL" ? "Final, 19 July" : meta.label}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {matches.map((m) => (
          <MatchCard
            key={m.id}
            match={m}
            resolved={t.resolver.resolveMatch(m.id)}
            onPick={(teamId) => t.advanceTeam(m.id, teamId)}
          />
        ))}
      </div>

      {next && (
        <button
          type="button"
          onClick={() => goTo(step + 1)}
          className={cn("mt-6 w-full", roundDone ? "btn-main" : "btn-line")}
        >
          Next: {next.label}
        </button>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {(champion || round === "FINAL") && (
          <ChampionBox
            champion={champion}
            onOpen={() => t.setStage("complete")}
          />
        )}
        <ConfederationBreakdown state={t.state} />
      </div>
    </div>
  );
}
