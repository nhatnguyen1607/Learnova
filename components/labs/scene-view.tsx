'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useState, type ReactNode } from 'react';
import { canRender3d } from '@/lib/webgl';
import type { Model } from './science-scene';

const Scene = dynamic(() => import('./science-scene'), { ssr: false, loading: () => <div className="scene-placeholder" role="status">Đang tải mô hình 3D…</div> });

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function SceneView({ model, diagram, default3D = false, sceneLabel }: {
  model: Model; diagram: ReactNode; default3D?: boolean; sceneLabel?: string;
}) {
  const [enabled,setEnabled] = useState(false);
  const [webgl,setWebgl] = useState<boolean | null>(null);
  useEffect(() => {
    if (default3D) { setWebgl(canRender3d()); setEnabled(true); }
  }, [default3D]);
  function toggleScene() {
    if (!enabled && webgl === null) setWebgl(canRender3d());
    setEnabled(!enabled);
  }
  const fallback = <div className="scene-fallback" role="status">{diagram}<p>Trình duyệt đang dùng hình minh họa 2D.</p></div>;
  return <div>
    {enabled ? webgl ? <div className="lab-scene" role={sceneLabel ? 'region' : undefined} aria-label={sceneLabel}>
      <SceneBoundary fallback={fallback}><Scene model={model} fallback={fallback}/></SceneBoundary>
    </div> : fallback : diagram}
    <button type="button" className="btn btn-ghost mt-3" aria-pressed={enabled} onClick={toggleScene}>{enabled ? 'Về hình 2D' : 'Mở mô hình 3D'}</button>
  </div>;
}
