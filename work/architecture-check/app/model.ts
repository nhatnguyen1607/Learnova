export const gravity = 9.81;
export function projectile(angle: number, time: number) {
  const radians = angle * Math.PI / 180;
  const vx = 20 * Math.cos(radians);
  const vy0 = 20 * Math.sin(radians);
  return { x: vx * time, y: vy0 * time - gravity * time ** 2 / 2,
    vx, vy: vy0 - gravity * time };
}