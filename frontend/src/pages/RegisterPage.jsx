import { API_BASE_URL, DEMO_MODE } from '../config/api'
import DemoAuthPage from './DemoAuthPage'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Mail,
  Phone,
  Lock,
  UserPlus,
  ArrowLeft
} from 'lucide-react'

function RegisterPage() {

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {

    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const password = formData.get('password')
    const confirmPassword = formData.get('confirm_password')

    // Check password confirmation
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {

      setLoading(true)
      setError('')
      setSuccess('')

      // Send registration information to PHP
      const response = await fetch(
        `${API_BASE_URL}/api/register.php`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            full_name: formData.get('full_name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            password: password
          })
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Registration failed.'
        )
      }

      setSuccess('Account created successfully!')

      form.reset()

    } catch (err) {

      setError(err.message || 'Something went wrong.')

    } finally {

      setLoading(false)

    }

  }

  return (

    <section className="min-h-screen bg-[#0B1020] px-6 py-20">

      <div className="mx-auto max-w-lg">

        {/* Back to Home */}
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-purple-400"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* Registration Card */}
        <div className="rounded-2xl border border-white/10 bg-[#171D35] p-8 shadow-xl md:p-10">

          {/* Heading */}
          <div className="mb-8 text-center">

            <div className="mb-5 flex justify-center">

              <div className="rounded-2xl bg-purple-500/10 p-4 text-purple-400">
                <UserPlus size={32} />
              </div>

            </div>

            <h1 className="text-3xl font-bold text-white">
              Create Your Account
            </h1>

            <p className="mt-3 text-sm text-gray-400">
              Join Luminal Systems and start your digital journey.
            </p>

          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full Name */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-300">
                Full Name
              </label>

              <div className="relative">

                <User
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  name="full_name"
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />

              </div>

            </div>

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

            {/* Phone */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-300">
                Phone Number
              </label>

              <div className="relative">

                <Phone
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="tel"
                  name="phone"
                  required
                  maxLength={30}
                  autoComplete="tel"
                  placeholder="Enter your phone number"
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
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />

              </div>

              <p className="mt-2 text-xs text-gray-500">
                Password must contain at least 8 characters.
              </p>

            </div>

            {/* Confirm Password */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-300">
                Confirm Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="password"
                  name="confirm_password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />

              </div>

            </div>

            {/* Error Message */}
            {error && (

              <p
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
              >
                {error}
              </p>

            )}

            {/* Success Message */}
            {success && (

              <p
                role="status"
                className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300"
              >
                {success}
              </p>

            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-purple-600 px-6 py-4 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {loading ? 'Creating Account...' : 'Create Account'}

              <UserPlus size={19} />

            </button>

          </form>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-gray-500">
            By creating an account, you agree to use our services responsibly.
          </p>

        </div>

      </div>

    </section>

  )

}

export default DEMO_MODE ? DemoAuthPage : RegisterPage

