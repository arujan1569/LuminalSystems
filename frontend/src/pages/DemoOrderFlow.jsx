import { useState } from 'react'
import {
  useLocation,
  useNavigate,
  Navigate,
  Link
} from 'react-router-dom'

import {
  ShoppingCart,
  CheckCircle2,
  UserRoundCheck,
  ArrowLeft,
  CreditCard
} from 'lucide-react'

function formatPrice(price) {
  return Number(price).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

export function DemoCheckoutPage() {

  const { state } = useLocation()
  const navigate = useNavigate()

  const plan = state?.plan

  const [createAccount, setCreateAccount] = useState(false)

  if (!plan) {
    return <Navigate to="/pricing" replace />
  }

  function handleDemoPayment(event) {

    event.preventDefault()

    const order = {
      reference: `DEMO-${Date.now()}`,
      plan_name: plan.plan_name,
      amount: Number(plan.price),
      createAccount
    }

    navigate('/checkout/return', {
      state: { demoOrder: order }
    })
  }

  return (

    <section className="min-h-screen bg-[#0B1020] px-6 py-16">

      <div className="mx-auto max-w-5xl">

        <Link
          to="/pricing"
          className="mb-8 inline-flex items-center gap-2 text-gray-400"
        >
          <ArrowLeft size={18} />
          Back to Pricing
        </Link>

        <h1 className="mb-5 text-center text-4xl font-bold text-white">
          Demo Checkout
        </h1>

        <div className="mb-8 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-center text-yellow-300">
          Demonstration mode. No real payment, account creation
          or personal information is submitted.
        </div>

        <div className="grid gap-8 md:grid-cols-2">

          <div className="h-fit rounded-2xl border border-white/10 bg-[#171D35] p-8">

            <ShoppingCart className="mb-5 text-purple-400" />

            <h2 className="mb-5 text-2xl font-bold text-white">
              Order Summary
            </h2>

            <p className="text-gray-400">Selected Package</p>

            <h3 className="mt-2 text-2xl font-bold text-white">
              {plan.plan_name}
            </h3>

            <div className="mt-8 border-t border-white/10 pt-6">

              <p className="text-gray-400">Total Amount</p>

              <p className="mt-2 text-3xl font-bold text-purple-400">
                LKR {formatPrice(plan.price)}
              </p>

            </div>

          </div>

          <form
            onSubmit={handleDemoPayment}
            className="space-y-5 rounded-2xl border border-white/10 bg-[#171D35] p-8"
          >

            <h2 className="text-2xl font-bold text-white">
              Sample Billing Details
            </h2>

            {[
              ['Full Name', 'Demo Customer'],
              ['Email', 'demo@example.com'],
              ['Phone', '0700000000'],
              ['Address', 'Sample Address, Sri Lanka']
            ].map(([label, value]) => (

              <label key={label} className="block">

                <span className="mb-2 block text-gray-300">
                  {label}
                </span>

                <input
                  readOnly
                  value={value}
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] p-4 text-white"
                />

              </label>

            ))}

            <label className="flex items-start gap-3 rounded-xl bg-[#0B1020] p-4">

              <input
                type="checkbox"
                checked={createAccount}
                onChange={event =>
                  setCreateAccount(event.target.checked)
                }
                className="mt-1 accent-purple-600"
              />

              <span className="text-white">
                Create an account for later (simulation)
              </span>

            </label>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-full bg-purple-600 py-4 font-semibold text-white hover:bg-purple-500"
            >
              <CreditCard size={20} />
              Simulate Payment
            </button>

          </form>

        </div>

      </div>

    </section>
  )
}

export function DemoThankYouPage() {

  const { state } = useLocation()

  const order = state?.demoOrder

  if (!order) {
    return <Navigate to="/pricing" replace />
  }

  return (

    <section className="flex min-h-[80vh] items-center justify-center bg-[#0B1020] px-6 py-20">

      <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#171D35] p-8 text-center md:p-12">

        <CheckCircle2
          size={70}
          className="mx-auto mb-6 text-green-400"
        />

        <h1 className="text-4xl font-bold text-white">
          Demo Payment Successful!
        </h1>

        <p className="mt-4 text-yellow-300">
          Simulation completed. No money was charged.
        </p>

        <div className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-[#0B1020] p-6 text-left text-white">

          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Order Reference</span>
            <span>{order.reference}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">Package</span>
            <span>{order.plan_name}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">Payment Status</span>
            <span className="text-green-400">Simulated success</span>
          </div>

          <div className="flex justify-between border-t border-white/10 pt-5">

            <span>Order Amount</span>

            <span className="font-bold text-purple-400">
              LKR {formatPrice(order.amount)}
            </span>

          </div>

        </div>

        {order.createAccount && (

          <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-6">

            <UserRoundCheck
              size={40}
              className="mx-auto mb-3 text-green-400"
            />

            <h2 className="text-xl font-bold text-green-400">
              Account Setup Demonstrated
            </h2>

            <p className="mt-3 text-gray-300">
              In the full-stack version, Firebase creates the
              customer account after payment verification.
              No real account or email has been created here.
            </p>

          </div>

        )}

        <Link
          to="/"
          className="mt-8 inline-block rounded-full bg-purple-600 px-8 py-4 font-semibold text-white"
        >
          Back to Home
        </Link>

      </div>

    </section>

  )
}