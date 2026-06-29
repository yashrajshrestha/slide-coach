// SVG icon set, ported 1:1 from SlideCoach.dc.html's icon() switch.
// Usage: <Icon name="mic" size={16} sw={1.7} />  or  filledPlay(size)

const PATHS = {
  mic: (L, P, C, R) => [R(9, 2.5, 6, 11, 3), P('M5 11a7 7 0 0 0 14 0'), L(12, 18, 12, 22), L(8.5, 22, 15.5, 22)],
  speech: (L, P) => [P('M21 11.5a8.5 8.5 0 0 1-12.2 7.7L3 21l1.8-5.8A8.5 8.5 0 1 1 21 11.5z'), L(8.5, 10.5, 13.5, 10.5), L(8.5, 13.5, 15.5, 13.5)],
  gauge: (L, P, C) => [P('M4 18a8 8 0 1 1 16 0'), L(12, 18, 15.5, 11.5), C(12, 18, 1)],
  eye: (L, P, C) => [P('M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z'), C(12, 12, 3)],
  layout: (L, P, C, R) => [R(3, 4, 18, 16, 2.5), L(3, 9.5, 21, 9.5), L(9, 9.5, 9, 20)],
  route: (L, P, C) => [C(6, 6, 2), C(6, 18, 2), C(18, 12, 2), P('M8 6h6a4 4 0 0 1 0 8H8'), L(8, 18, 14, 18)],
  target: (L, P, C) => [C(12, 12, 8.5), C(12, 12, 4.5), C(12, 12, 1)],
  sparkle: (L, P) => [P('M12 3l1.7 5.1a3 3 0 0 0 1.9 1.9L21 12l-5.4 1.7a3 3 0 0 0-1.9 1.9L12 21l-1.7-5.4a3 3 0 0 0-1.9-1.9L3 12l5.4-1.7a3 3 0 0 0 1.9-1.9z'), P('M19 4l.6 1.6L21 6l-1.4.5L19 8l-.6-1.5L17 6l1.4-.4z')],
  refresh: (L, P, C, R, PL) => [P('M21 12a9 9 0 1 1-2.6-6.4'), PL('21 4 21 9.5 15.5 9.5')],
  download: (L, P, C, R, PL) => [L(12, 3, 12, 15), PL('7.5 10.5 12 15 16.5 10.5'), P('M5 20.5h14')],
  sun: (L, P, C) => [C(12, 12, 4), L(12, 2, 12, 4.5), L(12, 19.5, 12, 22), L(2, 12, 4.5, 12), L(19.5, 12, 22, 12), L(4.8, 4.8, 6.5, 6.5), L(17.5, 17.5, 19.2, 19.2), L(19.2, 4.8, 17.5, 6.5), L(6.5, 17.5, 4.8, 19.2)],
  moon: (L, P) => [P('M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z')],
  chevL: (L, P, C, R, PL) => [PL('14 6 9 12 14 18')],
  chevR: (L, P, C, R, PL) => [PL('10 6 15 12 10 18')],
  x: (L) => [L(6, 6, 18, 18), L(18, 6, 6, 18)],
  check: (L, P, C, R, PL) => [PL('20 6.5 9.5 17.5 4.5 12.5')],
  link: (L, P) => [P('M9.5 14.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1'), P('M14.5 9.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1')],
  clock: (L, P, C) => [C(12, 12, 9), P('M12 7.5V12l3 2')],
  hash: (L) => [L(4, 9, 20, 9), L(4, 15, 20, 15), L(10, 3, 8, 21), L(16, 3, 14, 21)],
  bolt: (L, P) => [P('M13 2L4.5 13.5H11L11 22l8.5-11.5H13z')],
  sync: (L, P, C, R, PL) => [P('M3 9a9 9 0 0 1 14.5-3.5L21 8'), P('M21 15a9 9 0 0 1-14.5 3.5L3 16'), PL('21 4 21 8 17 8'), PL('3 20 3 16 7 16')],
  upload: (L, P, C, R, PL) => [L(12, 16, 12, 4), PL('7 9 12 4 17 9'), P('M5 20h14')],
  doc: (L, P, C, R, PL) => [P('M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z'), PL('14 3 14 8 19 8'), L(9, 13, 15, 13), L(9, 16.5, 15, 16.5)],
  plus: (L) => [L(12, 5, 12, 19), L(5, 12, 19, 12)],
  arrow: (L, P, C, R, PL) => [L(4, 12, 19, 12), PL('13 6 19 12 13 18')],
}

export function Icon({ name, size = 16, sw = 1.7, style }) {
  const L = (x1, y1, x2, y2, k) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} />
  const P = (d, k) => <path key={k} d={d} />
  const C = (cx, cy, r, k) => <circle key={k} cx={cx} cy={cy} r={r} />
  const R = (x, y, w, h, rx, k) => <rect key={k} x={x} y={y} width={w} height={h} rx={rx} />
  const PL = (points, k) => <polygon key={k} points={points} fill="none" />
  const builder = PATHS[name]
  // wrap factories so each element receives a stable key by index
  let i = 0
  const wL = (...a) => L(...a, `e${i++}`)
  const wP = (...a) => P(...a, `e${i++}`)
  const wC = (...a) => C(...a, `e${i++}`)
  const wR = (...a) => R(...a, `e${i++}`)
  const wPL = (pts) => <polyline key={`e${i++}`} points={pts} />
  const children = builder ? builder(wL, wP, wC, wR, wPL) : []
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={style}>
      {children}
    </svg>
  )
}

export function FilledPlay({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z" />
    </svg>
  )
}
