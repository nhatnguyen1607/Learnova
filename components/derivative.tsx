'use client';

import { useState } from 'react';

const px = (x: number) => 257 + 87 * x;
const py = (y: number) => 247 - 25 * y;
const curve = Array.from({ length: 121 }, (_, index) => {
  const x = -2.9 + index * 6 / 120;
  return px(x) + ',' + py(x ** 2);
}).join(' ');

export function Derivative() {
  const [point, setPoint] = useState(1);
  const [step, setStep] = useState(1);
  const b = point + step;
  const slope = 2 * point;
  const secant = slope + step;
  return <section className="lab" aria-label="Mô phỏng đạo hàm">
    <div className="lab-main">
      <div className="plot plot-math">
        <svg viewBox="0 0 560 288" role="img" aria-label="Đồ thị x bình phương với cát tuyến AB và tiếp tuyến tại A">
          <defs><pattern id="math-plot-grid" x="0" y="3" width="29" height="25" patternUnits="userSpaceOnUse">
            <path d="M29 0H0v25" fill="none" stroke="#e3dceb"/>
          </pattern></defs>
          <rect width="560" height="288" fill="url(#math-plot-grid)"/>
          <path d="M7 247h544M257 281V9" stroke="#928599" strokeWidth="1.15"/>
          <text x="539" y="237">x</text><text x="268" y="24">y</text>
          {[-2, -1, 0, 1, 2, 3].map((x) => <text className="tick" textAnchor="middle" key={x} x={px(x)} y="269">{x}</text>)}
          <polyline points={curve} fill="none" stroke="#5b3bb6" strokeWidth="3" vectorEffect="non-scaling-stroke"/>
          <line x1={px(-4)} y1={py(point ** 2 + slope * (-4 - point))}
            x2={px(4)} y2={py(point ** 2 + slope * (4 - point))} stroke="#187950" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
          <line x1={px(-4)} y1={py(point ** 2 + secant * (-4 - point))}
            x2={px(4)} y2={py(point ** 2 + secant * (4 - point))} stroke="#ad4c25" strokeWidth="2" strokeDasharray="6 5" vectorEffect="non-scaling-stroke"/>
          <circle cx={px(point)} cy={py(point ** 2)} r="6" fill="#187950" stroke="white" strokeWidth="2"/>
          <circle cx={px(b)} cy={py(b ** 2)} r="6" fill="#ad4c25" stroke="white" strokeWidth="2"/>
          <text x={px(point) - 20} y={py(point ** 2) - 10}>A</text>
          <text x={px(b) + 10} y={py(b ** 2) - 10}>B</text>
        </svg>
      </div>
      <ul className="legend"><li><i className="purple"/>f(x) = x²</li><li><i className="copper"/>Cát tuyến AB</li><li><i className="green"/>Tiếp tuyến tại A</li></ul>
    </div>
    <div className="lab-controls">
      <h2>Thử thay đổi</h2>
      <label className="range-label"><span>Vị trí A <output>{point.toFixed(1)}</output></span>
        <input type="range" min="-2" max="2" step=".1" value={point} onChange={(event) => setPoint(event.target.valueAsNumber)}/></label>
      <label className="range-label"><span>Khoảng cách Δx <output>{step.toFixed(2)}</output></span>
        <input type="range" min=".05" max="1" step=".05" value={step} onChange={(event) => setStep(event.target.valueAsNumber)}/></label>
      <dl className="stats"><div><dt>Độ dốc cát tuyến</dt><dd>{secant.toFixed(2)}</dd></div>
        <div><dt>Độ dốc tiếp tuyến</dt><dd>{slope.toFixed(2)}</dd></div></dl>
      <p className="lab-tip">Giảm Δx và quan sát hai độ dốc.</p>
    </div>
  </section>;
}
