"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { gravity, projectile } from "../model";
const Scene = dynamic(() => import("./scene"), { ssr: false });
export default function Lesson() {
  const [angle, setAngle] = useState(45);
  const peak = projectile(angle, projectile(angle, 0).vy / gravity);
  return <main><h1>Ném xiên</h1>
    <label>Góc ném <input type="range" min="15" max="75" value={angle}
      onChange={(event) => setAngle(event.target.valueAsNumber)} /></label>
    <p>Độ cao cực đại <output>{peak.y.toFixed(2)} m</output></p>
    <div style={{ width: "min(95vw, 640px)", height: 360 }}><Scene angle={angle} /></div>
  </main>;
}