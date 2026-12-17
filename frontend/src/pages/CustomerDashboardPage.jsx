import { API_BASE_URL } from '../config/api'

import { useState, useEffect } from 'react'

import {
  UserRound,
  MessageSquare,
  FolderKanban,
  CalendarDays,
  RefreshCw,
  Inbox
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

function CustomerDashboardPage() {

  const { user } = useAuth()

  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch customer enquiries
  async function loadEnquiries() {

    try {

      setLoading(true)
      setError('')

      const response = await fetch(
        `${API_BASE_URL}/api/my_enquiries.php`,
        {
          method: 'GET',
          credentials: 'include'
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to load enquiries.'
        )
      }

      setEnquiries(result.data || [])

    } catch (error) {

      setError(error.message)

    } finally {

      setLoading(false)

    }

  }

  // Load enquiries when page opens
  useEffect(() => {

    loadEnquiries()

  }, [])

  // Format date
  function formatDate(date) {

    if (!date) return 'Date unavailable'

    const formattedDate = new Date(
      date.replace(' ', 'T')
    )

    if (Number.isNaN(formattedDate.getTime())) {
      return date
    }

    return formattedDate.toLocaleDateString()

  }

  // Status styling
  function getStatusStyle(status) {

    switch (status?.toLowerCase()) {

      case 'new':
        return 'bg-blue-500/10 text-blue-400'

      case 'in_progress':
        return 'bg-yellow-500/10 text-yellow-400'

      case 'completed':
        return 'bg-green-500/10 text-green-400'

      default:
        return 'bg-gray-500/10 text-gray-400'

    }

  }

  return (

    <section className="min-h-screen bg-[#0B1020] px-6 py-16">

      <div className="mx-auto max-w-7xl">

        {/* Dashboard Heading */}
        <div className="mb-12">

          <p className="mb-3 font-semibold tracking-widest text-purple-400">
            CUSTOMER PORTAL
          </p>

          <h1 className="text-3xl font-bold text-white md:text-4xl">
            Welcome, {user?.full_name}!
          </h1>

          <p className="mt-3 text-gray-400">
            Manage your account and track your enquiries.
          </p>

        </div>

        {/* Dashboard Summary Cards */}
        <div className="mb-10 grid gap-6 md:grid-cols-3">

          {/* Profile */}
          <div className="rounded-2xl border border-white/10 bg-[#171D35] p-6">

            <UserRound size={28} className="mb-4 text-purple-400" />

            <p className="text-sm text-gray-400">
              Customer Name
            </p>

            <h3 className="mt-2 text-xl font-semibold text-white">
              {user?.full_name}
            </h3>

            <p className="mt-2 break-all text-sm text-gray-400">
              {user?.email}
            </p>

          </div>

          {/* Enquiries */}
          <div className="rounded-2xl border border-white/10 bg-[#171D35] p-6">

            <MessageSquare size={28} className="mb-4 text-purple-400" />

            <p className="text-sm text-gray-400">
              Total Enquiries
            </p>

            <h3 className="mt-2 text-3xl font-bold text-white">
              {loading ? '...' : enquiries.length}
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              Your submitted enquiries
            </p>

          </div>

          {/* Projects */}
          <div className="rounded-2xl border border-white/10 bg-[#171D35] p-6">

            <FolderKanban size={28} className="mb-4 text-purple-400" />

            <p className="text-sm text-gray-400">
              My Projects
            </p>

            <h3 className="mt-2 text-xl font-semibold text-white">
              Coming Soon
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              Project tracking will be available soon.
            </p>

          </div>

        </div>

        {/* Enquiry Section */}
        <div className="rounded-2xl border border-white/10 bg-[#171D35] p-6 md:p-8">

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

            <div>

              <h2 className="text-2xl font-bold text-white">
                My Enquiries
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                View all your submitted enquiries.
              </p>

            </div>

            <button
              onClick={loadEnquiries}
              disabled={loading}
              className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:border-purple-500 hover:text-purple-400 disabled:opacity-50"
            >

              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />

              Refresh

            </button>

          </div>

          {/* Loading */}
          {loading && (

            <div className="py-12 text-center text-purple-400">
              Loading your enquiries...
            </div>

          )}

          {/* Error */}
          {!loading && error && (

            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-center text-red-400">

              {error}

              <button
                onClick={loadEnquiries}
                className="ml-3 underline"
              >
                Try again
              </button>

            </div>

          )}

          {/* Empty State */}
          {!loading && !error && enquiries.length === 0 && (

            <div className="py-12 text-center">

              <Inbox
                size={45}
                className="mx-auto mb-4 text-gray-500"
              />

              <h3 className="text-xl font-semibold text-white">
                No Enquiries Yet
              </h3>

              <p className="mt-3 text-sm text-gray-400">
                Your submitted enquiries will appear here.
              </p>

            </div>

          )}

          {/* Enquiry Cards */}
          {!loading && !error && enquiries.length > 0 && (

            <div className="space-y-5">

              {enquiries.map((enquiry) => (

                <div
                  key={enquiry.enquiry_id}
                  className="rounded-xl border border-white/10 bg-[#0B1020] p-6 transition hover:border-purple-500/40"
                >

                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                    <h3 className="text-lg font-semibold text-white">
                      {enquiry.subject}
                    </h3>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-semibold ${getStatusStyle(enquiry.status)}`}
                    >
                      {enquiry.status?.replace('_', ' ').toUpperCase()}
                    </span>

                  </div>

                  <p className="mb-5 whitespace-pre-wrap break-words text-sm leading-7 text-gray-400">
                    {enquiry.message}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">

                    <p className="text-xs text-gray-500">
                      Enquiry ID: #{enquiry.enquiry_id}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-gray-400">

                      <CalendarDays size={15} />

                      {formatDate(enquiry.created_at)}

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </section>

  )

}

export default CustomerDashboardPage
