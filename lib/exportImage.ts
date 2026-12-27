import { BRACKET, ROUNDS } from "@/data/bracket";
import { getTeam } from "@/data/teams";
import { buildResolver } from "@/lib/bracketEngine";
import type { TournamentState } from "@/types/tournament";

const COLORS = {
  pitch: "#0b6844",
  paper: "#fdfdfb",
  ink: "#151a17",
  soft: "#58625c",
  rule: "#c2cbc5",
  pen: "#1c3a9f",
  marker: "#ffd630",
};

const SIZE = 1080;
const pad = (n: number) => String(n).padStart(2, "0");

/** Read the hashed next/font family for a CSS variable, with a safe fallback. */
function fontFamily(varName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.body).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

/** Shrink the font size until `text` fits within `maxWidth`. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: string,
  startPx: number,
  maxWidth: number,
  minPx = 16,
) {
  let px = startPx;
  ctx.font = `${weight} ${px}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && px > minPx) {
    px -= 2;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  return px;
}

/** Build a square social card PNG of the champion and download it. */
export async function downloadPredictionImage(
  state: TournamentState,
): Promise<void> {
  const champ = getTeam(state.champion);
  if (!champ) return;

  // Make sure webfonts are loaded so the canvas renders the brand type.
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* fall back to system fonts */
    }
  }

  const print = fontFamily("--font-print", "Arial, sans-serif");
  const pen = fontFamily("--font-pen", "cursive");

  // Every team the champion beat, in round order.
  const { resolveMatch } = buildResolver(state);
  const beaten: { round: string; flag: string; name: string }[] = [];
  for (const m of BRACKET) {
    const r = resolveMatch(m.id);
    if (r.winnerId === champ.id && r.homeTeamId && r.awayTeamId) {
      const loser = r.homeTeamId === champ.id ? r.awayTeamId : r.homeTeamId;
      const t = getTeam(loser);
      if (t) {
        const round = ROUNDS.find((x) => x.round === m.round)?.label ?? m.round;
        beaten.push({ round, flag: t.flag, name: t.name });
      }
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const M = 64;
  const right = SIZE - M;
  ctx.fillStyle = COLORS.pitch;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.textBaseline = "alphabetic";

  // ---- Title on the green ----
  ctx.font = `800 extra-condensed 76px ${print}`;
  ctx.fillStyle = COLORS.marker;
  ctx.fillText("WC26", M, 124);
  const wordmarkW = ctx.measureText("WC26 ").width;
  ctx.fillStyle = COLORS.paper;
  ctx.fillText("Final Call", M + wordmarkW, 124);

  // ---- Champion box ----
  const boxTop = 168;
  const boxH = 400;
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(M, boxTop, right - M, boxH);

  ctx.fillStyle = COLORS.ink;
  ctx.font = `800 extra-condensed 68px ${print}`;
  ctx.fillText("World champion", M + 40, boxTop + 88);
  ctx.fillText("2026", M + 40, boxTop + 150);

  ctx.textAlign = "right";
  ctx.font = `130px ${print}`;
  ctx.fillText(champ.flag, right - 36, boxTop + 146);
  ctx.textAlign = "left";

  const lineY = boxTop + boxH - 44;
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(M + 40, lineY, right - M - 80, 5);
  ctx.fillStyle = COLORS.pen;
  fitFont(ctx, champ.name, pen, "400", 200, right - M - 100);
  ctx.fillText(champ.name, M + 48, lineY - 22);

  // ---- Who they beat ----
  const listTop = boxTop + boxH + 24;
  const rowH = 70;
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(M, listTop, right - M, rowH * beaten.length);
  beaten.forEach((b, i) => {
    const y = listTop + i * rowH;
    if (i > 0) {
      ctx.fillStyle = COLORS.rule;
      ctx.fillRect(M, y, right - M, 2);
    }
    ctx.fillStyle = COLORS.soft;
    ctx.font = `500 28px ${print}`;
    ctx.fillText(b.round, M + 40, y + 45);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `38px ${print}`;
    ctx.fillText(b.flag, M + 290, y + 49);
    ctx.fillStyle = COLORS.pen;
    ctx.font = `400 48px ${pen}`;
    ctx.fillText(b.name, M + 364, y + 50);
  });

  // ---- Footer ----
  const now = new Date();
  ctx.fillStyle = COLORS.paper;
  ctx.font = `500 26px ${print}`;
  ctx.fillText("48 teams. One champion. My call.", M, SIZE - 58);
  ctx.textAlign = "right";
  ctx.fillText(now.toLocaleDateString(), right, SIZE - 58);

  // ---- Download ----
  const fileName = `wc26-champion-${now.getFullYear()}-${pad(
    now.getMonth() + 1,
  )}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.png`;

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      resolve();
    }, "image/png");
  });
}
