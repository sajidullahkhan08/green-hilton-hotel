import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AuthProvider from './context/AuthProvider';
import { useAuth } from './context/auth';
import PublicLayout from './components/layout/PublicLayout';
import ScrollToTop from './components/layout/ScrollToTop';
import PageLoader from './components/ui/Loader';

const Home = lazy(() => import('./pages/Home'));
const Rooms = lazy(() => import('./pages/Rooms'));
const RoomDetail = lazy(() => import('./pages/RoomDetail'));
const Restaurant = lazy(() => import('./pages/Restaurant'));
const WeddingHall = lazy(() => import('./pages/WeddingHall'));
const Gallery = lazy(() => import('./pages/Gallery'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const BookingForm = lazy(() => import('./pages/BookingForm'));
const TrackBooking = lazy(() => import('./pages/TrackBooking'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));

const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminLayout = lazy(() => import('./Admin/AdminLayout'));
const Dashboard = lazy(() => import('./Admin/Dashboard'));
const BookingsModule = lazy(() => import('./Admin/Bookings/BookingsModule'));
const RoomsCRUD = lazy(() => import('./Admin/Inventory/RoomsCRUD'));
const HallConfigCRUD = lazy(() => import('./Admin/Inventory/HallConfigCRUD'));
const MenuCRUD = lazy(() => import('./Admin/Inventory/MenuCRUD'));
const GalleryModule = lazy(() => import('./Admin/GalleryModule'));
const HeroSlidesModule = lazy(() => import('./Admin/HeroSlidesModule'));
const InquiriesModule = lazy(() => import('./Admin/InquiriesModule'));
const StaticContentModule = lazy(() => import('./Admin/StaticContentModule'));
const UsersModule = lazy(() => import('./Admin/Users/UsersModule'));
const StaffProfile = lazy(() => import('./Admin/StaffProfile'));

const STAFF_ROLES = ['owner', 'manager', 'receptionist'];
const MANAGEMENT_ROLES = ['owner', 'manager'];

function RequireGuest({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Opening your page" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== 'guest') return <Navigate to="/admin" replace />;
  return children;
}

function RequireStaff({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Opening the staff desk" />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  if (!STAFF_ROLES.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function RequireRole({ roles, children }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return (
      <section className="admin-panel admin-denied">
        <p className="admin-denied__eyebrow">Staff only</p>
        <h1>Not permitted.</h1>
        <p>
          Your role can work the desk but not the house settings. Ask an owner or manager if you
          need access to this page.
        </p>
        <Link className="btn btn--quiet btn--sm" to="/admin">
          Back to the desk
        </Link>
      </section>
    );
  }
  return children;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader label="Opening the house" />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="rooms/:id" element={<RoomDetail />} />
          <Route path="restaurant" element={<Restaurant />} />
          <Route path="hall" element={<WeddingHall />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="booking" element={<BookingForm />} />
          <Route path="track" element={<TrackBooking />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route
            path="profile"
            element={
              <RequireGuest>
                <Profile />
              </RequireGuest>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <RequireStaff>
              <AdminLayout />
            </RequireStaff>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="bookings" element={<BookingsModule />} />
          <Route
            path="rooms"
            element={
              <RequireRole roles={MANAGEMENT_ROLES}>
                <RoomsCRUD />
              </RequireRole>
            }
          />
          <Route
            path="hall"
            element={
              <RequireRole roles={MANAGEMENT_ROLES}>
                <HallConfigCRUD />
              </RequireRole>
            }
          />
          <Route
            path="menu"
            element={
              <RequireRole roles={MANAGEMENT_ROLES}>
                <MenuCRUD />
              </RequireRole>
            }
          />
          <Route
            path="gallery"
            element={
              <RequireRole roles={MANAGEMENT_ROLES}>
                <GalleryModule />
              </RequireRole>
            }
          />
          <Route
            path="hero-slides"
            element={
              <RequireRole roles={MANAGEMENT_ROLES}>
                <HeroSlidesModule />
              </RequireRole>
            }
          />
          <Route path="inquiries" element={<InquiriesModule />} />
          <Route
            path="content"
            element={
              <RequireRole roles={MANAGEMENT_ROLES}>
                <StaticContentModule />
              </RequireRole>
            }
          />
          <Route path="users" element={<UsersModule />} />
          <Route path="profile" element={<StaffProfile />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            className: 'toast',
            success: { iconTheme: { primary: 'var(--paper)', secondary: 'var(--pine)' } },
            error: { iconTheme: { primary: 'var(--paper)', secondary: 'var(--signal-deep)' } },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
