import { getMatchDetail } from "@/lib/rapid-match-detail";
import { getMatchStats, pairStats } from "@/lib/rapid-match-stats";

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
    const [detail, stats] = await Promise.all([
      getMatchDetail(matchId),
      getMatchStats(matchId),
    ]);

    if (!detail) {
      return Response.json(
        { error: "Partido no encontrado" },
        { status: 404 },
      );
    }

    const pairs = pairStats(
      stats,
      detail.homeTeam.id,
      detail.awayTeam.id,
    );

    return Response.json(
      { detail, stats: pairs },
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
