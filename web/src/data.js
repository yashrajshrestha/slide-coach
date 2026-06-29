// Northwind seed-pitch mock dataset, ported verbatim from SlideCoach.dc.html.
// Phase 1 drives the entire UI from this; Phase 4 replaces it with real API data.

export const SESSION_TITLE = 'Northwind — Seed Pitch'

export const cats = {
  delivery:  { label: 'Delivery',     color: '#22c55e', icon: 'mic' },
  filler:    { label: 'Filler words', color: '#f43f5e', icon: 'speech' },
  pacing:    { label: 'Pacing',       color: '#f59e0b', icon: 'gauge' },
  clarity:   { label: 'Clarity',      color: '#3b82f6', icon: 'eye' },
  slide:     { label: 'Slide design', color: '#14b8a6', icon: 'layout' },
  structure: { label: 'Structure',    color: '#8b5cf6', icon: 'route' },
  alignment: { label: 'Alignment',    color: '#06b6d4', icon: 'target' },
}

export const slides = [
  { id: 's1', num: '01', kind: 'title', title: 'Northwind', subtitle: 'Autonomous dispatch for small trucking fleets.' },
  { id: 's2', num: '02', kind: 'content', eyebrow: '02 — Problem', title: 'Small fleets bleed empty miles', bullets: [
    'Fleets of 5–50 trucks lose ~18% of revenue running empty.',
    'Dispatch still happens in spreadsheets and phone calls.',
    'Enterprise TMS software starts at $50k/yr — out of reach.',
  ] },
  { id: 's3', num: '03', kind: 'content', eyebrow: '03 — Solution', title: 'An AI dispatcher that fills the truck', bullets: [
    'Books, routes, and prices every load automatically.',
    'Plugs into existing ELDs in under a day, and cuts empty miles by 31%.',
    'Dispatchers move from firefighting to oversight.',
  ] },
  { id: 's4', num: '04', kind: 'metric', eyebrow: '04 — Traction', title: 'in nine months', bigMetric: '4.2×', stats: [
    { value: '$840k', label: 'ARR · 62 fleets live' },
    { value: '134%', label: 'net revenue retention' },
    { value: '<5 mo', label: 'payback period' },
  ] },
  { id: 's5', num: '05', kind: 'dense', eyebrow: '05 — Why now', title: 'Why now', denseBullets: [
    'ELD mandates now cover nearly every interstate carrier in the country.',
    'Freight margins are compressed to the thinnest they have been in a decade.',
    'Foundation models are finally cheap enough to reason about every single load.',
    'Brokers are opening real-time APIs to partners for the very first time.',
    'The driver shortage makes every empty mile materially more expensive.',
    'Incumbent TMS vendors are still on-prem and priced per seat.',
  ] },
  { id: 's6', num: '06', kind: 'content', eyebrow: '06 — The ask', title: 'Raising $4M to fill more trucks', bullets: [
    '18 months of runway to reach $5M ARR.',
    'Capital goes to integrations and a go-to-market team.',
    'Let’s get trucks full.',
  ] },
]

