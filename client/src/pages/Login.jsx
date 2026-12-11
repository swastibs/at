import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'

function describeError(error) {
  const message = error instanceof Error ? error.message : 'Unable to sign in.'
  const errors = Array.isArray(error?.errors) ? error.errors : []
  return errors.length ? `${message}: ${errors.join(', ')}` : message
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate(location.state?.from?.pathname || location.state?.from || '/dashboard', {
        replace: true,
      })
    } catch (submitError) {
      setError(describeError(submitError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-form-content">
      <p className="auth-kicker">Sign in</p>
      <h1>Good to have you back.</h1>
      <p className="auth-description">Pick up right where your momentum left off.</p>
      <div className="auth-separator"><span />or use email<span /></div>
      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email</label>
        <input
          autoComplete="email"
          className="field"
          id="login-email"
          placeholder="you@example.com"
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <div className="auth-password-label">
          <label htmlFor="login-password">Password</label>
        </div>
        <div className="auth-password-field">
          <input
            autoComplete="current-password"
            className="field"
            id="login-password"
            placeholder="Your password"
            required
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="auth-password-toggle"
            onClick={() => setVisible((value) => !value)}
            type="button"
          >
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
              viewBox="0 0 24 24"
            >
              <path d={visible
                ? 'M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8m3.3 3.1A10.7 10.7 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 4.1-4.9m3.2-1.6A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.1 4'
                : 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'} />
            </svg>
          </button>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" disabled={loading} type="submit">
          {loading ? 'Signing in…' : 'Sign in'}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </form>
      <p className="auth-switch-copy">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </div>
  )
}
