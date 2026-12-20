import {
  getMatchesByDate,
  getMatchesByDateAndLeagueId,
  getLeagueMatches,
  isScheduled,
  withTeamLogos,
  type RapidMatch,
} from "@/lib/rapid-matches";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const date = sp.get("date");
  const leagueId = Number(sp.get("leagueId") ?? "");
  const days = Number(sp.get("days") ?? "7");

  try {
    let matches: RapidMatch[] = [];

    if (date && Number.isInteger(leagueId)) {
      matches = await getMatchesByDateAndLeagueId(date, leagueId);
    } else if (date) {
      matches = await getMatchesByDate(date);
    } else if (Number.isInteger(leagueId)) {
      matches = await getLeagueMatches(
        leagueId,
        Number.isInteger(days) && days > 0 ? days : 7,
      );
    } else {
      return Response.json(
        { error: "Falta date o leagueId" },
        { status: 400 },
      );
    }

    // Solo partidos no comenzados
    matches = matches.filter(isScheduled);

    // Logos (si falla, se usan sin logo)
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
