import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import SiteNav from '../components/SiteNav.jsx'

function describeError(error) {
  const message = error instanceof Error ? error.message : 'Email verification failed.'
  const errors = Array.isArray(error?.errors) ? error.errors : []
  return errors.length ? `${message}: ${errors.join(', ')}` : message
}

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const { verifyEmail } = useAuth()
  const navigate = useNavigate()
  const token = searchParams.get('token')
  const [status, setStatus] = useState(token ? 'verifying' : 'error')
  const [error, setError] = useState(token ? '' : 'Missing token')
  const verification = useRef({ token: null, promise: null })

  useEffect(() => {
    let active = true

    if (!token) {
      return () => {
        active = false
      }
    }

    // In development, copy the verification token from the backend console if SMTP/Mailtrap isn't configured.
    if (verification.current.token !== token) {
      verification.current = { token, promise: verifyEmail(token) }
    }

    verification.current.promise
      .then(() => {
        if (active) setStatus('success')
      })
      .catch((verificationError) => {
        if (active) {
          setError(describeError(verificationError))
          setStatus('error')
        }
      })

    return () => {
      active = false
    }
  }, [token, verifyEmail])

  return (
    <div className="ref-site ref-status-site">
      <div aria-hidden="true" className="ref-grid-background" />
      <SiteNav />
      <main className="ref-main app-status-main">
        <section aria-live="polite" className="app-card app-status-card">
          <span className={`app-status-icon is-${status}`} aria-hidden="true">
            {status === 'success' ? '✓' : status === 'error' ? '!' : '…'}
          </span>
          <p className="ref-eyebrow">Account verification</p>
          {status === 'idle' || status === 'verifying' ? (
            <>
              <h1>Verifying your email</h1>
              <p className="app-muted">We&apos;re confirming your email address. This should only take a moment.</p>
            </>
          ) : null}
          {status === 'success' && (
            <>
              <h1>Email verified</h1>
              <p className="app-muted">Your account is ready. Sign in to continue.</p>
              <button className="ref-primary-link app-status-action" onClick={() => navigate('/login')} type="button">
                Go to sign in
              </button>
            </>
          )}
          {status === 'error' && (
            <>
              <h1>Verification failed</h1>
              <p className="app-error" role="alert">{error}</p>
              <Link className="ref-outline-link app-status-action" to="/login">Go to sign in</Link>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
