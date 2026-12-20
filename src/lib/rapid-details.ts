import { rapidGet } from "./rapidfootball";

export interface RapidMatchDetail {
  [key: string]: unknown;
}

export async function getMatchDetail(matchId: number): Promise<RapidMatchDetail | null> {
  try {
    const res = await rapidGet<RapidMatchDetail>(
      "football-get-match-detail",
      { matchId },
      300,
    );
    return res ?? null;
  } catch {
    return null;
  }
}

export async function getMatchStats(matchId: number): Promise<unknown | null> {
  try {
    return await rapidGet<unknown>(
      "football-get-match-all-stats",
      { matchId },
      300,
    );
  } catch {
    return null;
  }
}

export async function getH2H(teamId1: number, teamId2: number): Promise<unknown | null> {
  try {
    return await rapidGet<unknown>(
      "football-get-head-to-head",
      { teamId1, teamId2 },
      3600,
    );
  } catch {
    return null;
  }
}
