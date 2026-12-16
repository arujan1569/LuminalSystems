
import {
  Search,
  Palette,
  Code2,
  Rocket,
  ArrowRight
} from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: Search,
    title: 'Discovery & Planning',
    description:
      'We understand your business goals, ideas and requirements before planning the right software solution.'
  },
  {
    number: '02',
    icon: Palette,
    title: 'Design & Strategy',
    description:
      'We create user-friendly designs and plan the technology needed to build your digital product.'
  },
  {
    number: '03',
    icon: Code2,
    title: 'Development & Testing',
    description:
      'Our development process transforms the design into a functional application through coding and testing.'
  },
  {
    number: '04',
    icon: Rocket,
    title: 'Launch & Support',
    description:
      'We deploy your completed solution and provide the agreed technical support and maintenance.'
  }
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-[#0B1020] px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mb-16 text-center">
          <p className="mb-4 font-semibold tracking-widest text-purple-400">
            OUR PROCESS
          </p>

          <h2 className="text-3xl font-bold text-white md:text-5xl">
            How It <span className="text-purple-400">Works</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
            From the first idea to the final launch, we follow
            a clear process to deliver quality digital solutions.
          </p>
        </div>

        {/* Process Steps */}
        <div className="relative grid gap-8 md:grid-cols-2 lg:grid-cols-4">

          {steps.map((step) => {
            const Icon = step.icon

            return (
              <div
                key={step.number}
                className="group relative rounded-2xl border border-white/10 bg-[#171D35] p-8 transition duration-300 hover:-translate-y-2 hover:border-purple-500/50"
              >

                {/* Step Number */}
                <div className="mb-8 flex items-center justify-between">
                  <span className="text-4xl font-bold text-purple-500/30">
                    {step.number}
                  </span>

                  <div className="rounded-xl bg-purple-500/10 p-4 text-purple-400 transition group-hover:bg-purple-600 group-hover:text-white">
                    <Icon size={28} />
                  </div>
                </div>

                {/* Step Content */}
                <h3 className="mb-4 text-xl font-semibold text-white">
                  {step.title}
                </h3>

                <p className="text-sm leading-7 text-gray-400">
                  {step.description}
                </p>

                <div className="mt-7 h-1 w-12 rounded-full bg-purple-500 transition-all group-hover:w-20" />

              </div>
            )
          })}

        </div>

        {/* Final CTA */}
        <div className="mt-20 rounded-3xl border border-purple-500/20 bg-gradient-to-r from-purple-900/30 to-[#171D35] p-10 text-center md:p-16">

          <h3 className="text-3xl font-bold text-white md:text-4xl">
            Ready to Build Something Great?
          </h3>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-400">
            Let's discuss your ideas and create a digital solution
            that moves your business forward.
          </p>

          <a
            href="#contact"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-purple-600 px-8 py-4 font-semibold text-white transition hover:bg-purple-500"
          >
            Start Your Project
            <ArrowRight size={19} />
          </a>

        </div>

      </div>
    </section>
  )
}

export default HowItWorks
