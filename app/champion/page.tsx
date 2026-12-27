"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { StageHeader } from "@/components/layout/StageHeader";
import { useDialog } from "@/components/ui/Dialog";
import { BRACKET, ROUNDS } from "@/data/bracket";
import { getTeam } from "@/data/teams";
import { buildResolver } from "@/lib/bracketEngine";
import { downloadPredictionImage } from "@/lib/exportImage";
import { downloadPredictionPdf } from "@/lib/exportPrediction";
import { buildShareUrl } from "@/lib/share";
import { useTournament } from "@/lib/useTournament";

export default function ChampionPage() {
  const t = useTournament();
  const { confirm } = useDialog();
  const [copied, setCopied] = useState(false);

  const champion = t.state.champion ? getTeam(t.state.champion) : null;

  // Path to glory: every team the champion beat, in round order.
  const path = useMemo(() => {
    if (!champion) return [];
    const { resolveMatch } = buildResolver(t.state);
    const out: { round: string; matchId: string; teamId: string }[] = [];
    for (const m of BRACKET) {
      const r = resolveMatch(m.id);
      if (r.winnerId === champion.id && r.homeTeamId && r.awayTeamId) {
        const loser = r.homeTeamId === champion.id ? r.awayTeamId : r.homeTeamId;
        const label = ROUNDS.find((x) => x.round === m.round)?.label ?? m.round;
        if (loser) out.push({ round: label, matchId: m.id, teamId: loser });
      }
    }
    return out;
  }, [champion, t.state]);

  const handleShare = async () => {
    if (!champion) return;
    const url = buildShareUrl(t.state);
    const text = `I predict ${champion.flag} ${champion.name} will win WC26 Final Call! 🏆 #WorldCup2026`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "WC26 Final Call", text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      /* user dismissed share sheet */
    }
  };

  const handleReset = async () => {
    const ok = await confirm({
      title: "Clear this bracket?",
      message: "This removes every pick in it, groups included.",
      confirmLabel: "Clear",
      tone: "danger",
    });
    if (!ok) return;
    t.resetTournament();
    window.location.href = "/";
  };

  if (!t.hydrated) return <AppShell>{null}</AppShell>;

  if (!champion) {
    return (
      <AppShell>
        <StageHeader title="No champion yet">
          Pick a winner in every round up to the final and their name goes here.
        </StageHeader>
        <Link href="/bracket" className="btn-main mt-6 px-6 text-lg">
          Go to the bracket
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="grid gap-6 lg:min-h-[min(620px,calc(100vh-230px))] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="sheet flex flex-col justify-between gap-10 p-5 md:p-9">
          <div className="flex items-start justify-between gap-4">
            <p className="headline text-4xl md:text-6xl">
              World champion
              <br />
              2026
            </p>
            <span className="text-6xl leading-none md:text-8xl" aria-hidden>
              {champion.flag}
            </span>
          </div>
          <h1 className="border-b-4 border-ink pb-2 [container-type:inline-size]">
            <span
              className="block animate-write-slow font-pen leading-[0.9] text-pen"
              // Sized to the box: long names shrink to stay on the line.
              style={{
                fontSize: `min(${Math.floor(220 / champion.name.length)}cqw, 230px)`,
              }}
            >
              {champion.name}
            </span>
          </h1>
        </section>

        <section className="sheet flex flex-col">
          <h2 className="bg-ink px-4 py-3 text-lg font-semibold text-paper">
            Who they beat
          </h2>
          <ol className="flex flex-1 flex-col divide-y divide-rule">
            {path.map((step) => {
              const beaten = getTeam(step.teamId);
              if (!beaten) return null;
              return (
                <li
                  key={step.matchId}
                  className="flex min-h-[60px] flex-1 items-center gap-3 px-4"
                >
                  <span className="w-28 shrink-0 text-sm">
                    {step.round}
                    <span className="block text-ink-soft">
                      Match {step.matchId.replace("M", "")}
                    </span>
                  </span>
                  <span className="text-2xl" aria-hidden>
                    {beaten.flag}
                  </span>
                  <span className="truncate font-pen text-[27px] leading-none text-pen">
                    {beaten.name}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <div className="mt-6 grid gap-2 sm:flex sm:flex-wrap">
        <button type="button" onClick={handleShare} className="btn-main px-6">
          {copied ? "Link copied" : "Share my call"}
        </button>
        <button
          type="button"
          onClick={() => downloadPredictionImage(t.state)}
          className="btn-line"
        >
          Save image
        </button>
        <button
          type="button"
          onClick={() => downloadPredictionPdf(t.state)}
          className="btn-line"
        >
          Download PDF
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="btn underline decoration-paper/50 underline-offset-4 hover:decoration-paper sm:ml-auto"
        >
          Clear this bracket
        </button>
      </div>
    </AppShell>
  );
}
