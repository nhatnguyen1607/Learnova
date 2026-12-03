'use client';

import { useEffect, useMemo, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { CatmullRomCurve3, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { launch } from '@/lib/physics';

function CameraControls() {
  const { camera, gl, invalidate } = useThree();
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.target.set(0, 0.7, 0);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.maxPolarAngle = Math.PI / 2;
    controls.update();
    controls.addEventListener('change', () => invalidate());
    invalidate();
    return () => controls.dispose();
  }, [camera, gl, invalidate]);
  return null;
}

export default function ProjectileScene({ angle, speed, time, fallback }: {
  angle: number; speed: number; time: number; fallback: ReactNode;
}) {
  const trajectory = useMemo(() => {
    const model = launch(angle, speed);
    const scale = 0.07;
    const points = Array.from({ length: 33 }, (_, i) => {
      const p = model.at(model.duration * i / 32);
      return new Vector3(p.x * scale - 4, p.y * scale, 0);
    });
    return { model, scale, curve: new CatmullRomCurve3(points) };
  }, [angle, speed]);
  const body = trajectory.model.at(time);
  return <Canvas fallback={fallback} frameloop="demand" dpr={[1, 1.4]} camera={{ position: [4, 5, 12], fov: 45 }}>
    <CameraControls/>
    <color attach="background" args={['#faf4e6']}/>
    <gridHelper args={[14, 14, '#c5ac80', '#eadfca']}/>
    <mesh key={angle + '-' + speed}>
      <tubeGeometry args={[trajectory.curve, 48, .035, 6, false]}/>
      <meshBasicMaterial color="#b35a19"/>
    </mesh>
    <mesh position={[body.x * trajectory.scale - 4, body.y * trajectory.scale, 0]}>
      <sphereGeometry args={[.15, 16, 12]}/><meshBasicMaterial color="#653315"/>
    </mesh>
  </Canvas>;
}

