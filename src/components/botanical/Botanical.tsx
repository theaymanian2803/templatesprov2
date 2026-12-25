import { useId, type CSSProperties } from 'react'

/**
 * Botanical corner artwork.
 *
 * Lush SVG plants anchored to a corner of a `relative` section: big split
 * leaves, palm fans, feathery ferns and lime-tipped sprigs. Flat vector shapes
 * with soft gradients keep the illustrations crisp at any size while matching
 * the lime + deep-forest palette. Every piece is decorative, so it is hidden
 * from assistive tech and never intercepts clicks.
 */

type Point = readonly [number, number]

export type BotanicalPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
export type BotanicalArt = 'cluster' | 'vine' | 'sprig'

const LEAF_PATHS = {
  pointed: 'M0 0 C-27 -30 -33 -78 0 -124 C33 -78 27 -30 0 0 Z',
  broad:
    'M0 0 C-9 -6 -19 -10 -28 -13 C-45 -29 -55 -45 -63 -59 C-49 -59 -39 -59 -30 -63 C-52 -76 -67 -98 -67 -120 C-55 -116 -45 -116 -36 -120 C-45 -136 -45 -154 -33 -170 C-26 -162 -20 -158 -14 -158 C-14 -174 -8 -190 0 -198 C8 -190 14 -174 14 -158 C20 -158 26 -162 33 -170 C45 -154 45 -136 36 -120 C45 -116 55 -116 67 -120 C67 -98 52 -76 30 -63 C39 -59 49 -59 63 -59 C55 -45 45 -29 28 -13 C19 -10 9 -6 0 0 Z',
  round: 'M0 0 C-28 -10 -42 -36 -31 -58 C-20 -80 20 -80 31 -58 C42 -36 28 -10 0 0 Z',
  long: 'M0 0 C-18 -52 -16 -122 8 -182 C22 -122 18 -52 0 0 Z',
} as const

const LEAF_VEINS = {
  pointed:
    'M0 -8 L0 -112 M0 -30 L-16 -48 M0 -48 L-21 -68 M0 -68 L-15 -86 M0 -30 L16 -48 M0 -48 L21 -68 M0 -68 L15 -86',
  broad:
    'M0 -12 L0 -186 M0 -46 L-34 -64 M0 -46 L34 -64 M0 -84 L-48 -102 M0 -84 L48 -102 M0 -122 L-46 -136 M0 -122 L46 -136',
  round: 'M0 -6 L0 -62 M0 -22 L-16 -36 M0 -22 L16 -36 M0 -40 L-12 -52 M0 -40 L12 -52',
  long: 'M0 -8 L6 -168',
} as const

type LeafKind = keyof typeof LEAF_PATHS

