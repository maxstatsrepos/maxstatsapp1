import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { predicciones } from "@/db/schema";
import { getMatchesByDate, type RapidMatch } from "@/lib/rapid-matches";
import {
  MERCADOS,
  etiquetaSeleccion,
  probACuota,
  probDeSeleccion,
  verificarSeleccion,
} from "@/lib/markets";
import { getRapidAnalisis, RapidAnalisisError } from "@/lib/rapid-analysis";
import { ready } from "@/lib/ready";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Agrupa partidos por fecha para verificar pendientes. */
async function findMatchesByIds(ids: number[]): Promise<Map<number, RapidMatch>> {
  const out = new Map<number, RapidMatch>();
  if (!ids.length) return out;

  // Estrategia: pedir por fecha de hoy y ayer (los pendientes suelen ser recientes)
  const dates = new Set<string>();
  dates.add(new Date().toISOString().slice(0, 10));
  dates.add(new Date(Date.now() - 86400000).toISOString().slice(0, 10));
  dates.add(new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10));

  for (const d of dates) {
    try {
      const ms = await getMatchesByDate(d);
      for (const m of ms) {
        if (ids.includes(m.id)) out.set(m.id, m);
      }
    } catch {
      /* ignora esa fecha */
    }
  }
  return out;
}

export async function GET() {
  const uid = await getSessionId();
  if (uid == null)
    return Response.json({ error: "No autenticado" }, { status: 401 });

  try {
    await ready();
    const rows = await db
      .select()
      .from(predicciones)
      .where(eq(predicciones.userId, uid))
      .orderBy(desc(predicciones.id))
      .limit(60);

    const pend = rows.filter((r) => r.estado === "pendiente" && r.matchId);
    const ids = [...new Set(pend.map((r) => r.matchId as number))].slice(0, 30);
    const byId = await findMatchesByIds(ids);

    const items = [];
    for (const r of rows) {
      let estado = r.estado ?? "pendiente";
      let resultado = r.resultadoReal;
      const m = r.matchId ? byId.get(r.matchId) : undefined;

      if (estado === "pendiente" && m && m.statusId === 4 && r.mercado && r.seleccion) {
        const fh = m.home.score;
        const fa = m.away.score;
        if (fh >= 0 && fa >= 0) {
          const ok = verificarSeleccion(r.mercado, r.seleccion, fh, fa);
          if (ok !== null) {
            estado = ok ? "acierto" : "fallo";
            resultado = `${fh}-${fa}`;
            try {
              await db
                .update(predicciones)
                .set({
                  estado,
                  resultadoReal: resultado,
                  verificadoEn: new Date().toISOString(),
                  notificado: 1,
                })
                .where(
                  and(
                    eq(predicciones.id, r.id),
                    eq(predicciones.estado, "pendiente"),
                  ),
                );
            } catch (e) {
              console.error("verificar update failed", e);
            }
          }
        }
      }

      items.push({
        id: r.id,
        matchId: r.matchId,
        local: r.local,
        visitante: r.visitante,
        fecha: r.fecha,
        liga: r.liga,
        ligaNombre: r.ligaNombre,
        mercado: r.mercado,
        mercadoCorto: MERCADOS[r.mercado ?? ""]?.corto ?? r.mercado,
        seleccion: r.seleccion,
        seleccionLabel: etiquetaSeleccion(r.mercado ?? "", r.seleccion ?? ""),
        cuota: r.cuota,
        prob: r.probSeleccion,
        estado,
        resultado,
        live: null,
      });
    }
    return Response.json({ items });
  } catch (e) {
    console.error("GET /api/apuestas failed", e);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const uid = await getSessionId();
  if (uid == null)
    return Response.json(
      { error: "Inicia sesión para registrar apuestas" },
      { status: 401 },
    );

  try {
    await ready();
    const b = await req.json().catch(() => ({}));
    const matchId = Number(b.matchId);
    const liga = String(b.liga ?? "");
    const mercado = String(b.mercado ?? "");
    const seleccion = String(b.seleccion ?? "");

    if (!Number.isInteger(matchId) || !MERCADOS[mercado]) {
      return Response.json({ error: "Datos inválidos" }, { status: 400 });
    }
    if (!MERCADOS[mercado].opciones.some((o) => o.key === seleccion)) {
      return Response.json({ error: "Selección inválida" }, { status: 400 });
    }

    const a = await getRapidAnalisis(matchId);
    if (new Date(a.info.utcDate).getTime() <= Date.now()) {
      return Response.json({ error: "El partido ya comenzó" }, { status: 409 });
    }

    const dup = await db
      .select({ id: predicciones.id })
      .from(predicciones)
      .where(
        and(
          eq(predicciones.userId, uid),
          eq(predicciones.matchId, matchId),
          eq(predicciones.mercado, mercado),
          eq(predicciones.seleccion, seleccion),
          eq(predicciones.estado, "pendiente"),
        ),
      )
      .limit(1);
    if (dup[0])
      return Response.json(
        { error: "Ya registraste esta apuesta" },
        { status: 409 },
      );

    const p = probDeSeleccion(mercado, seleccion, a.prob);
    const cuota = probACuota(p);

    const ins = await db
      .insert(predicciones)
      .values({
        userId: uid,
        username: null,
        matchId,
        liga,
        ligaNombre: a.info.leagueName,
        local: a.info.home,
        visitante: a.info.away,
        fecha: a.info.fecha,
        probLocal: a.prob["1"],
        probEmpate: a.prob.X,
        probVisitante: a.prob["2"],
        probOver15: a.prob.over_15,
        probOver25: a.prob.over_25,
        probOver35: a.prob.over_35,
        probAmbos: a.prob.ambos_marcan,
        xgLocal: a.prob.xg_local,
        xgVisitante: a.prob.xg_visitante,
        golesTotal: a.prob.goles_total_medio,
        mercado,
        seleccion,
        cuota,
        probSeleccion: p,
        estado: "pendiente",
        creadaEn: new Date().toISOString(),
      })
      .returning({ id: predicciones.id });

    return Response.json({ ok: true, id: ins[0].id, cuota, prob: p });
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "23505") {
      return Response.json(
        { error: "Ya registraste esta apuesta" },
        { status: 409 },
      );
    }
    if (e instanceof RapidAnalisisError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    console.error("POST /api/apuestas failed", e);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
