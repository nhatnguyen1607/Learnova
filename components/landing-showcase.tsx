'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const Physics = dynamic(() => import('./projectile-preview').then((module) => module.ProjectilePreview), {
  loading: () => <p className="status" role="status">Đang tải mô phỏng…</p>,
});
const tabs = ['Toán', 'Vật lý'];

export function LandingShowcase() {
  const [selected, setSelected] = useState(0);
  const [a, setA] = useState(1);
  const px = 90 + a * 92;
  const py = 208 - a * a * 27;
  return <div className="showcase">
    <div className="showcase-tabs" role="tablist" aria-label="Môn học" onKeyDown={(event) => {
      const key = event.key;
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
      event.preventDefault();
      const next = key === 'Home' ? 0 : key === 'End' ? 1 : 1 - selected;
      setSelected(next);
      event.currentTarget.querySelectorAll('button')[next]?.focus();
    }}>
      {tabs.map((label, i) => <button key={label} type="button" id={'lab-tab-' + i} role="tab" aria-selected={selected === i}
        aria-controls={'lab-panel-' + i} tabIndex={selected === i ? 0 : -1} onClick={() => setSelected(i)}>{label}</button>)}
    </div>
    <div id="lab-panel-0" role="tabpanel" aria-labelledby="lab-tab-0" hidden={selected !== 0}>
      <div className="showcase-math">
        <div><h3>Đạo hàm và tiếp tuyến</h3><p>Trượt điểm A để xem độ dốc thay đổi dọc theo đường cong.</p>
          <p className="showcase-equation">f′(x) = 2x</p>
          <label className="range-label"><span>Vị trí A <output>{a.toFixed(1)}</output></span>
            <input type="range" min="-0.5" max="2" step="0.1" value={a} onChange={(e) => setA(e.target.valueAsNumber)}/>
          </label>
          <p>Độ dốc tại A <strong>{(2 * a).toFixed(1)}</strong></p>
          <Link className="btn btn-dark" href="/bai-hoc/dao-ham" prefetch={false}>Mở bài Đạo hàm</Link>
        </div>
        <svg viewBox="0 0 370 240" role="img" aria-label="Đồ thị hàm bình phương và tiếp tuyến tại A">
          <path d="M20 208h326M90 220V26" fill="none" stroke="#9b88b6"/>
          <polyline points={Array.from({length:56},(_,i)=>{const x=-.7+i*3.1/55;return (90+x*92)+','+(208-x*x*27);}).join(' ')} fill="none" stroke="#6846a4" strokeWidth="3"/>
          <line x1={px-63} y1={py+2*a*27*63/92} x2={px+63} y2={py-2*a*27*63/92} stroke="#268165" strokeWidth="2.5"/>
          <circle cx={px} cy={py} r="6" fill="#268165" stroke="white" strokeWidth="2"/><text x={px+10} y={py-10} fill="#55368c" fontSize="15">A</text>
        </svg>
      </div>
    </div>
    <div id="lab-panel-1" role="tabpanel" aria-labelledby="lab-tab-1" hidden={selected !== 1}>
      {selected === 1 && <div className="showcase-physics"><p>y(t) = v₀ sin(θ)t − ½gt²</p><Physics id="showcase-preview-title" enable3d/></div>}
    </div>
  </div>;
}
