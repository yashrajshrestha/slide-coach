import { Icon } from '../icons.jsx'

const STEP_TEXTS = [
  'Transcribing your audio',
  'Aligning slides to what you said',
  'Scoring pacing & delivery',
  'Writing your coaching notes',
]

export default function Analyzing({ step }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 24, animation: 'scfadein .3s ease both' }}>
      <div style={{ position: 'relative', width: 74, height: 74, display: 'grid', placeItems: 'center', marginBottom: 8 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2.5px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'scspin 1s linear infinite' }} />
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-soft)', display: 'grid', placeItems: 'center', color: 'var(--accent)', animation: 'scpulse 1.6s ease-in-out infinite' }}>
          <Icon name="sparkle" size={17} sw={1.6} />
        </div>
      </div>
      <h2 style={{ margin: 0, fontSize: 19, fontWeight: 650, letterSpacing: '-.02em' }}>Analyzing your presentation…</h2>
      <p style={{ margin: '0 0 22px', fontSize: 13, color: 'var(--text-2)' }}>Hang tight — your coach is reviewing the slides and what you said.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11, width: 300 }}>
        {STEP_TEXTS.map((t, i) => {
          const done = i < step
          const cur = i === step
          const dot = {
            width: 22, height: 22, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center', transition: 'all .25s',
            ...(done
              ? { background: '#22c55e', color: '#fff' }
              : cur
                ? { border: '2px solid var(--accent)', borderTopColor: 'transparent', animation: 'scspin .9s linear infinite' }
                : { border: '2px solid var(--border-2)' }),
          }
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
              <div style={dot}>{done && <Icon name="check" size={13} sw={2.4} />}</div>
              <span style={{ fontSize: 13.5, transition: 'color .25s', color: done || cur ? 'var(--text)' : 'var(--text-3)', fontWeight: cur ? 500 : 400 }}>{t}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
