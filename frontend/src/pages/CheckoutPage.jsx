import { API_BASE_URL, DEMO_MODE } from '../config/api'
import { DemoCheckoutPage } from './DemoOrderFlow'

import { useState } from 'react'
import { useLocation, Navigate, Link } from 'react-router-dom'

import {
  ShoppingCart,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  CreditCard,
  Loader2
} from 'lucide-react'

function CheckoutPage() {

  const { state } = useLocation()

  const plan = state?.plan

  const [createAccount, setCreateAccount] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  // Redirect if no pricing plan was selected
  if (!plan) {
    return <Navigate to="/pricing" replace />
  }

  // Create ePay payment session
  async function handleSubmit(event) {

    event.preventDefault()

    setNotice('')
    setError('')

    if (loading) return

    const planId = Number(plan.plan_id)

    if (!Number.isInteger(planId) || planId <= 0) {
      setError('Invalid pricing plan. Please select your package again.')
      return
    }

    const formData = new FormData(event.currentTarget)

    const paymentData = {
  plan_id: planId,
  full_name: String(formData.get('fullName') || '').trim(),
  email: String(formData.get('email') || '').trim(),
  phone: String(formData.get('phone') || '').trim(),
  address: String(formData.get('address') || '').trim(),
  create_firebase_account: createAccount
}

    try {

      setLoading(true)

      // Send payment request to PHP backend
      const response = await fetch(
        `${API_BASE_URL}/api/create_epay_payment.php`,
        {
          method: 'POST',

          // Include authenticated PHP session cookie
          credentials: 'include',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(paymentData)
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to create payment session.'
        )
      }

      // Validate ePay checkout destination
      const checkoutUrl = new URL(result.checkout_url)

      if (
        checkoutUrl.protocol !== 'https:' ||
        checkoutUrl.hostname !== 'sandbox-pay.epay.lk'
      ) {
        throw new Error('Invalid ePay checkout destination.')
      }

      setNotice('Payment session created. Redirecting to ePay...')

      // Redirect customer to ePay hosted checkout
      window.location.assign(checkoutUrl.toString())

    } catch (err) {

      console.error('ePay checkout error:', err)

      setError(
        err.message || 'Payment creation failed. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }

  return (

    <section className="min-h-screen bg-[#0B1020] px-6 py-16">

      <div className="mx-auto max-w-6xl">

        {/* Heading */}
        <Link
          to="/pricing"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-purple-400"
        >
          <ArrowLeft size={18} />
          Back to Pricing
        </Link>

        <div className="mb-12 text-center">

          <p className="mb-4 font-semibold tracking-widest text-purple-400">
            SECURE CHECKOUT
          </p>

          <h1 className="text-3xl font-bold text-white md:text-5xl">
            Complete Your <span className="text-purple-400">Order</span>
          </h1>

          <p className="mt-4 text-gray-400">
            Review your package and provide your billing details.
          </p>

        </div>

        <div className="grid gap-8 lg:grid-cols-2">

          {/* Order Summary */}
          <div className="h-fit rounded-2xl border border-white/10 bg-[#171D35] p-8">

            <div className="mb-6 flex items-center gap-3">

              <ShoppingCart size={25} className="text-purple-400" />

              <h2 className="text-2xl font-bold text-white">
                Order Summary
              </h2>

            </div>

            <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-6">

              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-purple-400">
                Selected Package
              </p>

              <h3 className="text-3xl font-bold text-white">
                {plan.name}
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                {plan.description}
              </p>

            </div>

            <div className="my-6 space-y-4">

              <div className="flex justify-between text-sm text-gray-400">
                <span>Package</span>
                <span className="text-white">{plan.name}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-400">
                <span>Payment Type</span>
                <span className="text-white">One-time</span>
              </div>

              <div className="flex justify-between border-t border-white/10 pt-5">

                <span className="font-semibold text-white">
                  Total Amount
                </span>

                <span className="text-2xl font-bold text-purple-400">
                  LKR {Number(plan.price).toLocaleString('en-US')}
                </span>

              </div>

            </div>

            <div className="flex items-center gap-3 rounded-xl bg-[#0B1020] p-4">

              <ShieldCheck size={25} className="text-green-400" />

              <p className="text-xs leading-5 text-gray-400">
                Secure payment processing through ePay Sandbox.
              </p>

            </div>

          </div>

          {/* Billing Form */}
          <div className="rounded-2xl border border-white/10 bg-[#171D35] p-8">

            <h2 className="mb-2 text-2xl font-bold text-white">
              Billing Details
            </h2>

            <p className="mb-8 text-sm text-gray-400">
              Enter your information to continue.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Full Name */}
              <div>

                <label className="mb-2 block text-sm text-gray-300">
                  Full Name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1020] px-4">

                  <UserRound size={18} className="text-purple-400" />

                  <input
                    type="text"
                    name="fullName"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent py-4 text-white outline-none placeholder:text-gray-500"
                  />

                </div>

              </div>

              {/* Email */}
              <div>

                <label className="mb-2 block text-sm text-gray-300">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1020] px-4">

                  <Mail size={18} className="text-purple-400" />

                  <input
                    type="email"
                    name="email"
                    required
                    maxLength={190}
                    placeholder="Enter your email"
                    className="w-full bg-transparent py-4 text-white outline-none placeholder:text-gray-500"
                  />

                </div>

              </div>

              {/* Phone */}
              <div>

                <label className="mb-2 block text-sm text-gray-300">
                  Phone Number
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1020] px-4">

                  <Phone size={18} className="text-purple-400" />

                  <input
                    type="tel"
                    name="phone"
                    required
                    maxLength={30}
                    placeholder="+94 XX XXX XXXX"
                    className="w-full bg-transparent py-4 text-white outline-none placeholder:text-gray-500"
                  />

                </div>

              </div>

              {/* Address */}
              <div>

                <label className="mb-2 block text-sm text-gray-300">
                  Billing Address
                </label>

                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#0B1020] px-4">

                  <MapPin size={18} className="mt-4 text-purple-400" />

                  <textarea
                    name="address"
                    required
                    maxLength={255}
                    rows="3"
                    placeholder="Enter your billing address"
                    className="w-full resize-none bg-transparent py-4 text-white outline-none placeholder:text-gray-500"
                  />

                </div>

              </div>

              {/* Account Creation Option */}
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#0B1020] p-4">

                <input
                  type="checkbox"
                  checked={createAccount}
                  onChange={(event) =>
                    setCreateAccount(event.target.checked)
                  }
                  className="mt-1 accent-purple-600"
                />

                <div>

                  <p className="font-semibold text-white">
                    Create an account for later
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    This option is not yet connected to account creation.
                  </p>

                </div>

              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-purple-600 px-6 py-4 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Creating Payment...
                  </>
                ) : (
                  <>
                    Proceed to ePay
                    <CreditCard size={19} />
                  </>
                )}

              </button>

              {/* Success Notice */}
              {notice && (

                <p
                  role="status"
                  className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300"
                >
                  {notice}
                </p>

              )}

              {/* Error Notice */}
              {error && (

                <p
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
                >
                  {error}
                </p>

              )}

            </form>

          </div>

        </div>

      </div>

    </section>

  )

}

export default DEMO_MODE ? DemoCheckoutPage : CheckoutPage

