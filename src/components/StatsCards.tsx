"use client";

import { Bar } from "@/components/ui";

interface StatPair {
  name: string;
  home: string;
  away: string;
  homePct: number;
  awayPct: number;
  category?: string;
  isMajor?: boolean;
}

export default function StatsCard({
  stats,
  homeName,
  awayName,
}: {
  stats: StatPair[];
  homeName: string;
  awayName: string;
}) {
  if (!stats.length) {
    return (
      <section className="card p-5 text-center text-sm text-mute">
        Sin estadísticas disponibles para este partido.
      </section>
    );
  }

  return (
    <section className="card p-5">
      <p className="label mb-4">Estadísticas del partido</p>
      <div className="space-y-4">
        {stats.map((s) => (
          <div key={s.name}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-bold text-coral tnum">{s.home}</span>
              <span className="text-center text-mute">{s.name}</span>
              <span className="font-bold text-coral-soft tnum">{s.away}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <Bar value={s.homePct} color="#f95c4b" height={6} />
              </div>
              <div className="flex-1">
                <Bar value={s.awayPct} color="#ff9a8b" height={6} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-mute/70">
        {homeName} vs {awayName}
      </p>
    </section>
  );
}
