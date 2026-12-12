import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import API from '../api/axios'

// ── Data ──────────────────────────────────────────────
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

const ROUNDS = [
  { id: 'dsa',       name: 'DSA',       desc: 'Arrays, trees, graphs, DP'        },
  { id: 'technical', name: 'Technical', desc: 'CS fundamentals, OOP, DBMS, OS'   },
  { id: 'aptitude',  name: 'Aptitude',  desc: 'Quant, logical, verbal'           },
  { id: 'hr',        name: 'HR',        desc: 'Behavioural, culture fit'         },
]

const COMPANY_TIERS = {
  google:'FAANG',amazon:'FAANG',microsoft:'FAANG',meta:'FAANG',apple:'FAANG',
  flipkart:'Product',uber:'Product',razorpay:'Product',phonepe:'Product',paytm:'Product',
  swiggy:'Startup',zepto:'Startup',cred:'Startup',meesho:'Startup',groww:'Startup',
  tcs:'Service',infosys:'Service',wipro:'Service',cognizant:'Service',accenture:'Service',
  startup:'Startup',product:'Product',
}

const SYLLABUS = {
  FAANG: {
    dsa:       { topics: ['Arrays & Strings','Trees & Graphs','Dynamic Programming','Backtracking','Heap','Sliding Window'], level: 'Hard' },
    technical: { topics: ['OOP Design','OS Concepts','DBMS & SQL','System Design','Networks','Low Level Design'], level: 'Hard' },
    aptitude:  { topics: ['Quant Aptitude','Logical Reasoning','Data Interpretation','Verbal'], level: 'Medium' },
    hr:        { topics: ['Leadership Principles','Conflict Resolution','Project Deep-dive','Culture Fit'], level: 'Medium' },
  },
  Product: {
    dsa:       { topics: ['Arrays & Strings','Linked Lists','Binary Search','Trees','DP','Hashing'], level: 'Medium–Hard' },
    technical: { topics: ['OOP Principles','DBMS & SQL','REST APIs','System Design Basics','OS'], level: 'Medium' },
    aptitude:  { topics: ['Quant Aptitude','Logical Reasoning','Verbal'], level: 'Medium' },
    hr:        { topics: ['Behavioural','Situational','Team Collaboration','Goal Setting'], level: 'Easy–Medium' },
  },
  Startup: {
    dsa:       { topics: ['Arrays & Strings','Linked Lists','Sorting & Searching','Basic Trees','Recursion'], level: 'Easy–Medium' },
    technical: { topics: ['JS/Python Basics','REST APIs','Database Design','Version Control'], level: 'Easy–Medium' },
    aptitude:  { topics: ['Basic Quant','Logical Puzzles','Verbal'], level: 'Easy' },
    hr:        { topics: ['Startup Mindset','Adaptability','Ownership','Team Culture'], level: 'Easy' },
  },
  Service: {
    dsa:       { topics: ['Arrays & Strings','Patterns','Basic Sorting','Simple Recursion'], level: 'Easy–Medium' },
    technical: { topics: ['OOP Basics','DBMS & SQL','Basic Networking','SDLC'], level: 'Easy' },
    aptitude:  { topics: ['Quant Aptitude','Logical Reasoning','Verbal','Data Interpretation'], level: 'Medium' },
    hr:        { topics: ['Communication','Teamwork','Strengths & Weaknesses','Why This Company'], level: 'Easy' },
  },
}

const TAG = {
  FAANG:   { bg: '#F0EDFF', color: '#4B3F72', border: '#D5CCEF', dot: '#4B3F72' },
  Product: { bg: '#EAF4FB', color: '#2A7DA8', border: '#BFE0F0', dot: '#2A7DA8' },
  Startup: { bg: '#FFF1EE', color: '#C94B2A', border: '#FFCFC6', dot: '#FF6F59' },
  Service: { bg: '#F4F4F5', color: '#52525B', border: '#E4E4E7', dot: '#71717A' },
}

// ── Helpers ───────────────────────────────────────────
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  const hrs  = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 2)   return 'just now'
  if (mins < 60)  return `${mins}m ago`
  if (hrs  < 24)  return `${hrs}h ago`
  if (days === 1) return 'yesterday'
  if (days < 7)   return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function pct(total, max) { return max > 0 ? Math.round((total / max) * 100) : 0 }

function scoreColor(p) {
  if (p >= 70) return { text: '#16a34a', bg: 'rgba(22,163,74,0.08)', border: 'rgba(22,163,74,0.2)' }
  if (p >= 45) return { text: '#d97706', bg: 'rgba(217,119,6,0.08)',  border: 'rgba(217,119,6,0.2)'  }
  return           { text: '#dc2626', bg: 'rgba(220,38,38,0.08)',  border: 'rgba(220,38,38,0.2)'  }
}

