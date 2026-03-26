import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Rooms from './pages/Rooms/Rooms';
import RoomDetails from './pages/RoomDetails/RoomDetails';
import Booking from './pages/Booking/Booking';
import Favorites from './pages/Favorites/Favorites';
import MyBookings from './pages/MyBookings/MyBookings';
import OwnerDashboard from './pages/OwnerDashboard/OwnerDashboard';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard';
import { ToastProvider } from './components/Toast/ToastProvider';

function AppContent() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/owner-dashboard') || location.pathname.startsWith('/admin-dashboard');

  return (
    <>
      <Navbar />
      <div key={location.pathname} className="route-transition">
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:id" element={<RoomDetails />} />
          <Route path="/booking/:id" element={<Booking />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/owner-dashboard/*" element={<OwnerDashboard />} />
          <Route path="/admin-dashboard/*" element={<AdminDashboard />} />
        </Routes>
      </div>
      {!isDashboard && <Footer />}
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
