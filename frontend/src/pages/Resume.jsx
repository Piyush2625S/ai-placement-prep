import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import API from '../api/axios'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export default function Resume() {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [resume, setResume] = useState('')
  const [fileName, setFileName] = useState('')
  const [tips, setTips] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [extracting, setExtracting] = useState(false)

  const extractText = async (file) => {
    setExtracting(true)
    setError('')
    try {
      if (file.size > 5 * 1024 * 1024) {
        setError('Please upload a PDF or TXT file under 5MB.')
        return
      }

      if (file.type === 'text/plain') {
        const text = await file.text()
        setResume(text)
        setFileName(file.name)
        return
      }

      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      if (!isPdf) {
        setError('Please upload a PDF or TXT file.')
        return
      }

      const arrayBuffer = await file.arrayBuffer()

      const pdfjs = await import('pdfjs-dist/build/pdf.mjs')
      pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) })
      const pdf = await loadingTask.promise

      let fullText = ''
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        const strings = content.items.map(item => item.str).join(' ')
        fullText += strings + '\n'
      }

      const cleaned = fullText.replace(/\s+/g, ' ').trim()

      if (cleaned.length < 30) {
        setError('Could not extract text. PDF may be image-based or encrypted.')
        return
      }

      setResume(cleaned)
      setFileName(file.name)

    } catch (err) {
      console.error('PDF error:', err)
      setError('Failed to read PDF. Try saving it as a different PDF version or use a TXT file.')
    } finally {
      setExtracting(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) extractText(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) extractText(file)
  }

  const handleDragOver = (e) => { e.preventDefault(); setDragging(true) }
  const handleDragLeave = () => setDragging(false)

  const analyze = async () => {
    if (!resume.trim()) return
    setLoading(true)
    setError('')
    setTips(null)
    try {
      const { data } = await API.post('/questions/resume', { resume })
      setTips(data)
    } catch {
      setError('Failed to analyze resume. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setTips(null)
    setResume('')
    setFileName('')
    setError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'Inter, sans-serif', display: 'flex', flexDirection: 'column' }}>

      {/* Navbar */}
      <nav className="nav">
        <Link to="/" className="nav-logo" style={{ textDecoration: 'none' }}>
          prep<span>AI</span>
        </Link>
        <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}
          style={{ fontSize: '13px', padding: '8px 18px' }}>
          ← Dashboard
        </button>
      </nav>

      <main className="resume-main" style={{ flex: 1, maxWidth: '780px', margin: '0 auto', width: '100%', padding: 'clamp(32px, 5vw, 56px) clamp(16px, 4vw, 40px)' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            fontFamily: 'Baloo 2, sans-serif', fontSize: '12px', fontWeight: '700',
            color: 'var(--coral)', letterSpacing: '0.06em', textTransform: 'uppercase',
            marginBottom: '12px',
          }}>
            Resume analyzer
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 4vw, 30px)', marginBottom: '8px' }}>
            Get AI feedback on your resume
          </h1>
          <p style={{ fontSize: '15px', maxWidth: '520px' }}>
            Upload your resume as a PDF or TXT file. Get a score out of 10, strengths, problems, and exact action items — placement-focused.
          </p>
        </div>

        {!tips && (
          <>
            {/* Upload zone */}
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload resume PDF or TXT"
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileRef.current?.click() }}
              onClick={() => fileRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className="resume-upload"
              style={{
                border: `2px dashed ${dragging ? 'var(--coral)' : fileName ? 'var(--indigo-2)' : 'var(--line)'}`,
                borderRadius: 'var(--radius)',
                padding: '48px 32px',
                textAlign: 'center',
                cursor: 'pointer',
                background: dragging
                  ? 'rgba(255,111,89,0.04)'
                  : fileName
                    ? 'rgba(107,91,154,0.04)'
                    : 'var(--bg-card)',
                transition: 'all 0.2s ease',
                marginBottom: '16px',
              }}
            >
              <input
                id="resume-file"
                aria-label="Resume file"
                ref={fileRef}
                type="file"
                accept=".pdf,.txt"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              {extracting ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                  <div role="status" aria-label="Reading resume" style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    border: '3px solid var(--line)', borderTop: '3px solid var(--coral)',
                    animation: 'spin 0.7s linear infinite',
                  }} />
                  <p style={{ fontSize: '14px', color: 'var(--muted)' }}>Reading your resume...</p>
                </div>
              ) : fileName ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '14px',
                    background: 'rgba(107,91,154,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '24px',
                  }}>
                    📄
                  </div>
                  <div>
                    <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '15px', fontWeight: '700', color: 'var(--indigo)', marginBottom: '4px' }}>
                      {fileName}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
                      {resume.length} characters extracted · Click to change file
                    </div>
                  </div>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    padding: '4px 12px', borderRadius: '999px',
                    background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)',
                    fontSize: '12px', fontWeight: '600', color: '#16a34a',
                    fontFamily: 'Baloo 2, sans-serif',
                  }}>
                    ✓ Ready to analyze
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '56px', height: '56px', borderRadius: '16px',
                    background: '#EFEAF9',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '26px',
                  }}>
                    📤
                  </div>
                  <div>
                    <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '16px', fontWeight: '700', color: 'var(--indigo)', marginBottom: '6px' }}>
                      Drop your resume here
                    </div>
                    <div style={{ fontSize: '14px', color: 'var(--muted)' }}>
                      or <span style={{ color: 'var(--coral)', fontWeight: '600' }}>click to browse</span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '8px' }}>
                      PDF or TXT · Max 5MB
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && <div className="error-box" role="alert" style={{ marginBottom: '16px' }}>{error}</div>}

            {/* Optional: manual text fallback */}
            {fileName && resume && (
              <details style={{ marginBottom: '16px' }}>
                <summary style={{ fontSize: '13px', color: 'var(--muted)', cursor: 'pointer', marginBottom: '8px' }}>
                  Preview extracted text ↓
                </summary>
                <label htmlFor="resume-preview" style={{ display: 'block', fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>Preview extracted text</label>
                <textarea
                  id="resume-preview"
                  value={resume}
                  onChange={e => setResume(e.target.value)}
                  rows={8}
                  style={{
                    width: '100%', padding: '14px',
                    background: 'var(--bg)', border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-sm)', color: 'var(--ink)',
                    fontFamily: 'Inter, sans-serif', fontSize: '13px',
                    lineHeight: '1.6', resize: 'vertical', outline: 'none',
                  }}
                />
                <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '6px' }}>
                  You can edit the extracted text before analyzing.
                </p>
              </details>
            )}

            <button className="btn btn-primary" onClick={analyze}
              disabled={!resume.trim() || loading}
              style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '12px', marginBottom: '40px' }}>
              {loading ? (
                <span role="status" aria-label="Analyzing resume" style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
                  <span aria-hidden="true" style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                  Analyzing your resume...
                </span>
              ) : 'Analyze resume →'}
            </button>
          </>
        )}

        {/* Results */}
        {tips && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Score */}
            <div className="card" style={{ padding: '28px', display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%', flexShrink: 0,
                background: tips.score >= 7 ? 'rgba(34,197,94,0.1)' : tips.score >= 4 ? 'rgba(245,158,11,0.1)' : 'rgba(255,111,89,0.1)',
                border: `3px solid ${tips.score >= 7 ? '#22C55E' : tips.score >= 4 ? '#f59e0b' : 'var(--coral)'}`,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{
                  fontFamily: 'Baloo 2, sans-serif', fontSize: '26px', fontWeight: '800', lineHeight: 1,
                  color: tips.score >= 7 ? '#22C55E' : tips.score >= 4 ? '#f59e0b' : 'var(--coral)',
                }}>
                  {tips.score}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: '600' }}>/10</span>
              </div>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '17px', fontWeight: '700', color: 'var(--indigo)', marginBottom: '6px' }}>
                  Overall score: {tips.score}/10
                </div>
                <p style={{ fontSize: '14px', lineHeight: 1.65, color: 'var(--muted)' }}>{tips.summary}</p>
              </div>
            </div>

            {/* Strengths */}
            {tips.strengths?.length > 0 && (
              <div style={{ padding: '22px 24px', background: 'rgba(34,197,94,0.05)', border: '1.5px solid rgba(34,197,94,0.2)', borderRadius: 'var(--radius)' }}>
                <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '13px', fontWeight: '700', color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '14px' }}>
                  ✓ Strengths
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {tips.strengths.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <span style={{ color: '#22C55E', fontWeight: '700', flexShrink: 0 }}>✓</span>
                      <p style={{ fontSize: '14px', color: 'var(--ink)', lineHeight: 1.65 }}>{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Improvements */}
            {tips.improvements?.length > 0 && (
              <div style={{ padding: '22px 24px', background: 'rgba(255,111,89,0.05)', border: '1.5px solid rgba(255,111,89,0.2)', borderRadius: 'var(--radius)' }}>
                <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '13px', fontWeight: '700', color: 'var(--coral)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '14px' }}>
                  ✗ Needs improvement
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {tips.improvements.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--coral)', fontWeight: '700', flexShrink: 0 }}>✗</span>
                      <p style={{ fontSize: '14px', color: 'var(--ink)', lineHeight: 1.65 }}>{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action items */}
            {tips.actionItems?.length > 0 && (
              <div className="card" style={{ padding: '22px 24px' }}>
                <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '13px', fontWeight: '700', color: 'var(--indigo)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '14px' }}>
                  Action items
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {tips.actionItems.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <div style={{
                        width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                        background: 'var(--indigo)', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '11px', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif',
                      }}>
                        {i + 1}
                      </div>
                      <p style={{ fontSize: '14px', color: 'var(--ink)', lineHeight: 1.65 }}>{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button className="btn btn-ghost" onClick={reset}
              style={{ alignSelf: 'flex-start', padding: '10px 20px', fontSize: '13px' }}>
              ← Analyze another resume
            </button>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--line)',
        padding: '24px clamp(16px, 4vw, 48px)',
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '12px',
        background: 'var(--bg-card)',
      }}>
        <Link to="/" className="nav-logo" style={{ textDecoration: 'none' }}>prep<span>AI</span></Link>
        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>© 2026 prepAI. Built for placement season.</div>
      </footer>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}