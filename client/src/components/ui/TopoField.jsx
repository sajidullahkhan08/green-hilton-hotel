const RING_COUNT = 17;

const buildRing = (index, seed) => {
  const base = 34 + index * 34;
  const cx = 615 + Math.sin(index * 0.62 + seed) * 34;
  const cy = 400 + Math.cos(index * 0.48 + seed) * 30;
  const points = [];

  for (let step = 0; step <= 84; step += 1) {
    const angle = (step / 84) * Math.PI * 2;
    const wobble =
      1 +
      0.075 * Math.sin(3 * angle + seed * 1.3) +
      0.045 * Math.sin(7 * angle + seed * 2.1) +
      0.018 * Math.sin(11 * angle + index * 0.4);
    const radius = base * wobble;
    const x = cx + Math.cos(angle) * radius * 1.55;
    const y = cy + Math.sin(angle) * radius * 0.92;
    points.push(`${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  return `${points.join(' ')} Z`;
};

const RINGS = Array.from({ length: RING_COUNT }, (_, index) => ({
  path: buildRing(index, 1.8),
  index,
}));

export default function TopoField({ className = '', rings = RING_COUNT, seedShift = 0 }) {
  const visible = seedShift
    ? RINGS.slice(0, rings).map((ring) => ({ ...ring, path: buildRing(ring.index, 1.8 + seedShift) }))
    : RINGS.slice(0, rings);

  return (
    <svg
      className={`topo ${className}`.trim()}
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {visible.map((ring) => (
        <path
          key={ring.index}
          d={ring.path}
          opacity={ring.index % 5 === 0 ? 0.95 : 0.55}
          strokeWidth={ring.index % 5 === 0 ? 1.2 : 0.8}
        />
      ))}
    </svg>
  );
}
