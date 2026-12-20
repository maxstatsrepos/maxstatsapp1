"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Globe } from "lucide-react";
import Crest from "@/components/Crest";
import SearchInput from "@/components/SearchInput";
import { matches } from "@/lib/normalize";

interface Liga {
  id: number;
  name: string;
  localizedName?: string;
  longName?: string;
  countryId?: number;
  hasActiveGames?: boolean;
  liveGames?: number;
  totalGames?: number;
}

export default function Ligas() {
  const [ligas, setLigas] = useState<Liga[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/rapid/ligas", { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error al cargar");
        setLigas(j.ligas ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, []);

  const filtradas = useMemo(() => {
    if (!ligas) return null;
    return ligas.filter((l) =>
      matches(l.localizedName || l.name || l.longName || "", q),
    );
  }, [ligas, q]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Competiciones</h1>
        <Link
          href="/paises"
          className="flex items-center gap-1 text-xs font-semibold text-coral"
        >
          <Globe size={14} aria-hidden /> Países
        </Link>
      </div>
      <p className="mt-1 text-sm text-mute">
        Elige un torneo para ver los próximos partidos.
      </p>

      <div className="mt-4">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar liga…" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {!ligas &&
          !error &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}

        {filtradas?.map((c, i) => (
          <Link
            key={c.id}
            href={`/ligas/${c.id}`}
            className="card card-hover animate-fade-up group relative flex flex-col gap-4 p-4"
            style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
          >
            <Crest src={null} name={c.localizedName || c.name} size={52} />
            <div>
              <p className="text-[15px] font-semibold leading-tight">
                {c.localizedName || c.name}
              </p>
              {c.longName && c.longName !== c.name && (
                <p className="mt-0.5 text-xs text-mute">{c.longName}</p>
              )}
            </div>
            {typeof c.liveGames === "number" && c.liveGames > 0 && (
              <span className="badge badge-live absolute bottom-3 left-4">
                ● {c.liveGames} en vivo
              </span>
            )}
            <ChevronRight
              size={16}
              className="absolute right-4 top-4 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-coral"
              aria-hidden
            />
          </Link>
        ))}

        {filtradas && filtradas.length === 0 && !error && (
          <div className="card col-span-2 p-6 text-center text-sm text-mute">
            {q ? `Sin resultados para “${q}”.` : "No hay ligas disponibles."}
          </div>
        )}

        {error && (
          <div className="card col-span-2 p-6 text-center text-sm text-mute">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
