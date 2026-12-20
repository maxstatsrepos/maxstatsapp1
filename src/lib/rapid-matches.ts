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

interface ByLeagueRes {
  matches?: RapidMatch[];
}

export async function getMatchesByDate(date: string): Promise<RapidMatch[]> {
  const res = await rapidGet<DateRes>(
    "football-get-matches-by-date",
    { date },
    300,
  );
  return res?.matches ?? [];
}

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

/** Añade logos a cada equipo (cacheado). */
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
