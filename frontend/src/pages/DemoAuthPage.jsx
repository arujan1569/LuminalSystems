import { Link } from 'react-router-dom'
import { ShieldCheck, ArrowRight } from 'lucide-react'

function DemoAuthPage() {

  return (

    <section className="flex min-h-[80vh] items-center justify-center bg-[#0B1020] px-6 py-20">

      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#171D35] p-10 text-center">

        <ShieldCheck
          size={60}
          className="mx-auto mb-6 text-purple-400"
        />

        <h1 className="mb-5 text-3xl font-bold text-white">
          Customer Authentication
        </h1>

        <p className="mb-6 leading-7 text-gray-400">
          This is the hosted demonstration of Luminal Systems.
          Real login and registration are available in the
          local full-stack version.
        </p>

        <p className="mb-8 rounded-xl bg-yellow-500/10 p-4 text-sm text-yellow-300">
          No real passwords or account information are
          collected in demonstration mode.
        </p>

        <Link
          to="/pricing"
          className="inline-flex items-center gap-3 rounded-full bg-purple-600 px-7 py-4 font-semibold text-white"
        >
          Explore Demo Checkout
          <ArrowRight size={18} />
        </Link>

      </div>

    </section>
  )
}

export default DemoAuthPage
