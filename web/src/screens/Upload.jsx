import { useRef, useState } from 'react'
import { Icon, FilledPlay } from '../icons.jsx'

export default function Upload({ onStart, onBack, hasExisting }) {
  const [slidesFiles, setSlidesFiles] = useState([])
  const [transcriptName, setTranscriptName] = useState(null)
  const [transcriptText, setTranscriptText] = useState('')
  const [uploadTab, setUploadTab] = useState('file') // 'file' | 'paste'
  const [dragTarget, setDragTarget] = useState(null)

  const slidesInput = useRef(null)
  const transcriptInput = useRef(null)

  const addSlides = (fileList) => {
    const arr = Array.from(fileList || [])
    if (!arr.length) return
    const mapped = arr.map((f) => {
      const isImage = /^image\//.test(f.type)
      return { name: f.name, isImage, url: isImage ? URL.createObjectURL(f) : null, ext: (f.name.split('.').pop() || 'FILE').toUpperCase() }
    })
    setSlidesFiles((s) => s.concat(mapped)); setDragTarget(null)
  }
  const loadTranscriptFile = (file) => {
    if (!file) return
    const r = new FileReader()
    r.onload = () => { setUploadTab('file'); setTranscriptName(file.name); setTranscriptText(String(r.result || '')) }
    r.readAsText(file)
  }

  const tText = transcriptText || ''
  const hasSlides = slidesFiles.length > 0
  const hasTranscript = tText.trim().length > 0
  const tWords = tText.trim() ? tText.trim().split(/\s+/).length : 0
  const ready = hasSlides && hasTranscript
  const dragS = dragTarget === 'slides'
  const dragT = dragTarget === 'transcript'

  const uploadCardStyle = (drag, has) => ({
    borderRadius: 14, padding: 16, transition: 'border-color .16s,background .16s',
    background: drag ? 'color-mix(in srgb,var(--accent) 7%,var(--panel))' : 'var(--panel)',
    border: `1.5px ${drag ? 'solid var(--accent)' : has ? 'solid var(--border)' : 'dashed var(--border-2)'}`,
  })
  const tabStyle = (on) => ({
    height: 24, padding: '0 11px', border: 'none', borderRadius: 7, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', transition: 'all .15s',
    background: on ? 'var(--panel)' : 'transparent', color: on ? 'var(--text)' : 'var(--text-3)',
    boxShadow: on ? '0 1px 3px rgba(0,0,0,.18)' : 'none',
  })
  const readyHint = ready ? '' : (!hasSlides && !hasTranscript ? 'Add slides & transcript' : !hasSlides ? 'Add slides to continue' : 'Add a transcript to continue')
  const startBtnStyle = {
    display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 18px', borderRadius: 10, fontSize: 13.5, fontWeight: 600, transition: 'all .16s',
    ...(ready
      ? { border: 'none', background: 'var(--accent)', color: '#fff', cursor: 'pointer', boxShadow: '0 5px 16px var(--accent-soft)' }
      : { border: '1px solid var(--border)', background: 'var(--panel-2)', color: 'var(--text-3)', cursor: 'not-allowed' }),
  }
  const dropBtn = { width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', padding: '26px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 11, borderRadius: 10, transition: 'background .15s' }

  return (
    <div className="sc-scroll" style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', padding: '34px 24px', animation: 'scfadein .3s ease both' }}>
      <div style={{ width: 780, maxWidth: '100%' }}>
        {hasExisting && (
          <button onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 28, padding: 0, border: 'none', background: 'transparent', color: 'var(--text-3)', fontSize: 12.5, fontWeight: 500, cursor: 'pointer', transition: 'color .15s', marginBottom: 16 }}>
            <Icon name="chevL" size={16} sw={2} />Back to review
          </button>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', flex: 'none' }}>
            <Icon name="sparkle" size={17} sw={1.6} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 21, fontWeight: 660, letterSpacing: '-.02em' }}>Set up your coaching session</h2>
            <p style={{ margin: '3px 0 0', fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.5 }}>Add your slides and a transcript of what you said — upload them together or one at a time.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 24 }}>
          {/* SLIDES */}
          <div style={uploadCardStyle(dragS, hasSlides)}
            onDragOver={(e) => { e.preventDefault(); if (dragTarget !== 'slides') setDragTarget('slides') }}
            onDragLeave={() => dragTarget && setDragTarget(null)}
            onDrop={(e) => { e.preventDefault(); addSlides(e.dataTransfer.files) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: 'color-mix(in srgb,#14b8a6 16%,transparent)', color: '#14b8a6', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="layout" size={15} sw={1.8} /></span>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Slides</span>
              <div style={{ flex: 1 }} />
              <span style={hasSlides ? { fontSize: 11, fontWeight: 600, color: '#22c55e' } : { fontSize: 10.5, fontWeight: 500, color: 'var(--text-3)', border: '1px solid var(--border)', borderRadius: 20, padding: '2px 9px' }}>
                {hasSlides ? `${slidesFiles.length} added` : 'Required'}
              </span>
            </div>
            {hasSlides ? (
              <>
                <div className="sc-scroll" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, maxHeight: 184, overflow: 'auto', paddingRight: 2 }}>
                  {slidesFiles.map((f, i) => (
                    <div key={i} style={{ position: 'relative', aspectRatio: '16/10', borderRadius: 8, overflow: 'hidden', background: 'var(--panel-3)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center' }}>
                      {f.isImage
                        ? <img src={f.url} alt={f.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <span className="mono" style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-3)' }}>{f.ext}</span>}
                      <span className="mono" style={{ position: 'absolute', bottom: 3, left: 4, fontSize: 8.5, color: '#fff', background: 'rgba(0,0,0,.55)', padding: '1px 4px', borderRadius: 4 }}>{String(i + 1).padStart(2, '0')}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{slidesFiles.length}{slidesFiles.length === 1 ? ' slide' : ' slides'}</span>
                  <div style={{ flex: 1 }} />
                  <button onClick={() => slidesInput.current?.click()} style={{ height: 26, padding: '0 10px', border: '1px solid var(--border)', borderRadius: 7, background: 'var(--panel)', color: 'var(--text-2)', fontSize: 11.5, cursor: 'pointer', transition: 'all .15s' }}>Add more</button>
                  <button onClick={() => setSlidesFiles([])} style={{ height: 26, padding: '0 8px', border: 'none', background: 'transparent', color: 'var(--text-3)', fontSize: 11.5, cursor: 'pointer', transition: 'color .15s' }}>Clear</button>
                </div>
              </>
            ) : (
              <button onClick={() => slidesInput.current?.click()} style={dropBtn}>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--panel-3)', color: 'var(--text-2)', display: 'grid', placeItems: 'center' }}><Icon name="upload" size={19} sw={1.9} /></span>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>Drop slides or click to browse</span>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>PDF · PPTX · KEY · PNG · JPG</span>
              </button>
            )}
          </div>

          {/* TRANSCRIPT */}
          <div style={uploadCardStyle(dragT, hasTranscript)}
            onDragOver={(e) => { e.preventDefault(); if (dragTarget !== 'transcript') setDragTarget('transcript') }}
            onDragLeave={() => dragTarget && setDragTarget(null)}
            onDrop={(e) => { e.preventDefault(); setDragTarget(null); loadTranscriptFile(e.dataTransfer.files[0]) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: 'color-mix(in srgb,#f43f5e 16%,transparent)', color: '#f43f5e', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="speech" size={15} sw={1.8} /></span>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Transcript</span>
              <div style={{ flex: 1 }} />
              <div style={{ display: 'flex', gap: 3, background: 'var(--panel-3)', padding: 3, borderRadius: 9 }}>
                <button onClick={() => setUploadTab('file')} style={tabStyle(uploadTab === 'file')}>Upload</button>
                <button onClick={() => setUploadTab('paste')} style={tabStyle(uploadTab === 'paste')}>Paste</button>
              </div>
            </div>
            {uploadTab === 'file' && hasTranscript && (
              <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 12, background: 'var(--panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ color: '#f43f5e', flex: 'none' }}><Icon name="doc" size={15} sw={1.7} /></span>
                  <span style={{ fontSize: 12.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{transcriptName || 'transcript.txt'}</span>
                  <div style={{ flex: 1 }} />
                  <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)', flex: 'none' }}>{tWords ? `${tWords.toLocaleString()} words` : ''}</span>
                </div>
                <p style={{ margin: 0, fontSize: 11.5, lineHeight: 1.5, color: 'var(--text-3)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{tText.trim().slice(0, 180)}{tText.trim().length > 180 ? '…' : ''}</p>
                <button onClick={() => { setTranscriptName(null); setTranscriptText('') }} style={{ marginTop: 9, height: 22, padding: 0, border: 'none', background: 'transparent', color: 'var(--text-3)', fontSize: 11.5, cursor: 'pointer', transition: 'color .15s' }}>Remove</button>
              </div>
            )}
            {uploadTab === 'paste' && (
              <textarea value={tText} onChange={(e) => { const v = e.target.value; setTranscriptText(v); setTranscriptName(v.trim() ? 'Pasted transcript' : null) }} placeholder="Paste your transcript here…"
                style={{ width: '100%', height: 152, resize: 'none', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--panel)', color: 'var(--text)', fontFamily: 'Inter,system-ui,sans-serif', fontSize: 12.5, lineHeight: 1.55, padding: 11, outline: 'none' }} />
            )}
            {uploadTab === 'file' && !hasTranscript && (
              <button onClick={() => transcriptInput.current?.click()} style={dropBtn}>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--panel-3)', color: 'var(--text-2)', display: 'grid', placeItems: 'center' }}><Icon name="doc" size={15} sw={1.7} /></span>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>Drop transcript or click to browse</span>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>VTT · SRT · TXT</span>
              </button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12, padding: '9px 11px', borderRadius: 10, background: 'var(--panel-3)' }}>
              <span style={{ width: 26, height: 26, borderRadius: 7, background: 'var(--panel)', color: 'var(--text-2)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="mic" size={14} sw={1.8} /></span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)' }}>Record live voice</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Coach you as you rehearse</div>
              </div>
              <div style={{ flex: 1 }} />
              <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--text-3)', border: '1px solid var(--border)', borderRadius: 20, padding: '3px 9px', flex: 'none' }}>Soon</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 22 }}>
          <button onClick={onStart} style={{ height: 40, padding: 0, border: 'none', background: 'transparent', color: 'var(--text-3)', fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'color .15s', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <FilledPlay size={12} />Try the sample pitch
          </button>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{readyHint}</span>
          <button onClick={() => ready && onStart()} style={startBtnStyle}>Start coaching<Icon name="arrow" size={14} sw={2} /></button>
        </div>

        <input type="file" ref={slidesInput} onChange={(e) => { addSlides(e.target.files); e.target.value = '' }} accept=".pdf,.ppt,.pptx,.key,image/*" multiple style={{ display: 'none' }} />
        <input type="file" ref={transcriptInput} onChange={(e) => { loadTranscriptFile(e.target.files[0]); e.target.value = '' }} accept=".vtt,.srt,.txt,text/plain" style={{ display: 'none' }} />
      </div>
    </div>
  )
}
