import { getMatchesByLeague } from "@/lib/rapid-matches";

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
  const season = new URL(req.url).searchParams.get("season") ?? undefined;

  try {
    const matches = await getMatchesByLeague(leagueId, season);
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
