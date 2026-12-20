"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, Clock, MapPin, Sparkles } from "lucide-react";
import Crest from "@/components/Crest";
import { Bar, ErrorBox, Ring } from "@/components/ui";
import StatsCard from "@/components/StatsCard";
import { fechaLocal } from "@/lib/time";

interface Detail {
  matchId: number;
  leagueId: number;
  leagueName: string;
  homeTeam: { id: number; name: string };
  awayTeam: { id: number; name: string };
  homeLogo?: string | null;
  awayLogo?: string | null;
  matchTimeUTC: string;
  finished: boolean;
  started?: boolean;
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

interface Analysis {
  prob: Record<string, number>;
  ia: string | null;
}

export default function Partido() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [stats, setStats] = useState<StatPair[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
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
        setAnalysis(j.analysis ?? null);
      })
      .catch((e) => setError((e as Error).message));
  }, [id]);

  if (error)
    return (
      <div>
        <Link href="/partidos" className="mb-4 inline-flex items-center gap-1 text-sm text-mute">
          <ChevronLeft size={16} aria-hidden /> Partidos
        </Link>
        <ErrorBox message={error} onRetry={() => location.reload()} />
      </div>
    );

  if (!detail)
    return (
      <div>
        <Link href="/partidos" className="mb-4 inline-flex items-center gap-1 text-sm text-mute">
          <ChevronLeft size={16} aria-hidden /> Partidos
        </Link>
        <div className="card p-6 text-center text-sm text-mute">
          Cargando partido…
        </div>
      </div>
    );

  const p = analysis?.prob;
  const maxp = p ? Math.max(p["1"], p.X, p["2"]) : 0;
  const pred = p
    ? maxp === p["1"]
      ? detail.homeTeam.name
      : maxp === p["2"]
        ? detail.awayTeam.name
        : "Empate"
    : "";

  return (
    <div className="space-y-4">
      <Link
        href={`/ligas/${detail.leagueId}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> {detail.leagueName}
      </Link>

      <section className="card animate-fade-up p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
            <Crest src={detail.homeLogo} name={detail.homeTeam.name} size={64} />
            <p className="text-[13px] font-semibold leading-tight">
              {detail.homeTeam.name}
            </p>
          </div>
          <div className="flex flex-col items-center pt-4">
            <span className="text-xs font-bold text-mute">VS</span>
          </div>
          <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
            <Crest src={detail.awayLogo} name={detail.awayTeam.name} size={64} />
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
            <Clock size={12} aria-hidden /> {fechaLocal(detail.matchTimeUTC)}
          </span>
        </div>
      </section>

      {p && (
        <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-coral/25 bg-gradient-to-br from-coral/10 via-ink-900/40 to-coral-soft/5 p-5">
          <div className="relative flex items-center gap-5">
            <Ring value={maxp} size={104} stroke={9}>
              <span className="text-2xl font-bold tnum">{maxp.toFixed(0)}%</span>
            </Ring>
            <div className="min-w-0">
              <p className="label text-coral">Predicción</p>
              <p className="mt-1 truncate text-xl font-bold">{pred}</p>
            </div>
          </div>
        </section>
      )}

      {p && (
        <section className="card p-5">
          <p className="label mb-4">Probabilidades 1X2</p>
          <div className="space-y-3.5">
            {[
              { l: "Local", v: p["1"], c: "#f95c4b" },
              { l: "Empate", v: p.X, c: "#a69b98" },
              { l: "Visitante", v: p["2"], c: "#ff9a8b" },
            ].map((r, i) => (
              <div key={r.l}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-slate-300">{r.l}</span>
                  <span className="font-bold tnum" style={{ color: r.c }}>
                    {r.v.toFixed(1)}%
                  </span>
                </div>
                <Bar value={r.v} color={r.c} delay={i * 120} marker={50} />
              </div>
            ))}
          </div>
        </section>
      )}

      {analysis?.ia && (
        <section className="animate-fade-up rounded-3xl border border-coral/20 bg-gradient-to-br from-coral/10 to-coral-soft/5 p-5">
          <p className="label flex items-center gap-1.5 text-coral">
            <Sparkles size={13} aria-hidden /> Análisis de Max
          </p>
          <p className="mt-3 text-[14.5px] leading-relaxed text-slate-200">
            {analysis.ia}
          </p>
        </section>
      )}

      {!p && (
        <section className="card p-5 text-center text-sm text-mute">
          Sin análisis disponible para este partido (puede que haya comenzado o
          no haya standings).
        </section>
      )}

      <StatsCard
        stats={stats}
        homeName={detail.homeTeam.name}
        awayName={detail.awayTeam.name}
      />
    </div>
  );
}
