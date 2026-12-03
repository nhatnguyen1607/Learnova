export const gravity = 9.81;

export function launch(angle: number, speed: number) {
  const radians = angle * Math.PI / 180;
  const vx = speed * Math.cos(radians);
  const vy0 = speed * Math.sin(radians);
  const duration = 2 * vy0 / gravity;
  const height = vy0 ** 2 / (2 * gravity);
  const range = vx * duration;
  function at(t: number) {
    return { x: vx * t, y: Math.max(0, vy0 * t - gravity * t ** 2 / 2), vx, vy: vy0 - gravity * t };
  }
  return { vx, duration, height, range, at };
}
