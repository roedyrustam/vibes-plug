# data-visualization-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 2. Tremor Dashboard Components

```tsx
import { Card, Metric, Text, AreaChart, BarList, Grid } from '@tremor/react';

function AnalyticsDashboard({ metrics, chartData, topPages }) {
  return (
    <Grid numItemsMd={2} numItemsLg={3} className="gap-6">
      <Card>
        <Text>Total Revenue</Text>
        <Metric>$845,230</Metric>
      </Card>
      <Card>
        <Text>Revenue Over Time</Text>
        <AreaChart
          data={chartData}
          index="month"
          categories={['Revenue', 'Expenses']}
          colors={['violet', 'rose']}
          valueFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
        />
      </Card>
      <Card>
        <Text>Top Pages</Text>
        <BarList data={topPages} className="mt-4" />
      </Card>
    </Grid>
  );
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```tsx
import React, { useState, useEffect, useRef } from 'react';

// Precision isometric projection helper in world space coordinates
function projectIso(x: number, y: number, z: number, originX = 260, originY = 220) {
  const rad = Math.PI / 6; // 30-degree isometric tilt
  const screenX = originX + (x - y) * Math.cos(rad);
  const screenY = originY + (x + y) * Math.sin(rad) - z;
  return { x: screenX, y: screenY };
}

