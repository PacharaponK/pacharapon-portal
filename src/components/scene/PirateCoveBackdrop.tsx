/**
 * Flat, low-poly illustrated seascape for the "Pirate Cove" preset.
 *
 * Drawn to match the faceted, flat-shaded look of the pirate-farm GLB instead of
 * a soft photographic blur: a smooth sky, a crisp sun disc with flat
 * halo rings, faceted clouds, distant island silhouettes and dashed wave marks.
 *
 * Palette is a warm late-afternoon light (dusty blue → lavender → peach sky,
 * teal-green sea, mauve distant islands) so the scene isn't a wall of blue and
 * the warm terracotta/green island still reads clearly against it.
 *
 * Pure SVG with no filters/blend modes, so it rasterizes once and only cheap
 * compositor transforms animate (clouds drift, waves shimmer).
 */

const VIEWBOX = '0 0 1600 900';
const HORIZON = 640;

type Point = readonly [number, number];

/**
 * Smooth sky, top → horizon (offsets are fractions of the full 900 height). The
 * flat-shaded clouds, sun and islands carry the low-poly style; a stepped sky
 * read as scanlines/flag stripes.
 */
const SKY_KEYS: ReadonlyArray<readonly [number, string]> = [
  [0, '#3f6fa3'],
  [0.24, '#6584b4'],
  [0.42, '#9a9fc1'],
  [0.55, '#c6b0ba'],
  [0.64, '#e7bfab'],
  [0.711, '#f7d8b0'],
];

const SEA_BANDS: ReadonlyArray<readonly [number, number, string]> = [
  [HORIZON, 666, '#73aaa9'],
  [666, 706, '#559b9f'],
  [706, 760, '#3f8792'],
  [760, 830, '#2f7383'],
  [830, 900, '#225f72'],
];

const SUN = { x: 1230, y: 410 };

