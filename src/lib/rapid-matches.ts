import { rapidGet } from "./rapidfootball";
import { getTeamLogo } from "./rapid-teams";

export interface RapidMatchTeam {
  id: number;
  name: string;
  score: number;
  logo?: string | null;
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

/** Partidos de un día concreto (YYYY-MM-DD). */
export async function getMatchesByDate(date: string): Promise<RapidMatch[]> {
  const res = await rapidGet<DateRes>(
    "football-get-matches-by-date",
    { date },
    300,
  );
  return res?.matches ?? [];
}

/** Partidos de una liga en una fecha concreta (filtra en servidor). */
export async function getMatchesByDateAndLeagueId(
  date: string,
  leagueId: number,
): Promise<RapidMatch[]> {
  const all = await getMatchesByDate(date);
  return all.filter((m) => m.leagueId === leagueId);
}

/** Partidos de una liga en un rango de días (hoy..+daysAhead). */
export async function getLeagueMatches(
  leagueId: number,
  daysAhead = 7,
): Promise<RapidMatch[]> {
  const dates: string[] = [];
  for (let i = 0; i <= daysAhead; i++) {
    const d = new Date(Date.now() + i * 86400000);
    dates.push(d.toISOString().slice(0, 10));
  }
  const results = await Promise.all(
    dates.map((d) => getMatchesByDate(d).catch(() => [] as RapidMatch[])),
  );
  const all = results.flat().filter((m) => m.leagueId === leagueId);
  return all;
}

/** Partidos en vivo. */
export async function getLiveMatches(): Promise<RapidMatch[]> {
  const res = await rapidGet<DateRes>("football-current-live", {}, 30);
  return res?.matches ?? [];
}

export function isFinished(m: RapidMatch): boolean {
  return m.statusId === 4;
}

export function isLive(m: RapidMatch): boolean {
  return m.statusId === 3;
}

export function isScheduled(m: RapidMatch): boolean {
  return m.statusId === 2;
}

/** Añade logos de equipos a cada partido (cacheado). */
export async function withTeamLogos(matches: RapidMatch[]): Promise<RapidMatch[]> {
  const ids = new Set<number>();
  for (const m of matches) {
    ids.add(m.home.id);
    ids.add(m.away.id);
  }
  const logoMap = new Map<number, string | null>();
  await Promise.all(
    Array.from(ids).map(async (id) => {
      const logo = await getTeamLogo(id);
      logoMap.set(id, logo);
    }),
  );
  return matches.map((m) => ({
    ...m,
    home: { ...m.home, logo: logoMap.get(m.home.id) ?? null },
    away: { ...m.away, logo: logoMap.get(m.away.id) ?? null },
  }));
}