function Leaf({
  kind,
  x,
  y,
  rot,
  scale = 1,
  fill,
  vein,
  veinOpacity = 0.3,
}: {
  kind: LeafKind
  x: number
  y: number
  rot: number
  scale?: number
  fill: string
  vein: string
  veinOpacity?: number
}) {
  // Round transform values so SSR (Node) and the browser emit identical
  // strings. Math.atan2 can differ in the last float digit between engines,
  // which React reports as a long hydration-mismatch warning in dev.
  const tx = Number(x.toFixed(2))
  const ty = Number(y.toFixed(2))
  const tr = Number(rot.toFixed(2))
  const ts = Number(scale.toFixed(3))
  return (
    <g transform={`translate(${tx} ${ty}) rotate(${tr}) scale(${ts})`}>
      <path d={LEAF_PATHS[kind]} fill={fill} />
      <path
        d={LEAF_VEINS[kind]}
        fill="none"
        stroke={vein}
        strokeOpacity={veinOpacity}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

function quadPoint(from: Point, control: Point, to: Point, t: number): Point {
  const u = 1 - t
  return [
    u * u * from[0] + 2 * u * t * control[0] + t * t * to[0],
    u * u * from[1] + 2 * u * t * control[1] + t * t * to[1],
  ]
}

function quadAngle(from: Point, control: Point, to: Point, t: number): number {
  const u = 1 - t
  const dx = 2 * u * (control[0] - from[0]) + 2 * t * (to[0] - control[0])
  const dy = 2 * u * (control[1] - from[1]) + 2 * t * (to[1] - control[1])
  return (Math.atan2(dy, dx) * 180) / Math.PI
}

/** A curved stem with alternating leaves growing along it. */
function LeafyStem({
  from,
  control,
  to,
  count,
  kind,
  fills,
  vein,
  stroke,
  strokeWidth = 4,
  scaleFrom = 0.5,
  scaleTo = 0.95,
  spread = 50,
  start = 0.14,
  end = 0.94,
  veinOpacity = 0.3,
}: {
  from: Point
  control: Point
  to: Point
  count: number
  kind: LeafKind
  fills: string[]
  vein: string
  stroke: string
  strokeWidth?: number
  scaleFrom?: number
  scaleTo?: number
  spread?: number
  start?: number
  end?: number
  veinOpacity?: number
}) {
  const leaves = Array.from({ length: count }, (_, i) => {
    const t = start + (end - start) * (count === 1 ? 0.5 : i / (count - 1))
    const [x, y] = quadPoint(from, control, to, t)
    const tangent = quadAngle(from, control, to, t)
    const side = i % 2 === 0 ? -1 : 1
    const scale = scaleFrom + (scaleTo - scaleFrom) * t
    return (
      <Leaf
        key={i}
        kind={kind}
        x={x}
        y={y}
        rot={tangent + 90 + side * spread}
        scale={scale}
        fill={fills[i % fills.length]}
        vein={vein}
        veinOpacity={veinOpacity}
      />
    )
  })

  return (
    <g>
      <path
        d={`M${from[0]} ${from[1]} Q${control[0]} ${control[1]} ${to[0]} ${to[1]}`}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {leaves}
    </g>
  )
}

type Palette = {
  deep: string
  mid: string
  light: string
  lime: string
  stem: string
}

function BotanicalDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-deep`} x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="#0C2B18" />
        <stop offset="1" stopColor="#2A6533" />
      </linearGradient>
      <linearGradient id={`${uid}-mid`} x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="#164426" />
        <stop offset="1" stopColor="#4C9040" />
      </linearGradient>
      <linearGradient id={`${uid}-light`} x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="#2F7436" />
        <stop offset="1" stopColor="#9ACB4C" />
      </linearGradient>
      <linearGradient id={`${uid}-lime`} x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="#9DC112" />
        <stop offset="0.55" stopColor="#D1FE17" />
        <stop offset="1" stopColor="#EAFF92" />
      </linearGradient>
      <linearGradient id={`${uid}-stem`} x1="0" y1="1" x2="0" y2="0">
        <stop stopColor="#1B4426" />
        <stop offset="1" stopColor="#3F7D3C" />
      </linearGradient>
    </defs>
  )
}

function palette(uid: string): Palette {
  return {
    deep: `url(#${uid}-deep)`,
    mid: `url(#${uid}-mid)`,
    light: `url(#${uid}-light)`,
    lime: `url(#${uid}-lime)`,
    stem: `url(#${uid}-stem)`,
  }
}

/** Lush fan anchored at the bottom-left of a 460x490 box. */
function ClusterArt({ uid }: { uid: string }) {
  const c = palette(uid)
  return (
    <svg viewBox="0 0 460 490" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <BotanicalDefs uid={uid} />

      {/* Back layer — long leaves radiating from the corner */}
      <Leaf kind="long" x={14} y={486} rot={14} scale={1.55} fill={c.deep} vein="#DBF3A8" veinOpacity={0.18} />
      <Leaf kind="long" x={14} y={486} rot={46} scale={1.45} fill={c.mid} vein="#DBF3A8" veinOpacity={0.22} />
      <Leaf kind="long" x={14} y={486} rot={74} scale={1.3} fill={c.deep} vein="#DBF3A8" veinOpacity={0.18} />

      {/* Rounded eucalyptus stems behind the main leaves */}
      <LeafyStem
        from={[20, 478]}
        control={[10, 260]}
        to={[146, 150]}
        count={8}
        kind="round"
        scaleFrom={0.55}
        scaleTo={1.05}
        spread={55}
        end={0.93}
        fills={[c.deep, c.mid]}
        vein="#E6FFA9"
        veinOpacity={0.2}
        stroke={c.stem}
        strokeWidth={5}
      />
      <LeafyStem
        from={[36, 478]}
        control={[150, 340]}
        to={[292, 300]}
        count={7}
        kind="round"
        scaleFrom={0.55}
        scaleTo={1}
        spread={52}
        fills={[c.mid, c.light]}
        vein="#E6FFA9"
        veinOpacity={0.25}
        stroke={c.stem}
        strokeWidth={4.5}
      />

      {/* Tall main stem with the big split leaf */}
      <path d="M18 488 C0 372 26 258 104 168" stroke={c.stem} strokeWidth={8} strokeLinecap="round" />
      <Leaf kind="broad" x={104} y={168} rot={38} scale={1.42} fill={c.mid} vein="#EDFFC2" veinOpacity={0.38} />
      <Leaf kind="pointed" x={46} y={318} rot={-34} scale={1.32} fill={c.deep} vein="#DBF3A8" veinOpacity={0.28} />
      <Leaf kind="pointed" x={92} y={248} rot={8} scale={1.2} fill={c.light} vein="#F2FFD4" veinOpacity={0.38} />

      {/* Palm fan */}
      <Leaf kind="long" x={62} y={392} rot={-18} scale={1.15} fill={c.light} vein="#F2FFD4" veinOpacity={0.3} />
      <Leaf kind="long" x={62} y={392} rot={2} scale={1.35} fill={c.mid} vein="#F2FFD4" veinOpacity={0.28} />
      <Leaf kind="long" x={62} y={392} rot={22} scale={1.45} fill={c.lime} vein="#17331A" veinOpacity={0.35} />
      <Leaf kind="long" x={62} y={392} rot={44} scale={1.35} fill={c.light} vein="#F2FFD4" veinOpacity={0.32} />
      <Leaf kind="long" x={62} y={392} rot={66} scale={1.2} fill={c.deep} vein="#DBF3A8" veinOpacity={0.25} />
      <Leaf kind="long" x={62} y={392} rot={86} scale={1.05} fill={c.mid} vein="#DBF3A8" veinOpacity={0.22} />

      {/* Feathery ferns */}
      <LeafyStem
        from={[30, 486]}
        control={[70, 366]}
        to={[220, 244]}
        count={11}
        kind="pointed"
        scaleFrom={0.2}
        scaleTo={0.56}
        spread={44}
        start={0.18}
        fills={[c.mid, c.light, c.mid]}
        vein="#EDFFC2"
        veinOpacity={0.25}
        stroke={c.stem}
        strokeWidth={3.5}
      />
      <LeafyStem
        from={[8, 486]}
        control={[12, 336]}
        to={[52, 196]}
        count={9}
        kind="long"
        scaleFrom={0.22}
        scaleTo={0.62}
        spread={38}
        start={0.2}
        fills={[c.deep, c.mid]}
        vein="#DBF3A8"
        veinOpacity={0.22}
        stroke={c.stem}
        strokeWidth={3.2}
      />

      {/* Foreground lime sprig — the Higgsfield pop */}
      <LeafyStem
        from={[64, 486]}
        control={[156, 420]}
        to={[300, 398]}
        count={7}
        kind="round"
        scaleFrom={0.42}
        scaleTo={0.92}
        spread={48}
        start={0.16}
        fills={[c.lime, c.lime, c.light]}
        vein="#2B3D0A"
        veinOpacity={0.32}
        stroke={c.stem}
        strokeWidth={4.5}
      />
      <Leaf kind="pointed" x={298} y={398} rot={78} scale={0.95} fill={c.lime} vein="#2B3D0A" veinOpacity={0.32} />
      <Leaf kind="pointed" x={224} y={300} rot={114} scale={0.85} fill={c.light} vein="#F2FFD4" veinOpacity={0.35} />

      {/* Lime buds */}
      <circle cx={330} cy={262} r={6} fill="#D1FE17" />
      <circle cx={214} cy={142} r={4.5} fill="#D1FE17" />
      <circle cx={356} cy={330} r={4} fill="#A0C213" />
    </svg>
  )
}

/** Trailing vine anchored at the top-left of a 360x440 box. */
function VineArt({ uid }: { uid: string }) {
  const c = palette(uid)
  return (
    <svg viewBox="0 0 360 440" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <BotanicalDefs uid={uid} />

      {/* Long hanging eucalyptus stem */}
      <LeafyStem
        from={[-6, -12]}
        control={[22, 118]}
        to={[86, 296]}
        count={8}
        kind="round"
        scaleFrom={0.55}
        scaleTo={1}
        spread={48}
        fills={[c.deep, c.mid, c.light]}
        vein="#E6FFA9"
        veinOpacity={0.24}
        stroke={c.stem}
        strokeWidth={5}
      />
      <LeafyStem
        from={[86, 296]}
        control={[112, 356]}
        to={[152, 404]}
        count={4}
        kind="round"
        scaleFrom={0.45}
        scaleTo={0.82}
        spread={40}
        start={0.05}
        fills={[c.lime, c.light, c.lime]}
        vein="#2B3D0A"
        veinOpacity={0.3}
        stroke={c.stem}
        strokeWidth={4}
      />

      {/* Broad-leaf hanging branch */}
      <LeafyStem
        from={[52, -12]}
        control={[156, 44]}
        to={[190, 168]}
        count={6}
        kind="broad"
        scaleFrom={0.34}
        scaleTo={0.62}
        spread={46}
        fills={[c.mid, c.deep, c.light]}
        vein="#EDFFC2"
        veinOpacity={0.34}
        stroke={c.stem}
        strokeWidth={4.5}
      />
      <Leaf kind="broad" x={190} y={168} rot={146} scale={0.7} fill={c.lime} vein="#1B2B06" veinOpacity={0.32} />

      {/* Short lime-tipped branch */}
      <LeafyStem
        from={[118, -12]}
        control={[226, 16]}
        to={[296, 124]}
        count={6}
        kind="round"
        scaleFrom={0.42}
        scaleTo={0.9}
        spread={50}
        fills={[c.lime, c.lime, c.light]}
        vein="#2B3D0A"
        veinOpacity={0.3}
        stroke={c.stem}
        strokeWidth={4}
      />
      <Leaf kind="pointed" x={296} y={124} rot={142} scale={0.78} fill={c.lime} vein="#2B3D0A" veinOpacity={0.3} />

      {/* Buds */}
      <circle cx={262} cy={244} r={5} fill="#D1FE17" />
      <circle cx={120} cy={206} r={4} fill="#A0C213" />
    </svg>
  )
}

/** Small corner sprig anchored at the bottom-left of a 220x220 box. */
function SprigArt({ uid }: { uid: string }) {
  const c = palette(uid)
  return (
    <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <BotanicalDefs uid={uid} />

      <Leaf kind="long" x={10} y={216} rot={18} scale={0.72} fill={c.deep} vein="#DBF3A8" veinOpacity={0.2} />
      <Leaf kind="long" x={10} y={216} rot={48} scale={0.68} fill={c.mid} vein="#DBF3A8" veinOpacity={0.22} />

      <LeafyStem
        from={[12, 214]}
        control={[26, 128]}
        to={[96, 56]}
        count={6}
        kind="round"
        scaleFrom={0.36}
        scaleTo={0.66}
        spread={48}
        fills={[c.mid, c.light, c.mid]}
        vein="#EDFFC2"
        veinOpacity={0.28}
        stroke={c.stem}
        strokeWidth={4}
      />
      <Leaf kind="pointed" x={96} y={56} rot={34} scale={0.84} fill={c.light} vein="#F2FFD4" veinOpacity={0.36} />

      <LeafyStem
        from={[34, 214]}
        control={[96, 168]}
        to={[176, 154]}
        count={5}
        kind="round"
        scaleFrom={0.32}
        scaleTo={0.62}
        spread={44}
        start={0.1}
        fills={[c.lime, c.lime, c.light]}
        vein="#2B3D0A"
        veinOpacity={0.3}
        stroke={c.stem}
        strokeWidth={3.5}
      />
      <Leaf kind="pointed" x={176} y={154} rot={72} scale={0.7} fill={c.lime} vein="#2B3D0A" veinOpacity={0.3} />
      <circle cx={182} cy={78} r={4.5} fill="#D1FE17" />
    </svg>
  )
}

const MIRROR: Record<BotanicalArt, Record<BotanicalPosition, string | undefined>> = {
  cluster: {
    'bottom-left': undefined,
    'bottom-right': 'scaleX(-1)',
    'top-left': 'scaleY(-1)',
    'top-right': 'scale(-1,-1)',
  },
  sprig: {
    'bottom-left': undefined,
    'bottom-right': 'scaleX(-1)',
    'top-left': 'scaleY(-1)',
    'top-right': 'scale(-1,-1)',
  },
  vine: {
    'top-left': undefined,
    'top-right': 'scaleX(-1)',
    'bottom-left': 'scaleY(-1)',
    'bottom-right': 'scale(-1,-1)',
  },
}

export function BotanicalCorner({
  art = 'cluster',
  position,
  className = '',
}: {
  art?: BotanicalArt
  position: BotanicalPosition
  className?: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const mirror = MIRROR[art][position]
  const style = { '--botanical-mirror': mirror ?? 'none' } as CSSProperties

  return (
    <div
      aria-hidden="true"
      className={`botanical-corner botanical-corner--${position} botanical-corner--${art} ${className}`.trim()}
      style={style}
    >
      <div className="botanical-sway">
        {art === 'cluster' && <ClusterArt uid={uid} />}
        {art === 'vine' && <VineArt uid={uid} />}
        {art === 'sprig' && <SprigArt uid={uid} />}
      </div>
    </div>
  )
}

export default BotanicalCorner
