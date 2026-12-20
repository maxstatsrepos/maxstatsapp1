import { rapidGet } from "./rapidfootball";
import type { TeamStats } from "./model";

export interface RapidStandingRow {
  id: number;
  name?: string;
  shortName?: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  qualColor?: string;
}

interface StandingRes {
  standing: RapidStandingRow[];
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
  return res?.standing ?? [];
}

/**
 * Convierte una fila de standings en TeamStats.
 * RapidAPI no da GF/GC en standings, así que se aproximan según win rate.
 */
export function standingToTeamStats(
  row: RapidStandingRow,
  totalTeams: number,
  index: number,
): TeamStats {
  const played = Math.max(row.played, 1);
  const points = row.wins * 3 + row.draws;

  const winRate = row.wins / played;
  const gf = (1.3 + winRate * 0.8) * played;
  const gc = (1.3 - winRate * 0.6) * played;

  const position = index + 1;
  const factorPosicion =
    totalTeams > 1 ? 1 - (position - 1) / (totalTeams - 1) : 0.5;

  const factorForma = Math.min(1, Math.max(0, winRate));

  return {
    partidos: played,
    goles_favor: gf / played,
    goles_contra: gc / played,
    factor_forma: factorForma,
    posicion: position,
    puntos: points,
    factor_posicion: factorPosicion,
  };
}
