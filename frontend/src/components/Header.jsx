
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Header() {

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const { user, loading, logout } = useAuth()

  const navigate = useNavigate()

  const navLinks = [
    { name: 'Home', link: '/' },
    { name: 'About', link: '/about' },
    { name: 'Services', link: '/services' },
    { name: 'How It Works', link: '/#how-it-works' },
    { name: 'Pricing', link: '/pricing' },
    { name: 'Contact', link: '/contact' },
  ]

  // Handle customer logout
  async function handleLogout() {

    try {

      setLogoutError('')

      await logout()

      setIsMenuOpen(false)

      navigate('/')

    } catch (error) {

      setLogoutError(error.message)

    }

  }

  return (

    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B1020]/90 backdrop-blur-xl">

      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Company Logo */}
        <Link to="/" className="text-2xl font-bold tracking-wider">
          LUMIN<span className="text-purple-500">Λ</span>L
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">

          {navLinks.map((item) => (

            <Link
              key={item.name}
              to={item.link}
              className="text-sm text-gray-300 transition hover:text-purple-400"
            >
              {item.name}
            </Link>

          ))}

        </nav>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-4 md:flex">

          {loading ? (

            <span className="text-sm text-gray-400">
              Checking...
            </span>

          ) : user ? (

            <>

              <span className="text-sm text-gray-300">
                Welcome, {user.full_name}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold transition hover:border-red-500 hover:text-red-400"
              >
                Logout
              </button>

            </>

          ) : (

            <>

              <Link
                to="/login"
                className="text-sm font-semibold text-gray-300 transition hover:text-purple-400"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-purple-600 px-6 py-3 text-sm font-semibold transition hover:bg-purple-500"
              >
                Get Started
              </Link>

            </>

          )}

        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="text-2xl text-white md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>

        {/* Mobile Navigation */}
        {isMenuOpen && (

          <nav className="absolute left-0 top-full flex w-full flex-col gap-5 border-t border-white/10 bg-[#0B1020] p-6 md:hidden">

            {navLinks.map((item) => (

              <Link
                key={item.name}
                to={item.link}
                onClick={() => setIsMenuOpen(false)}
                className="text-gray-300 transition hover:text-purple-400"
              >
                {item.name}
              </Link>

            ))}

            {!loading && user ? (

              <>

                <p className="text-sm text-gray-300">
                  Welcome, {user.full_name}
                </p>

                <button
                  onClick={handleLogout}
                  className="rounded-full border border-red-500/30 px-5 py-3 text-center font-semibold text-red-400"
                >
                  Logout
                </button>

              </>

            ) : !loading ? (

              <>

                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-center font-semibold text-gray-300"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-full bg-purple-600 px-5 py-3 text-center font-semibold"
                >
                  Get Started
                </Link>

              </>

            ) : (

              <p className="text-sm text-gray-400">
                Checking account...
              </p>

            )}

          </nav>

        )}

      </div>

      {logoutError && (
        <p role="alert" className="bg-red-500/10 p-2 text-center text-sm text-red-300">
          {logoutError}
        </p>
      )}

    </header>

  )

}

export default Header