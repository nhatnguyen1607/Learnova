'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

const Showcase = dynamic(() => import('./landing-showcase').then((module) => module.LandingShowcase), {
  loading: () => <p role="status">Đang tải mô phỏng…</p>,
});

export function LandingDemo() {
  const [open, setOpen] = useState(false);
  return <details className="ecosystem-demo" onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary>Thử một mô phỏng</summary>
    <div>{open && <Showcase/>}</div>
  </details>;
}
