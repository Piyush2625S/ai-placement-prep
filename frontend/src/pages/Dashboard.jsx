import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import API from '../api/axios'

const COMPANIES = [
  { id: 'google',    name: 'Google',          tag: 'FAANG',   domain: 'google.com'    },
  { id: 'amazon',    name: 'Amazon',          tag: 'FAANG',   domain: 'amazon.com'    },
  { id: 'microsoft', name: 'Microsoft',       tag: 'FAANG',   domain: 'microsoft.com' },
  { id: 'meta',      name: 'Meta',            tag: 'FAANG',   domain: 'meta.com'      },
  { id: 'apple',     name: 'Apple',           tag: 'FAANG',   domain: 'apple.com'     },
  { id: 'flipkart',  name: 'Flipkart',        tag: 'Product', domain: 'flipkart.com'  },
  { id: 'uber',      name: 'Uber',            tag: 'Product', domain: 'uber.com'      },
  { id: 'razorpay',  name: 'Razorpay',        tag: 'Product', domain: 'razorpay.com'  },
  { id: 'phonepe',   name: 'PhonePe',         tag: 'Product', domain: 'phonepe.com'   },
  { id: 'paytm',     name: 'Paytm',           tag: 'Product', domain: 'paytm.com'     },
  { id: 'swiggy',    name: 'Swiggy',          tag: 'Startup', domain: 'swiggy.com'    },
  { id: 'zepto',     name: 'Zepto',           tag: 'Startup', domain: 'zeptonow.com'  },
  { id: 'cred',      name: 'CRED',            tag: 'Startup', domain: 'cred.club'     },
  { id: 'meesho',    name: 'Meesho',          tag: 'Startup', domain: 'meesho.com'    },
  { id: 'groww',     name: 'Groww',           tag: 'Startup', domain: 'groww.in'      },
  { id: 'tcs',       name: 'TCS',             tag: 'Service', domain: 'tcs.com'       },
  { id: 'infosys',   name: 'Infosys',         tag: 'Service', domain: 'infosys.com'   },
  { id: 'wipro',     name: 'Wipro',           tag: 'Service', domain: 'wipro.com'     },
  { id: 'cognizant', name: 'Cognizant',       tag: 'Service', domain: 'cognizant.com' },
  { id: 'accenture', name: 'Accenture',       tag: 'Service', domain: 'accenture.com' },
  { id: 'startup',   name: 'Generic Startup', tag: 'Startup', domain: null            },
  { id: 'product',   name: 'Generic Product', tag: 'Product', domain: null            },
]

