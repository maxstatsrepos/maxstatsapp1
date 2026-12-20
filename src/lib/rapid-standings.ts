import { rapidGet } from "./rapidfootball";

export interface RapidStandingRow {
  position?: number;
  teamId?: number;
  teamName?: string;
  team?: { id: number; name: string; logo?: string | null };
  points?: number;
  played?: number;
  wins?: number;
  draws?: number;
  losses?: number;
  goalsFor?: number;
  goalsAgainst?: number;
  goalDiff?: number;
  form?: string;
  [key: string]: unknown;
}

interface StandingRes {
  standings?: RapidStandingRow[];
  table?: RapidStandingRow[];
  rows?: RapidStandingRow[];
}

export async function getStandingAll(
  leagueId: number,
  season?: string,
): Promise<RapidStandingRow[]> {
  const params: Record<string, string | number> = { leagueId };
  if (season) params.season = season;
  const res = await rapidGet<StandingRes>(
    "football-get-standing-all",
    params,
    3600,
  );
  return res?.standings ?? res?.table ?? res?.rows ?? [];
}
