export function NoiseTexture() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[100] opacity-[0.03] mix-blend-overlay">
      <svg width="100%" height="100%">
        <title>Background texture</title>
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
    </div>
  );
}