// ── Company-specific syllabus ─────────────────────────
const SYLLABUS = {
  FAANG: {
    dsa:       { topics: ['Arrays & Strings', 'Trees & Graphs', 'Dynamic Programming', 'Backtracking', 'Heap & Priority Queue', 'Sliding Window'], level: 'Hard' },
    technical: { topics: ['OOP Design', 'OS Concepts', 'DBMS & SQL', 'System Design', 'Computer Networks', 'Low Level Design'], level: 'Hard' },
    aptitude:  { topics: ['Quantitative Aptitude', 'Logical Reasoning', 'Data Interpretation', 'Verbal Ability'], level: 'Medium' },
    hr:        { topics: ['Leadership Principles', 'Conflict Resolution', 'Project Deep-dive', 'Culture Fit', 'Career Goals'], level: 'Medium' },
  },
  Product: {
    dsa:       { topics: ['Arrays & Strings', 'Linked Lists', 'Binary Search', 'Trees', 'Dynamic Programming', 'Hashing'], level: 'Medium–Hard' },
    technical: { topics: ['OOP Principles', 'DBMS & SQL', 'REST APIs', 'System Design Basics', 'OS Fundamentals'], level: 'Medium' },
    aptitude:  { topics: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability'], level: 'Medium' },
    hr:        { topics: ['Behavioural Questions', 'Situational Scenarios', 'Team Collaboration', 'Goal Setting'], level: 'Easy–Medium' },
  },
  Startup: {
    dsa:       { topics: ['Arrays & Strings', 'Linked Lists', 'Sorting & Searching', 'Basic Trees', 'Recursion'], level: 'Easy–Medium' },
    technical: { topics: ['JavaScript/Python Basics', 'REST APIs', 'Database Design', 'Version Control', 'Basic System Design'], level: 'Easy–Medium' },
    aptitude:  { topics: ['Basic Quant', 'Logical Puzzles', 'Verbal Ability'], level: 'Easy' },
    hr:        { topics: ['Startup Mindset', 'Adaptability', 'Ownership', 'Team Culture', 'Motivation'], level: 'Easy' },
  },
  Service: {
    dsa:       { topics: ['Arrays & Strings', 'Patterns', 'Basic Sorting', 'Simple Recursion', 'Linked Lists'], level: 'Easy–Medium' },
    technical: { topics: ['OOP Basics', 'DBMS & SQL', 'Basic Networking', 'Software Development Life Cycle'], level: 'Easy' },
    aptitude:  { topics: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'], level: 'Medium' },
    hr:        { topics: ['Communication Skills', 'Teamwork', 'Strengths & Weaknesses', 'Why This Company', 'Career Goals'], level: 'Easy' },
  },
}

const ROUNDS = [
  { id: 'dsa',       name: 'DSA',       desc: 'Data structures & algorithms' },
  { id: 'technical', name: 'Technical', desc: 'CS fundamentals & system design' },
  { id: 'aptitude',  name: 'Aptitude',  desc: 'Quant, logical, verbal' },
  { id: 'hr',        name: 'HR',        desc: 'Behavioural & culture fit' },
]

const TAG_COLORS = {
  FAANG:   { bg: '#EFEAF9', color: '#4B3F72', border: '#D5CCEF' },
  Product: { bg: '#EAF4FB', color: '#2A7DA8', border: '#BFE0F0' },
  Startup: { bg: '#FFF1EE', color: '#C94B2A', border: '#FFCFC6' },
  Service: { bg: '#F0F0F0', color: '#555',    border: '#DCDCDC' },
}

// ── Count-up ──────────────────────────────────────────
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!target || typeof target !== 'number') return
    let cur = 0
    const step = target / (duration / 16)
    const t = setInterval(() => {
      cur += step
      if (cur >= target) { setValue(target); clearInterval(t) }
      else setValue(Math.floor(cur))
    }, 16)
    return () => clearInterval(t)
  }, [target])
  return value
}

function CountUp({ target }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!target) return
    let cur = 0
    const step = target / 40
    const t = setInterval(() => {
      cur += step
      if (cur >= target) { setVal(target); clearInterval(t) }
      else setVal(Math.floor(cur))
    }, 20)
    return () => clearInterval(t)
  }, [target])
  return <>{val}</>
}

