'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Component, useState, type ReactNode } from 'react';
import { launch } from '@/lib/physics';

const Scene = dynamic(() => import('./projectile-scene'), { ssr: false, loading: () => <p className="scene-state" role="status">Đang tải góc nhìn 3D…</p> });

class PreviewSceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const angles = [30, 45, 60] as const;
const speed = 20;
const x = (meters: number) => 48 + meters * 10.9;
const y = (meters: number) => 227 - meters * 10;
const tickX = [10, 20, 30, 40];
const tickY = [5, 10, 15, 20];

export function ProjectilePreview({ id = 'preview-title', enable3d = false }: { id?: string; enable3d?: boolean }) {
  const [angle, setAngle] = useState<(typeof angles)[number]>(45);
  const [view, setView] = useState<'2d' | '3d' | 'unavailable'>('2d');
  const fill = id + '-trajectory';
  const fallback = <p className="scene-state" role="status">3D chưa khả dụng trên thiết bị này. Bạn vẫn có thể xem đồ thị 2D.</p>;
  const flight = launch(angle, speed);
  const peak = flight.at(flight.duration / 2);
  const arc = Array.from({ length: 41 }, (_, index) => {
    const point = flight.at(flight.duration * index / 40);
    return x(point.x).toFixed(1) + ',' + y(point.y).toFixed(1);
  }).join(' ');
  const area = 'M48 227 L' + arc.replaceAll(' ', ' L') + ' Z';
  const range = flight.range.toFixed(1);

  return <div className="preview">
    <div className="preview-heading">
      <div><h2 id={id}>Thử ném xiên</h2><p>Tốc độ ban đầu 20 m/s</p></div>
      <div className="preview-reading"><span>Tầm xa</span><output aria-live="polite">{range} <small>m</small></output></div>
    </div>
    {view !== '3d' && <svg className="preview-plot" viewBox="0 0 530 278" role="img"
      aria-label={`Góc ném ${angle} độ, tầm xa ${range} mét. Chấm tròn đánh dấu đỉnh quỹ đạo.`}>
      <defs><linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a9e09b" stopOpacity=".36"/>
        <stop offset="1" stopColor="#a9e09b" stopOpacity=".025"/>
      </linearGradient></defs>
      <g className="preview-grid" fill="none">
        {tickX.map((tick) => <path d={`M${x(tick)} 27V227`} key={tick}/>)}
        {tickY.map((tick) => <path d={`M48 ${y(tick)}H498`} key={tick}/>)}
      </g>
      <path d="M48 26v201h450" className="preview-axes" fill="none"/>
      <g className="preview-ticks">
        {tickX.map((tick) => <text x={x(tick)} y="249" textAnchor="middle" key={tick}>{tick}</text>)}
        {tickY.map((tick) => <text x="35" y={y(tick) + 4} textAnchor="end" key={tick}>{tick}</text>)}
        <text x="47" y="16">y (m)</text><text x="491" y="265" textAnchor="end">x (m)</text>
      </g>
      <path d={area} fill={'url(#' + fill + ')'}/>
      <path d={`M${x(peak.x)} ${y(peak.y)}V227`} stroke="#b4d9b7" strokeOpacity=".55" strokeDasharray="3 6"/>
      <polyline points={arc} className="preview-trajectory" fill="none"/>
      <circle cx={x(peak.x)} cy={y(peak.y)} r="5.75" fill="#dff3ac" stroke="#254638" strokeWidth="2"/>
      <circle cx={x(flight.range)} cy="227" r="4.75" fill="#dff3ac"/>
      <text x={x(peak.x)} y={y(peak.y) - 13} textAnchor="middle" className="preview-peak">Đỉnh quỹ đạo</text>
    </svg>}
    {view === '3d' && <div className="preview-canvas"><PreviewSceneBoundary fallback={fallback}><Scene angle={angle} speed={speed} time={flight.duration / 2} fallback={fallback}/></PreviewSceneBoundary></div>}
    {view === 'unavailable' && fallback}
    <dl className="preview-metrics"><div><dt>Độ cao cực đại</dt><dd>{flight.height.toFixed(1)} m</dd></div><div><dt>Thời gian bay</dt><dd>{flight.duration.toFixed(2)} s</dd></div></dl>
    <div className="preview-controls">
      <div className="preview-choice" role="group" aria-label="Góc ném">
        <span aria-hidden="true">Góc ném</span>
        {angles.map((value) => <button key={value} type="button" aria-pressed={angle === value} onClick={() => setAngle(value)}>{value}°</button>)}
      </div>
      {enable3d && <button type="button" className="preview-mode" aria-pressed={view === '3d'} onClick={() => {
        if (view === '3d') { setView('2d'); return; }
        try {
          const probe = document.createElement('canvas').getContext('webgl2');
          probe?.getExtension('WEBGL_lose_context')?.loseContext();
          setView(probe ? '3d' : 'unavailable');
        } catch { setView('unavailable'); }
      }}>{view === '3d' ? 'Xem đồ thị 2D' : 'Xem góc nhìn 3D'}</button>}
      <Link href="/bai-hoc/nem-xien" prefetch={false}>Mở bài đầy đủ</Link>
    </div>
  </div>;
}
