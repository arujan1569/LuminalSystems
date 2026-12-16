
import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'

function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center px-6 py-20">

      <div className="max-w-2xl text-center">

        <p className="mb-5 font-bold tracking-[0.3em] text-purple-400">
          LUMINAL SYSTEMS
        </p>

        <h1 className="text-8xl font-extrabold text-purple-500 md:text-9xl">
          404
        </h1>

        <h2 className="mt-6 text-3xl font-bold text-white">
          Page Not Found
        </h2>

        <p className="mx-auto mt-5 max-w-lg leading-7 text-gray-400">
          Sorry! The page you are looking for does not exist,
          has been moved, or is temporarily unavailable.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">

          <Link
            to="/"
            className="flex items-center gap-2 rounded-full bg-purple-600 px-7 py-4 font-semibold text-white transition hover:bg-purple-500"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 font-semibold text-white transition hover:border-purple-400"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>

        </div>

      </div>

    </main>
  )
}

export default NotFound
