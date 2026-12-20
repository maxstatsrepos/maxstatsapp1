"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import Crest from "@/components/Crest";
import { ErrorBox } from "@/components/ui";
import SearchInput from "@/components/SearchInput";
import { matches } from "@/lib/normalize";
import { diaLargo, hora } from "@/lib/time";

interface RapidMatchTeam {
  id: number;
  name: string;
  score: number;
  logo?: string | null;
}

interface RapidMatch {
  id: number;
  leagueId: number;
  time: string;
  home: RapidMatchTeam;
  away: RapidMatchTeam;
  statusId: number;
  status: string;
  timeTS?: number;
}

export default function LigaDetalle() {
  const { id } = useParams<{ id: string }>();
  const [list, setList] = useState<RapidMatch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    setError(null);
    setList(null);
    fetch(`/api/rapid/ligas/${id}/partidos`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error al cargar");
        setList(j.matches ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, [id]);

  const filtrados = useMemo(() => {
    if (!list) return null;
    // Solo partidos no comenzados (statusId === 2)
    const noStart = list.filter((m) => m.statusId === 2);
    if (!q.trim()) return noStart;
    return noStart.filter(
      (m) => matches(m.home.name, q) || matches(m.away.name, q),
    );
  }, [list, q]);

  const grupos: Record<string, RapidMatch[]> = {};
  filtrados?.forEach((m) => {
    (grupos[diaLargo(m.time)] ??= []).push(m);
  });

  return (
    <div>
      <Link
        href="/ligas"
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> Ligas
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">Próximos partidos</h1>
      <p className="mt-1 text-sm text-mute">Liga #{id}</p>

      <div className="mt-4">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar equipo…" />
      </div>

      <div className="mt-4 space-y-6">
        {error && <ErrorBox message={error} onRetry={() => location.reload()} />}

        {!list &&
          !error &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-20" />)}

        {filtrados && filtrados.length === 0 && !error && (
          <div className="card p-6 text-center text-sm text-mute">
            {q
              ? `Sin partidos para “${q}”.`
              : "No hay partidos próximos en esta liga."}
          </div>
        )}

        {Object.entries(grupos).map(([dia, ps]) => (
          <section key={dia}>
            <h2 className="label mb-3 capitalize">{dia}</h2>
            <div className="space-y-2.5">
              {ps.map((m, i) => (
                <Link
                  key={m.id}
                  href={`/partido/${m.id}?liga=${m.leagueId}`}
                  className="card card-hover animate-fade-up flex items-center gap-3 p-3.5"
                  style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                    <div className="flex items-center gap-3">
                      <Crest src={m.home.logo} name={m.home.name} size={28} />
                      <span className="truncate text-sm font-semibold">
                        {m.home.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Crest src={m.away.logo} name={m.away.name} size={28} />
                      <span className="truncate text-sm font-semibold">
                        {m.away.name}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-coral tnum">
                      {hora(m.time)}
                    </p>
                    <p className="flex items-center justify-end gap-1 text-[10px] uppercase tracking-widest text-mute">
                      <Clock size={10} aria-hidden />
                      {m.status || "Programado"}
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-mute" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
