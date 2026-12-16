
import Services from '../components/Services'
import About from '../components/About'
import HowItWorks from '../components/HowItWorks'
import Pricing from '../components/Pricing'
import Contact from '../components/Contact'

function Home() {
  return (
    <>
      <main id="home">

        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-6 py-32">

          <p className="mb-5 font-semibold tracking-widest text-purple-400">
            YOUR TECHNOLOGY PARTNER
          </p>

          <h1 className="max-w-4xl text-4xl font-bold leading-tight text-white md:text-6xl">
            Software Solutions That Move Your Ideas Forward.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
            We build innovative websites, mobile applications
            and digital experiences to help businesses grow.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">

            <a
              href="/services"
              className="rounded-full bg-purple-600 px-7 py-4 font-semibold text-white transition hover:bg-purple-500"
            >
              Explore Services
            </a>

            <a
              href="/pricing"
              className="rounded-full border border-white/20 px-7 py-4 font-semibold text-white transition hover:border-purple-400"
            >
              View Pricing
            </a>

          </div>

        </section>

        <Services />

        <About />

        <HowItWorks />

        <Pricing />

        <Contact />

      </main>
    </>
  )
}

export default Home