export const lines = [
  { id: 'l1', slide: 's1', ts: '00:00', text: 'Hi everyone — I’m Dana, and this is Northwind. We build autonomous dispatch for small trucking fleets.' },
  { id: 'l3', slide: 's2', ts: '00:19', flagCat: 'filler', flagCard: 'c2', flags: ['um', 'you know', 'basically'], text: 'So, um, the problem is that small fleets — you know, five to fifty trucks — basically lose around eighteen percent of revenue to empty miles.' },
  { id: 'l4', slide: 's2', ts: '00:35', text: 'Dispatchers are stuck in spreadsheets and phone calls, and the software that fixes it starts at fifty grand a year.' },
  { id: 'l5', slide: 's3', ts: '00:51', flagCat: 'clarity', flagCard: 'c3', flags: ['plugs into your ELDs in under a day and cuts empty miles thirty-one percent'], text: 'Northwind is an AI dispatcher — it books, routes, and prices loads automatically, plugs into your ELDs in under a day and cuts empty miles thirty-one percent.' },
  { id: 'l6', slide: 's3', ts: '01:10', flagCat: 'alignment', flagCard: 'c4', flags: ['about a third'], text: 'In pilots we saw empty miles drop by about a third, which is real money back in month one.' },
  { id: 'l7', slide: 's4', ts: '01:24', flagCat: 'structure', flagCard: 'c5', flags: ['Traction.'], text: 'Traction.' },
  { id: 'l8', slide: 's4', ts: '01:27', flagCat: 'pacing', flagCard: 'c6', fast: true, text: 'We’re at eight-forty in ARR, sixty-two fleets, one-thirty-four net retention, payback under five months — it’s been a wild nine months.' },
  { id: 'l9', slide: 's5', ts: '01:44', flagCat: 'slide', flagCard: 'c7', text: 'Why now — ELD mandates, margins compressing, models cheap enough per-load, brokers opening APIs, the driver shortage, incumbents stuck on-prem, and a few other tailwinds.' },
  { id: 'l10', slide: 's6', ts: '02:02', text: 'So here’s the ask — four million to reach five million in ARR over eighteen months. Let’s get these trucks full.' },
]

export const cards = [
  { id: 'c1', cat: 'delivery', positive: true, slide: 's1', line: 'l1', title: 'Confident, grounded open', body: 'You set the stage in one breath — no throat-clearing, no apology. Keep exactly this energy as you move into the problem.' },
  { id: 'c2', cat: 'filler', slide: 's2', line: 'l3', count: 7, action: 'Mute fillers', title: '7 filler words on this slide', body: '“um,” “you know,” and “basically” crept in while you framed the problem. Swap each for a one-second pause — silence reads as confidence.' },
  { id: 'c3', cat: 'clarity', slide: 's3', line: 'l5', bullet: 1, action: 'Split the idea', title: 'This bullet is doing too much', body: 'You bundled the integration speed and the 31% result into one breath. Split them so each win lands on its own.' },
  { id: 'c4', cat: 'alignment', slide: 's3', line: 'l6', action: 'Say “31%”', title: 'Match the number on screen', body: 'The slide reads 31%, but you said “about a third.” Use the exact figure you put up — precise numbers earn investor trust.' },
  { id: 'c5', cat: 'structure', slide: 's4', line: 'l7', action: 'Add transition', title: 'Add a bridge into traction', body: 'You jumped from solution straight to metrics with a single word. A line like “So — is it working? Here’s nine months” earns the turn.' },
  { id: 'c6', cat: 'pacing', slide: 's4', line: 'l8', count: 184, action: 'Add a pause', title: 'You sped up to 184 WPM', body: 'Excitement spiked on the traction numbers and you raced. Slow to ~140 and pause after “4.2×” so the win actually registers.' },
  { id: 'c7', cat: 'slide', slide: 's5', line: 'l9', count: 68, action: 'Trim the slide', title: 'Too much text to read aloud', body: '“Why now” carries 68 words. Cut to three short phrases and speak the rest — an audience can’t read and listen at the same time.' },
]

export const metrics = { readiness: 78, wpm: '142', fillers: '23', talk: '6:42', words: '1,184' }

// helpers
export const cardById = (id) => cards.find((c) => c.id === id)
export const slideNum = (id) => (slides.find((s) => s.id === id) || {}).num || ''
export const lineTs = (id) => (lines.find((l) => l.id === id) || {}).ts || ''
export const scoreColor = (v) => (v >= 80 ? '#22c55e' : v >= 65 ? '#f59e0b' : '#f43f5e')
export const scoreLabelText = (v) => (v >= 80 ? 'Stage-ready' : v >= 65 ? 'Almost there' : 'Needs work')
