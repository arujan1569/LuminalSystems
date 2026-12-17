import { API_BASE_URL, DEMO_MODE } from '../config/api'

import { useState } from 'react'
import {
  Mail,
  Phone,
  MapPin,
  Send,
  ChevronDown,
  MessageCircle
} from 'lucide-react'

const faqs = [
  {
    question: 'What services does Luminal Systems provide?',
    answer:
      'We provide web development, mobile app development, UI/UX design and IT consulting services.'
  },
  {
    question: 'How can I start a project?',
    answer:
      'You can contact us using the enquiry form. Our team can discuss your requirements and recommend a suitable solution.'
  },
  {
    question: 'Do you provide ongoing technical support?',
    answer:
      'Yes. Support is provided according to the package and project agreement selected by the customer.'
  }
]

function Contact() {
  
const [openFAQ, setOpenFAQ] = useState(null)

const [submitted, setSubmitted] = useState(false)

const [submitting, setSubmitting] = useState(false)

const [error, setError] = useState('')
const [demoSubmitted, setDemoSubmitted] = useState(false)

  
async function handleSubmit(event) {

  event.preventDefault()

  // Get the form element
  const form = event.currentTarget
if (DEMO_MODE) {
  setSubmitted(false)
  setError('')
  setDemoSubmitted(true)
  form.reset()
  return
}

  // Collect customer information
  const formData = new FormData(form)

  const data = {
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message')
  }

  try {

    setSubmitting(true)
    setSubmitted(false)
    setError('')

    // Send information to PHP backend
    const response = await fetch(
      `${API_BASE_URL}/api/contact.php`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(data)
      }
    )

    const result = await response.json()

    // Check server response
    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Unable to submit your enquiry.'
      )
    }

    // Successful submission
    setSubmitted(true)

    // Clear form fields
    form.reset()

  } catch (err) {

    setError(err.message || 'Something went wrong. Please try again.')

  } finally {

    setSubmitting(false)

  }

}


  return (
    <section
      id="contact"
      className="bg-[#0B1020] px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-16 text-center">

          <p className="mb-4 font-semibold tracking-widest text-purple-400">
            GET IN TOUCH
          </p>

          <h2 className="text-3xl font-bold text-white md:text-5xl">
            Let's Start a <span className="text-purple-400">Conversation</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
            Have an idea or a project in mind? Contact us and
            let's discuss how we can help you.
          </p>

        </div>

        {/* Contact Form and Information */}
        <div className="grid gap-10 lg:grid-cols-2">

          {/* Contact Form */}
          <div className="rounded-2xl border border-white/10 bg-[#171D35] p-8 md:p-10">

            <h3 className="mb-2 text-2xl font-bold text-white">
              Send Us a Message
            </h3>

            <p className="mb-8 text-sm text-gray-400">
              Fill out the form below to send us your enquiry.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
{DEMO_MODE && (

  <div
    role="status"
    className="mb-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-300"
  >

    {demoSubmitted
      ? 'Demo enquiry completed successfully. No email was sent and no information was saved.'
      : 'Demonstration mode. Use sample information only. This form does not submit real enquiries.'}

  </div>

)}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  required
                  minLength={2}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  required
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Subject
                </label>

                <input
                  type="text"
                  name="subject"
                  required
                  placeholder="Enter message subject"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Message
                </label>

                <textarea
                  name="message"
                  required
                  minLength={10}
                  rows="5"
                  placeholder="Tell us about your project..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#0B1020] px-4 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-full bg-purple-600 px-6 py-4 font-semibold text-white transition hover:bg-purple-500"
              >
                Send Message
                <Send size={18} />
              </button>

              
{submitted && (
  <p
    role="status"
    className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300"
  >
    Your enquiry has been submitted successfully!
    Our team will contact you soon.
  </p>
)}

{error && (
  <p
    role="alert"
    className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
  >
    {error}
  </p>
)}


            </form>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">

            <div>
              <h3 className="mb-3 text-2xl font-bold text-white">
                Contact Information
              </h3>

              <p className="leading-7 text-gray-400">
                Reach out to us through the following contact details.
                We look forward to hearing from you.
              </p>
            </div>

            {/* Email */}
            <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-[#171D35] p-6">
              <div className="rounded-xl bg-purple-500/10 p-4 text-purple-400">
                <Mail size={25} />
              </div>

              <div>
                <h4 className="font-semibold text-white">Email</h4>
                <p className="mt-1 text-sm text-gray-400">
                  your-email@example.com
                </p>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-[#171D35] p-6">
              <div className="rounded-xl bg-purple-500/10 p-4 text-purple-400">
                <Phone size={25} />
              </div>

              <div>
                <h4 className="font-semibold text-white">Phone</h4>
                <p className="mt-1 text-sm text-gray-400">
                  +94 XX XXX XXXX
                </p>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-[#171D35] p-6">
              <div className="rounded-xl bg-purple-500/10 p-4 text-purple-400">
                <MapPin size={25} />
              </div>

              <div>
                <h4 className="font-semibold text-white">Address</h4>
                <p className="mt-1 text-sm text-gray-400">
                  Your Office Address, Sri Lanka
                </p>
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#171D35] p-6 text-center">

              <MapPin size={40} className="mb-4 text-purple-400" />

              <h4 className="font-semibold text-white">
                Our Location
              </h4>

              <p className="mt-2 text-sm text-gray-400">
                Google Maps integration will be added later.
              </p>

            </div>

          </div>

        </div>

        {/* FAQ Section */}
        <div className="mx-auto mt-24 max-w-3xl">

          <div className="mb-12 text-center">

            <div className="mb-4 flex justify-center">
              <MessageCircle size={35} className="text-purple-400" />
            </div>

            <p className="mb-3 font-semibold tracking-widest text-purple-400">
              COMMON QUESTIONS
            </p>

            <h3 className="text-3xl font-bold text-white">
              Frequently Asked Questions
            </h3>

          </div>

          <div className="space-y-4">

            {faqs.map((faq, index) => (

              <div
                key={index}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#171D35]"
              >

                
<button
  type="submit"
  disabled={submitting}
  className="flex w-full items-center justify-center gap-3 rounded-full bg-purple-600 px-6 py-4 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
>
  {submitting ? 'Sending...' : 'Send Message'}

  <Send size={18} />
</button>


                {openFAQ === index && (
                  <div className="border-t border-white/10 px-6 py-5 text-sm leading-7 text-gray-400">
                    {faq.answer}
                  </div>
                )}

              </div>

            ))}

          </div>

        </div>

      </div>
    </section>
  )
}

export default Contact
