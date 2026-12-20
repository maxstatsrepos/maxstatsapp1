import {
  getMatchesByDate,
  getMatchesByLeague,
  getMatchesByDateAndLeague,
  isScheduled,
  withTeamLogos,
  type RapidMatch,
} from "@/lib/rapid-matches";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const date = sp.get("date");
  const leagueId = Number(sp.get("leagueId") ?? "");
  const season = sp.get("season") ?? undefined;

  try {
    let matches: RapidMatch[] = [];

    if (date && Number.isInteger(leagueId)) {
      matches = await getMatchesByDateAndLeague(date, leagueId);
    } else if (date) {
      matches = await getMatchesByDate(date);
    } else if (Number.isInteger(leagueId)) {
      matches = await getMatchesByLeague(leagueId, season);
    } else {
      return Response.json(
        { error: "Falta date o leagueId" },
        { status: 400 },
      );
    }

    // Solo partidos que no han comenzado
    matches = matches.filter(isScheduled);

    // Logos de equipos (si falla, se usan sin logo)
    matches = await withTeamLogos(matches).catch(() => matches);

    return Response.json(
      { matches },
      { headers: { "Cache-Control": "private, max-age=60" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/partidos failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
