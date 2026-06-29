import { useEffect, useRef, useState, useCallback } from 'react'
import { Icon, FilledPlay } from './icons.jsx'
import { applyTheme } from './theme.js'
import ScoreRing from './components/ScoreRing.jsx'
import Results from './screens/Results.jsx'
import Analyzing from './screens/Analyzing.jsx'
import Upload from './screens/Upload.jsx'
import { slides, cards, cardById, metrics, SESSION_TITLE, scoreColor, scoreLabelText } from './data.js'

export default function App() {
  const [app, setApp] = useState('results') // 'results' | 'analyzing' | 'upload'
  const [activeSlide, setActiveSlide] = useState('s1')
  const [activeLine, setActiveLine] = useState(null)
  const [selectedCard, setSelectedCard] = useState(null)
  const [filter, setFilter] = useState(null)
  const [status, setStatus] = useState({}) // cardId -> 'applied' | 'dismissed'
  const [theme, setTheme] = useState('dark')
  const [analyzingStep, setAnalyzingStep] = useState(0)

  const rootRef = useRef(null)
  const transcriptScrollRef = useRef(null)
  const timersRef = useRef([])

  useEffect(() => { applyTheme(rootRef.current, theme) }, [theme])
  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  // ---- analysis flow (mocked timing, same cadence as the design) ----
  const runAnalysis = useCallback((reset) => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
    setApp('analyzing'); setAnalyzingStep(0); setSelectedCard(null)
    for (let i = 1; i <= 4; i++) {
      timersRef.current.push(setTimeout(() => setAnalyzingStep(i), i * 620))
    }
    timersRef.current.push(setTimeout(() => {
      setApp('results'); setActiveSlide('s1')
      if (reset) setStatus({})
    }, 2900))
  }, [])

  const selectCard = useCallback((card) => {
    if (!card) return
    setSelectedCard(card.id); setActiveSlide(card.slide); setActiveLine(card.line)
    requestAnimationFrame(() => {
      const c = transcriptScrollRef.current
      if (!c) return
      const el = c.querySelector(`[data-line="${card.line}"]`)
      if (el) c.scrollTo({ top: el.offsetTop - 16, behavior: 'smooth' })
    })
  }, [])

  const selectLine = (line) => () => {
    setActiveSlide(line.slide); setActiveLine(line.id); setSelectedCard(line.flagCard || null)
  }
  const selectSlide = (id) => () => setActiveSlide(id)
  const prevSlide = () => { const i = slides.findIndex((s) => s.id === activeSlide); setActiveSlide(slides[Math.max(0, i - 1)].id) }
  const nextSlide = () => { const i = slides.findIndex((s) => s.id === activeSlide); setActiveSlide(slides[Math.min(slides.length - 1, i + 1)].id) }
  const resolve = (id, kind) => (e) => {
    if (e) e.stopPropagation()
    setStatus((s) => ({ ...s, [id]: kind }))
    setSelectedCard((sc) => (sc === id ? null : sc))
  }
  const restoreAll = () => { setStatus({}); setSelectedCard(null) }
  const toggleFilter = (cat) => () => setFilter((f) => (f === cat ? null : cat))
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  const goToUpload = () => setApp('upload')
  const backToResults = () => setApp('results')

  const open = cards.filter((c) => !status[c.id])
  const isResults = app === 'results'
  const score = metrics.readiness

  const actions = {
    selectCard, selectLine, selectSlide, prevSlide, nextSlide,
    resolve, restoreAll, toggleFilter, setActiveSlide, setSelectedCard, setActiveLine,
    rerun: () => runAnalysis(false), startSample: () => runAnalysis(true),
    goToUpload, backToResults,
  }

  return (
    <div className="sc-app" ref={rootRef}>
      <Header
        title={SESSION_TITLE} isResults={isResults} score={score} theme={theme}
        onToggleTheme={toggleTheme} onRerun={actions.rerun} onNew={goToUpload}
      />
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        {app === 'results' && (
          <Results
            activeSlide={activeSlide} activeLine={activeLine} selectedCard={selectedCard}
            filter={filter} status={status} actions={actions}
            transcriptScrollRef={transcriptScrollRef}
          />
        )}
        {app === 'analyzing' && <Analyzing step={analyzingStep} />}
        {app === 'upload' && <Upload onStart={() => runAnalysis(true)} onBack={backToResults} hasExisting />}
      </div>
    </div>
  )
}

function Header({ title, isResults, score, theme, onToggleTheme, onRerun, onNew }) {
  const sc = scoreColor(score)
  const btn = {
    display: 'inline-flex', alignItems: 'center', gap: 7, height: 34, padding: '0 13px',
    borderRadius: 9, border: '1px solid var(--border)', background: 'var(--panel-2)',
    color: 'var(--text-2)', fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .16s',
  }
  return (
    <header style={{ height: 54, flex: 'none', display: 'flex', alignItems: 'center', gap: 13, padding: '0 16px', borderBottom: '1px solid var(--border)', background: 'var(--panel)', position: 'relative', zIndex: 5 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
        <div style={{ width: 27, height: 27, borderRadius: 8, background: 'linear-gradient(150deg,var(--accent),color-mix(in srgb,var(--accent) 55%,#000))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 2px 10px var(--accent-soft)', flex: 'none' }}>
          <FilledPlay size={13} />
        </div>
        <span style={{ fontWeight: 600, letterSpacing: '-.015em', fontSize: 14.5 }}>SlideCoach</span>
        <span style={{ color: 'var(--text-3)', fontWeight: 300 }}>/</span>
        <span style={{ color: 'var(--text-2)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 230 }}>{title}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--text-3)', fontSize: 12, marginLeft: 2, flex: 'none' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e88' }} />Saved
        </span>
      </div>
      <div style={{ flex: 1 }} />
      {isResults ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '3px 10px 3px 4px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--panel-2)' }}>
            <div style={{ position: 'relative', width: 34, height: 34, display: 'grid', placeItems: 'center' }}>
              <ScoreRing score={score} />
              <span className="mono" style={{ position: 'absolute', fontSize: 12, fontWeight: 600 }}>{score}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
              <span style={{ fontSize: 10.5, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 500 }}>Readiness</span>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: sc }}>{scoreLabelText(score)}</span>
            </div>
          </div>
          <button onClick={onRerun} style={{ ...btn, border: '1px solid var(--accent-border)', background: 'color-mix(in srgb,var(--accent) 10%,transparent)', color: 'var(--text)' }}>
            <Icon name="refresh" size={14} sw={1.9} />Re-run
          </button>
          <button onClick={onNew} style={btn}><Icon name="plus" size={15} sw={2} />New</button>
          <button onClick={() => {}} style={btn}><Icon name="download" size={14} sw={1.9} />Export</button>
          <ThemeButton theme={theme} onToggle={onToggleTheme} />
        </div>
      ) : (
        <ThemeButton theme={theme} onToggle={onToggleTheme} />
      )}
    </header>
  )
}

function ThemeButton({ theme, onToggle }) {
  return (
    <button onClick={onToggle} aria-label="Toggle theme" style={{ width: 34, height: 34, display: 'grid', placeItems: 'center', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--panel-2)', color: 'var(--text-2)', cursor: 'pointer', transition: 'all .16s' }}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} sw={1.8} />
    </button>
  )
}
