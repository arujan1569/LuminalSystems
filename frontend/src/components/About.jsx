
import {
  Target,
  Eye,
  Lightbulb,
  ShieldCheck,
  HeartHandshake,
  ArrowRight
} from 'lucide-react'

const values = [
  {
    icon: Lightbulb,
    title: 'Innovation',
    description:
      'We use modern technologies and creative ideas to build smarter digital solutions.'
  },
  {
    icon: ShieldCheck,
    title: 'Quality',
    description:
      'We focus on reliability, performance and delivering high-quality software.'
  },
  {
    icon: HeartHandshake,
    title: 'Customer Focus',
    description:
      'We understand our customers and build solutions around their needs.'
  }
]

function About() {
  return (
    <section
      id="about"
      className="bg-[#0B1020] px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-16 text-center">
          <p className="mb-4 font-semibold tracking-widest text-purple-400">
            WHO WE ARE
          </p>

          <h2 className="text-3xl font-bold md:text-5xl">
            About <span className="text-purple-400">Luminal Systems</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
            We transform ideas into powerful digital experiences
            through innovation, technology and creativity.
          </p>
        </div>

        {/* Company Story */}
        <div className="grid items-center gap-12 lg:grid-cols-2">

          <div>
            <div className="mb-6 inline-flex rounded-xl bg-purple-500/10 p-4 text-purple-400">
              <Target size={32} />
            </div>

            <h3 className="mb-5 text-3xl font-bold text-white">
              Building Digital Solutions for a Better Future
            </h3>

            <p className="mb-5 leading-8 text-gray-400">
              Luminal Systems is a modern software development
              company dedicated to creating innovative digital
              solutions for businesses and individuals.
            </p>

            <p className="mb-8 leading-8 text-gray-400">
              From websites and mobile applications to user
              experience design and IT consulting, we help turn
              ideas into practical technology solutions.
            </p>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 font-semibold text-purple-400 transition hover:text-purple-300"
            >
              Work With Us
              <ArrowRight size={18} />
            </a>
          </div>

          {/* Mission and Vision */}
          <div className="grid gap-5">

            <div className="rounded-2xl border border-white/10 bg-[#171D35] p-8 transition hover:border-purple-500/50">
              <div className="mb-5 inline-flex rounded-xl bg-purple-500/10 p-3 text-purple-400">
                <Target size={27} />
              </div>

              <h3 className="mb-3 text-xl font-bold text-white">
                Our Mission
              </h3>

              <p className="leading-7 text-gray-400">
                To provide innovative, reliable and user-friendly
                software solutions that help businesses and
                individuals achieve their digital goals.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#171D35] p-8 transition hover:border-purple-500/50">
              <div className="mb-5 inline-flex rounded-xl bg-purple-500/10 p-3 text-purple-400">
                <Eye size={27} />
              </div>

              <h3 className="mb-3 text-xl font-bold text-white">
                Our Vision
              </h3>

              <p className="leading-7 text-gray-400">
                To become a trusted technology partner known
                for delivering quality software solutions and
                meaningful digital experiences.
              </p>
            </div>

          </div>
        </div>

        {/* Core Values */}
        <div className="mt-24">

          <div className="mb-12 text-center">
            <p className="mb-3 font-semibold tracking-widest text-purple-400">
              WHAT DRIVES US
            </p>

            <h3 className="text-3xl font-bold text-white md:text-4xl">
              Our Core Values
            </h3>
          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {values.map((value) => {
              const Icon = value.icon

              return (
                <div
                  key={value.title}
                  className="rounded-2xl border border-white/10 bg-[#171D35] p-8 transition duration-300 hover:-translate-y-2 hover:border-purple-500/50"
                >
                  <div className="mb-6 inline-flex rounded-xl bg-purple-500/10 p-4 text-purple-400">
                    <Icon size={30} />
                  </div>

                  <h4 className="mb-4 text-xl font-semibold text-white">
                    {value.title}
                  </h4>

                  <p className="leading-7 text-gray-400">
                    {value.description}
                  </p>
                </div>
              )
            })}

          </div>
        </div>

      </div>
    </section>
  )
}

export default About
