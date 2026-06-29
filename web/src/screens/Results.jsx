import { Fragment } from 'react'
import { Icon } from '../icons.jsx'
import { cats, slides, lines, cards, cardById, slideNum, lineTs, metrics } from '../data.js'

export default function Results({ activeSlide, activeLine, selectedCard, filter, status, actions, transcriptScrollRef }) {
  const open = cards.filter((c) => !status[c.id])
  const allResolved = open.length === 0
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 10, padding: 10 }}>
      <SlidePane activeSlide={activeSlide} selectedCard={selectedCard} status={status} actions={actions} />
      <TranscriptPane activeLine={activeLine} actions={actions} scrollRef={transcriptScrollRef} />
      <CoachPane open={open} allResolved={allResolved} filter={filter} selectedCard={selectedCard} status={status} actions={actions} />
    </div>
  )
}

const paneBase = { background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 14, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
const paneHeadBtn = { width: 28, height: 28, display: 'grid', placeItems: 'center', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--panel-2)', color: 'var(--text-2)', cursor: 'pointer', transition: 'all .16s' }

/* ===================== LEFT: slide viewer ===================== */
function SlidePane({ activeSlide, selectedCard, status, actions }) {
  const slide = slides.find((s) => s.id === activeSlide) || slides[0]
  const selCard = selectedCard ? cardById(selectedCard) : null
  const linked = selCard && selCard.slide === activeSlide
  const lc = linked ? cats[selCard.cat].color : null
  const activeBullet = linked && selCard.bullet != null ? selCard.bullet : -1

  const openBySlide = {}
  cards.forEach((c) => { if (!status[c.id]) openBySlide[c.slide] = (openBySlide[c.slide] || 0) + 1 })

  return (
    <section style={{ ...paneBase, flex: 1.25, minWidth: 330 }}>
      <div style={{ height: 46, flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '0 14px', borderBottom: '1px solid var(--border)' }}>
        <span style={{ fontWeight: 600, fontSize: 13, letterSpacing: '-.01em' }}>Slides</span>
        <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)', background: 'var(--panel-2)', padding: '2.5px 7px', borderRadius: 6 }}>{slide.num} / 0{slides.length}</span>
        <div style={{ flex: 1 }} />
        <button onClick={actions.prevSlide} aria-label="Previous slide" style={paneHeadBtn}><Icon name="chevL" size={16} sw={2} /></button>
        <button onClick={actions.nextSlide} aria-label="Next slide" style={paneHeadBtn}><Icon name="chevR" size={16} sw={2} /></button>
      </div>
      <div className="sc-scroll" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: 20, gap: 16, overflow: 'auto' }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', borderRadius: 13, overflow: 'hidden', background: '#fcfcfa', boxShadow: '0 18px 44px -20px rgba(0,0,0,.6),0 0 0 1px rgba(0,0,0,.04)', containerType: 'size', flex: 'none' }}>
          <SlideCanvas slide={slide} activeBullet={activeBullet} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: 13, pointerEvents: 'none', boxShadow: linked ? `inset 0 0 0 3px ${lc}` : 'inset 0 0 0 0 transparent', transition: 'box-shadow .2s' }} />
          {linked && (
            <div style={{ position: 'absolute', top: '3.5cqh', right: '3.5cqw', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 9px', borderRadius: 8, fontSize: 11, fontWeight: 600, color: '#fff', background: lc, boxShadow: '0 4px 12px rgba(0,0,0,.18)', animation: 'scfade .25s ease both' }}>
              <Icon name={cats[selCard.cat].icon} size={12} sw={2} /><span>{cats[selCard.cat].label}</span>
            </div>
          )}
        </div>
        <div className="sc-scroll" style={{ display: 'flex', gap: 9, overflowX: 'auto', paddingBottom: 4, flex: 'none' }}>
          {slides.map((s) => {
            const on = s.id === activeSlide
            return (
              <button key={s.id} onClick={actions.selectSlide(s.id)} style={{ position: 'relative', flex: 'none', width: 124, height: 74, borderRadius: 9, padding: '9px 10px', display: 'flex', flexDirection: 'column', gap: 5, cursor: 'pointer', textAlign: 'left', transition: 'all .16s', background: on ? 'var(--panel-2)' : 'var(--panel)', border: `1.5px solid ${on ? 'var(--accent-border)' : 'var(--border)'}`, boxShadow: on ? '0 0 0 3px var(--accent-soft)' : 'none' }}>
                <span className="mono" style={{ fontSize: 10, color: 'var(--text-3)' }}>{s.num}</span>
                <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-2)', lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', textAlign: 'left' }}>{s.title}</span>
                {!!openBySlide[s.id] && <span style={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 0 2px var(--panel)' }} />}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function SlideCanvas({ slide, activeBullet }) {
  const pad = { position: 'absolute', inset: 0, padding: '8.5cqh 8.5cqw', display: 'flex', flexDirection: 'column', color: '#16161b' }
  if (slide.kind === 'title') {
    return (
      <div style={{ ...pad, justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.6cqw', marginBottom: '3.4cqh' }}>
          <div style={{ width: '3.4cqw', height: '3.4cqw', borderRadius: '1cqw', background: 'var(--accent)' }} />
          <span style={{ fontSize: '2.6cqw', fontWeight: 600, letterSpacing: '.02em', color: '#46464f' }}>Northwind</span>
        </div>
        <h1 style={{ fontSize: '9cqw', lineHeight: 1.0, letterSpacing: '-.03em', fontWeight: 680, margin: 0 }}>{slide.title}</h1>
        <p style={{ fontSize: '3.5cqw', lineHeight: 1.3, color: '#5c5c66', margin: '2.6cqh 0 0', maxWidth: '82%', fontWeight: 450 }}>{slide.subtitle}</p>
        <div style={{ flex: 1 }} />
        <div className="mono" style={{ fontSize: '2.2cqw', color: '#9a9aa2', letterSpacing: '.04em' }}>SEED ROUND · 2026</div>
      </div>
    )
  }
  if (slide.kind === 'content') {
    return (
      <div style={pad}>
        <div style={{ fontSize: '2.5cqw', fontWeight: 600, letterSpacing: '.16em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '2.4cqh' }}>{slide.eyebrow}</div>
        <h2 style={{ fontSize: '6.6cqw', lineHeight: 1.04, letterSpacing: '-.025em', fontWeight: 660, margin: '0 0 4cqh' }}>{slide.title}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.7cqh' }}>
          {slide.bullets.map((text, i) => {
            const hot = i === activeBullet
            return (
              <div key={i} style={{ display: 'flex', gap: '2cqw', alignItems: 'flex-start', borderRadius: '1.4cqw', transition: 'all .2s', ...(hot ? { padding: '1.2cqh 1.6cqw', margin: '-1.2cqh -1.6cqw', background: 'color-mix(in srgb,var(--accent) 12%,transparent)', boxShadow: 'inset 0 0 0 1.5px var(--accent-border)' } : {}) }}>
                <div style={{ width: '1.7cqw', height: '1.7cqw', borderRadius: '.5cqw', background: 'var(--accent)', marginTop: '1.5cqh', flex: 'none', ...(hot ? { boxShadow: '0 0 0 .8cqw var(--accent-soft)' } : {}) }} />
                <span style={{ fontSize: '3.5cqw', lineHeight: 1.36, color: hot ? '#16161b' : '#3a3a44', fontWeight: hot ? 550 : 450 }}>{text}</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }
  if (slide.kind === 'metric') {
    return (
      <div style={pad}>
        <div style={{ fontSize: '2.5cqw', fontWeight: 600, letterSpacing: '.16em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '2.4cqh' }}>{slide.eyebrow}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2.5cqw' }}>
          <div style={{ fontSize: '13cqw', lineHeight: .92, fontWeight: 720, letterSpacing: '-.04em', background: 'linear-gradient(120deg,var(--accent),color-mix(in srgb,var(--accent) 55%,#000))', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{slide.bigMetric}</div>
          <div style={{ fontSize: '4cqw', fontWeight: 600, color: '#3a3a44' }}>{slide.title}</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: '6cqw', borderTop: '1px solid #ececec', paddingTop: '3.6cqh' }}>
          {slide.stats.map((s, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '.6cqh' }}>
              <span className="mono" style={{ fontSize: '5cqw', fontWeight: 600, color: '#16161b', letterSpacing: '-.02em' }}>{s.value}</span>
              <span style={{ fontSize: '2.4cqw', color: '#74747e', lineHeight: 1.25 }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  // dense
  return (
    <div style={{ ...pad, padding: '7cqh 8cqw' }}>
      <div style={{ fontSize: '2.5cqw', fontWeight: 600, letterSpacing: '.16em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '1.6cqh' }}>{slide.eyebrow}</div>
      <h2 style={{ fontSize: '5.4cqw', lineHeight: 1.04, letterSpacing: '-.02em', fontWeight: 660, margin: '0 0 2.4cqh' }}>{slide.title}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.4cqh 4cqw' }}>
        {slide.denseBullets.map((d, i) => (
          <div key={i} style={{ display: 'flex', gap: '1.4cqw', alignItems: 'flex-start' }}>
            <div style={{ width: '1.4cqw', height: '1.4cqw', borderRadius: '50%', background: 'var(--accent)', marginTop: '1cqh', flex: 'none' }} />
            <span style={{ fontSize: '2.55cqw', lineHeight: 1.32, color: '#42424c' }}>{d}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ===================== MIDDLE: transcript ===================== */
function TranscriptPane({ activeLine, actions, scrollRef }) {
  const metricChips = [
    { icon: 'gauge', value: metrics.wpm, label: 'avg WPM' },
    { icon: 'speech', value: metrics.fillers, label: 'fillers' },
    { icon: 'clock', value: metrics.talk, label: 'talk time' },
    { icon: 'hash', value: metrics.words, label: 'words' },
  ]
  // group lines by slide
  const groups = []
  lines.forEach((l) => {
    let g = groups[groups.length - 1]
    if (!g || g.slideId !== l.slide) {
      const s = slides.find((x) => x.id === l.slide)
      g = { slideId: l.slide, num: s.num, title: s.title, lines: [] }
      groups.push(g)
    }
    g.lines.push(l)
  })

  return (
    <section style={{ ...paneBase, flex: 1, minWidth: 300 }}>
      <div style={{ flex: 'none', padding: '11px 14px', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 11 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 13, letterSpacing: '-.01em' }}>Transcript</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-3)' }}><Icon name="sync" size={11} sw={1.8} />synced to slides</span>
        </div>
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
          {metricChips.map((m, i) => (
            <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 9px 4px 8px', borderRadius: 8, background: 'var(--panel-2)', border: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-3)', display: 'grid', placeItems: 'center' }}><Icon name={m.icon} size={13} sw={1.8} /></span>
              <span className="mono" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text)' }}>{m.value}</span>
              <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{m.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div ref={scrollRef} className="sc-scroll" style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '8px 10px 30px' }}>
        {groups.map((g) => (
          <Fragment key={g.slideId}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, margin: '14px 6px 7px' }}>
              <span className="mono" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '.05em', color: 'var(--text-3)', background: 'var(--panel-2)', padding: '2px 7px', borderRadius: 5 }}>{g.num}</span>
              <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--text-3)' }}>{g.title}</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>
            {g.lines.map((line) => {
              const on = activeLine === line.id
              const cc = line.flagCat ? cats[line.flagCat].color : 'var(--accent)'
              return (
                <div key={line.id} data-line={line.id} onClick={actions.selectLine(line)}
                  style={{ display: 'flex', gap: 11, padding: '9px 11px', borderRadius: 10, cursor: 'pointer', margin: '2px 4px', transition: 'background .16s,box-shadow .16s', animation: 'scfade .3s ease both', ...(on ? { background: `color-mix(in srgb,${cc} 9%,transparent)`, boxShadow: `inset 2.5px 0 0 ${cc}` } : {}) }}>
                  <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-3)', flex: 'none', width: 38, paddingTop: 3 }}>{line.ts}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 13.5, lineHeight: 1.55, color: on ? 'var(--text)' : 'var(--text-2)' }}>{buildContent(line, actions)}</span>
                    {line.fast && (
                      <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginLeft: 7, fontSize: 10.5, fontWeight: 600, color: '#f59e0b', background: 'color-mix(in srgb,#f59e0b 14%,transparent)', padding: '1px 6px', borderRadius: 5, verticalAlign: 'middle' }}>
                        <Icon name="bolt" size={10} sw={0} />184 WPM
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </Fragment>
        ))}
      </div>
    </section>
  )
}

// Underline flagged phrases; clicking one selects the related coach card.
function buildContent(line, actions) {
  const flags = line.flags || []
  if (!flags.length || line.fast) return line.text
  const color = cats[line.flagCat].color
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp('(' + flags.map(esc).join('|') + ')', 'g')
  const set = {}; flags.forEach((f) => (set[f] = true))
  const onClick = (e) => { e.stopPropagation(); if (line.flagCard) actions.selectCard(cardById(line.flagCard)) }
  return line.text.split(re).map((p, i) =>
    set[p]
      ? <span key={i} onClick={onClick} style={{ textDecoration: 'underline', textDecorationStyle: 'wavy', textDecorationColor: color, textDecorationThickness: '1.5px', textUnderlineOffset: '3px', cursor: 'pointer', color: 'var(--text)' }}>{p}</span>
      : <Fragment key={i}>{p}</Fragment>,
  )
}

/* ===================== RIGHT: coach ===================== */
function CoachPane({ open, allResolved, filter, selectedCard, status, actions }) {
  const filtered = open.filter((c) => !filter || c.cat === filter)
  const counts = {}; open.forEach((c) => (counts[c.cat] = (counts[c.cat] || 0) + 1))
  const present = Object.keys(cats).filter((k) => counts[k])

  const applied = Object.values(status).filter((v) => v === 'applied').length
  const dismissed = Object.values(status).filter((v) => v === 'dismissed').length

  return (
    <section style={{ ...paneBase, width: 382, flex: 'none' }}>
      <div style={{ flex: 'none', padding: '11px 14px', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 11 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: 'var(--accent)', display: 'grid', placeItems: 'center' }}><Icon name="sparkle" size={17} sw={1.6} /></span>
          <span style={{ fontWeight: 600, fontSize: 13, letterSpacing: '-.01em' }}>Coach</span>
          <span className="mono" style={{ fontSize: 11, color: 'var(--accent)', background: 'var(--accent-soft)', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>{open.length}</span>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{open.length === 1 ? '1 suggestion' : `${open.length} suggestions`}</span>
        </div>
        <div className="sc-scroll" style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
          <FilterChip label="All" count={open.length} active={!filter} onClick={actions.toggleFilter(null)} />
          {present.map((k) => (
            <FilterChip key={k} label={cats[k].label} count={counts[k]} color={cats[k].color} icon={cats[k].icon} active={filter === k} onClick={actions.toggleFilter(k)} />
          ))}
        </div>
      </div>

      <div className="sc-scroll" style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {!allResolved && filtered.map((card) => (
          <CoachCard key={card.id} card={card} selected={selectedCard === card.id} actions={actions} />
        ))}
        {allResolved && (
          <div style={{ margin: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '28px 18px', animation: 'scfade .4s ease both' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'color-mix(in srgb,#22c55e 15%,transparent)', color: '#22c55e', marginBottom: 18 }}><Icon name="check" size={28} sw={2.4} /></div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 650, letterSpacing: '-.02em' }}>You're stage-ready 🎉</h3>
            <p style={{ margin: '0 0 4px', fontSize: 13, lineHeight: 1.55, color: 'var(--text-2)', maxWidth: 260 }}>Every note's been handled. Your delivery is tight, your slides earn their words, and the numbers land.</p>
            <p className="mono" style={{ margin: '0 0 20px', fontSize: 11.5, color: 'var(--text-3)' }}>{applied} applied · {dismissed} dismissed</p>
            <div style={{ display: 'flex', gap: 9 }}>
              <button onClick={actions.restoreAll} style={{ height: 34, padding: '0 14px', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--panel-2)', color: 'var(--text)', fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .16s' }}>Review again</button>
              <button onClick={actions.rerun} style={{ height: 34, padding: '0 14px', borderRadius: 9, border: '1px solid var(--accent-border)', background: 'var(--accent)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all .16s', boxShadow: '0 4px 14px var(--accent-soft)' }}>Re-run analysis</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function FilterChip({ label, count, color, icon, active, onClick }) {
  const border = active ? (color ? `color-mix(in srgb,${color} 45%,transparent)` : 'var(--accent-border)') : 'var(--border)'
  const bg = active ? (color ? `color-mix(in srgb,${color} 12%,transparent)` : 'var(--accent-soft)') : 'var(--panel-2)'
  const textColor = active && !color ? 'var(--accent)' : 'var(--text-2)'
  return (
    <button onClick={onClick} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flex: 'none', height: 27, padding: '0 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'all .15s', border: `1px solid ${border}`, background: bg, color: textColor }}>
      {icon && <span style={{ display: 'grid', placeItems: 'center', color: color || 'currentColor' }}><Icon name={icon} size={12} sw={2} /></span>}
      {label}
      <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-3)' }}>{count}</span>
    </button>
  )
}

function CoachCard({ card, selected, actions }) {
  const cc = cats[card.cat]
  const color = cc.color
  const countText = card.count != null ? (card.cat === 'pacing' ? `${card.count} WPM` : card.cat === 'slide' ? `${card.count} words` : `×${card.count}`) : null
  const applyStyle = card.positive
    ? { height: 27, padding: '0 12px', borderRadius: 7, border: ' 1px solid color-mix(in srgb,#22c55e 40%,transparent)', background: 'color-mix(in srgb,#22c55e 14%,transparent)', color: '#22c55e', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all .15s' }
    : { height: 27, padding: '0 12px', borderRadius: 7, border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all .15s', boxShadow: '0 3px 10px var(--accent-soft)' }
  return (
    <article onClick={() => actions.selectCard(card)} style={{ position: 'relative', background: selected ? `color-mix(in srgb,${color} 8%,var(--panel-2))` : 'var(--panel-2)', border: `1px solid ${selected ? `color-mix(in srgb,${color} 45%,transparent)` : 'var(--border)'}`, borderRadius: 13, padding: '14px 15px 14px 17px', cursor: 'pointer', overflow: 'hidden', transition: 'border-color .16s,background .16s,box-shadow .16s', animation: 'scfade .32s ease both', ...(selected ? { boxShadow: `0 0 0 3px color-mix(in srgb,${color} 13%,transparent),var(--shadow)` } : {}) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: color, opacity: selected ? 1 : 0.55 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 9 }}>
        <div style={{ width: 27, height: 27, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', color, background: `color-mix(in srgb,${color} 15%,transparent)` }}><Icon name={cc.icon} size={15} sw={1.8} /></div>
        <span style={{ color, fontSize: 10.5, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase' }}>{cc.label}</span>
        <div style={{ flex: 1 }} />
        {countText && <span className="mono" style={{ fontSize: 11, fontWeight: 600, color, background: `color-mix(in srgb,${color} 13%,transparent)`, padding: '2px 7px', borderRadius: 6 }}>{countText}</span>}
        <button onClick={actions.resolve(card.id, 'dismissed')} aria-label="Dismiss" style={{ width: 22, height: 22, display: 'grid', placeItems: 'center', borderRadius: 6, border: 'none', background: 'transparent', color: 'var(--text-3)', cursor: 'pointer', transition: 'all .15s' }}><Icon name="x" size={13} sw={2} /></button>
      </div>
      <h3 style={{ margin: '0 0 5px', fontSize: 14, fontWeight: 600, letterSpacing: '-.01em', lineHeight: 1.3 }}>{card.title}</h3>
      <p style={{ margin: '0 0 12px', fontSize: 12.5, lineHeight: 1.5, color: 'var(--text-2)' }}>{card.body}</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <button onClick={(e) => { e.stopPropagation(); actions.setActiveSlide(card.slide); actions.setSelectedCard(card.id); actions.setActiveLine(card.line) }} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 27, padding: '0 9px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--panel)', color: 'var(--text-2)', fontSize: 11.5, fontWeight: 500, cursor: 'pointer', transition: 'all .15s' }}>
          <Icon name="link" size={12} sw={1.8} />Slide {slideNum(card.slide)}
        </button>
        <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>{lineTs(card.line)}</span>
        <div style={{ flex: 1 }} />
        <button onClick={actions.resolve(card.id, 'dismissed')} style={{ height: 27, padding: '0 9px', borderRadius: 7, border: 'none', background: 'transparent', color: 'var(--text-3)', fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'all .15s' }}>Dismiss</button>
        <button onClick={actions.resolve(card.id, 'applied')} style={applyStyle}>{card.action || 'Got it'}</button>
      </div>
    </article>
  )
}
