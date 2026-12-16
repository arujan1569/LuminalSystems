import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom'

import { Loader2 } from 'lucide-react'

import Header from './components/Header'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'

import { AuthProvider } from './context/AuthContext'

// Lazy-loaded pages
const Home = lazy(() => import('./pages/Home'))

const AboutPage = lazy(() => import('./pages/AboutPage'))

const ServicesPage = lazy(() => import('./pages/ServicesPage'))

const PricingPage = lazy(() => import('./pages/PricingPage'))

const ContactPage = lazy(() => import('./pages/ContactPage'))

const RegisterPage = lazy(() => import('./pages/RegisterPage'))

const LoginPage = lazy(() => import('./pages/LoginPage'))

const CustomerDashboardPage = lazy(
  () => import('./pages/CustomerDashboardPage')
)

const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))

const ThankYouPage = lazy(() => import('./pages/ThankYouPage'))

const NotFound = lazy(() => import('./pages/NotFound'))

const HowItWorks = lazy(
  () => import('./components/HowItWorks')
)

// Page loading indicator
function PageLoader() {

  return (

    <div
      role="status"
      className="flex min-h-[60vh] flex-col items-center justify-center bg-[#0B1020]"
    >

      <Loader2
        size={42}
        className="mb-4 animate-spin text-purple-400 motion-reduce:animate-none"
      />

      <p className="text-sm text-gray-400">
        Loading page...
      </p>

    </div>

  )

}

function App() {

  return (

    <BrowserRouter>

      <AuthProvider>

        <div className="min-h-screen bg-[#0B1020] text-white">

          <Header />

          <Suspense fallback={<PageLoader />}>

            <Routes>

              {/* Public Pages */}

              <Route
                path="/"
                element={<Home />}
              />

              <Route
                path="/about"
                element={<AboutPage />}
              />

              <Route
                path="/services"
                element={<ServicesPage />}
              />

              <Route
                path="/how-it-works"
                element={<HowItWorks />}
              />

              <Route
                path="/pricing"
                element={<PricingPage />}
              />

              <Route
                path="/contact"
                element={<ContactPage />}
              />

              <Route
                path="/register"
                element={<RegisterPage />}
              />

              <Route
                path="/login"
                element={<LoginPage />}
              />

              {/* Checkout Pages */}

              <Route
                path="/checkout"
                element={<CheckoutPage />}
              />

              <Route
                path="/checkout/return"
                element={<ThankYouPage />}
              />

              {/* Protected Customer Dashboard */}

              <Route
                path="/customer-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* 404 Page */}

              <Route
                path="*"
                element={<NotFound />}
              />

            </Routes>

          </Suspense>

          <Footer />

        </div>

      </AuthProvider>

    </BrowserRouter>

  )

}

export default App