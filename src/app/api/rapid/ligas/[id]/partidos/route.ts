import {
  getLeagueMatches,
  isScheduled,
  withTeamLogos,
  type RapidMatch,
} from "@/lib/rapid-matches";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const leagueId = Number(id);
  if (!Number.isInteger(leagueId)) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }
  const days = Number(new URL(req.url).searchParams.get("days") ?? "7");

  try {
    let matches: RapidMatch[] = await getLeagueMatches(
      leagueId,
      Number.isInteger(days) && days > 0 ? days : 7,
    );
    matches = matches.filter(isScheduled);
    matches = await withTeamLogos(matches).catch(() => matches);

    return Response.json(
      { matches },
      { headers: { "Cache-Control": "private, max-age=60" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/ligas/[id]/partidos failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
