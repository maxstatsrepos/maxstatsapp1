"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import { ErrorBox } from "@/components/ui";
import { matches } from "@/lib/normalize";

interface Liga {
  id: number;
  name: string;
  localizedName?: string;
  longName?: string;
}

export default function PaisDetalle() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const nombre = sp.get("nombre") ?? `País #${id}`;

  const [ligas, setLigas] = useState<Liga[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    setError(null);
    setLigas(null);
    fetch(`/api/rapid/ligas?countryId=${id}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error al cargar");
        setLigas(j.ligas ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, [id]);

  const filtradas = useMemo(() => {
    if (!ligas) return null;
    return ligas.filter((l) =>
      matches(l.localizedName || l.name || l.longName || "", q),
    );
  }, [ligas, q]);

  return (
    <div>
      <Link
        href="/paises"
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> Países
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">
        {decodeURIComponent(nombre)}
      </h1>
      <p className="mt-1 text-sm text-mute">Ligas del país.</p>

      <div className="mt-4">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar liga…" />
      </div>

      <div className="mt-4 space-y-2.5">
        {error && <ErrorBox message={error} onRetry={() => location.reload()} />}

        {!ligas &&
          !error &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-14" />)}

        {filtradas?.map((l) => (
          <Link
            key={l.id}
            href={`/ligas/${l.id}`}
            className="card card-hover flex items-center gap-3 p-4"
          >
            <span className="flex-1 truncate text-sm font-semibold">
              {l.localizedName || l.name}
            </span>
            <ChevronRight size={16} className="text-mute" aria-hidden />
          </Link>
        ))}

        {filtradas && filtradas.length === 0 && !error && (
          <div className="card p-6 text-center text-sm text-mute">
            {q ? `Sin resultados para “${q}”.` : "No hay ligas en este país."}
          </div>
        )}
      </div>
    </div>
  );
}
