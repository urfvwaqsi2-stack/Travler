import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { Navbar } from './components/layout/Navbar';
import { ProtectedRoute, PublicOnlyRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookingDetailsPage } from './pages/BookingDetailsPage';
import { BusCheckoutPage } from './pages/BusCheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { DestinationDetailsPage } from './pages/DestinationDetailsPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { FlightCheckoutPage } from './pages/FlightCheckoutPage';
import { FlightResultsPage } from './pages/FlightResultsPage';
import { FlightsSearchPage } from './pages/FlightsSearchPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { HotelCheckoutPage } from './pages/HotelCheckoutPage';
import { HotelDetailsPage } from './pages/HotelDetailsPage';
import { HotelsSearchPage } from './pages/HotelsSearchPage';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { MyTripsPage } from './pages/MyTripsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PakistanBusesPage } from './pages/PakistanBusesPage';
import { PakistanRestaurantsPage } from './pages/PakistanRestaurantsPage';
import { PakistanTrainsPage } from './pages/PakistanTrainsPage';
import { PaymentCancelPage } from './pages/PaymentCancelPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { PrivateTransportCheckoutPage } from './pages/PrivateTransportCheckoutPage';
import { PrivateTransportPage } from './pages/PrivateTransportPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { TermsPage } from './pages/TermsPage';
import { TrainCheckoutPage } from './pages/TrainCheckoutPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-white text-[#1A1A1A]">
          <Navbar />
          <div className="flex-1">
            <Routes>
              {/* Open public browsing & live search routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/flights" element={<FlightsSearchPage />} />
              <Route path="/flights/results" element={<FlightResultsPage />} />
              <Route path="/hotels" element={<HotelsSearchPage />} />
              <Route path="/hotels/:id" element={<HotelDetailsPage />} />
              <Route path="/buses" element={<PakistanBusesPage />} />
              <Route path="/trains" element={<PakistanTrainsPage />} />
              <Route path="/private-transport" element={<PrivateTransportPage />} />
              <Route path="/restaurants" element={<PakistanRestaurantsPage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route path="/destinations/:slug" element={<DestinationDetailsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/payment/cancel" element={<PaymentCancelPage />} />

              {/* Auth routes */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Booking, checkout & member routes: require verified account + OTP */}
              <Route
                path="/checkout/flight"
                element={
                  <ProtectedRoute>
                    <FlightCheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout/hotel"
                element={
                  <ProtectedRoute>
                    <HotelCheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout/bus"
                element={
                  <ProtectedRoute>
                    <BusCheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout/train"
                element={
                  <ProtectedRoute>
                    <TrainCheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout/private-transport"
                element={
                  <ProtectedRoute>
                    <PrivateTransportCheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/bookings"
                element={
                  <ProtectedRoute>
                    <MyBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/bookings/:id"
                element={
                  <ProtectedRoute>
                    <BookingDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/trips"
                element={
                  <ProtectedRoute>
                    <MyTripsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment/success"
                element={
                  <ProtectedRoute>
                    <PaymentSuccessPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <Footer />
          <FloatingWhatsApp />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
