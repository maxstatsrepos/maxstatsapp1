import { getMatchDetail } from "@/lib/rapid-match-detail";
import { getMatchStats, pairStats } from "@/lib/rapid-match-stats";
import { getTeamLogo } from "@/lib/rapid-teams";
import {
  getRapidAnalisis,
  RapidAnalisisError,
} from "@/lib/rapid-analysis";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const matchId = Number(id);
  if (!Number.isInteger(matchId)) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  try {
    const detail = await getMatchDetail(matchId);
    if (!detail) {
      return Response.json(
        { error: "Partido no encontrado" },
        { status: 404 },
      );
    }

    const [stats, homeLogo, awayLogo, analysis] = await Promise.all([
      getMatchStats(matchId).catch(() => []),
      getTeamLogo(detail.homeTeam.id).catch(() => null),
      getTeamLogo(detail.awayTeam.id).catch(() => null),
      getRapidAnalisis(matchId).catch((e) => {
        if (e instanceof RapidAnalisisError) return null;
        return null;
      }),
    ]);

    const pairs = pairStats(stats, detail.homeTeam.id, detail.awayTeam.id);

    return Response.json(
      {
        detail: {
          ...detail,
          homeLogo,
          awayLogo,
        },
        stats: pairs,
        analysis,
      },
      { headers: { "Cache-Control": "private, max-age=60" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/partido/[id] failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
