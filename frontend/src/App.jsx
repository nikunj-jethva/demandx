import { Routes, Route } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AccountSettings from './components/AccountSettings'
import Home from './pages/Home'
import Explore from './pages/Explore'
import ProductDetails from './pages/ProductDetails'
import HowItWorksPage from './pages/HowItWorksPage'
import ForEntrepreneurs from './pages/ForEntrepreneurs'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import PlaceholderPage from './pages/PlaceholderPage'
import MyActivity from './pages/MyActivity'
import AccountPage from './pages/AccountPage'
import Overview from './pages/dashboard/Overview'
import NewIdea from './pages/dashboard/NewIdea'
import MyProducts from './pages/dashboard/MyProducts'
import AdminReview from './pages/admin/AdminReview'
import CustomerFeedback from './pages/dashboard/CustomerFeedback'
import Reservations from './pages/dashboard/Reservations'
import Analytics from './pages/dashboard/Analytics'
import PriceTesting from './pages/dashboard/PriceTesting'
import LocationDemand from './pages/dashboard/LocationDemand'
import BusinessProfile from './pages/dashboard/BusinessProfile'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/for-entrepreneurs" element={<ForEntrepreneurs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>

      {/* Any logged-in user can manage their own account */}
      <Route element={<ProtectedRoute />}>
        <Route element={<PublicLayout />}>
          <Route path="/account" element={<AccountPage />} />
        </Route>
      </Route>

      {/* Only logged-in customers can see their own activity */}
      <Route element={<ProtectedRoute role="CUSTOMER" />}>
        <Route element={<PublicLayout />}>
          <Route path="/my-activity" element={<MyActivity />} />
        </Route>
      </Route>

      {/* Only logged-in admins can review ideas */}
      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route element={<PublicLayout />}>
          <Route path="/admin" element={<AdminReview />} />
        </Route>
      </Route>

      {/* Only logged-in entrepreneurs can open the dashboard */}
      <Route element={<ProtectedRoute role="ENTREPRENEUR" />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="new-idea" element={<NewIdea />} />
          <Route path="edit/:id" element={<NewIdea />} />
          <Route path="products" element={<MyProducts />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="pricing" element={<PriceTesting />} />
          <Route path="locations" element={<LocationDemand />} />
          <Route path="feedback" element={<CustomerFeedback />} />
          <Route path="reservations" element={<Reservations />} />
          <Route path="profile" element={<BusinessProfile />} />
          <Route path="settings" element={<AccountSettings />} />
        </Route>
      </Route>
    </Routes>
  )
}