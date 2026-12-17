import { API_BASE_URL, DEMO_MODE } from '../config/api'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Check,
  ArrowRight,
  Sparkles
} from 'lucide-react'

// Additional presentation details
const planDetails = {
  Basic: {
    subtitle: 'Starter Package',
    features: [
      'Website up to 5 pages',
      'Responsive design',
      'Basic UI/UX design',
      'Contact form',
      'Basic SEO setup',
      'Basic testing',
      '30 days support'
    ],
    featured: false
  },

  Pro: {
    subtitle: 'Professional Package',
    features: [
      'Website up to 10 pages',
      'Custom UI/UX design',
      'Database integration',
      'Admin dashboard',
      'API integration',
      'Advanced responsive design',
      'SEO optimization',
      'Testing and deployment',
      '90 days support'
    ],
    featured: true
  },

  Enterprise: {
    subtitle: 'Business Package',
    features: [
      'Custom web application',
      'Advanced UI/UX design',
      'User authentication',
      'Database management',
      'Admin dashboard',
      'API integrations',
      'Advanced testing',
      'Deployment assistance',
      'Security and performance review',
      '6 months support'
    ],
    featured: false
  }
}

// Format price
function formatPrice(price) {
  return Number(price).toLocaleString('en-US', {
    maximumFractionDigits: 2
  })
}

function Pricing() {

  // React Router navigation
  const navigate = useNavigate()

  // Store pricing plans from MySQL
  const [plans, setPlans] = useState([])

  // Loading state
  const [loading, setLoading] = useState(true)

  // Error state
  const [error, setError] = useState('')

  // Retrieve pricing plans from PHP API
  useEffect(() => {

    const controller = new AbortController()

    async function fetchPlans() {

      try {

        setLoading(true)
        setError('')

        const response = await fetch(
DEMO_MODE
  ? '/mock/pricing.json'
  : `${API_BASE_URL}/api/pricing.php`,
  {
    method: 'GET',
    credentials: 'include',
    signal: controller.signal
  }
)

        if (!response.ok) {
          throw new Error('Unable to connect to pricing server.')
        }

        const result = await response.json()

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error('Unable to retrieve pricing plans.')
        }

        setPlans(result.data)

      } catch (err) {

        if (err.name !== 'AbortError') {
          setError(err.message)
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      }

    }

    fetchPlans()

    return () => controller.abort()

  }, [])

  // Navigate to checkout with selected database plan
  function handleBuyNow(plan) {

    navigate('/checkout', {

      state: {
        plan: {
          ...plan,
          name: plan.plan_name
        }
      }

    })

  }

  return (

    <section
      id="pricing"
      className="bg-[#0B1020] px-6 py-24"
    >

      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mb-16 text-center">

          <p className="mb-4 font-semibold tracking-widest text-purple-400">
            SIMPLE AND TRANSPARENT
          </p>

          <h2 className="text-3xl font-bold text-white md:text-5xl">
            Our <span className="text-purple-400">Pricing Plans</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
            Choose the right package for your digital journey.
            Flexible solutions designed to support your growth.
          </p>

        </div>

        {/* Loading */}
        {loading && (

          <p className="text-center text-purple-400">
            Loading pricing plans...
          </p>

        )}

        {/* Error */}
        {error && (

          <p className="text-center text-red-400">
            {error}
          </p>

        )}

        {/* Pricing Cards */}
        {!loading && !error && (

          <div className="grid items-stretch gap-7 lg:grid-cols-3">

            {plans.map((plan) => {

              const details = planDetails[plan.plan_name] || {
                subtitle: 'Custom Package',
                features: [],
                featured: false
              }

              const isFeatured = details.featured

              const billingLabel = {
                one_time: 'One-time package price',
                monthly: 'Price per month',
                custom: 'Custom quotation'
              }

              return (

                <div
                  key={plan.plan_id}
                  className={`relative flex flex-col rounded-2xl border p-8 transition duration-300 hover:-translate-y-2 ${
                    isFeatured
                      ? 'border-purple-500 bg-gradient-to-b from-purple-900/30 to-[#171D35] shadow-xl shadow-purple-500/10'
                      : 'border-white/10 bg-[#171D35] hover:border-purple-500/50'
                  }`}
                >

                  {/* Best Value Badge */}
                  {isFeatured && (

                    <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-purple-600 px-5 py-2 text-xs font-bold text-white shadow-lg">

                      <Sparkles size={14} />
                      BEST VALUE

                    </div>

                  )}

                  {/* Plan Name */}
                  <div className="mb-6 mt-2">

                    <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-purple-400">
                      {details.subtitle}
                    </p>

                    <h3 className="text-3xl font-bold text-white">
                      {plan.plan_name}
                    </h3>

                    <p className="mt-3 min-h-14 text-sm leading-6 text-gray-400">
                      {plan.description}
                    </p>

                  </div>

                  {/* Price */}
                  <div className="mb-8 border-b border-white/10 pb-8">

                    <p className="text-sm text-gray-400">
                      Starting from
                    </p>

                    <div className="mt-2 flex items-baseline gap-2">

                      <span className="text-lg font-semibold text-purple-400">
                        LKR
                      </span>

                      <span className="text-4xl font-bold text-white">
                        {formatPrice(plan.price)}
                      </span>

                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                      {billingLabel[plan.billing_type] || 'Custom pricing'}
                    </p>

                  </div>

                  {/* Features */}
                  <div className="flex-1">

                    <p className="mb-5 font-semibold text-white">
                      What's included:
                    </p>

                    <ul className="space-y-4">

                      {details.features.map((feature) => (

                        <li
                          key={feature}
                          className="flex items-start gap-3 text-sm text-gray-300"
                        >

                          <Check
                            size={18}
                            className="mt-0.5 shrink-0 text-purple-400"
                          />

                          {feature}

                        </li>

                      ))}

                    </ul>

                  </div>

                  {/* Buy Now Button */}
                  <button
                    type="button"
                    onClick={() => handleBuyNow(plan)}
                    className={`mt-10 flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 font-semibold transition ${
                      isFeatured
                        ? 'bg-purple-600 text-white hover:bg-purple-500'
                        : 'border border-white/20 text-white hover:border-purple-500 hover:bg-purple-500/10'
                    }`}
                  >

                    Buy Now

                    <ArrowRight size={18} />

                  </button>

                </div>

              )

            })}

          </div>

        )}

        {/* Empty State */}
        {!loading && !error && plans.length === 0 && (

          <p className="text-center text-gray-400">
            No pricing plans are currently available.
          </p>

        )}

      </div>

    </section>

  )

}

export default Pricing
