import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const customer = await login(email, password)
      navigate(customer.role === 'agent' ? '/agent' : '/my-parcels')
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          'Unable to sign in. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="login-layout">
      <div className="login-intro">
        <p className="eyebrow">SwiftParcel delivery network</p>
        <h1>Every delivery, on the right track.</h1>
        <p>
          Book a courier, follow its journey, and keep every shipment in one
          simple place.
        </p>
        <div className="intro-route" aria-hidden="true">
          <span className="route-node" />
          <span className="route-line" />
          <span className="route-node route-node-end" />
        </div>
        <p className="intro-caption">A clearer way to send what matters.</p>
      </div>

      <div className="form-panel login-panel">
        <div className="panel-heading">
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to SwiftParcel</h2>
          <p>Use your customer or agent account to continue.</p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              autoComplete="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button button-primary button-wide" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default LoginPage
