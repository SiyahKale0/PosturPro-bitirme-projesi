export function wrap180(deg: number): number {
  let x = ((deg + 180) % 360 + 360) % 360 - 180;
  if (x === -180) x = 180;
  return x;
}

export function clamp(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function deadzone(x: number, threshold: number): number {
  return Math.abs(x) < threshold ? 0 : x;
}

export function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function magnitude(pitch: number, roll: number): number {
  return Math.sqrt(pitch * pitch + roll * roll);
}
