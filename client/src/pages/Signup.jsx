import { useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'

function passwordScore(password) {
  if (!password) return 0
  return [
    password.length >= 8,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length
}

export default function Signup() {
  const { signup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState([])
  const [message, setMessage] = useState('')
  const [registeredEmail, setRegisteredEmail] = useState('')
  const score = passwordScore(password)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrors([])
    setMessage('')
    setLoading(true)
    try {
      await signup(name.trim(), email.trim().toLowerCase(), password, confirmPassword)
      setRegisteredEmail(email.trim().toLowerCase())
    } catch (error) {
      const backendErrors = Array.isArray(error?.errors) ? error.errors : []
      setErrors(backendErrors)
      setMessage(error instanceof Error ? error.message : 'Unable to create your account.')
    } finally {
      setLoading(false)
    }
  }

  if (registeredEmail) {
    return (
      <div className="auth-form-content auth-success-content">
        <span className="auth-success-icon" aria-hidden="true">✓</span>
        <p className="auth-kicker auth-success-kicker">You’re one click away</p>
        <h1>Check your inbox ✉️</h1>
        <p className="auth-description">
          We sent a verification link to <strong>{registeredEmail}</strong>. Verify your email to unlock your account.
        </p>
        <Link className="auth-submit auth-success-link" to="/login">
          Go to sign in <span aria-hidden="true">→</span>
        </Link>
        <p className="auth-switch-copy">
          Wrong email? <button onClick={() => setRegisteredEmail('')} type="button">Start over</button>
        </p>
      </div>
    )
  }

  return (
    <div className="auth-form-content">
      <p className="auth-kicker">Create your account</p>
      <h1>Let’s get your streak started.</h1>
      <p className="auth-description">One account. A lot of little wins.</p>
      <div className="auth-separator"><span />or sign up with email<span /></div>
      <form className="auth-form auth-register-form" noValidate onSubmit={handleSubmit}>
        <label htmlFor="register-name">Name</label>
        <input
          autoComplete="name"
          className="field"
          id="register-name"
          placeholder="What should we call you?"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <label htmlFor="register-email">Email</label>
        <input
          autoComplete="email"
          className="field"
          id="register-email"
          placeholder="you@example.com"
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <label htmlFor="register-password">Password</label>
        <div className="auth-password-field">
          <input
            autoComplete="new-password"
            className="field"
            id="register-password"
            placeholder="Make it a good one"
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
            <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
              <path d={visible
                ? 'M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8m3.3 3.1A10.7 10.7 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 4.1-4.9m3.2-1.6A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.1 4'
                : 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'} />
            </svg>
          </button>
        </div>
        {password && (
          <div className="auth-password-strength" aria-label={`Password strength: ${score} of 4`}>
            <div className="auth-strength-bars">
              {[1, 2, 3, 4].map((level) => (
                <span className={score >= level ? `strength-${score}` : ''} key={level} />
              ))}
            </div>
            <small>{score < 2 ? 'Add more variety' : score < 4 ? 'Getting stronger' : 'Strong password'}</small>
          </div>
        )}
        <label htmlFor="register-confirm">Confirm password</label>
        <input
          autoComplete="new-password"
          className="field"
          id="register-confirm"
          placeholder="One more time"
          required
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
        {message && <p className="auth-error" role="alert">{message}</p>}
        {errors.length > 0 && (
          <ul className="auth-error-list" role="alert">
            {errors.map((error, index) => <li key={`${error}-${index}`}>{error}</li>)}
          </ul>
        )}
        <button className="auth-submit" disabled={loading} type="submit">
          {loading ? 'Creating your account…' : 'Create free account'}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </form>
      <p className="auth-switch-copy">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
      <p className="auth-free-note">✦ Free forever tier · No credit card</p>
    </div>
  )
}
