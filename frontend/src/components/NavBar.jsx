import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function NavBar() {
  const { token, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link className="brand" to="/">
          <span className="brand-mark">SP</span>
          <span className="brand-copy">
            SwiftParcel
            <small>Courier, made clear.</small>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {token ? (
            <>
              {role === 'agent' ? (
                <Link to="/agent">Agent panel</Link>
              ) : (
                <>
                  <Link to="/book">Book a parcel</Link>
                  <Link to="/my-parcels">My parcels</Link>
                </>
              )}
              <button className="nav-logout" type="button" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default NavBar
