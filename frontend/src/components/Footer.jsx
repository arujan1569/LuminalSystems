import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Mail,
  Phone,
  MapPin,
  Code2,
  Globe,
  Camera,
  ArrowUp
} from 'lucide-react'

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-white/10 bg-[#080D19] px-6 pt-16 pb-8">

      <div className="mx-auto max-w-7xl">

        {/* Footer Main Content */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">

          {/* Company Information */}
          <div>

            <a
              href="#home"
              className="text-2xl font-bold tracking-wider text-white"
            >
              LUMIN<span className="text-purple-500">Λ</span>L
            </a>

            <p className="mt-6 max-w-xs text-sm leading-7 text-gray-400">
              Building innovative software solutions and
              creating meaningful digital experiences for
              businesses and individuals.
            </p>

            {/* Social Links */}
            <div className="mt-7 flex gap-3">

              <a
                href="#contact"
                aria-label="LinkedIn contact"
                className="rounded-full border border-white/10 p-3 text-gray-400 transition hover:border-purple-500 hover:text-purple-400"
              >
                <Code2 size={19} />
              </a>

              <a
                href="#contact"
                aria-label="GitHub contact"
                className="rounded-full border border-white/10 p-3 text-gray-400 transition hover:border-purple-500 hover:text-purple-400"
              >
                <Globe size={19} />
              </a>

              <a
                href="#contact"
                aria-label="Instagram contact"
                className="rounded-full border border-white/10 p-3 text-gray-400 transition hover:border-purple-500 hover:text-purple-400"
              >
                <Camera size={19} />
              </a>

            </div>

          </div>

          
{/* Quick Links */}
<div>

  <h3 className="mb-6 font-semibold text-white">
    Quick Links
  </h3>

  <ul className="space-y-4 text-sm text-gray-400">

    {[
      ['Home', '/'],
      ['About Us', '/about'],
      ['Services', '/services'],
      ['Pricing', '/pricing'],
      ['Contact', '/contact']
    ].map(([name, link]) => (

      <li key={name}>
        <Link
          to={link}
          className="inline-flex items-center gap-2 transition hover:text-purple-400"
        >
          {name}
          <ArrowUpRight size={13} />
        </Link>
      </li>

    ))}

  </ul>

</div>


          {/* Our Services */}
          <div>

            <h3 className="mb-6 font-semibold text-white">
              Our Services
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">

              {[
                'Web Development',
                'Mobile App Development',
                'UI/UX Design',
                'IT Consulting'
              ].map((service) => (

                <li key={service}>
                  <a
                    href="#services"
                    className="transition hover:text-purple-400"
                  >
                    {service}
                  </a>
                </li>

              ))}

            </ul>

          </div>

          {/* Contact Information */}
          <div>

            <h3 className="mb-6 font-semibold text-white">
              Get In Touch
            </h3>

            <div className="space-y-5 text-sm text-gray-400">

              <div className="flex items-start gap-3">
                <Mail size={18} className="shrink-0 text-purple-400" />
                <span>your-email@example.com</span>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={18} className="shrink-0 text-purple-400" />
                <span>+94 XX XXX XXXX</span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="shrink-0 text-purple-400" />
                <span>Your Office Address, Sri Lanka</span>
              </div>

            </div>

            <a
              href="#contact"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-purple-400 transition hover:text-purple-300"
            >
              Contact Us
              <ArrowUpRight size={17} />
            </a>

          </div>

        </div>

        {/* Footer Bottom */}
        <div className="mt-16 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-8 text-center md:flex-row">

          <p className="text-sm text-gray-500">
            © {currentYear} Luminal Systems. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#home" className="transition hover:text-purple-400">
              Privacy Policy
            </a>

            <a href="#home" className="transition hover:text-purple-400">
              Terms of Service
            </a>
          </div>

          {/* Back to Top */}
          <a
            href="#home"
            aria-label="Back to top"
            className="rounded-full border border-white/10 p-3 text-purple-400 transition hover:bg-purple-600 hover:text-white"
          >
            <ArrowUp size={18} />
          </a>

        </div>

      </div>

    </footer>
  )
}

export default Footer
