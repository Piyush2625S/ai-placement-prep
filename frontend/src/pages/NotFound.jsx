import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
      <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '48px 24px' }}>
        <Link to="/" className="nav-logo" style={{ display: 'inline-block', marginBottom: '24px' }}>prep<span>AI</span></Link>
        <h1 style={{ marginBottom: '12px' }}>Page not found</h1>
        <p style={{ marginBottom: '28px', color: 'var(--muted)' }}>This page does not exist, but your prep plan is still right where you left it.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" to="/" style={{ minHeight: '44px' }}>Back to home</Link>
          <Link className="btn btn-ghost" to="/dashboard" style={{ minHeight: '44px' }}>Go to dashboard</Link>
        </div>
      </div>
    </main>
  )
}
