import type { Confederation, TournamentState } from "@/types/tournament";
import { getTeam } from "@/data/teams";
import { teamsInRound } from "@/lib/bracketEngine";

const CONFEDERATIONS: Confederation[] = [
  "UEFA",
  "CONMEBOL",
  "CONCACAF",
  "CAF",
  "AFC",
  "OFC",
];

/** How many teams each confederation has left in the last eight and last four. */
export function ConfederationBreakdown({ state }: { state: TournamentState }) {
  const lastEight = teamsInRound(state, "QF");
  const lastFour = teamsInRound(state, "SF");

  const count = (teamIds: string[], conf: Confederation) =>
    teamIds.filter((id) => getTeam(id)?.confederation === conf).length;

  const cell = (n: number) => (
    <td className="w-20 border-l border-rule text-center font-pen text-xl leading-none text-pen">
      {n > 0 ? n : ""}
    </td>
  );

  return (
    <table className="sheet w-full border-collapse text-[13px]">
      <thead>
        <tr className="h-7 bg-ink text-left text-paper">
          <th scope="col" className="px-2.5 font-semibold">
            Confederation
          </th>
          <th scope="col" className="text-center font-semibold">
            Last 8
          </th>
          <th scope="col" className="text-center font-semibold">
            Last 4
          </th>
        </tr>
      </thead>
      <tbody>
        {CONFEDERATIONS.map((conf) => (
          <tr key={conf} className="h-[26px] border-t border-rule">
            <th scope="row" className="px-2.5 text-left font-medium">
              {conf}
            </th>
            {cell(count(lastEight, conf))}
            {cell(count(lastFour, conf))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
