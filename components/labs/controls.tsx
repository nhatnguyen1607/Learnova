'use client';
import { useEffect, useState, type ReactNode } from 'react';

export const fmt = (value: number) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value);

export function Slider({ label, value, onChange, min, max, step = 1 }: {
  label: string; value: number; onChange: (next: number) => void; min: number; max: number; step?: number;
}) {
  return <label className="lab-control"><span>{label}<strong>{fmt(value)}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(event.currentTarget.valueAsNumber)}/>
  </label>;
}

export function Measures({ values }: { values: [string, string][] }) {
  return <dl className="lab-measures">{values.map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}

export function Lab({ title, controls, children }: { title: string; controls: ReactNode; children: ReactNode }) {
  return <section className="new-lab"><h2>{title}</h2><div className="new-lab-grid">
    <div className="new-lab-stage">{children}</div><div className="new-lab-controls">{controls}</div>
  </div></section>;
}

export function useTime() {
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let previous = performance.now();
    function tick(now: number) {
      const delta = Math.min((now - previous) / 1000, .05);
      previous = now;
      setTime(value => value + delta);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  return { running, time, toggle: () => setRunning(value => !value), reset: () => { setRunning(false); setTime(0); } };
}

export function Axes({ children, label, extent = 8 }: { children: ReactNode; label: string; extent?: number }) {
  return <svg className="scientific-plot" viewBox="0 0 480 360" role="img" aria-label={label}>
    {Array.from({ length: 9 }, (_, i) => i - 4).map(i => <path key={i} d={'M'+(240+i*48)+' 15V345 M20 '+(180+i*38)+'H460'} stroke="#d6e4dc"/>)}
    <path d="M20 180H460 M240 15V345" stroke="#68887a" strokeWidth="1.4"/>
    <g fill="#425a50" fontSize="12"><text x="445" y="174">x</text><text x="248" y="25">y</text>
      <text x="42" y="196">{fmt(-extent)}</text><text x="426" y="196">{fmt(extent)}</text></g>
    {children}
  </svg>;
}
export const point = (x: number, y: number, extent = 8) => [240 + x * 192 / extent, 180 - y * 152 / extent] as const;

export function Arrow({ from, to, color, label }: { from: readonly [number,number]; to: readonly [number,number]; color: string; label: string }) {
  const dx = to[0]-from[0], dy = to[1]-from[1];
  const angle = Math.atan2(dy, dx);
  if (Math.hypot(dx,dy) < .5) return null;
  return <g fill={color} stroke={color}>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeWidth="2.8"/>
    <path d={'M'+to.join(' ')+' l'+(-8*Math.cos(angle-.54))+' '+(-8*Math.sin(angle-.54))+' M'+to.join(' ')+' l'+(-8*Math.cos(angle+.54))+' '+(-8*Math.sin(angle+.54))} strokeWidth="2.8"/>
    <text x={to[0]+7} y={to[1]-7} fontSize="14" stroke="none" fontWeight="800">{label}</text>
  </g>;
}
