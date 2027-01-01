import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ScrollToTop from '@/components/layout/ScrollToTop'
import Home from '@/pages/Home'
import About from '@/pages/About'
import TeamMember from '@/pages/TeamMember'
import Platform from '@/pages/Platform'
import Agents from '@/pages/Agents'
import Pipelines from '@/pages/Pipelines'
import Monitoring from '@/pages/Monitoring'
import Academy from '@/pages/Academy'
import Solutions from '@/pages/marketing/Solutions'
import Services from '@/pages/marketing/Services'
import Research from '@/pages/marketing/Research'
import Pricing from '@/pages/marketing/Pricing'
import Docs from '@/pages/marketing/Docs'
import Contact from '@/pages/marketing/Contact'
import Onboarding from '@/pages/Onboarding'
import Login from '@/pages/auth/Login'
import SignUp from '@/pages/auth/SignUp'
import ForgotPassword from '@/pages/auth/ForgotPassword'
import ResetPassword from '@/pages/auth/ResetPassword'
import VerifyEmail from '@/pages/auth/VerifyEmail'
import Mfa from '@/pages/auth/Mfa'
import Recovery from '@/pages/auth/Recovery'
import OAuthCallback from '@/pages/auth/OAuthCallback'
import Account from '@/pages/auth/Account'
import ProtectedRoute from '@/components/auth/ProtectedRoute'

export default function App() {
  const location = useLocation()
  const hideChrome = location.pathname.startsWith('/auth/') || location.pathname.startsWith('/onboarding')

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--text-primary)' }}>
      <ScrollToTop />
      {!hideChrome && <Navbar />}
      <Routes>
        {/* Public marketing */}
        <Route path="/"          element={<Home />} />
        <Route path="/about"     element={<About />} />
        <Route path="/team/:slug" element={<TeamMember />} />
        <Route path="/solutions" element={<Solutions />} />
        <Route path="/services"  element={<Services />} />
        <Route path="/research"  element={<Research />} />
        <Route path="/pricing"   element={<Pricing />} />
        <Route path="/docs"      element={<Docs />} />
        <Route path="/contact"   element={<Contact />} />

        {/* Onboarding — protected but full-screen (no navbar) */}
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />

        {/* Auth */}
        <Route path="/auth/login"          element={<Login />} />
        <Route path="/auth/signup"         element={<SignUp />} />
        <Route path="/auth/forgot"         element={<ForgotPassword />} />
        <Route path="/auth/reset"          element={<ResetPassword />} />
        <Route path="/auth/verify-email"   element={<VerifyEmail />} />
        <Route path="/auth/mfa"            element={<Mfa />} />
        <Route path="/auth/recovery"       element={<Recovery />} />
        <Route path="/auth/oauth/:provider/callback" element={<OAuthCallback />} />

        {/* Protected */}
        <Route path="/account"     element={<ProtectedRoute><Account /></ProtectedRoute>} />
        <Route path="/platform"    element={<ProtectedRoute><Platform /></ProtectedRoute>} />
        <Route path="/agents"      element={<ProtectedRoute><Agents /></ProtectedRoute>} />
        <Route path="/pipelines"   element={<ProtectedRoute><Pipelines /></ProtectedRoute>} />
        <Route path="/monitoring"  element={<ProtectedRoute><Monitoring /></ProtectedRoute>} />
        <Route path="/academy"     element={<ProtectedRoute><Academy /></ProtectedRoute>} />
      </Routes>
      {!hideChrome && <Footer />}
    </div>
  )
}
