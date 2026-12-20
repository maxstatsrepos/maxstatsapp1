import { rapidGet } from "./rapidfootball";

export interface RapidTeamRef {
  id: number;
  name: string;
}

export interface RapidMatchDetailData {
  matchId: number;
  matchName: string;
  matchRound?: number;
  leagueId: number;
  leagueName: string;
  leagueRoundName?: number;
  parentLeagueId?: number;
  homeTeam: RapidTeamRef;
  awayTeam: RapidTeamRef;
  matchTimeUTC: string;
  matchTimeUTCDate: string;
  started: boolean;
  finished: boolean;
  gender?: string;
  coverageLevel?: string;
}

interface DetailRes {
  detail: RapidMatchDetailData;
}

export async function getMatchDetail(
  matchId: number,
): Promise<RapidMatchDetailData | null> {
  try {
    const res = await rapidGet<DetailRes>(
      "football-get-match-detail",
      { matchId },
      300,
    );
    return res?.detail ?? null;
  } catch {
    return null;
  }
}
