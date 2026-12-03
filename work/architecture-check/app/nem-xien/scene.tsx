"use client";
import { Canvas } from "@react-three/fiber";
import { gravity, projectile } from "../model";
export default function Scene({ angle }: { angle: number }) {
  const duration = 2 * projectile(angle, 0).vy / gravity;
  return <Canvas frameloop="demand" camera={{ position: [5, 4, 14] }} dpr={[1, 1.5]}>
    <gridHelper args={[12, 12]} />
    {Array.from({ length: 31 }, (_, index) => {
      const point = projectile(angle, duration * index / 30);
      return <mesh key={index} position={[point.x / 5 - 4, point.y / 5, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} /><meshBasicMaterial color="slateblue" />
      </mesh>;
    })}
  </Canvas>;
}