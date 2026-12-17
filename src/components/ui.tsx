"use client";

import { useEffect, useId, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

export function Ring({
  value,
  size = 96,
  stroke = 8,
  children,
  from = "#f95c4b",
  to = "#ff7a6b",
  colorByValue = false,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  from?: string;
  to?: string;
  colorByValue?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const v = Math.max(0, Math.min(100, value));

  let c1 = from;
  let c2 = to;
  if (colorByValue) {
    if (value < 40) {
      c1 = "#ef4444";
      c2 = "#f97316";
    } else if (value < 60) {
      c1 = "#f5b041";
      c2 = "#f97316";
    } else {
      c1 = "#f95c4b";
      c2 = "#ff9a8b";
    }
  }

  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gid = `ring-${id}`;

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={c1} />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#322e2e"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * v) / 100}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.2,0.8,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function Bar({
  value,
  color = "#f95c4b",
  height = 8,
  delay = 0,
}: {
  value: number;
  color?: string;
  height?: number;
  delay?: number;
}) {
  const w = Math.max(0, Math.min(100, value));
  return (
    <div
      className="relative w-full overflow-hidden rounded-full bg-ink-700"
      style={{ height }}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${w}%`,
          background: `linear-gradient(90deg, ${color}, ${color}dd)`,
          transition: `width 0.9s cubic-bezier(0.2,0.8,0.2,1) ${delay}ms`,
        }}
      />
    </div>
  );
}

export function ErrorBox({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="card animate-pop flex flex-col items-center gap-3 p-6 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-amber-300/10 text-amber-300">
        <TriangleAlert size={24} strokeWidth={1.7} aria-hidden />
      </span>
      <p className="text-sm text-mute">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-ghost text-sm">
          Reintentar
        </button>
      )}
    </div>
  );
}

export function SectionTitle({
  children,
  right,
}: {
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="label">{children}</h2>
      {right}
    </div>
  );
}