// ── Profile Dropdown ──────────────────────────────────
function ProfileDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const initial = user.name?.[0]?.toUpperCase() || '?'
  const displayName = user.name?.split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') || ''
  const fields = [
    { label: 'Course',       value: user.course      },
    { label: 'College',      value: user.college     },
    { label: 'Passing year', value: user.passingYear },
    { label: 'Target role',  value: user.targetRole  },
  ].filter(f => f.value)

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: '36px', height: '36px', borderRadius: '50%',
        background: open ? 'var(--indigo)' : '#EFEAF9',
        border: `1.5px solid ${open ? 'var(--indigo)' : 'var(--line)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', fontSize: '13px', fontWeight: '700',
        color: open ? '#fff' : 'var(--indigo)',
        fontFamily: 'Baloo 2, sans-serif',
        transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        {initial}
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '44px', right: 0, width: '240px',
          background: 'var(--bg-card)', border: '1px solid var(--line)',
          borderRadius: 'var(--radius)', boxShadow: '0 12px 36px rgba(75,63,114,0.16)',
          overflow: 'hidden', zIndex: 200,
          animation: 'dropIn 0.2s cubic-bezier(0.34,1.56,0.64,1)',
        }}>
          <div style={{ padding: '16px', borderBottom: '1px solid var(--line)', background: '#FAFAF8' }}>
            <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '15px', fontWeight: '700', color: 'var(--indigo)' }}>{displayName}</div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>{user.email}</div>
          </div>
          {fields.length > 0 && (
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--line)' }}>
              {fields.map(f => (
                <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{f.label}</span>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)' }}>{f.value}</span>
                </div>
              ))}
            </div>
          )}
          <div style={{ padding: '8px' }}>
            <button onClick={onLogout} style={{
              width: '100%', padding: '8px 10px', background: 'none', border: 'none',
              borderRadius: '8px', textAlign: 'left', cursor: 'pointer',
              fontSize: '13px', color: 'var(--coral)', fontFamily: 'Inter, sans-serif', fontWeight: '500',
            }}
              onMouseEnter={e => e.currentTarget.style.background = '#FFF1EE'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Company Card ──────────────────────────────────────
function CompanyCard({ company, sessions, onStart, visible, onSpotlight }) {
  const [expanded,      setExpanded]      = useState(false)
  const [selectedRound, setSelectedRound] = useState(null)
  const tc            = TAG_COLORS[company.tag]
  const totalSessions = Object.values(sessions).reduce((a, b) => a + b, 0)
  const syllabus      = SYLLABUS[company.tag] || SYLLABUS.Service

  const roundSyllabus = selectedRound ? syllabus[selectedRound.id] : null

  return (
    <div
      className="spotlight-card"
      onMouseMove={onSpotlight}
      style={{
        background: 'var(--bg-card)',
        border: `1.5px solid ${expanded ? 'var(--indigo-2)' : 'var(--line)'}`,
        borderRadius: 'var(--radius)',
        transition: 'border-color 0.2s, box-shadow 0.25s, opacity 0.5s, transform 0.5s',
        boxShadow: expanded ? '0 12px 36px rgba(75,63,114,0.14)' : '0 2px 8px rgba(75,63,114,0.06)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
      }}>

      {/* Header button */}
      <button onClick={() => { setExpanded(e => !e); setSelectedRound(null) }} style={{
        width: '100%', padding: '16px 18px', background: 'none', border: 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        cursor: 'pointer', textAlign: 'left', fontFamily: 'Inter, sans-serif',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '38px', height: '38px', borderRadius: '10px',
            background: tc.bg, border: `1px solid ${tc.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, overflow: 'hidden',
          }}>
            {company.domain ? (
              <img src={`https://www.google.com/s2/favicons?domain=${company.domain}&sz=64`}
                alt={company.name} width={22} height={22} style={{ objectFit: 'contain' }}
                onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }} />
            ) : null}
            <span style={{
              display: company.domain ? 'none' : 'flex',
              alignItems: 'center', justifyContent: 'center',
              width: '100%', height: '100%',
              fontSize: '12px', fontWeight: '700', color: tc.color,
              fontFamily: 'Baloo 2, sans-serif',
            }}>
              {company.name[0]}
            </span>
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--ink)', fontFamily: 'Baloo 2, sans-serif' }}>
              {company.name}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '1px' }}>
              {totalSessions > 0
                ? `${totalSessions} session${totalSessions > 1 ? 's' : ''} done`
                : 'Not started'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            padding: '3px 10px', background: tc.bg, color: tc.color,
            border: `1px solid ${tc.border}`, borderRadius: '999px',
            fontSize: '10px', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif',
            textTransform: 'uppercase', letterSpacing: '0.04em',
          }}>
            {company.tag}
          </span>
          <span style={{
            fontSize: '14px', color: 'var(--muted)', display: 'inline-block',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0)',
            transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          }}>↓</span>
        </div>
      </button>

      {/* Expanded content */}
      <div style={{
        maxHeight: expanded ? '600px' : '0',
        overflow: 'hidden',
        transition: 'max-height 0.4s cubic-bezier(0.19,1,0.22,1)',
      }}>
        <div style={{ borderTop: '1px solid var(--line)', padding: '18px 18px 20px' }}>

          {/* Round tiles */}
          <p style={{
            fontSize: '11px', fontWeight: '700', color: 'var(--muted)',
            textTransform: 'uppercase', letterSpacing: '0.06em',
            marginBottom: '10px', fontFamily: 'Baloo 2, sans-serif',
          }}>
            Progress · Select a round
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '8px', marginBottom: '16px' }}>
            {ROUNDS.map(r => {
              const count      = sessions[r.id] || 0
              const isSelected = selectedRound?.id === r.id
              return (
                <button key={r.id} onClick={() => setSelectedRound(isSelected ? null : r)} style={{
                  padding: '12px 6px',
                  background: isSelected ? 'var(--indigo)' : count > 0 ? '#EFEAF9' : 'var(--bg)',
                  border: `1.5px solid ${isSelected ? 'var(--indigo)' : count > 0 ? 'var(--indigo-2)' : 'var(--line)'}`,
                  borderRadius: '10px', cursor: 'pointer',
                  textAlign: 'center', fontFamily: 'Inter, sans-serif',
                  transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
                  transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                }}>
                  <div style={{
                    fontSize: '20px', fontWeight: '800', lineHeight: 1,
                    fontFamily: 'Baloo 2, sans-serif',
                    color: isSelected ? '#fff' : count > 0 ? 'var(--indigo)' : 'var(--ink)',
                  }}>
                    {count}
                  </div>
                  <div style={{
                    fontSize: '9px', fontWeight: '700', marginTop: '5px',
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                    color: isSelected ? 'rgba(255,255,255,0.75)' : 'var(--muted)',
                  }}>
                    {r.name}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Syllabus — shows when round selected */}
          {roundSyllabus && (
            <div style={{
              marginBottom: '16px', padding: '14px 16px',
              background: '#EFEAF9', border: '1px solid #D5CCEF',
              borderRadius: '10px',
              animation: 'fadeIn 0.25s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{
                  fontFamily: 'Baloo 2, sans-serif', fontSize: '12px', fontWeight: '700',
                  color: 'var(--indigo)', textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  {selectedRound.name} Syllabus — {company.name}
                </span>
                <span style={{
                  padding: '2px 8px', borderRadius: '999px',
                  background: 'rgba(255,111,89,0.12)', color: 'var(--coral)',
                  fontSize: '10px', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif',
                }}>
                  {roundSyllabus.level}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {roundSyllabus.topics.map(topic => (
                  <span key={topic} style={{
                    padding: '4px 10px',
                    background: 'rgba(75,63,114,0.08)',
                    color: 'var(--indigo)',
                    border: '1px solid rgba(75,63,114,0.15)',
                    borderRadius: '999px',
                    fontSize: '12px', fontWeight: '500',
                    fontFamily: 'Inter, sans-serif',
                  }}>
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* CTA row */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            paddingTop: '14px', borderTop: '1px solid var(--line)',
          }}>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              {selectedRound
                ? `Ready to start ${selectedRound.name}`
                : 'Select a round above to begin'}
            </p>
            <button className="btn btn-primary"
              disabled={!selectedRound}
              onClick={() => onStart(company, selectedRound)}
              style={{ padding: '9px 22px', fontSize: '13px', borderRadius: '999px' }}>
              Start →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Stat Card ─────────────────────────────────────────
function StatCard({ label, value, color, visible }) {
  const displayed = useCountUp(typeof value === 'number' ? value : 0)
  return (
    <div style={{
      padding: '22px 24px', background: 'var(--bg-card)',
      border: '1px solid var(--line)', borderRadius: 'var(--radius)',
      boxShadow: '0 2px 8px rgba(75,63,114,0.06)',
      transition: 'transform 0.2s, box-shadow 0.2s, opacity 0.5s',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      cursor: 'default',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(75,63,114,0.13)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(75,63,114,0.06)' }}
    >
      <div style={{
        fontFamily: 'Baloo 2, sans-serif', fontSize: '38px', fontWeight: '800',
        color, lineHeight: 1, letterSpacing: '-0.02em',
      }}>
        {typeof value === 'number' ? displayed : value}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '6px', fontWeight: '500' }}>
        {label}
      </div>
    </div>
  )
}

// ── Dashboard ─────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate()
  const user     = JSON.parse(localStorage.getItem('user') || '{}')

  const [filterTag,   setFilterTag]   = useState('All')
  const [summary,     setSummary]     = useState({})
  const [stats,       setStats]       = useState({ totalSessions: 0, roundsPracticed: 0, companiesTried: 0 })
  const [loadingData, setLoadingData] = useState(true)
  const [visible,     setVisible]     = useState(false)
  const [mouse,       setMouse]       = useState({ x: 0, y: 0 })

  // Parallax: track cursor as -1..1 offset from center of viewport
  useEffect(() => {
    const handleMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = (e.clientY / window.innerHeight) * 2 - 1
      setMouse({ x, y })
    }
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  // Spotlight glow: tracks cursor position inside a card, sets CSS vars for the radial gradient
  const handleSpotlight = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--sx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--sy', `${e.clientY - rect.top}px`)
  }

  useEffect(() => {
    setLoadingData(true)
    API.get('/sessions/summary')
      .then(({ data }) => { setSummary(data.summary || {}); setStats(data.stats || {}) })
      .catch(err => console.error('Summary fetch failed:', err.message))
      .finally(() => {
        setLoadingData(false)
        // Trigger animations after data loads
        setTimeout(() => setVisible(true), 80)
      })
  }, [])

  // Readiness meter
  useEffect(() => {
    const fill = document.getElementById('meterFill')
    if (!fill) return
    const update = () => {
      const scrolled = window.scrollY
      const max = document.body.scrollHeight - window.innerHeight
      fill.style.height = max > 0 ? Math.min(100, (scrolled / max) * 100) + '%' : '0%'
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  const logout      = () => { localStorage.clear(); navigate('/login') }
  const handleStart = (company, round) => {
    navigate(`/session?company=${company.id}&companyName=${company.name}&round=${round.id}&roundName=${round.name}`)
  }

  const firstName  = user.name?.split(' ')[0] || 'there'
  const firstName2 = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase()
  const hour       = new Date().getHours()
  const greeting   = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const tags       = ['All', 'FAANG', 'Product', 'Startup', 'Service']
  const filtered   = filterTag === 'All' ? COMPANIES : COMPANIES.filter(c => c.tag === filterTag)

return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', position: 'relative' }}>

      {/* Background — gradient + orbs + dot grid */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        {/* Soft gradient base */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 80% 60% at 20% 10%, rgba(75,63,114,0.07) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 80%, rgba(110,193,228,0.07) 0%, transparent 60%)',
        }} />
        {/* Rotating mesh glow — adds depth, same 3 accent colors only */}
        <div className="mesh-glow" />

        {/* Floating orbs, wrapped so cursor parallax doesn't fight the existing float animation */}
        <div className="orb-parallax" style={{ transform: `translate(${mouse.x * 18}px, ${mouse.y * 18}px)` }}>
          <div className="orb orb-1" style={{ opacity: 0.12, width: '500px', height: '500px' }} />
        </div>
        <div className="orb-parallax" style={{ transform: `translate(${mouse.x * -26}px, ${mouse.y * -26}px)` }}>
          <div className="orb orb-2" style={{ opacity: 0.10, width: '380px', height: '380px' }} />
        </div>
        <div className="orb-parallax" style={{ transform: `translate(${mouse.x * 14}px, ${mouse.y * -14}px)` }}>
          <div className="orb orb-3" style={{ opacity: 0.08, width: '300px', height: '300px' }} />
        </div>

        {/* Dot grid — slow drift */}
        <div className="dot-grid" style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(75,63,114,0.08) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
        }} />
      </div>

      {/* Readiness meter */}
      <div className="meter-rail">
        <span className="meter-label">READINESS</span>
        <div className="meter-track">
          <div className="meter-fill" id="meterFill" />
        </div>
      </div>

      {/* Navbar */}
      <nav className="nav" style={{ position: 'sticky', zIndex: 100 }}>
        <Link to="/" className="nav-logo" style={{ textDecoration: 'none' }}>
          prep<span>AI</span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => navigate('/resume')} style={{
            background: 'none', border: 'none', fontSize: '14px', fontWeight: '500',
            color: 'var(--muted)', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            transition: 'color 0.15s',
          }}
            onMouseEnter={e => e.target.style.color = 'var(--ink)'}
            onMouseLeave={e => e.target.style.color = 'var(--muted)'}
          >
            Resume tips
          </button>
          <ProfileDropdown user={user} onLogout={logout} />
        </div>
      </nav>

      {/* Main */}
      <main style={{
        flex: 1, maxWidth: '860px', margin: '0 auto', width: '100%',
        padding: 'clamp(32px, 5vw, 60px) clamp(16px, 4vw, 48px)',
        position: 'relative', zIndex: 1,
      }}>

        {/* Greeting */}
        <div style={{
          marginBottom: '40px',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.6s ease, transform 0.6s ease',
        }}>
          {/* Eyebrow */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            fontFamily: 'Baloo 2, sans-serif', fontSize: '12px', fontWeight: '700',
            color: 'var(--indigo-2)', background: '#EFEAF9',
            padding: '5px 14px', borderRadius: '999px', marginBottom: '14px',
            letterSpacing: '0.02em',
          }}>
            <span className="pulse" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--coral)', display: 'inline-block' }} />
            Your prep dashboard
          </div>

          <h1 style={{ marginBottom: '8px', fontSize: 'clamp(26px, 4vw, 38px)', letterSpacing: '-0.02em' }}>
            {greeting},{' '}
            <span style={{
              background: 'linear-gradient(135deg, var(--indigo) 0%, var(--indigo-2) 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              {firstName2}.
            </span>
          </h1>

          <p style={{ fontSize: '15px', color: 'var(--muted)' }}>
            {user.course && user.passingYear
              ? `${user.course} · ${user.college || 'College'} · Class of ${user.passingYear}`
              : 'Pick a company and round to start prepping.'}
          </p>

          {!loadingData && stats.totalSessions > 0 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              marginTop: '14px', padding: '7px 16px',
              background: 'linear-gradient(135deg, rgba(255,111,89,0.1), rgba(255,111,89,0.06))',
              border: '1px solid rgba(255,111,89,0.25)',
              borderRadius: '999px',
            }}>
              <span style={{ fontSize: '14px' }}>🔥</span>
              <span style={{ fontSize: '13px', color: 'var(--coral)', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif' }}>
                {stats.totalSessions} session{stats.totalSessions > 1 ? 's' : ''} done — keep going
              </span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{
          display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
          gap: '14px', marginBottom: '44px',
        }}>
          {[
            { label: 'Sessions done',    value: loadingData ? '—' : stats.totalSessions,   color: 'var(--indigo)', accent: '#EFEAF9', delay: 0   },
            { label: 'Rounds practiced', value: loadingData ? '—' : stats.roundsPracticed, color: 'var(--coral)',  accent: '#FFF1EE', delay: 80  },
            { label: 'Companies tried',  value: loadingData ? '—' : stats.companiesTried,  color: '#2A7DA8',       accent: '#EAF4FB', delay: 160 },
          ].map((s) => (
            <div key={s.label} style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(20px)',
              transition: `opacity 0.5s ease ${s.delay}ms, transform 0.5s ease ${s.delay}ms`,
            }}>
              <div
                className="spotlight-card"
                onMouseMove={handleSpotlight}
                style={{
                  padding: '22px 24px',
                  background: `linear-gradient(135deg, var(--bg-card) 60%, ${s.accent})`,
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius)',
                  boxShadow: '0 4px 16px rgba(75,63,114,0.08)',
                  transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s',
                  cursor: 'default',
                  position: 'relative', overflow: 'hidden',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(75,63,114,0.14)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(75,63,114,0.08)' }}
              >
                {/* Decorative circle */}
                <div style={{
                  position: 'absolute', right: '-16px', top: '-16px',
                  width: '80px', height: '80px', borderRadius: '50%',
                  background: s.accent, opacity: 0.6,
                }} />
                {loadingData ? (
                  <div className="shimmer stat-skeleton" style={{ position: 'relative' }} />
                ) : (
                  <div style={{
                    fontFamily: 'Baloo 2, sans-serif', fontSize: '40px', fontWeight: '800',
                    color: s.color, lineHeight: 1, letterSpacing: '-0.02em',
                    position: 'relative',
                  }}>
                    {typeof s.value === 'number'
                      ? <CountUp target={s.value} />
                      : s.value}
                  </div>
                )}
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '6px', fontWeight: '500' }}>
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Companies header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: '16px',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.5s ease 0.3s',
        }}>
          <div>
            <h2 style={{ fontSize: '20px', marginBottom: '2px' }}>Companies</h2>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              {filtered.length} companies · click to expand
            </p>
          </div>
          <div className="filter-scroll" style={{ display: 'flex', gap: '6px' }}>
            {tags.map(t => (
              <button key={t} onClick={() => setFilterTag(t)} style={{
                padding: '6px 14px',
                background: filterTag === t ? 'var(--indigo)' : 'rgba(255,255,255,0.8)',
                color: filterTag === t ? '#fff' : 'var(--muted)',
                border: `1.5px solid ${filterTag === t ? 'var(--indigo)' : 'var(--line)'}`,
                borderRadius: '999px', fontSize: '12px', fontWeight: '600',
                cursor: 'pointer', fontFamily: 'Baloo 2, sans-serif',
                transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
                whiteSpace: 'nowrap',
                backdropFilter: 'blur(8px)',
              }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Company list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((company, i) => (
            <div key={company.id} style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(16px)',
              transition: `opacity 0.4s ease ${Math.min(i * 35, 500)}ms, transform 0.4s ease ${Math.min(i * 35, 500)}ms`,
            }}>
              <CompanyCard
                company={company}
                sessions={summary[company.id] || { dsa: 0, technical: 0, aptitude: 0, hr: 0 }}
                onStart={handleStart}
                visible={visible}
                onSpotlight={handleSpotlight}
              />
            </div>
          ))}
        </div>

      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--line)',
        padding: '24px clamp(16px, 4vw, 48px)',
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '12px',
        background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(12px)',
        position: 'relative', zIndex: 1,
      }}>
        <Link to="/" className="nav-logo" style={{ textDecoration: 'none' }}>
          prep<span>AI</span>
        </Link>
        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>© 2026 prepAI. Built for placement season.</div>
      </footer>

      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 768px) {
          .stats-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  )
}