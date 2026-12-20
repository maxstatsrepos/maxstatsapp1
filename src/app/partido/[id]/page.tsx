"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, Clock, MapPin } from "lucide-react";
import Crest from "@/components/Crest";
import { ErrorBox } from "@/components/ui";
import StatsCard from "@/components/StatsCard";

interface Detail {
  matchId: number;
  leagueId: number;
  leagueName: string;
  homeTeam: { id: number; name: string };
  awayTeam: { id: number; name: string };
  matchTimeUTC: string;
  started: boolean;
  finished: boolean;
  coverageLevel?: string;
}

interface StatPair {
  name: string;
  home: string;
  away: string;
  homePct: number;
  awayPct: number;
  category?: string;
  isMajor?: boolean;
}

export default function PartidoRapid() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [stats, setStats] = useState<StatPair[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setDetail(null);
    fetch(`/api/rapid/partido/${id}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error al cargar");
        setDetail(j.detail);
        setStats(j.stats ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, [id]);

  if (error)
    return (
      <div>
        <Link
          href="/partidos"
          className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
        >
          <ChevronLeft size={16} aria-hidden /> Partidos
        </Link>
        <ErrorBox message={error} onRetry={() => location.reload()} />
      </div>
    );

  if (!detail)
    return (
      <div>
        <Link
          href="/partidos"
          className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
        >
          <ChevronLeft size={16} aria-hidden /> Partidos
        </Link>
        <div className="card p-6 text-center text-sm text-mute">
          Cargando partido…
        </div>
      </div>
    );

  const fecha = new Date(detail.matchTimeUTC).toLocaleString("es", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-4">
      <Link
        href="/partidos"
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> Partidos
      </Link>

      <section className="card animate-fade-up p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
            <Crest name={detail.homeTeam.name} size={64} />
            <p className="text-[13px] font-semibold leading-tight">
              {detail.homeTeam.name}
            </p>
          </div>
          <div className="flex flex-col items-center pt-4">
            <span className="text-xs font-bold text-mute">VS</span>
          </div>
          <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
            <Crest name={detail.awayTeam.name} size={64} />
            <p className="text-[13px] font-semibold leading-tight">
              {detail.awayTeam.name}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-mute">
          <span className="flex items-center gap-1">
            <MapPin size={12} aria-hidden /> {detail.leagueName}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} aria-hidden /> {fecha}
          </span>
          {detail.coverageLevel && (
            <span className="badge badge-live">{detail.coverageLevel}</span>
          )}
        </div>
      </section>

      <StatsCard
        stats={stats}
        homeName={detail.homeTeam.name}
        awayName={detail.awayTeam.name}
      />
    </div>
  );
}
