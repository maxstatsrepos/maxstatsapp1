import { rapidGet } from "./rapidfootball";

export interface RapidMatchTeam {
  id: number;
  name: string;
  score: number;
}

export interface RapidMatch {
  id: number;
  leagueId: number;
  time: string;
  home: RapidMatchTeam;
  away: RapidMatchTeam;
  statusId: number;
  tournamentStage?: string;
  status: string;
  timeTS?: number;
}

interface DateRes {
  matches: RapidMatch[];
}

interface ByLeagueRes {
  matches?: RapidMatch[];
  // según endpoint puede venir como matches / fixtures / data
}

/** Partidos por fecha (YYYY-MM-DD). */
export async function getMatchesByDate(date: string): Promise<RapidMatch[]> {
  const res = await rapidGet<DateRes>(
    "football-get-matches-by-date",
    { date },
    300,
  );
  return res?.matches ?? [];
}

/** Partidos de una liga (si el endpoint responde con season correcto). */
export async function getMatchesByLeague(
  leagueId: number,
  season?: string,
): Promise<RapidMatch[]> {
  const params: Record<string, string | number> = { leagueId };
  if (season) params.season = season;
  const res = await rapidGet<ByLeagueRes>(
    "football-get-all-matches-by-league",
    params,
    300,
  );
  return res?.matches ?? [];
}

/** Partidos por fecha y liga. */
export async function getMatchesByDateAndLeague(
  date: string,
  leagueId: number,
): Promise<RapidMatch[]> {
  const res = await rapidGet<DateRes>(
    "football-get-matches-by-date-and-league",
    { date, leagueId },
    300,
  );
  return res?.matches ?? [];
}

/** Partidos en vivo. */
export async function getLiveMatches(): Promise<RapidMatch[]> {
  const res = await rapidGet<DateRes>("football-current-live", {}, 30);
  return res?.matches ?? [];
}

/** Mapea estado RapidAPI → estado legible. */
export function matchStatusLabel(m: RapidMatch): string {
  if (m.statusId === 2) return "Programado";
  if (m.statusId === 3) return m.status || "En juego";
  if (m.statusId === 4) return m.status || "Terminado";
  return m.status || "—";
}

/** ¿El partido ya terminó? */
export function isFinished(m: RapidMatch): boolean {
  return m.statusId === 4;
}

/** ¿Está en juego? */
export function isLive(m: RapidMatch): boolean {
  return m.statusId === 3;
}
