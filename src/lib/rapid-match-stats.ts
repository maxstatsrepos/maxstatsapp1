import { rapidGet } from "./rapidfootball";

export interface RapidStat {
  id: number;
  name: string;
  competitorId: number;
  value: string;
  valuePercentage: number;
  categoryName?: string;
  isMajor?: boolean;
  isPrimary?: boolean;
  order?: number;
  markedTeam?: number;
  isTop?: boolean;
}

interface StatsRes {
  stats: RapidStat[];
}

export async function getMatchStats(matchId: number): Promise<RapidStat[]> {
  try {
    const res = await rapidGet<StatsRes>(
      "football-get-match-all-stats",
      { matchId },
      300,
    );
    return res?.stats ?? [];
  } catch {
    return [];
  }
}

export interface StatPair {
  name: string;
  home: string;
  away: string;
  homePct: number;
  awayPct: number;
  category?: string;
  isMajor?: boolean;
}

export function pairStats(
  stats: RapidStat[],
  homeId: number,
  awayId: number,
): StatPair[] {
  const map = new Map<string, { home?: RapidStat; away?: RapidStat }>();

  for (const s of stats) {
    const key = s.name;
    const cur = map.get(key) ?? {};
    if (s.competitorId === homeId) cur.home = s;
    else if (s.competitorId === awayId) cur.away = s;
    map.set(key, cur);
  }

  const out: StatPair[] = [];
  for (const [name, { home, away }] of map.entries()) {
    if (!home && !away) continue;
    const hp = home?.valuePercentage ?? 0;
    const ap = away?.valuePercentage ?? 0;
    const total = hp + ap;
    const homePct = total > 0 ? (hp / total) * 100 : 50;
    const awayPct = total > 0 ? (ap / total) * 100 : 50;

    out.push({
      name,
      home: home?.value ?? "—",
      away: away?.value ?? "—",
      homePct,
      awayPct,
      category: home?.categoryName ?? away?.categoryName,
      isMajor: home?.isMajor ?? away?.isMajor,
    });
  }

  out.sort((a, b) => {
    if (a.isMajor !== b.isMajor) return a.isMajor ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return out;
}
