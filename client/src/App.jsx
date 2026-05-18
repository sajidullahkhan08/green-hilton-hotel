import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Rooms from './pages/Rooms';
import Flats from './pages/Flats';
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

import AdminLayout from './Admin/AdminLayout';
import Dashboard from './Admin/Dashboard';
import BookingsModule from './Admin/Bookings/BookingsModule';
import RoomsCRUD from './Admin/Inventory/RoomsCRUD';
import FlatsCRUD from './Admin/Inventory/FlatsCRUD';
import HallConfigCRUD from './Admin/Inventory/HallConfigCRUD';
import MenuCRUD from './Admin/Inventory/MenuCRUD';
import GalleryModule from './Admin/GalleryModule';
import HeroSlidesModule from './Admin/HeroSlidesModule';
import InquiriesModule from './Admin/InquiriesModule';
import StaticContentModule from './Admin/StaticContentModule';
import UsersModule from './Admin/Users/UsersModule';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-overlay" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" />;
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
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
            <Route path="/rooms" element={<PublicLayout><Rooms /></PublicLayout>} />
            <Route path="/rooms/:id" element={<PublicLayout><RoomDetail /></PublicLayout>} />
            <Route path="/flats" element={<PublicLayout><Flats /></PublicLayout>} />
            <Route path="/flats/:id" element={<PublicLayout><RoomDetail /></PublicLayout>} />
            <Route path="/restaurant" element={<PublicLayout><Restaurant /></PublicLayout>} />
            <Route path="/hall" element={<PublicLayout><WeddingHall /></PublicLayout>} />
            <Route path="/gallery" element={<PublicLayout><Gallery /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
            <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
            <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
            <Route path="/profile" element={<PublicLayout><ProtectedRoute><Profile /></ProtectedRoute></PublicLayout>} />

            {/* Booking is now PUBLIC — no login required */}
            <Route path="/booking" element={<PublicLayout><BookingForm /></PublicLayout>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="bookings" element={<BookingsModule />} />
              <Route path="rooms" element={<RoomsCRUD />} />
              <Route path="flats" element={<FlatsCRUD />} />
              <Route path="hall" element={<HallConfigCRUD />} />
              <Route path="menu" element={<MenuCRUD />} />
              <Route path="gallery" element={<GalleryModule />} />
              <Route path="hero-slides" element={<HeroSlidesModule />} />
              <Route path="inquiries" element={<InquiriesModule />} />
              <Route path="content" element={<StaticContentModule />} />
              <Route path="users" element={<UsersModule />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
