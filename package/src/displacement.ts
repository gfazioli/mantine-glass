// A fraction from 0 to 1; anything else, NaN included, is 0.
export const unit = (value: number) =>
  Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

// The bend profile, from 0 at the inner edge of the bezel to its full value at the rim (t = 1).
const profile = (t: number) => 0.75 * (1 - Math.sqrt(1 - 0.985 * t * t)) + 0.25 * t * t;

/** The share of feDisplacementMap's `scale` that the rim of the map moves a pixel by. */
export const RIM_SHIFT = profile(1) / 2;

// The red and green channels encode the inward normal of a rounded rectangle.
// Work in CSS pixels even when the texture is downsampled for a large surface.
export function drawDisplacement(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  width: number,
  height: number,
  radius: number,
  bezel: number
) {
  const hx = width / 2;
  const hy = height / 2;
  const r = Math.max(0, Math.min(radius, hx, hy));
  const edge = Math.min(bezel, hx, hy);
  let index = 0;
  for (let j = 0; j < h; j += 1) {
    const y = ((j + 0.5) * height) / h - hy;
    const qy = Math.abs(y) - hy + r;
    for (let i = 0; i < w; i += 1) {
      const x = ((i + 0.5) * width) / w - hx;
      const qx = Math.abs(x) - hx + r;
      const corner = qx > 0 && qy > 0;
      const length = corner ? Math.sqrt(qx * qx + qy * qy) : Math.max(qx, qy);
      const distance = r - length;
      let dx = 0;
      let dy = 0;
      if (distance >= 0 && distance < edge) {
        const t = 1 - distance / edge;
        const bend = 127.5 * profile(t);
        dx = Math.sign(x) * bend * (corner ? qx / length : Number(qx > qy));
        dy = Math.sign(y) * bend * (corner ? qy / length : Number(qy >= qx));
      }
      data[index++] = 127.5 - dx;
      data[index++] = 127.5 - dy;
      data[index++] = 128;
      data[index++] = 255;
    }
  }
}

// A small LRU lets identical controls share one PNG without retaining every resize.
const cache = new Map<string, string>();
export function displacementMap(width: number, height: number, radius: number, bezel: number) {
  const key = [width, height, radius, bezel].join(':');
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const ratio = Math.min(1, 2048 / Math.max(width, height), Math.sqrt(524288 / (width * height)));
  const canvas = document.createElement('canvas');
  const w = Math.max(1, Math.round(width * ratio));
  const h = Math.max(1, Math.round(height * ratio));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(w, h);
  drawDisplacement(image.data, w, h, width, height, radius, bezel);
  ctx.putImageData(image, 0, 0);
  const url = canvas.toDataURL('image/png');
  if (!url.startsWith('data:image/png')) return null;
  if (cache.size >= 12) cache.delete(cache.keys().next().value!);
  cache.set(key, url);
  return url;
}
