"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Clock } from "lucide-react";
import Crest from "@/components/Crest";
import { ErrorBox } from "@/components/ui";
import SearchInput from "@/components/SearchInput";
import { matches } from "@/lib/normalize";

interface RapidMatch {
  id: number;
  leagueId: number;
  time: string;
  home: { id: number; score: number; name: string };
  away: { id: number; score: number; name: string };
  statusId: number;
  status: string;
}

function fechaHoy() {
  return new Date().toISOString().slice(0, 10);
}

export default function Partidos() {
  const [date, setDate] = useState(fechaHoy());
  const [list, setList] = useState<RapidMatch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    setError(null);
    setList(null);
    fetch(`/api/rapid/partidos?date=${date}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error al cargar");
        setList(j.matches ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, [date]);

  const filtrados = useMemo(() => {
    if (!list) return null;
    if (!q.trim()) return list;
    return list.filter(
      (m) => matches(m.home.name, q) || matches(m.away.name, q),
    );
  }, [list, q]);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Partidos</h1>
      <p className="mt-1 text-sm text-mute">Partidos por fecha.</p>

      <div className="mt-4 flex items-center gap-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input"
        />
      </div>

      <div className="mt-3">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar equipo…" />
      </div>

      <div className="mt-4 space-y-2.5">
        {error && <ErrorBox message={error} onRetry={() => setDate(date)} />}

        {!list &&
          !error &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-20" />)}

        {filtrados?.map((m) => (
          <Link
            key={m.id}
            href={`/partido/${m.id}?liga=${m.leagueId}`}
            className="card card-hover flex items-center gap-3 p-3.5"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <Crest name={m.home.name} size={28} />
                <span className="truncate text-sm font-semibold">
                  {m.home.name}
                </span>
                {m.statusId !== 2 && m.home.score >= 0 && (
                  <span className="ml-auto text-sm font-bold text-coral tnum">
                    {m.home.score}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Crest name={m.away.name} size={28} />
                <span className="truncate text-sm font-semibold">
                  {m.away.name}
                </span>
                {m.statusId !== 2 && m.away.score >= 0 && (
                  <span className="ml-auto text-sm font-bold text-coral tnum">
                    {m.away.score}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-coral">{m.status}</p>
              <p className="text-[10px] uppercase tracking-widest text-mute flex items-center gap-1 justify-end">
                <Clock size={10} aria-hidden />
                {new Date(m.time).toLocaleTimeString("es", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <ChevronRight size={16} className="text-mute" aria-hidden />
          </Link>
        ))}

        {filtrados && filtrados.length === 0 && !error && (
          <div className="card p-6 text-center text-sm text-mute">
            {q ? `Sin partidos para “${q}”.` : "No hay partidos ese día."}
          </div>
        )}
      </div>
    </div>
  );
}
