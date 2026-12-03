'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { WorkspaceIcon } from './visuals';

const Showcase = dynamic(() => import('./landing-showcase').then(module => module.LandingShowcase), {
  loading: () => <p role="status">Đang tải mô phỏng…</p>,
});

export function LandingDemo() {
  const [open, setOpen] = useState(false);
  return <details className="ecosystem-demo" data-reveal-item onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>
      <svg className="demo-preview" viewBox="0 0 220 94" aria-hidden="true">
        <path className="demo-grid" d="M25 18h174M25 44h174M25 70h174M39 13v63M81 13v63M123 13v63M165 13v63"/>
        <path className="demo-axis" d="M25 71h174M39 76V13"/>
        <path className="demo-curve" d="M40 62Q109 87 186 16"/>
        <path className="demo-tangent" d="M96 76.4l92-55"/>
        <circle className="demo-point" cx="143.5" cy="48.2" r="5"/>
      </svg>
      <span className="demo-copy"><strong>Thử một mô phỏng</strong>
        <small>Đổi độ dốc tiếp tuyến hoặc thử các góc ném khác nhau.</small>
      </span>
      <span className="demo-toggle">{open ? 'Thu gọn' : 'Mở mô phỏng'}<WorkspaceIcon name="chevron"/></span>
    </summary>
    <div className="demo-content">{open && <Showcase/>}</div>
  </details>;
}