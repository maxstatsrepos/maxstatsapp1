import { cacheGet, cacheSet } from "./football";
import { simular, type H2H, type Probs, type TeamStats } from "./model";
import { getAnalisisIA } from "./ai";
import { getMatchDetail } from "./rapid-match-detail";
import { getMatchStats } from "./rapid-match-stats";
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

function promptIA(a: Omit<RapidAnalisis, "ia" | "generado">) {
  const { info, prob, homeStats: sl, awayStats: sv, h2h } = a;
  const h2hTxt = h2h
    ? `${h2h.wins_a}V-${h2h.draws}E-${h2h.wins_b}V (${h2h.partidos})`
    : "sin H2H";
  const f = (s: TeamStats) =>
    `forma ${(s.factor_forma * 100).toFixed(0)}%, pos ${s.posicion ?? "-"}, GF ${s.goles_favor.toFixed(1)}, GC ${s.goles_contra.toFixed(1)}`;
  return `Eres Max, analista de fútbol. Explica este análisis SIN inventar cifras. Máx 60 palabras, español, sin markdown.
${info.home} vs ${info.away}
1X2: ${prob["1"].toFixed(0)}/${prob.X.toFixed(0)}/${prob["2"].toFixed(0)} · xG ${prob.xg_local.toFixed(1)}-${prob.xg_visitante.toFixed(1)}
O1.5 ${prob.over_15.toFixed(0)}% · O2.5 ${prob.over_25.toFixed(0)}% · O3.5 ${prob.over_35.toFixed(0)}% · BTTS ${prob.ambos_marcan.toFixed(0)}%
${info.home}: ${f(sl)}
${info.away}: ${f(sv)}
H2H: ${h2hTxt}
2 frases: mercado más respaldado y aviso si hay contradicción ("Ojo:").`;
}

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
  const base: Omit<RapidAnalisis, "ia" | "generado"> = {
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
  };

  const ia = await getAnalisisIA(matchId, promptIA(base));

  const res: RapidAnalisis = { ...base, ia, generado: Date.now() };
  await cacheSet(key, res);
  return res;
}