/** Deterministic PRNG so the wave pattern is stable between renders. */
function createRng(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

interface WaveDash {
  x: number;
  y: number;
  w: number;
  o: number;
}

function buildWaves(): { waves: WaveDash[]; glints: WaveDash[] } {
  const rand = createRng(7);
  const waves: WaveDash[] = [];
  // Rows get sparser, longer and brighter towards the viewer (perspective).
  for (let y = HORIZON + 14; y < 900; y += 10 + (y - HORIZON) * 0.09) {
    const depth = (y - HORIZON) / (900 - HORIZON);
    const count = Math.round(16 - depth * 8);
    for (let i = 0; i < count; i++) {
      waves.push({
        x: rand() * 1600,
        y: y + (rand() - 0.5) * 4,
        w: 10 + depth * 46 + rand() * 18,
        o: 0.18 + depth * 0.28,
      });
    }
  }

  const glints: WaveDash[] = [];
  for (let y = HORIZON + 8; y < 900; y += 9 + (y - HORIZON) * 0.07) {
    const depth = (y - HORIZON) / (900 - HORIZON);
    glints.push({
      x: SUN.x + (rand() - 0.5) * (30 + depth * 120),
      y,
      w: 18 + depth * 70 + rand() * 20,
      o: 0.75 - depth * 0.45,
    });
  }
  return { waves, glints };
}

const { waves: WAVES, glints: GLINTS } = buildWaves();

const CLOUD_SHADES = ['#fffaf3', '#fff2e6', '#fffcf7'];
const CLOUD_LOWER_SHADES = ['#f2d2c3', '#e9c2b5', '#f5dacb'];

/**
 * Low-poly facets: each outline segment is split into an upper and lower row of
 * triangles down to the base line, shaded light-on-top / darker-below.
 */
function FacetedShape({
  outline,
  shades,
  lowerShades,
  base,
}: {
  outline: readonly Point[];
  shades: readonly string[];
  lowerShades?: readonly string[];
  base?: { depth: number; color: string };
}) {
  const first = outline[0];
  const last = outline[outline.length - 1];
  const baseY = first[1];
  const lower = lowerShades ?? shades;
  const mid = (p: Point): Point => [p[0], p[1] + (baseY - p[1]) * 0.55];
  const tris: { pts: Point[]; fill: string }[] = [];

  outline.slice(0, -1).forEach((p, i) => {
    const q = outline[i + 1];
    const mp = mid(p);
    const mq = mid(q);
    const bp: Point = [p[0], baseY];
    const bq: Point = [q[0], baseY];
    tris.push({ pts: [p, q, i % 2 ? mp : mq], fill: shades[i % shades.length] });
    tris.push({ pts: i % 2 ? [q, mq, mp] : [p, mp, mq], fill: shades[(i + 1) % shades.length] });
    tris.push({ pts: [mp, mq, i % 2 ? bp : bq], fill: lower[i % lower.length] });
    tris.push({ pts: i % 2 ? [mq, bq, bp] : [mp, bp, bq], fill: lower[(i + 1) % lower.length] });
  });

  return (
    <>
      {tris.map((t, i) => {
        const pts = t.pts.map((pt) => `${pt[0]},${pt[1]}`).join(' ');
        return (
          <polygon
            key={i}
            points={pts}
            fill={t.fill}
            stroke={t.fill}
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
        );
      })}
      {base && (
        <polygon
          points={`${first[0]},${first[1]} ${last[0]},${last[1]} ${last[0] - base.depth * 1.6},${
            last[1] + base.depth
          } ${first[0] + base.depth * 1.4},${first[1] + base.depth}`}
          fill={base.color}
        />
      )}
    </>
  );
}

const CLOUD_OUTLINE: readonly Point[] = [
  [0, 70],
  [22, 50],
  [50, 42],
  [70, 24],
  [102, 10],
  [134, 14],
  [158, 32],
  [190, 28],
  [220, 46],
  [240, 70],
];

function Cloud({ x, y, scale, opacity = 1 }: { x: number; y: number; scale: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <FacetedShape
        outline={CLOUD_OUTLINE}
        shades={CLOUD_SHADES}
        lowerShades={CLOUD_LOWER_SHADES}
        base={{ depth: 10, color: '#d4a59f' }}
      />
    </g>
  );
}

function DistantIsland({
  outline,
  shades,
}: {
  outline: readonly Point[];
  shades: readonly string[];
}) {
  return <FacetedShape outline={outline} shades={shades} lowerShades={shades.slice(1)} />;
}

const ISLAND_SHADES_FAR = ['#9b8eae', '#a79ab7', '#9083a5'];
const ISLAND_SHADES_NEAR = ['#7d7799', '#8781a2', '#736d90'];

export function PirateCoveBackdrop() {
  return (
    <>
      {/* Static base: sky bands, sun, distant islands, sea */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={VIEWBOX}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cove-sky" x1="0" y1="0" x2="0" y2={HORIZON} gradientUnits="userSpaceOnUse">
            {SKY_KEYS.map(([offset, color]) => (
              <stop key={offset} offset={offset / 0.711} stopColor={color} />
            ))}
          </linearGradient>
        </defs>

        <rect width="1600" height={HORIZON} fill="url(#cove-sky)" />

        {/* Sun: crisp disc with flat halo rings */}
        <circle cx={SUN.x} cy={SUN.y} r={150} fill="#ffe2b0" opacity={0.05} />
        <circle cx={SUN.x} cy={SUN.y} r={106} fill="#ffe2b0" opacity={0.12} />
        <circle cx={SUN.x} cy={SUN.y} r={72} fill="#ffe8bd" opacity={0.2} />
        <circle cx={SUN.x} cy={SUN.y} r={44} fill="#fff1cf" />

        {/* Distant low-poly islands sitting on the horizon */}
        <DistantIsland
          shades={ISLAND_SHADES_FAR}
          outline={[
            [60, HORIZON],
            [104, 612],
            [150, 600],
            [186, 572],
            [222, 590],
            [262, 584],
            [312, 616],
            [350, HORIZON],
          ]}
        />
        <DistantIsland
          shades={ISLAND_SHADES_NEAR}
          outline={[
            [250, HORIZON],
            [288, 622],
            [330, 614],
            [368, 626],
            [400, HORIZON],
          ]}
        />
        <DistantIsland
          shades={ISLAND_SHADES_FAR}
          outline={[
            [1250, HORIZON],
            [1292, 618],
            [1338, 596],
            [1372, 606],
            [1420, 588],
            [1468, 612],
            [1530, HORIZON],
          ]}
        />

        {/* Posterized sea bands */}
        {SEA_BANDS.map(([y0, y1, color]) => (
          <rect key={y0} x="0" y={y0} width="1600" height={y1 - y0} fill={color} />
        ))}
        <rect x="0" y={HORIZON - 1} width="1600" height="3" fill="#fbe2bf" opacity={0.8} />

        {/* Sun reflection streak */}
        <g stroke="#ffe0a3" strokeLinecap="round" strokeWidth={3}>
          {GLINTS.map((g, i) => (
            <line key={i} x1={g.x - g.w / 2} y1={g.y} x2={g.x + g.w / 2} y2={g.y} opacity={g.o} />
          ))}
        </g>
      </svg>

      {/* Wave marks – gentle horizontal shimmer */}
      <div className="animate-sea-shimmer absolute inset-0">
        <svg
          className="h-full w-full"
          viewBox={VIEWBOX}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g stroke="#e4efe6" strokeLinecap="round" strokeWidth={2.5}>
            {WAVES.map((w, i) => (
              <line key={i} x1={w.x} y1={w.y} x2={w.x + w.w} y2={w.y} opacity={w.o} />
            ))}
          </g>
        </svg>
      </div>

      {/* Far clouds – small, low, slow */}
      <div className="animate-clouds-slow absolute inset-0">
        <svg
          className="h-full w-full"
          viewBox={VIEWBOX}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <Cloud x={120} y={440} scale={0.7} opacity={0.85} />
          <Cloud x={560} y={500} scale={0.55} opacity={0.8} />
          <Cloud x={1330} y={460} scale={0.65} opacity={0.85} />
        </svg>
      </div>

      {/* Near clouds – larger, higher, a little faster */}
      <div className="animate-clouds-mid absolute inset-0">
        <svg
          className="h-full w-full"
          viewBox={VIEWBOX}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <Cloud x={180} y={170} scale={1.25} />
          <Cloud x={820} y={110} scale={0.9} opacity={0.95} />
          <Cloud x={1340} y={300} scale={1.05} />
        </svg>
      </div>
    </>
  );
}
