"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import { ErrorBox } from "@/components/ui";
import { matches } from "@/lib/normalize";

interface Liga {
  id: number;
  name: string;
  count: number;
}

interface Pais {
  id: number;
  name: string;
  code: string | null;
  flag: string | null;
  leagues: Liga[];
}

export default function Paises() {
  const [paises, setPaises] = useState<Pais[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/rapid/paises", { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error al cargar");
        setPaises(j.paises ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, []);

  const filtrados = useMemo(() => {
    if (!paises) return null;
    if (!q.trim()) return paises;
    return paises.filter(
      (p) =>
        matches(p.name, q) ||
        p.leagues.some((l) => matches(l.name, q)),
    );
  }, [paises, q]);

  return (
    <div>
      <Link href="/ligas" className="mb-4 inline-flex items-center gap-1 text-sm text-mute">
        <ChevronLeft size={16} aria-hidden /> Ligas
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">Países</h1>
      <p className="mt-1 text-sm text-mute">Ligas por país.</p>

      <div className="mt-4">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar país o liga…" />
      </div>

      <div className="mt-4 space-y-2.5">
        {error && <ErrorBox message={error} onRetry={() => location.reload()} />}
        {!paises &&
          !error &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-16" />)}

        {filtrados?.map((p) => (
          <details key={p.id} className="card p-4">
            <summary className="flex cursor-pointer items-center gap-3">
              {p.flag && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.flag} alt="" width={24} height={16} className="rounded" />
              )}
              <span className="flex-1 text-sm font-semibold">{p.name}</span>
              <span className="badge">{p.leagues.length}</span>
            </summary>
            <div className="mt-3 space-y-2">
              {p.leagues.map((l) => (
                <Link
                  key={l.id}
                  href={`/ligas/${l.id}`}
                  className="flex items-center gap-2 rounded-xl border border-line bg-ink-900/60 px-3 py-2 text-xs hover:border-coral/40"
                >
                  <span className="flex-1 truncate">{l.name}</span>
                  <ChevronRight size={14} className="text-mute" aria-hidden />
                </Link>
              ))}
            </div>
          </details>
        ))}

        {filtrados && filtrados.length === 0 && !error && (
          <div className="card p-6 text-center text-sm text-mute">
            {q ? `Sin resultados para “${q}”.` : "No hay países disponibles."}
          </div>
        )}
      </div>
    </div>
  );
}
