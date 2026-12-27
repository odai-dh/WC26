"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GroupTable } from "@/components/ui/GroupTable";
import { GROUP_IDS } from "@/data/groups";
import { hasSavedState, loadState } from "@/lib/storage";
import type { TournamentState } from "@/types/tournament";

export default function HomePage() {
  const [saved, setSaved] = useState<TournamentState | null>(null);

  useEffect(() => {
    if (hasSavedState()) setSaved(loadState());
  }, []);

  const started = Boolean(
    saved && Object.values(saved.groupPicks).some((p) => p.first),
  );

  return (
    <main className="mx-auto grid min-h-screen max-w-[1400px] content-center gap-10 px-4 py-8 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
      <div>
        <h1 className="headline text-[27vw] !leading-[0.82] sm:text-[150px] lg:text-[min(13.5vw,196px)]">
          <span className="text-marker">WC26</span>
          <br />
          Final
          <br />
          Call
        </h1>
        <p className="mt-7 max-w-[36ch] text-lg leading-relaxed">
          48 teams. One champion. Your call. Fill in the 2026 World Cup from the
          groups to the final on 19 July.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/groups" className="btn-main px-6 text-lg">
            {started ? "Continue your bracket" : "Start your bracket"}
          </Link>
          <a
            href="https://www.odaidh.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 text-[15px] underline decoration-paper/50 underline-offset-4 hover:decoration-paper"
          >
            Built by Odai
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {GROUP_IDS.map((g) => (
          <GroupTable key={g} groupId={g} pick={saved?.groupPicks[g]} />
        ))}
      </div>
    </main>
  );
}
