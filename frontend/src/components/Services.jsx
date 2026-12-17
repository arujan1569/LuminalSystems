import { API_BASE_URL, DEMO_MODE } from '../config/api'

import { useState, useEffect } from 'react'

import {
  Code2,
  Smartphone,
  Palette,
  Lightbulb,
  ArrowUpRight
} from 'lucide-react'

import { Link } from 'react-router-dom'

// Keep icons and features in the frontend
// Service names and descriptions come from MySQL

const serviceDetails = {
  'web-development': {
    icon: Code2,
    features: [
      'Business Websites',
      'E-commerce Development',
      'Custom Web Applications',
      'Database Integration'
    ]
  },

  'mobile-app-development': {
    icon: Smartphone,
    features: [
      'Android Applications',
      'iOS Applications',
      'Cross-platform Development',
      'API Integration'
    ]
  },

  'ui-ux-design': {
    icon: Palette,
    features: [
      'UI Design',
      'UX Research',
      'Wireframing',
      'Interactive Prototypes'
    ]
  },

  'it-consulting': {
    icon: Lightbulb,
    features: [
      'Technology Selection',
      'Software Architecture',
      'Technical Planning',
      'Digital Transformation'
    ]
  }
}

function Services() {

  // Store services retrieved from PHP
  const [services, setServices] = useState([])

  // Loading state
  const [loading, setLoading] = useState(true)

  // Error state
  const [error, setError] = useState('')

  // Fetch services from PHP API
  useEffect(() => {

    const controller = new AbortController()

    async function fetchServices() {

      try {

        setLoading(true)
        setError('')

        const response = await fetch(
          DEMO_MODE
  ? '/mock/services.json'
  : `${API_BASE_URL}/api/services.php`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Unable to connect to the server.')
        }

        const result = await response.json()

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error('Unable to retrieve services.')
        }

        // Store database records in React state
        setServices(result.data)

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

    fetchServices()

    return () => controller.abort()

  }, [])

  return (
    <section
      id="services"
      className="bg-[#0B1020] px-6 py-24"
    >

      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-16 text-center">

          <p className="mb-4 font-semibold tracking-widest text-purple-400">
            WHAT WE DO
          </p>

          <h2 className="text-3xl font-bold md:text-5xl">
            Our <span className="text-purple-400">Services</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
            We provide innovative technology solutions that
            help businesses transform ideas into digital success.
          </p>

        </div>

        {/* Loading Message */}
        {loading && (
          <p className="text-center text-purple-400">
            Loading services...
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p className="text-center text-red-400">
            {error}
          </p>
        )}

        {/* Service Cards */}
        {!loading && !error && (

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            {services.map((service) => {

              const details = serviceDetails[service.slug] || {
                icon: Code2,
                features: []
              }

              const Icon = details.icon

              return (

                <div
                  key={service.service_id}
                  className="group rounded-2xl border border-white/10 bg-[#171D35] p-7 transition duration-300 hover:-translate-y-2 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10"
                >

                  <div className="mb-8 flex items-center justify-between">

                    <div className="rounded-xl bg-purple-500/10 p-4 text-purple-400 transition group-hover:bg-purple-600 group-hover:text-white">
                      <Icon size={30} />
                    </div>

                    <span className="text-sm text-gray-500">
                      {String(service.service_id).padStart(2, '0')}
                    </span>

                  </div>

                  <h3 className="mb-4 text-xl font-semibold text-white">
                    {service.service_name}
                  </h3>

                  <p className="mb-6 text-sm leading-7 text-gray-400">
                    {service.description}
                  </p>

                  <ul className="mb-8 space-y-3">

                    {details.features.map((feature) => (

                      <li
                        key={feature}
                        className="flex items-center gap-2 text-sm text-gray-300"
                      >
                        <span className="text-purple-400">✓</span>
                        {feature}
                      </li>

                    ))}

                  </ul>

                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-purple-400 transition group-hover:text-purple-300"
                  >
                    Learn More
                    <ArrowUpRight size={17} />
                  </Link>

                </div>

              )

            })}

          </div>

        )}

        {!loading && !error && services.length === 0 && (
          <p className="text-center text-gray-400">
            No services are currently available.
          </p>
        )}

      </div>

    </section>
  )
}

export default Services