// ── Icons ─────────────────────────────────────────────
const Icon = {
  home:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  company: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  resume:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
  logout:  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  warn:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  clock:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  spark:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
}

// ── Sidebar ───────────────────────────────────────────
function Sidebar({ user, onLogout }) {
  const navigate  = useNavigate()
  const location  = useLocation()
  const firstName = user.name?.split(' ')[0]?.charAt(0).toUpperCase() +
                    (user.name?.split(' ')[0]?.slice(1).toLowerCase() || '') || '?'
  const initial   = firstName[0]

  const navItems = [
    { label: 'Dashboard', icon: Icon.home,    path: '/dashboard' },
    { label: 'Companies', icon: Icon.company, path: '/dashboard#companies' },
    { label: 'Resume',    icon: Icon.resume,  path: '/resume'    },
  ]

  return (
    <aside style={{
      width: '220px', flexShrink: 0,
      height: '100vh', position: 'sticky', top: 0,
      background: '#fff',
      borderRight: '1px solid #E7E4EE',
      display: 'flex', flexDirection: 'column',
      padding: '0',
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid #F0EDF6' }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span style={{ fontFamily: 'Baloo 2, sans-serif', fontWeight: '800', fontSize: '20px', color: '#4B3F72', letterSpacing: '-0.02em' }}>
            prep<span style={{ color: '#FF6F59' }}>AI</span>
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav style={{ padding: '12px 10px', flex: 1 }}>
        <p style={{ fontSize: '10px', fontWeight: '700', color: '#8A8496', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 10px', marginBottom: '6px' }}>
          Menu
        </p>
        {navItems.map(item => {
          const active = location.pathname === item.path || (item.path === '/dashboard' && location.pathname === '/dashboard')
          return (
            <button key={item.label} onClick={() => navigate(item.path)} style={{
              width: '100%', padding: '9px 12px',
              display: 'flex', alignItems: 'center', gap: '10px',
              background: active ? '#F0EDFF' : 'none',
              border: 'none', borderRadius: '8px',
              cursor: 'pointer', textAlign: 'left',
              color: active ? '#4B3F72' : '#8A8496',
              fontSize: '14px', fontWeight: active ? '600' : '500',
              fontFamily: 'Inter, sans-serif',
              marginBottom: '2px',
              transition: 'all 0.15s',
            }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#FAFAF8'; e.currentTarget.style.color = '#2B2438' } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#8A8496' } }}
            >
              {item.icon}
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* User block */}
      <div style={{ padding: '16px', borderTop: '1px solid #F0EDF6' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #4B3F72, #6B5B9A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: '700', color: '#fff',
            fontFamily: 'Baloo 2, sans-serif', flexShrink: 0,
          }}>
            {initial}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#2B2438', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'Baloo 2, sans-serif' }}>
              {firstName}
            </div>
            <div style={{ fontSize: '11px', color: '#8A8496', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.course || 'Student'}
            </div>
          </div>
        </div>
        <button onClick={onLogout} style={{
          width: '100%', padding: '8px 10px',
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'none', border: '1px solid #E7E4EE',
          borderRadius: '8px', cursor: 'pointer',
          fontSize: '13px', color: '#8A8496',
          fontFamily: 'Inter, sans-serif', fontWeight: '500',
          transition: 'all 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = '#FFF1EE'; e.currentTarget.style.color = '#FF6F59'; e.currentTarget.style.borderColor = '#FFCFC6' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#8A8496'; e.currentTarget.style.borderColor = '#E7E4EE' }}
        >
          {Icon.logout}
          Sign out
        </button>
      </div>
    </aside>
  )
}

function MobileNavigation({ user, onLogout, open, onClose }) {
  const navigate = useNavigate()
  const location = useLocation()
  const drawerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  const go = (path) => {
    navigate(path)
    onClose()
  }

  const navItems = [
    { label: 'Dashboard', icon: Icon.home, path: '/dashboard' },
    { label: 'Companies', icon: Icon.company, path: '/dashboard#companies' },
    { label: 'Resume', icon: Icon.resume, path: '/resume' },
  ]

  return (
    <>
      {open && (
        <button aria-label="Close navigation" onClick={onClose} style={{
          position: 'fixed', inset: 0, zIndex: 119,
          background: 'rgba(43,36,56,0.28)', border: 'none', cursor: 'pointer',
        }} />
      )}
      <aside ref={drawerRef} aria-hidden={!open} style={{
        position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 120,
        width: 'min(280px, 82vw)', background: 'var(--bg-card)',
        borderRight: '1px solid var(--line)', boxShadow: 'var(--shadow-card)',
        transform: open ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease', display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ height: '64px', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--line)' }}>
          <Link to="/" className="nav-logo" onClick={onClose}>prep<span>AI</span></Link>
          <button className="btn btn-ghost" aria-label="Close navigation" onClick={onClose} style={{ width: '44px', height: '44px', padding: 0, borderRadius: '50%' }}>×</button>
        </div>
        <nav style={{ padding: '12px', flex: 1 }}>
          {navItems.map(item => {
            const active = item.path === '/dashboard' && location.pathname === '/dashboard'
            return (
              <button key={item.label} onClick={() => go(item.path)} style={{
                width: '100%', minHeight: '44px', marginBottom: '4px', padding: '10px 12px',
                display: 'flex', alignItems: 'center', gap: '10px', border: 'none',
                borderRadius: '8px', background: active ? '#EFEAF9' : 'transparent',
                color: active ? 'var(--indigo)' : 'var(--muted)', fontWeight: '600',
              }}>
                {item.icon}{item.label}
              </button>
            )
          })}
        </nav>
        <div style={{ padding: '16px', borderTop: '1px solid var(--line)' }}>
          <button className="btn btn-ghost" onClick={onLogout} style={{ width: '100%', minHeight: '44px' }}>{Icon.logout} Sign out</button>
        </div>
      </aside>
    </>
  )
}

// ── Company row (table-style) ─────────────────────────
function CompanyRow({ company, sessions, onStart, expanded, onToggle }) {
  const [selectedRound, setSelectedRound] = useState(null)
  const tc            = TAG[company.tag]
  const tier          = COMPANY_TIERS[company.id] || 'Product'
  const syllabus      = SYLLABUS[tier] || SYLLABUS.Product
  const totalSessions = Object.values(sessions).reduce((a, b) => a + b, 0)
  const roundSyllabus = selectedRound ? syllabus[selectedRound.id] : null

  useEffect(() => {
    if (!expanded) setSelectedRound(null)
  }, [expanded])

  return (
    <div style={{
      border: `1px solid ${expanded ? '#4B3F72' : '#E7E4EE'}`,
      borderRadius: '10px', overflow: 'hidden',
      background: '#fff',
      boxShadow: expanded ? '0 4px 16px rgba(75,63,114,0.08)' : '0 1px 2px rgba(43,36,56,0.04)',
      transition: 'border-color 0.15s, box-shadow 0.15s',
      marginBottom: '8px',
    }}>
      {/* Row header */}
      <button aria-expanded={expanded} aria-controls={`company-panel-${company.id}`} onClick={() => onToggle(company.id)} className="company-row-header" style={{
        width: '100%', padding: '12px 16px',
        background: 'none', border: 'none',
        display: 'grid',
        gridTemplateColumns: '36px 1fr 80px 80px 80px 80px 90px 28px',
        alignItems: 'center', gap: '12px',
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
        textAlign: 'left',
      }}>
        {/* Logo */}
        <div style={{
          width: '36px', height: '36px', borderRadius: '8px',
          background: tc.bg, border: `1px solid ${tc.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', flexShrink: 0,
        }}>
          {company.domain
            ? <img src={`https://www.google.com/s2/favicons?domain=${company.domain}&sz=64`}
                alt={company.name} width={20} height={20} style={{ objectFit: 'contain' }}
                onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }} />
            : null}
          <span style={{ display: company.domain ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', fontSize: '11px', fontWeight: '700', color: tc.color, fontFamily: 'Baloo 2, sans-serif' }}>
            {company.name[0]}
          </span>
        </div>

        {/* Name + tag */}
        <div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#2B2438', fontFamily: 'Baloo 2, sans-serif', lineHeight: 1.2 }}>
            {company.name}
          </div>
          <span style={{ display: 'inline-block', marginTop: '3px', padding: '1px 7px', background: tc.bg, color: tc.color, border: `1px solid ${tc.border}`, borderRadius: '999px', fontSize: '9px', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {company.tag}
          </span>
        </div>

        <div className="company-mobile-meta" style={{ textAlign: 'right' }}>
          <span style={{ display: 'inline-flex', padding: '4px 8px', background: tc.bg, color: tc.color, border: `1px solid ${tc.border}`, borderRadius: '999px', fontSize: '11px', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif' }}>
            {totalSessions} sessions
          </span>
        </div>

        {/* Round counts */}
        {ROUNDS.map(r => {
          const count = sessions[r.id] || 0
          return (
            <div className="company-round-count" key={r.id} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: '700', color: count > 0 ? '#4B3F72' : '#D5CCEF', fontFamily: 'Baloo 2, sans-serif', lineHeight: 1 }}>
                {count}
              </div>
              <div style={{ fontSize: '9px', color: '#8A8496', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {r.name}
              </div>
            </div>
          )
        })}

        {/* Total sessions */}
        <div className="company-total" style={{ textAlign: 'center' }}>
          {totalSessions > 0 ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 8px', background: '#F0EDFF', color: '#4B3F72', borderRadius: '999px', fontSize: '12px', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif' }}>
              {totalSessions} done
            </span>
          ) : (
            <span style={{ fontSize: '12px', color: '#D5CCEF' }}>—</span>
          )}
        </div>

        {/* Expand arrow */}
        <div className="company-expand" style={{
          fontSize: '12px', color: '#8A8496',
          transform: expanded ? 'rotate(180deg)' : 'rotate(0)',
          transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1)',
          textAlign: 'center',
        }}>↓</div>
      </button>

      {/* Column headers — show only on first row via CSS trick — skip, add static header instead */}

      {/* Expanded panel */}
      <div id={`company-panel-${company.id}`} style={{
        maxHeight: expanded ? 'var(--company-panel-height, 500px)' : '0',
        opacity: expanded ? 1 : 0,
        visibility: expanded ? 'visible' : 'hidden',
        overflow: 'hidden',
        transition: expanded
          ? 'max-height 300ms ease, opacity 300ms ease, visibility 0s'
          : 'max-height 300ms ease, opacity 300ms ease, visibility 0s 300ms',
      }} className="company-expanded" aria-hidden={!expanded} inert={!expanded ? '' : undefined}>
        <div style={{ borderTop: '1px solid #F0EDF6', padding: '16px 20px 20px', background: '#FAFAF8' }}>

          <p style={{ fontSize: '11px', fontWeight: '700', color: '#8A8496', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px', fontFamily: 'Baloo 2, sans-serif' }}>
            Select a round to begin
          </p>

          <div className="company-round-grid" style={{ marginBottom: '16px' }}>
            {ROUNDS.map(r => {
              const count = sessions[r.id] || 0
              const isSel = selectedRound?.id === r.id
              return (
                <button key={r.id} onClick={() => setSelectedRound(isSel ? null : r)} style={{
                  padding: '14px 10px',
                  background: isSel ? '#4B3F72' : count > 0 ? '#F0EDFF' : '#fff',
                  border: `1.5px solid ${isSel ? '#4B3F72' : count > 0 ? '#D5CCEF' : '#E7E4EE'}`,
                  borderRadius: '10px', cursor: 'pointer', textAlign: 'center',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'all 0.18s cubic-bezier(0.34,1.56,0.64,1)',
                  transform: isSel ? 'scale(1.03)' : 'scale(1)',
                  boxShadow: isSel ? '0 4px 12px rgba(75,63,114,0.2)' : 'none',
                }}>
                  <div style={{ fontSize: '22px', fontWeight: '800', lineHeight: 1, fontFamily: 'Baloo 2, sans-serif', color: isSel ? '#fff' : count > 0 ? '#4B3F72' : '#D5CCEF' }}>
                    {count}
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: '600', marginTop: '5px', color: isSel ? 'rgba(255,255,255,0.8)' : '#8A8496' }}>
                    {r.name}
                  </div>
                  <div style={{ fontSize: '10px', color: isSel ? 'rgba(255,255,255,0.55)' : '#C4C0CC', marginTop: '2px', lineHeight: 1.3 }}>
                    {r.desc.split(',')[0]}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Syllabus */}
          {roundSyllabus && (
            <div style={{ marginBottom: '16px', padding: '14px 16px', background: '#F0EDFF', border: '1px solid #D5CCEF', borderRadius: '10px', animation: 'fadeSlide 0.2s ease' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '12px', fontWeight: '700', color: '#4B3F72', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {selectedRound.name} topics · {company.name}
                </span>
                <span style={{ padding: '2px 8px', borderRadius: '999px', background: 'rgba(255,111,89,0.1)', color: '#FF6F59', fontSize: '10px', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif' }}>
                  {roundSyllabus.level}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {roundSyllabus.topics.map(t => (
                  <span key={t} style={{ padding: '3px 10px', background: 'rgba(75,63,114,0.08)', color: '#4B3F72', border: '1px solid rgba(75,63,114,0.12)', borderRadius: '999px', fontSize: '11px', fontWeight: '500' }}>{t}</span>
                ))}
              </div>
            </div>
          )}

          <div className="company-start-row">
            <p style={{ fontSize: '13px', color: '#8A8496' }}>
              {selectedRound ? `${company.name} · ${selectedRound.name} · 5 questions · AI feedback` : 'Select a round above to begin'}
            </p>
            <button
              disabled={!selectedRound}
              onClick={() => onStart(company, selectedRound)}
              style={{
                padding: '10px 24px', borderRadius: '999px',
                background: selectedRound ? '#FF6F59' : '#E7E4EE',
                color: selectedRound ? '#fff' : '#8A8496',
                border: 'none', cursor: selectedRound ? 'pointer' : 'not-allowed',
                fontSize: '14px', fontWeight: '600',
                fontFamily: 'Inter, sans-serif',
                boxShadow: selectedRound ? '0 4px 14px rgba(255,111,89,0.3)' : 'none',
                transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
              }}
              onMouseEnter={e => { if (selectedRound) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(255,111,89,0.4)' } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = selectedRound ? '0 4px 14px rgba(255,111,89,0.3)' : 'none' }}
            >
              Start practice →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate()
  const user     = JSON.parse(localStorage.getItem('user') || '{}')

  const [summary,   setSummary]   = useState({})
  const [stats,     setStats]     = useState({ totalSessions: 0, roundsPracticed: 0, companiesTried: 0 })
  const [insights,  setInsights]  = useState({ recommendation: null, weakAreas: [], recentSessions: [] })
  const [filterTag, setFilterTag] = useState('All')
  const [search,    setSearch]    = useState('')
  const [loading,   setLoading]   = useState(true)
  const [visible,   setVisible]   = useState(false)
  const [dashboardError, setDashboardError] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [expandedId, setExpandedId] = useState(null)

  const loadDashboard = () => {
    setLoading(true)
    setDashboardError('')
    Promise.all([
      API.get('/sessions/summary'),
      API.get('/sessions/insights'),
    ])
      .then(([s, i]) => {
        setSummary(s.data.summary || {})
        setStats(s.data.stats   || {})
        setInsights(i.data      || {})
      })
      .catch(() => setDashboardError("We couldn't load your dashboard"))
      .finally(() => { setLoading(false); setTimeout(() => setVisible(true), 60) })
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const logout      = () => { localStorage.clear(); navigate('/login') }
  const handleStart = (company, round) => {
    navigate(`/session?company=${company.id}&companyName=${company.name}&round=${round.id}&roundName=${round.name}`)
  }
  const toggleCompany = (companyId) => {
    setExpandedId(current => current === companyId ? null : companyId)
  }

  const displayName = user.name?.split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') || 'there'
  const firstName   = displayName.split(' ')[0]
  const hour        = new Date().getHours()
  const greeting    = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const tags     = ['All', 'FAANG', 'Product', 'Startup', 'Service']
  const filtered = COMPANIES
    .filter(c => filterTag === 'All' || c.tag === filterTag)
    .filter(c => search === '' || c.name.toLowerCase().includes(search.toLowerCase()))

  const rec        = insights.recommendation
  const recCompany = rec ? COMPANIES.find(c => c.id === rec.company) : null

  const fade = (d = 0) => ({
    opacity:    visible ? 1 : 0,
    transform:  visible ? 'translateY(0)' : 'translateY(14px)',
    transition: `opacity 0.4s ease ${d}ms, transform 0.4s ease ${d}ms`,
  })

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)', fontFamily: 'Inter, sans-serif' }}>
      <a href="#dashboard-content" className="skip-link">Skip to content</a>

      {/* Sidebar */}
      <div className="dashboard-sidebar"><Sidebar user={user} onLogout={logout} /></div>
      <div className="dashboard-mobile-topbar mobile-topbar" style={{ position: 'fixed', left: 0, right: 0, top: 0, height: '64px', zIndex: 110, alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', background: 'var(--bg-card)', borderBottom: '1px solid var(--line)' }}>
        <Link to="/" className="nav-logo">prep<span>AI</span></Link>
        <button aria-label="Open navigation menu" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)} className="btn btn-ghost" style={{ width: '44px', height: '44px', padding: 0, borderRadius: '10px' }}><span aria-hidden="true">☰</span></button>
      </div>
      <MobileNavigation user={user} onLogout={logout} open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Main content — scrollable */}
      <div className="dashboard-content" id="dashboard-content" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Top bar */}
        <div className="dashboard-topbar" style={{
          position: 'sticky', top: 0, zIndex: 50,
          height: '56px', background: 'rgba(245,247,242,0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #E7E4EE',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 32px',
        }}>
          <div>
            <span style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '15px', fontWeight: '700', color: '#2B2438' }}>
              {greeting}, {firstName}.
            </span>
            {user.course && (
              <span style={{ fontSize: '13px', color: '#8A8496', marginLeft: '10px' }}>
                {user.course} · Class of {user.passingYear}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {!loading && stats.totalSessions > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 12px', background: '#FFF1EE', border: '1px solid #FFCFC6', borderRadius: '999px' }}>
                <span style={{ fontSize: '13px' }}>🔥</span>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#FF6F59', fontFamily: 'Baloo 2, sans-serif' }}>
                  {stats.totalSessions} sessions
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Page body */}
        <div className="dashboard-page" style={{ padding: '28px 32px', flex: 1, paddingTop: '28px' }}>

          {dashboardError && (
            <div className="card error-box" role="alert" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
              <span>{dashboardError}</span>
              <button className="btn btn-ghost" onClick={loadDashboard} style={{ minHeight: '44px' }}>Retry</button>
            </div>
          )}

          {/* ── AI Coach banner ── */}
          <div style={{ marginBottom: '24px', ...fade(0) }}>
            {loading ? (
              <div className="card shimmer" aria-label="Loading AI coach" role="status" style={{ height: '120px', borderRadius: '14px' }}>
              </div>
            ) : rec ? (
              <div style={{
                background: 'linear-gradient(135deg, #3D3163 0%, #4B3F72 40%, #6B5B9A 100%)',
                borderRadius: '14px', padding: '22px 28px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: '24px', flexWrap: 'wrap',
                position: 'relative', overflow: 'hidden',
                boxShadow: '0 8px 28px rgba(75,63,114,0.22)',
              }}>
                {/* BG texture */}
                <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '220px', height: '220px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: '-40px', right: '100px', width: '140px', height: '140px', borderRadius: '50%', background: 'rgba(255,111,89,0.07)', pointerEvents: 'none' }} />

                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
                  {/* Icon */}
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ color: '#FF6F59', display: 'flex' }}>{Icon.spark}</span>
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '10px', fontWeight: '700', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'Baloo 2, sans-serif' }}>
                        AI Coach · Recommended next
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      {recCompany?.domain && (
                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                          <img src={`https://www.google.com/s2/favicons?domain=${recCompany.domain}&sz=64`} alt={rec.companyName} width={18} height={18} style={{ objectFit: 'contain' }} />
                        </div>
                      )}
                      <span style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '20px', fontWeight: '800', color: '#fff', letterSpacing: '-0.02em' }}>
                        {rec.companyName} · {rec.roundName}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)', marginTop: '6px', lineHeight: 1.5 }}>
                      Your average score here is <span style={{ color: '#FF6F59', fontWeight: '700' }}>{rec.avgScore}%</span> across {rec.sessionCount} session{rec.sessionCount > 1 ? 's' : ''} — your weakest area right now.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const co = COMPANIES.find(c => c.id === rec.company)
                    const ro = ROUNDS.find(r => r.id === rec.round)
                    if (co && ro) handleStart(co, ro)
                  }}
                  style={{
                    padding: '12px 26px', borderRadius: '999px',
                    background: '#FF6F59', color: '#fff',
                    border: 'none', cursor: 'pointer',
                    fontSize: '14px', fontWeight: '700',
                    fontFamily: 'Inter, sans-serif',
                    boxShadow: '0 4px 16px rgba(255,111,89,0.4)',
                    flexShrink: 0, position: 'relative', zIndex: 1,
                    transition: 'transform 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 22px rgba(255,111,89,0.5)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(255,111,89,0.4)' }}
                >
                  Start practice →
                </button>
              </div>
            ) : (
              <div style={{ background: 'linear-gradient(135deg, #3D3163, #4B3F72)', borderRadius: '14px', padding: '22px 28px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 8px 28px rgba(75,63,114,0.22)' }}>
                <div style={{ fontSize: '32px' }}>🎯</div>
                <div>
                  <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '18px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Start your first session</div>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)' }}>Pick a company below, select a round, and get AI-generated questions with scored feedback.</p>
                </div>
              </div>
            )}
          </div>

          {/* ── Stats + Weak areas + Recent row ── */}
          <div className="dashboard-main-grid" style={{ marginBottom: '24px' }}>

            {/* Stats */}
            <div style={{ ...fade(80), display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {loading ? [1,2,3].map(i => (
                <div key={i} className="card shimmer" aria-label="Loading dashboard stats" role="status" style={{ height: '82px', borderRadius: '10px' }} />
              )) : [
                { label: 'Sessions done',    value: loading ? '—' : stats.totalSessions,   color: '#4B3F72' },
                { label: 'Rounds practiced', value: loading ? '—' : stats.roundsPracticed, color: '#FF6F59' },
                { label: 'Companies tried',  value: loading ? '—' : stats.companiesTried,  color: '#6EC1E4' },
              ].map(s => (
                <div key={s.label} style={{
                  padding: '16px 18px', background: '#fff',
                  border: '1px solid #E7E4EE', borderRadius: '10px',
                  display: 'flex', alignItems: 'center', gap: '14px',
                  boxShadow: '0 1px 3px rgba(43,36,56,0.05)',
                  flex: 1,
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(75,63,114,0.09)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(43,36,56,0.05)' }}
                >
                  <div style={{ width: '8px', height: '36px', borderRadius: '99px', background: s.color, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '28px', fontWeight: '800', color: s.color, lineHeight: 1 }}>{s.value}</div>
                    <div style={{ fontSize: '11px', color: '#8A8496', marginTop: '3px', fontWeight: '500' }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Weak areas */}
            <div style={{ background: '#fff', border: '1px solid #E7E4EE', borderRadius: '12px', padding: '18px', boxShadow: '0 1px 3px rgba(43,36,56,0.05)', ...fade(120) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <div style={{ color: '#FF6F59', display: 'flex' }}>{Icon.warn}</div>
                <div>
                  <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '14px', fontWeight: '700', color: '#2B2438' }}>Weak areas</div>
                  <div style={{ fontSize: '11px', color: '#8A8496' }}>From session feedback</div>
                </div>
              </div>
              {loading ? (
                <div className="shimmer" role="status" aria-label="Loading weak areas" style={{ height: '112px', borderRadius: '8px' }} />
              ) : insights.weakAreas?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  {insights.weakAreas.map(({ area, count }, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: '#FAFAF8', border: '1px solid #F0EDF6', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: i === 0 ? '#dc2626' : i === 1 ? '#d97706' : '#8A8496', flexShrink: 0 }} />
                        <span style={{ fontSize: '13px', color: '#2B2438', fontWeight: '500', textTransform: 'capitalize' }}>{area}</span>
                      </div>
                      <span style={{ fontSize: '11px', color: '#8A8496', fontWeight: '700', fontFamily: 'Baloo 2, sans-serif' }}>{count}×</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '20px', textAlign: 'center', background: '#FAFAF8', borderRadius: '8px', border: '1px dashed #E7E4EE' }}>
                  <p style={{ fontSize: '12px', color: '#8A8496', lineHeight: 1.6 }}>Complete sessions to see your weak areas here.</p>
                </div>
              )}
            </div>

            {/* Recent sessions + Resume CTA */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', ...fade(160) }}>
              {/* Recent sessions */}
              <div style={{ background: '#fff', border: '1px solid #E7E4EE', borderRadius: '12px', padding: '18px', boxShadow: '0 1px 3px rgba(43,36,56,0.05)', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <div style={{ color: '#4B3F72', display: 'flex' }}>{Icon.clock}</div>
                  <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '14px', fontWeight: '700', color: '#2B2438' }}>Recent sessions</div>
                </div>
                {loading ? (
                  <div className="shimmer" role="status" aria-label="Loading recent sessions" style={{ height: '112px', borderRadius: '8px' }} />
                ) : insights.recentSessions?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {insights.recentSessions.slice(0, 4).map((s, i) => {
                      const p   = pct(s.totalScore, s.maxScore)
                      const sc  = scoreColor(p)
                      const co  = COMPANIES.find(c => c.name === s.companyName)
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', background: '#FAFAF8', border: '1px solid #F0EDF6', borderRadius: '8px' }}>
                          {co?.domain && (
                            <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: '#F0EDFF', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                              <img src={`https://www.google.com/s2/favicons?domain=${co.domain}&sz=64`} alt={s.companyName} width={14} height={14} style={{ objectFit: 'contain' }} />
                            </div>
                          )}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#2B2438', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'Baloo 2, sans-serif' }}>{s.companyName}</div>
                            <div style={{ fontSize: '10px', color: '#8A8496' }}>{s.roundName}</div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', flexShrink: 0 }}>
                            <span style={{ padding: '1px 6px', borderRadius: '999px', background: sc.bg, border: `1px solid ${sc.border}`, fontSize: '10px', fontWeight: '700', color: sc.text, fontFamily: 'Baloo 2, sans-serif' }}>{p}%</span>
                            <span style={{ fontSize: '9px', color: '#8A8496' }}>{timeAgo(s.createdAt)}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div style={{ padding: '16px', textAlign: 'center', background: '#FAFAF8', borderRadius: '8px', border: '1px dashed #E7E4EE' }}>
                    <p style={{ fontSize: '12px', color: '#8A8496' }}>No sessions yet.</p>
                  </div>
                )}
              </div>

              {/* Resume CTA */}
              <div onClick={() => navigate('/resume')} style={{
                padding: '16px', background: '#F0EDFF',
                border: '1px solid #D5CCEF', borderRadius: '12px',
                cursor: 'pointer', transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: '12px',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = '#E8E3FF'; e.currentTarget.style.borderColor = '#4B3F72' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#F0EDFF'; e.currentTarget.style.borderColor = '#D5CCEF' }}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
                  📄
                </div>
                <div>
                  <div style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '13px', fontWeight: '700', color: '#4B3F72', marginBottom: '2px' }}>Resume Analyzer</div>
                  <div style={{ fontSize: '11px', color: '#6B5B9A' }}>Get AI feedback on your resume →</div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Companies section ── */}
          <div id="companies" style={fade(200)}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontFamily: 'Baloo 2, sans-serif', fontSize: '18px', fontWeight: '700', color: '#2B2438', marginBottom: '2px' }}>
                  Companies
                </h2>
                <p style={{ fontSize: '12px', color: '#8A8496' }}>
                  {filtered.length} of {COMPANIES.length} companies
                </p>
              </div>

              <div className="filter-scroll" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', maxWidth: '100%' }}>
                {/* Search */}
                <div style={{ position: 'relative', minWidth: '180px' }}>
                  <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#8A8496', display: 'flex', pointerEvents: 'none' }}>
                    {Icon.search}
                  </div>
                  <label htmlFor="company-search" style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Search companies</label>
                  <input
                    id="company-search"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search companies..."
                    style={{
                      padding: '7px 12px 7px 30px',
                      background: '#fff', border: '1px solid #E7E4EE',
                      borderRadius: '8px', fontSize: '13px', color: '#2B2438',
                      outline: 'none', width: '180px',
                      fontFamily: 'Inter, sans-serif',
                      transition: 'border-color 0.15s',
                    }}
                    onFocus={e => e.target.style.borderColor = '#4B3F72'}
                    onBlur={e  => e.target.style.borderColor = '#E7E4EE'}
                  />
                </div>

                {/* Filters */}
                <div className="filter-chips" style={{ display: 'flex', gap: '5px' }}>
                  {tags.map(t => (
                    <button key={t} onClick={() => setFilterTag(t)} style={{
                      padding: '5px 12px',
                      background: filterTag === t ? '#4B3F72' : '#fff',
                      color: filterTag === t ? '#fff' : '#8A8496',
                      border: `1px solid ${filterTag === t ? '#4B3F72' : '#E7E4EE'}`,
                      borderRadius: '8px', fontSize: '12px', fontWeight: '600',
                      cursor: 'pointer', fontFamily: 'Baloo 2, sans-serif',
                      transition: 'all 0.15s', whiteSpace: 'nowrap',
                    }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Column headers */}
            <div className="company-table-header" style={{
              display: 'grid',
              gridTemplateColumns: '36px 1fr 80px 80px 80px 80px 90px 28px',
              gap: '12px', padding: '8px 16px',
              borderBottom: '1px solid #E7E4EE', marginBottom: '6px',
            }}>
              <div />
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#8A8496', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Company</div>
              {ROUNDS.map(r => (
                <div key={r.id} style={{ fontSize: '10px', fontWeight: '700', color: '#8A8496', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'center' }}>{r.name}</div>
              ))}
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#8A8496', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'center' }}>Total</div>
              <div />
            </div>

            {/* Company rows */}
            {filtered.length > 0 ? filtered.map(company => (
              <CompanyRow
                key={company.id}
                company={company}
                sessions={summary[company.id] || { dsa: 0, technical: 0, aptitude: 0, hr: 0 }}
                onStart={handleStart}
                expanded={expandedId === company.id}
                onToggle={toggleCompany}
              />
            )) : (
              <div style={{ padding: '40px', textAlign: 'center', background: '#fff', border: '1px dashed #E7E4EE', borderRadius: '10px' }}>
                <p style={{ fontSize: '14px', color: '#8A8496' }}>No companies match your search.</p>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <footer style={{ borderTop: '1px solid #E7E4EE', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', flexWrap: 'wrap', gap: '8px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <span style={{ fontFamily: 'Baloo 2, sans-serif', fontWeight: '700', fontSize: '16px', color: '#4B3F72' }}>prep<span style={{ color: '#FF6F59' }}>AI</span></span>
          </Link>
          <span style={{ fontSize: '12px', color: '#8A8496' }}>© 2026 prepAI. Built for placement season.</span>
        </footer>
      </div>

      <style>{`
        @keyframes spin       { to { transform: rotate(360deg); } }
        @keyframes fadeSlide  { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  )
}