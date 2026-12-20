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
  homePct: number; // 0-100
  awayPct: number; // 0-100
  category?: string;
  isMajor?: boolean;
}

/**
 * Agrupa las stats por nombre y las empareja local/visitante.
 * `homeId` y `awayId` son los ids de los equipos.
 */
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
    // Normalizamos a 0-100 entre ambos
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

  // Ordenar: primero las major, luego por order
  out.sort((a, b) => {
    if (a.isMajor !== b.isMajor) return a.isMajor ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return out;
}
