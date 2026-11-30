function distance(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

// Bound the work by subdividing each curve according to its control polygon length.
export function samplePath(curves) {
  let previous = curves[0][0];
  let length = 0;
  const samples = [{ y: previous[1], length }];

  for (const [a, b, c, d] of curves) {
    const estimate = distance(a, b) + distance(b, c) + distance(c, d);
    const steps = Math.min(64, Math.max(4, Math.ceil(estimate / 16)));
    for (let step = 1; step <= steps; step++) {
      const t = step / steps, u = 1 - t;
      const weights = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
      const point = [0, 1].map(axis => (
        a[axis] * weights[0] + b[axis] * weights[1] + c[axis] * weights[2] + d[axis] * weights[3]
      ));
      length += distance(previous, point);
      samples.push({ y: Math.max(samples.at(-1).y, point[1]), length });
      previous = point;
    }
  }

  return { samples, length };
}

export function progressAtY({ samples, length }, y) {
  if (y <= samples[0].y) return 0;
  if (y > samples.at(-1).y) return 1;

  let low = 1, high = samples.length - 1;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (samples[middle].y < y) low = middle + 1;
    else high = middle;
  }
  const a = samples[low - 1], b = samples[low];
  const fraction = (y - a.y) / (b.y - a.y);
  return (a.length + fraction * (b.length - a.length)) / length;
}
