import { scoreColor } from '../data.js'

// Circular readiness gauge (SVG stroke-dashoffset), ported from the design.
export default function ScoreRing({ score, size = 34 }) {
  const r = 15
  const circ = 2 * Math.PI * r
  const off = circ * (1 - score / 100)
  const sc = scoreColor(score)
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={17} cy={17} r={r} fill="none" stroke="var(--panel-3)" strokeWidth={3.2} />
      <circle
        cx={17} cy={17} r={r} fill="none" stroke={sc} strokeWidth={3.2}
        strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset .6s ease' }}
      />
    </svg>
  )
}
