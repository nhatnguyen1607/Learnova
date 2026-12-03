'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { canRender3d } from '@/lib/webgl';
import { gravity, launch } from '@/lib/physics';

const Scene = dynamic(() => import('./projectile-scene'), {
  ssr: false,
  loading: () => <p className="scene-state" role="status">Đang tải mô hình 3D…</p>,
});

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function Projectile() {
  const [angle, setAngle] = useState(45);
  const [speed, setSpeed] = useState(20);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const playbackOffset = useRef(0);
  const [show3d, setShow3d] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const model = launch(angle, speed);
  const body = model.at(time);
  const scale = 3.05 * zoom;
  const x = (distance: number) => 43 + distance * scale;
  const y = (height: number) => 234 - height * scale;
  const points = Array.from({ length: 65 }, (_, index) => {
    const p = model.at(model.duration * index / 64);
    return x(p.x) + ',' + y(p.y);
  }).join(' ');
  const peak = model.at(model.duration / 2);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let start: number | undefined;
    function animate(now: number) {
      start ??= now - playbackOffset.current * 1000;
      const elapsed = Math.min((now - start) / 1000, model.duration);
      setTime(elapsed);
      if (elapsed < model.duration) frame = requestAnimationFrame(animate);
      else setPlaying(false);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing, model.duration]);

  function reset() { setPlaying(false); setTime(0); }
  const fallback = <p className="scene-state" role="status">Thiết bị chưa mở được 3D. Bạn vẫn có thể quan sát quỹ đạo 2D ở trên.</p>;

  return <section className="lab" aria-label="Mô phỏng ném xiên">
    <div className="lab-main">
      <div className="plot plot-physics">
        <svg viewBox="0 0 560 280" role="img" aria-label="Quỹ đạo ném xiên với vị trí vật và các thành phần vận tốc">
          <defs>
            <pattern id="physics-plot-grid" x="0" y="10" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M28 0H0v28" fill="none" stroke="#ece2cf"/>
            </pattern>
            <clipPath id="trajectory-clip"><rect x="43" y="13" width="500" height="243"/></clipPath>
            <marker id="velocity-x" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 8 4 0 8z" fill="#285ca0"/></marker>
            <marker id="velocity-y" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 8 4 0 8z" fill="#187950"/></marker>
          </defs>
          <rect width="560" height="280" fill="url(#physics-plot-grid)"/>
          <path d="M18 234h524M43 249V19" stroke="#9b8263"/>
          <text x="538" y="268" textAnchor="end">x (m)</text><text x="56" y="28">y (m)</text>
          {[25, 50, 75, 100, 125].map((tick) => <text className="tick" key={tick} x={x(tick / zoom)} y="258" textAnchor="middle">{tick / zoom}</text>)}
          {[20, 40, 60].map((tick) => <text className="tick" key={tick} x="35" y={y(tick / zoom) + 5} textAnchor="end">{tick / zoom}</text>)}
          <g clipPath="url(#trajectory-clip)"><polyline points={points} fill="none" stroke="#aa541c" strokeWidth="3" strokeDasharray="6 5" vectorEffect="non-scaling-stroke"/>
          <circle cx={x(peak.x)} cy={y(peak.y)} r="4.5" fill="#aa541c" opacity=".55"/>
          <line x1={x(body.x)} y1={y(body.y)} x2={Math.min(541, x(body.x) + 12 + body.vx * 2)} y2={y(body.y)}
            stroke="#285ca0" strokeWidth="2" markerEnd="url(#velocity-x)"/>
          {Math.abs(body.vy) > .05 && <line x1={x(body.x)} y1={y(body.y)} x2={x(body.x)} y2={Math.max(9, Math.min(273, y(body.y) - body.vy * 2.3))}
            stroke="#187950" strokeWidth="2" markerEnd="url(#velocity-y)"/>}
          <circle cx={x(body.x)} cy={y(body.y)} r="8" fill="#874010" stroke="#fff" strokeWidth="2"/></g>
        </svg>
      </div>
      <ul className="legend"><li><i className="copper"/>Quỹ đạo</li><li><i className="blue"/>Vận tốc ngang</li><li><i className="green"/>Vận tốc đứng</li></ul>
      <div className="sim-buttons">
        <button type="button" className="btn btn-dark" onClick={() => {
          if (playing) setPlaying(false);
          else {
            playbackOffset.current = time >= model.duration ? 0 : time;
            setTime(playbackOffset.current);
            setPlaying(true);
          }
        }}>{playing ? 'Tạm dừng' : time > 0 && time < model.duration ? 'Tiếp tục' : 'Chạy mô phỏng'}</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setPlaying(false); setTime(model.duration / 2); }}>Đến đỉnh</button>
        <button type="button" className="btn btn-ghost" aria-expanded={show3d} onClick={() => {
          if (!show3d && webgl === null) setWebgl(canRender3d());
          setShow3d(!show3d);
        }}>{show3d ? 'Đóng 3D' : 'Mở góc nhìn 3D'}</button>
      </div>
      {show3d && (webgl ? <><p className="lab-tip scene-tip">Kéo trên mô hình để xoay góc nhìn.</p><div className="scene"><SceneBoundary fallback={fallback}>
        <Scene angle={angle} speed={speed} time={time} fallback={fallback}/>
      </SceneBoundary></div></> : <div className="status">{fallback}</div>)}
    </div>
    <div className="lab-controls">
      <h2>Thử thay đổi</h2>
      <label className="range-label"><span>Góc ném <output>{angle}°</output></span>
        <input type="range" min="10" max="80" value={angle} onChange={(event) => { setAngle(event.target.valueAsNumber); reset(); }}/></label>
      <label className="range-label"><span>Tốc độ ban đầu <output>{speed} m/s</output></span>
        <input type="range" min="5" max="35" value={speed} onChange={(event) => { setSpeed(event.target.valueAsNumber); reset(); }}/></label>
      <label className="zoom-label">Thu phóng đồ thị <select value={zoom} onChange={(event) => setZoom(Number(event.target.value))}>
        <option value="1">1×</option><option value="5">5×</option><option value="25">25×</option>
      </select></label>
      <dl className="stats"><div><dt>Độ cao cực đại</dt><dd>{model.height.toFixed(2)} m</dd></div>
        <div><dt>Tầm xa</dt><dd>{model.range.toFixed(2)} m</dd></div>
        <div><dt>Vận tốc đứng</dt><dd>{(Math.abs(body.vy) < .005 ? 0 : body.vy).toFixed(2)} m/s</dd></div></dl>
      <p className="lab-tip">Bỏ qua lực cản. g = {gravity.toFixed(2)} m/s².</p>
    </div>
  </section>;
}
