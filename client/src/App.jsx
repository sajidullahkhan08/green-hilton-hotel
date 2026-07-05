import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Rooms from './pages/Rooms';
import RoomDetail from './pages/RoomDetail';
import Restaurant from './pages/Restaurant';
import WeddingHall from './pages/WeddingHall';
import Gallery from './pages/Gallery';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import BookingForm from './pages/BookingForm';
import AdminLogin from './pages/AdminLogin';

import AdminLayout from './Admin/AdminLayout';
import Dashboard from './Admin/Dashboard';
import BookingsModule from './Admin/Bookings/BookingsModule';
import RoomsCRUD from './Admin/Inventory/RoomsCRUD';
import HallConfigCRUD from './Admin/Inventory/HallConfigCRUD';
import MenuCRUD from './Admin/Inventory/MenuCRUD';
import GalleryModule from './Admin/GalleryModule';
import HeroSlidesModule from './Admin/HeroSlidesModule';
import InquiriesModule from './Admin/InquiriesModule';
import StaticContentModule from './Admin/StaticContentModule';
import UsersModule from './Admin/Users/UsersModule';
import StaffProfile from './Admin/StaffProfile';

const STAFF_ROLES = ['owner', 'manager', 'receptionist'];

// Guard: requires any authenticated user (e.g., profile page)
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-overlay" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

// Guard: requires staff role — blocks guests AND unauthenticated users
// Redirects unauthenticated → /admin/login, guests → /
function StaffRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-overlay" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!STAFF_ROLES.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{ duration: 4000, style: { borderRadius: '10px', background: '#1f2937', color: '#fff' } }} />
          <Routes>
            {/* ── Public Routes (with Navbar + Footer) ── */}
            <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
            <Route path="/rooms" element={<PublicLayout><Rooms /></PublicLayout>} />
            <Route path="/rooms/:id" element={<PublicLayout><RoomDetail /></PublicLayout>} />
            <Route path="/restaurant" element={<PublicLayout><Restaurant /></PublicLayout>} />
            <Route path="/hall" element={<PublicLayout><WeddingHall /></PublicLayout>} />
            <Route path="/gallery" element={<PublicLayout><Gallery /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
            <Route path="/booking" element={<PublicLayout><BookingForm /></PublicLayout>} />

            {/* ── Customer Auth (with Navbar + Footer) ── */}
            <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
            <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
            <Route path="/profile" element={<PublicLayout><ProtectedRoute><Profile /></ProtectedRoute></PublicLayout>} />

            {/* ── Admin Login — standalone, no Navbar/Footer ── */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* ── Admin Panel — staff only, no Navbar/Footer ── */}
            <Route
              path="/admin"
              element={
                <StaffRoute>
                  <AdminLayout />
                </StaffRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="bookings" element={<BookingsModule />} />
              <Route path="rooms" element={<RoomsCRUD />} />
              <Route path="hall" element={<HallConfigCRUD />} />
              <Route path="menu" element={<MenuCRUD />} />
              <Route path="gallery" element={<GalleryModule />} />
              <Route path="hero-slides" element={<HeroSlidesModule />} />
              <Route path="inquiries" element={<InquiriesModule />} />
              <Route path="content" element={<StaticContentModule />} />
              <Route path="users" element={<UsersModule />} />
              <Route path="profile" element={<StaffProfile />} />
            </Route>

            {/* ── Catch-all ── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