export function IsometricTokenBucketRig() {
  const [tokens, setTokens] = useState(65);
  const [dripRate, setDripRate] = useState(12);
  const [needleAngle, setNeedleAngle] = useState(65);
  const requestRef = useRef<number>(0);

  // Smoothly damp the analog needle towards the target fill level
  useEffect(() => {
    let current = needleAngle;
    const animate = () => {
      current += (tokens - current) * 0.12;
      setNeedleAngle(current);
      if (Math.abs(tokens - current) > 0.1) {
        requestRef.current = requestAnimationFrame(animate);
      }
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [tokens]);

  // Projected coordinates for the 4-tier isometric chassis
  const b1 = projectIso(-90, -50, 0);
  const b2 = projectIso(90, -50, 0);
  const b3 = projectIso(90, 50, 0);
  const b4 = projectIso(-90, 50, 0);

  // Plunger height directly driven by bucket token capacity
  const plungerZ = 30 + (needleAngle / 100) * 55;
  const pTop = projectIso(0, 0, plungerZ + 20);
  const pBase = projectIso(0, 0, plungerZ);

  return (
    <div className="w-full max-w-xl mx-auto rounded-2xl bg-[#090c15] border border-white/10 p-5 shadow-2xl text-slate-200 select-none">
      {/* Framed Card Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
        <span className="font-mono text-xs tracking-wider text-cyan-400 font-bold uppercase">FIG 01 // INSTRUMENT</span>
        <h4 className="text-sm font-semibold text-white">Token Bucket Physical Rate Limiter</h4>
      </div>

      {/* Isometric SVG Instrument Bench */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-slate-950 to-[#07090e] rounded-xl border border-white/5 overflow-hidden flex items-center justify-center">
        <svg viewBox="0 0 520 380" className="w-full h-full">
          {/* Base Plate Shadow */}
          <polygon
            points={`${b1.x},${b1.y + 12} ${b2.x},${b2.y + 12} ${b3.x},${b3.y + 12} ${b4.x},${b4.y + 12}`}
            fill="rgba(0,0,0,0.6)"
            filter="blur(6px)"
          />

          {/* Heavy Machined Base Plate (Four-Tone Solid Shading) */}
          <polygon points={`${b1.x},${b1.y + 8} ${b2.x},${b2.y + 8} ${b2.x},${b2.y} ${b1.x},${b1.y}`} fill="#0f172a" />
          <polygon points={`${b2.x},${b2.y + 8} ${b3.x},${b3.y + 8} ${b3.x},${b3.y} ${b2.x},${b2.y}`} fill="#1e293b" />
          <polygon points={`${b1.x},${b1.y} ${b2.x},${b2.y} ${b3.x},${b3.y} ${b4.x},${b4.y}`} fill="#334155" />

          {/* Precision Ruler Ticks along the front edge */}
          {[-70, -50, -30, -10, 10, 30, 50, 70].map((tx, idx) => {
            const p1 = projectIso(tx, 50, 0);
            const p2 = projectIso(tx, 46, 0);
            return <line key={idx} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#64748b" strokeWidth="1" />;
          })}

          {/* Upright Guide Rail Columns */}
          {[-60, 60].map((cx, idx) => {
            const basePos = projectIso(cx, 0, 0);
            const topPos = projectIso(cx, 0, 120);
            return (
              <g key={idx}>
                <line x1={basePos.x} y1={basePos.y} x2={topPos.x} y2={topPos.y} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
                <circle cx={basePos.x} cy={basePos.y} r="3" fill="#475569" />
                <circle cx={topPos.x} cy={topPos.y} r="3.5" fill="#cbd5e1" />
              </g>
            );
          })}

          {/* Glass Cylinder Reservoir Body */}
          <g>
            {/* Cylinder Back Wall and Liquid Volume */}
            <rect x="225" y={300 - (needleAngle * 1.1)} width="70" height={needleAngle * 1.1} rx="4" fill="rgba(6,182,212,0.22)" />
            <line x1="225" y1="180" x2="225" y2="300" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4 2" />
            <line x1="295" y1="180" x2="295" y2="300" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4 2" />
          </g>

          {/* Moving Spring Plunger (Lit Focal Assembly) */}
          <line x1={pTop.x} y1={pTop.y} x2={pBase.x} y2={pBase.y} stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          <polygon
            points={`${pBase.x - 18},${pBase.y - 4} ${pBase.x + 18},${pBase.y - 4} ${pBase.x + 18},${pBase.y + 4} ${pBase.x - 18},${pBase.y + 4}`}
            fill="#38bdf8"
          />

          {/* Analog Dial Gauge with Moving Indicator Needle */}
          <g transform="translate(140, 170)">
            <circle cx="0" cy="0" r="28" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="24" fill="#020617" stroke="#334155" strokeWidth="1" />
            {/* Dial Calibration Marks */}
            {[-120, -60, 0, 60, 120].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={Math.cos(rad) * 16}
                  y1={Math.sin(rad) * 16}
                  x2={Math.cos(rad) * 22}
                  y2={Math.sin(rad) * 22}
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
              );
            })}
            {/* Indicator Needle pivoting from center */}
            <line
              x1="0"
              y1="0"
              x2={Math.cos(((needleAngle * 2.4 - 120) * Math.PI) / 180) * 20}
              y2={Math.sin(((needleAngle * 2.4 - 120) * Math.PI) / 180) * 20}
              stroke="#06b6d4"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="3" fill="#ffffff" />
          </g>
        </svg>

        {/* Tactical Corner Legend */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 font-mono text-[10px] text-slate-400 bg-slate-900/80 p-2 rounded border border-white/5">
          <div>SCALE: 1:1 ISO [30°]</div>
          <div>STATUS: COMPLIANT</div>
          <div>FLOW: UNIFORM</div>
        </div>
      </div>

      {/* Card Controls & Live Numerical Readouts */}
      <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <label htmlFor="token-slider" className="text-slate-400">BURST CAPACITY:</label>
          <input
            id="token-slider"
            type="range"
            min="5"
            max="100"
            value={tokens}
            onChange={(e) => setTokens(Number(e.target.value))}
            className="w-28 accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Live Readout Contract tracking the physical model */}
        <div className="flex items-center gap-4 tabular-nums">
          <span className="text-slate-400">TOKENS: <strong className="text-white">{tokens}</strong></span>
          <span className="text-slate-400">PRESSURE: <strong className="text-cyan-400">{(needleAngle * 0.42).toFixed(1)} PSI</strong></span>
          <span className="text-slate-400">LEAK: <strong className="text-emerald-400">{dripRate} req/s</strong></span>
        </div>
      </div>
    </div>
  );
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 1. Recharts (React Standard)

```tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function RevenueChart({ data }: { data: { date: string; revenue: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="date" stroke="#9CA3AF" />
        <YAxis stroke="#9CA3AF" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: 8 }}
          formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
        />
        <Line type="monotone" dataKey="revenue" stroke="#0284c7" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 3. Real-Time Chart Updates

```tsx
import { useEffect, useState } from 'react';

function LiveMetricsChart() {
  const [data, setData] = useState<{ time: string; value: number }[]>([]);

  useEffect(() => {
    const es = new EventSource('/api/metrics/stream');
    es.onmessage = (event) => {
      const point = JSON.parse(event.data);
      setData((prev) => [...prev.slice(-60), point]); // Keep last 60 points
    };
    return () => es.close();
  }, []);

  return <LineChart data={data} /* ... */ />;
}
```
