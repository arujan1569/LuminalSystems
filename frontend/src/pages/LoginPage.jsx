import DemoAuthPage from './DemoAuthPage'
import { API_BASE_URL, DEMO_MODE } from '../config/api'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import {
  Mail,
  Lock,
  LogIn,
  ArrowLeft
} from 'lucide-react'

function LoginPage() {
  const { refreshAuth } = useAuth()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [user, setUser] = useState(null)

  async function handleSubmit(event) {

    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const data = {
      email: formData.get('email'),
      password: formData.get('password')
    }

    try {

      setLoading(true)
      setError('')
      setSuccess('')
      setUser(null)

      // Send login request to PHP
      const response = await fetch(
        `${API_BASE_URL}/api/login.php`,
        {
          method: 'POST',

          credentials: 'include',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(data)
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Login failed.'
        )
      }
const authenticatedUser = await refreshAuth()

if (!authenticatedUser) {
  throw new Error(
    'Login succeeded, but session verification failed.'
  )
}

setUser(authenticatedUser)

setSuccess(
  'Welcome back, ' + authenticatedUser.full_name + '!'
)

      form.reset()

    } catch (err) {

      setError(
        err.message || 'Something went wrong. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }

  return (

    <section className="min-h-screen bg-[#0B1020] px-6 py-24">

      <div className="mx-auto max-w-md">

        {/* Back to Home */}
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-purple-400"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* Login Card */}
        <div className="rounded-2xl border border-white/10 bg-[#171D35] p-8 shadow-xl md:p-10">

          {/* Heading */}
          <div className="mb-8 text-center">

            <div className="mb-5 flex justify-center">

              <div className="rounded-2xl bg-purple-500/10 p-4 text-purple-400">
                <LogIn size={32} />
              </div>

            </div>

            <h1 className="text-3xl font-bold text-white">
              Welcome Back
            </h1>

            <p className="mt-3 text-sm text-gray-400">
              Sign in to your Luminal Systems account.
            </p>

          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Email */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-300">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="email"
                  name="email"
                  required
                  maxLength={190}
                  autoComplete="email"
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />

              </div>

            </div>

            {/* Password */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-300">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="password"
                  name="password"
                  required
                  maxLength={72}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />

              </div>

            </div>

            {/* Error */}
            {error && (

              <p
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
              >
                {error}
              </p>

            )}

            {/* Success */}
            {success && (

              <div
                role="status"
                className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300"
              >

                {success}

                <p className="mt-2 text-xs">
                  You are successfully authenticated.
                </p>

              </div>

            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-purple-600 px-6 py-4 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {loading ? 'Signing In...' : 'Sign In'}

              <LogIn size={19} />

            </button>

          </form>

          {/* Registration Link */}
          <p className="mt-8 text-center text-sm text-gray-400">

            Don't have an account?

            {' '}

            <Link
              to="/register"
              className="font-semibold text-purple-400 transition hover:text-purple-300"
            >
              Create Account
            </Link>

          </p>

          {user && (
            <Link
              to="/"
              className="mt-5 block text-center text-sm text-purple-400 hover:text-purple-300"
            >
              Continue to Home â†’
            </Link>
          )}

        </div>

      </div>

    </section>

  )

}

export default DEMO_MODE ? DemoAuthPage : LoginPage

