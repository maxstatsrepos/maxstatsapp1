"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import { ErrorBox } from "@/components/ui";
import { matches } from "@/lib/normalize";

interface Pais {
  id: number;
  name: string;
  localizedName?: string;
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
    return paises.filter((p) => matches(p.localizedName || p.name, q));
  }, [paises, q]);

  return (
    <div>
      <Link
        href="/ligas"
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> Ligas
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">Países</h1>
      <p className="mt-1 text-sm text-mute">Elige un país para ver sus ligas.</p>

      <div className="mt-4">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar país…" />
      </div>

      <div className="mt-4 space-y-2.5">
        {error && <ErrorBox message={error} onRetry={() => location.reload()} />}

        {!paises &&
          !error &&
          [0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-14" />)}

        {filtrados?.map((p) => (
          <Link
            key={p.id}
            href={`/paises/${p.id}?nombre=${encodeURIComponent(
              p.localizedName || p.name,
            )}`}
            className="card card-hover animate-fade-up flex items-center gap-3 p-4"
          >
            <span className="flex-1 text-sm font-semibold">
              {p.localizedName || p.name}
            </span>
            <ChevronRight size={16} className="text-mute" aria-hidden />
          </Link>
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
