import { cacheGet, cacheSet } from "./football";
import { simular, type H2H, type Probs, type TeamStats } from "./model";
import { getMatchDetail } from "./rapid-match-detail";
import { getStandingAll, standingToTeamStats } from "./rapid-standings";
import { getH2H } from "./rapid-h2h";

export interface RapidAnalisis {
  info: {
    matchId: number;
    leagueId: number;
    leagueName: string;
    home: string;
    away: string;
    homeCrest: string | null;
    awayCrest: string | null;
    utcDate: string;
    fecha: string;
  };
  prob: Probs;
  homeStats: TeamStats;
  awayStats: TeamStats;
  h2h: H2H | null;
  ia: string | null;
  generado: number;
}

export class RapidAnalisisError extends Error {
  constructor(msg: string, public status = 400) {
    super(msg);
  }
}

const TTL = 3 * 3600;

export async function getRapidAnalisis(
  matchId: number,
): Promise<RapidAnalisis> {
  const key = `rapid:analisis:${matchId}`;
  const cached = await cacheGet<RapidAnalisis>(key, TTL);
  if (cached) return cached;

  const detail = await getMatchDetail(matchId);
  if (!detail) throw new RapidAnalisisError("No encontré ese partido", 404);
  if (detail.finished) {
    throw new RapidAnalisisError("Este partido ya terminó", 409);
  }

  const [standings, h2h] = await Promise.all([
    getStandingAll(detail.leagueId).catch(() => []),
    getH2H(detail.homeTeam.id, detail.awayTeam.id).catch(() => null),
  ]);

  const total = standings.length || 1;
  const homeIndex = standings.findIndex((r) => r.id === detail.homeTeam.id);
  const awayIndex = standings.findIndex((r) => r.id === detail.awayTeam.id);

  const sl =
    homeIndex >= 0
      ? standingToTeamStats(standings[homeIndex], total, homeIndex)
      : null;
  const sv =
    awayIndex >= 0
      ? standingToTeamStats(standings[awayIndex], total, awayIndex)
      : null;

  if (!sl || !sv) {
    throw new RapidAnalisisError(
      "Sin estadísticas de equipos para este partido",
      422,
    );
  }

  const prob = simular(sl, sv, h2h);

  const res: RapidAnalisis = {
    info: {
      matchId,
      leagueId: detail.leagueId,
      leagueName: detail.leagueName,
      home: detail.homeTeam.name,
      away: detail.awayTeam.name,
      homeCrest: null,
      awayCrest: null,
      utcDate: detail.matchTimeUTC,
      fecha: detail.matchTimeUTC,
    },
    prob,
    homeStats: sl,
    awayStats: sv,
    h2h,
    ia: null,
    generado: Date.now(),
  };

  await cacheSet(key, res);
  return res;
}
