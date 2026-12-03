"use client";
import { useState } from "react";
export default function Lesson() {
  const [dx, setDx] = useState(1);
  return <main><h1>Đạo hàm</h1>
    <label>Δx <input type="range" min=".05" max="1.5" step=".05" value={dx}
      onChange={(event) => setDx(event.target.valueAsNumber)} /></label>
    <p>Độ dốc cát tuyến <output>{(2 + dx).toFixed(2)}</output> · Độ dốc tiếp tuyến 2.00</p>
    <svg width="320" height="220" viewBox="0 0 320 220" role="img" aria-label="Đồ thị y bằng x bình phương">
      <path d="M 20 210 Q 170 210 320 3" fill="none" stroke="slateblue" />
      <line x1="120" y1="187" x2={120 + dx * 100} y2={210 - (1 + dx) ** 2 * 23} stroke="crimson" />
      <line x1="70" y1="210" x2="270" y2="118" stroke="seagreen" />
    </svg>
  </main>;
}