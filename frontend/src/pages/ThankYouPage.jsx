import { API_BASE_URL, DEMO_MODE } from '../config/api'
import { DemoThankYouPage } from './DemoOrderFlow'
import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Home,
  ShieldCheck,
  RefreshCw,
  UserRoundCheck,
  Mail
} from 'lucide-react'

const API_URL = `${API_BASE_URL}/api`

function ThankYouPage() {

  const [searchParams] = useSearchParams()

  const orderReference =
    searchParams.get('order_id') ||
    searchParams.get('order_reference') ||
    ''

  // Payment states
  const [order, setOrder] = useState(null)
  const [verified, setVerified] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  // Firebase account states
  const [accountResult, setAccountResult] = useState(null)
  const [accountRetry, setAccountRetry] = useState(0)

  const currentOrder =
    order?.order_reference === orderReference
      ? order
      : null

  const paymentVerified =
    verified && currentOrder !== null

  const currentAccount =
    accountResult?.reference === orderReference
      ? accountResult
      : null

  // ==========================================
  // VERIFY PAYMENT
  // ==========================================

  useEffect(() => {

    const controller = new AbortController()

    let timer
    let attempts = 0

    setOrder(null)
    setVerified(false)
    setLoading(true)
    setError('')
    setAccountResult(null)

    if (!/^LS-\d{8}-[A-F0-9]{8}$/.test(orderReference)) {

      setError('No valid order reference was provided.')
      setLoading(false)

      return () => controller.abort()
    }

    async function checkPayment() {

      try {

        attempts++

        const response = await fetch(
          `${API_URL}/payment_status.php?order_reference=${encodeURIComponent(orderReference)}`,
          {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
            signal: controller.signal
          }
        )

        const result = await response.json()

        if (controller.signal.aborted) return

        if (!response.ok || !result.success) {

          throw new Error(
            result.message || 'Unable to verify payment.'
          )
        }

        if (
          !result.data ||
          result.data.order_reference !== orderReference
        ) {
          throw new Error('Invalid order information.')
        }

        setOrder(result.data)

        setVerified(
          result.payment_verified === true &&
          result.data.order_status === 'paid' &&
          result.data.payment_status === 'successful'
        )

        setLoading(false)

        // Wait for webhook confirmation
        if (
          !result.payment_verified &&
          result.data.order_status === 'pending' &&
          attempts < 10
        ) {

          timer = setTimeout(checkPayment, 3000)

        }

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(err.message)
          setLoading(false)

        }

      }

    }

    checkPayment()

    return () => {

      controller.abort()
      clearTimeout(timer)

    }

  }, [orderReference, retry])

  // ==========================================
  // FIREBASE ACCOUNT CREATION
  // ==========================================

  useEffect(() => {

    // Never request account creation before
    // the backend has verified the payment.
    if (!paymentVerified || !orderReference) {
      return
    }

    const controller = new AbortController()

    async function createFirebaseAccount() {

      setAccountResult({
        reference: orderReference,
        status: 'loading'
      })

      try {

        const response = await fetch(
          `${API_URL}/create_firebase_customer.php`,
          {
            method: 'POST',

            credentials: 'include',

            headers: {
              'Content-Type': 'application/json'
            },

            body: JSON.stringify({
              order_reference: orderReference
            }),

            signal: controller.signal
          }
        )

        const result = await response.json()

        if (controller.signal.aborted) return

        if (!response.ok || !result.success) {

          throw new Error(
            result.message ||
            'Unable to complete account setup.'
          )

        }

        const supportedStatuses = [
          'not_requested',
          'created',
          'setup_email_sent',
          'existing'
        ]

        if (!supportedStatuses.includes(result.account_status)) {
          throw new Error('Unexpected account status.')
        }

        setAccountResult({
          reference: orderReference,
          status: result.account_status
        })

      } catch (err) {

        if (!controller.signal.aborted) {

          setAccountResult({
            reference: orderReference,
            status: 'error',
            message: err.message
          })

        }

      }

    }

    createFirebaseAccount()

    return () => controller.abort()

  }, [paymentVerified, orderReference, accountRetry])

  // ==========================================
  // FORMAT PRICE
  // ==========================================

  function formatPrice(price) {

    return Number(price).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })

  }

  const terminalStatus = [
    'failed',
    'cancelled',
    'refunded'
  ].includes(currentOrder?.order_status)

  return (

    <section className="flex min-h-[80vh] items-center justify-center bg-[#0B1020] px-6 py-20">

      <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#171D35] p-8 text-center md:p-12">

        {/* PAYMENT LOADING */}

        {loading ? (

          <div role="status">

            <Loader2
              size={60}
              className="mx-auto mb-6 animate-spin text-purple-400"
            />

            <h1 className="text-3xl font-bold text-white">
              Verifying Payment
            </h1>

            <p className="mt-4 text-gray-400">
              Please wait while we check your payment.
            </p>

          </div>

        ) : error ? (

          /* PAYMENT ERROR */

          <div role="alert">

            <AlertCircle
              size={65}
              className="mx-auto mb-6 text-red-400"
            />

            <h1 className="text-3xl font-bold text-white">
              Unable to Verify Payment
            </h1>

            <p className="mt-4 text-gray-400">
              {error}
            </p>

          </div>

        ) : paymentVerified ? (

          /* SUCCESSFUL PAYMENT */

          <div role="status">

            <div className="mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-full bg-green-500/10">

              <CheckCircle2
                size={60}
                className="text-green-400"
              />

            </div>

            <p className="mb-4 font-semibold tracking-widest text-purple-400">
              LUMINAL SYSTEMS
            </p>

            <h1 className="text-4xl font-bold text-white">
              Payment Successful!
            </h1>

            <p className="mt-4 leading-7 text-gray-400">
              Thank you for choosing Luminal Systems.
              Your payment has been verified.
            </p>

          </div>

        ) : (

          /* PENDING PAYMENT */

          <div role="status">

            <Clock
              size={65}
              className="mx-auto mb-6 text-yellow-400"
            />

            <h1 className="text-3xl font-bold text-white">
              {terminalStatus
                ? 'Order Not Confirmed'
                : 'Payment Pending'}
            </h1>

            <p className="mt-4 text-gray-400">
              {terminalStatus
                ? `Your order status is ${currentOrder.order_status}.`
                : 'We are awaiting payment confirmation from our server.'}
            </p>

          </div>

        )}

        {/* ORDER DETAILS */}

        {currentOrder && (

          <div className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-[#0B1020] p-6 text-left">

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Order ID
              </span>

              <span className="font-medium text-white">
                #{currentOrder.order_id}
              </span>

            </div>

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Order Reference
              </span>

              <span className="break-all text-right font-medium text-white">
                {currentOrder.order_reference}
              </span>

            </div>

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Selected Package
              </span>

              <span className="font-semibold text-white">
                {currentOrder.plan_name}
              </span>

            </div>

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Payment Status
              </span>

              <span className={`font-semibold ${
                paymentVerified
                  ? 'text-green-400'
                  : 'text-yellow-400'
              }`}>

                {currentOrder.payment_status}

              </span>

            </div>

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Order Status
              </span>

              <span className={`font-semibold ${
                paymentVerified
                  ? 'text-green-400'
                  : 'text-yellow-400'
              }`}>

                {currentOrder.order_status}

              </span>

            </div>

            <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-5">

              <span className="font-semibold text-white">
                {paymentVerified
                  ? 'Amount Paid'
                  : 'Order Amount'}
              </span>

              <span className="text-2xl font-bold text-purple-400">

                {currentOrder.currency}{' '}
                {formatPrice(currentOrder.amount)}

              </span>

            </div>

          </div>

        )}

        {/* VERIFIED PAYMENT NOTICE */}

        {paymentVerified && (

          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-green-400">

            <ShieldCheck size={20} />

            Sandbox payment verified by our server

          </div>

        )}

        {/* FIREBASE ACCOUNT LOADING */}

        {paymentVerified &&
          currentAccount?.status === 'loading' && (

          <div
            role="status"
            className="mt-6 rounded-2xl border border-purple-500/20 bg-purple-500/10 p-5"
          >

            <Loader2
              size={30}
              className="mx-auto mb-3 animate-spin text-purple-400"
            />

            <p className="font-semibold text-purple-300">
              Checking Customer Account
            </p>

            <p className="mt-2 text-sm text-gray-400">
              Please wait while we process your account preference.
            </p>

          </div>

        )}

        {/* FIREBASE ACCOUNT CREATED AND EMAIL SENT */}

        {paymentVerified &&
          currentAccount?.status === 'setup_email_sent' && (

          <div
            role="status"
            className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-6"
          >

            <UserRoundCheck
              size={40}
              className="mx-auto mb-3 text-green-400"
            />

            <h2 className="text-xl font-bold text-green-400">
              Account Created Successfully!
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-300">
              Your customer account has been created.
              We have sent a password setup email to your
              registered email address.
            </p>

            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-green-300">

              <Mail size={18} />

              Please check your inbox or spam folder.

            </div>

          </div>

        )}

        {/* ACCOUNT CREATED BUT EMAIL NOT SENT */}

        {paymentVerified &&
          currentAccount?.status === 'created' && (

          <div
            role="status"
            className="mt-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-6"
          >

            <UserRoundCheck
              size={38}
              className="mx-auto mb-3 text-yellow-400"
            />

            <h2 className="text-xl font-bold text-white">
              Customer Account Created
            </h2>

            <p className="mt-3 text-sm text-gray-300">
              Your account exists, but we could not confirm
              that the password setup email was sent.
            </p>

            <button
              type="button"
              onClick={() =>
                setAccountRetry(value => value + 1)
              }
              className="mt-4 rounded-full border border-yellow-500/40 px-5 py-2 text-sm text-yellow-300"
            >

              Retry Account Setup

            </button>

          </div>

        )}

        {/* EXISTING FIREBASE ACCOUNT */}

        {paymentVerified &&
          currentAccount?.status === 'existing' && (

          <div
            role="status"
            className="mt-6 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-6"
          >

            <UserRoundCheck
              size={38}
              className="mx-auto mb-3 text-blue-400"
            />

            <h2 className="text-xl font-bold text-white">
              Account Already Exists
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-300">
              A Firebase account already exists for your
              registered email address. No duplicate account
              has been created.
            </p>

          </div>

        )}

        {/* FIREBASE ACCOUNT ERROR */}

        {paymentVerified &&
          currentAccount?.status === 'error' && (

          <div
            role="alert"
            className="mt-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-6"
          >

            <AlertCircle
              size={38}
              className="mx-auto mb-3 text-yellow-400"
            />

            <h2 className="text-xl font-bold text-white">
              Account Setup Incomplete
            </h2>

            <p className="mt-3 text-sm text-gray-300">
              Your payment is successful, but we could not
              complete the account setup check.
            </p>

            <p className="mt-2 text-sm text-yellow-300">
              {currentAccount.message}
            </p>

            <button
              type="button"
              onClick={() =>
                setAccountRetry(value => value + 1)
              }
              className="mt-4 rounded-full border border-yellow-500/40 px-5 py-2 text-sm text-yellow-300"
            >

              Retry Account Setup

            </button>

          </div>

        )}

        {/* NAVIGATION BUTTONS */}

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-purple-600 px-7 py-4 font-semibold text-white transition hover:bg-purple-500"
          >

            <Home size={19} />

            Back to Home

          </Link>

          {!paymentVerified && !loading && (

            <button
              type="button"
              onClick={() => setRetry(value => value + 1)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-4 text-white transition hover:border-purple-500"
            >

              <RefreshCw size={18} />

              Check Again

            </button>

          )}

        </div>

      </div>

    </section>

  )

}

export default DEMO_MODE ? DemoThankYouPage : ThankYouPage
