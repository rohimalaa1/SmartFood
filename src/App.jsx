import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LoadScript } from '@react-google-maps/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import Order from './pages/Order';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import MealDetail from './pages/MealDetails';
import Cart from './pages/Cart';
import PaymentSuccess from './pages/PaymentSuccess';
import { Toaster } from "react-hot-toast";

function AppRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // إخفاء الفوتر في صفحات المصادقة
  const hideFooterPaths = ['/login', '/register', '/verify-otp'];
  const showFooter = !hideFooterPaths.includes(location.pathname);

  if (loading) {
    return <div className="text-center p-8">جاري التحميل...</div>;
  }

  return (
    <>
      <Routes>
        {/* ✅ الصفحة الرئيسية: "/" تظهر Home دائماً (للمستخدم وغير المستخدم) */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        
        {/* ✅ صفحات المصادقة - تعيد التوجيه إلى Home إذا كان المستخدم مسجلاً */}
        <Route path="/register" element={user ? <Navigate to="/home" /> : <Register />} />
        <Route path="/verify-otp" element={user ? <Navigate to="/home" /> : <VerifyOtp />} />
        <Route path="/login" element={user ? <Navigate to="/home" /> : <Login />} />
        
        {/* ✅ صفحات محمية (تتطلب تسجيل دخول) */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
        <Route path="/order" element={<ProtectedRoute><Order /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="/meal/:id" element={<MealDetail />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
      </Routes>
      {showFooter && <Footer />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-center" reverseOrder={false} />
      <CartProvider>
        <BrowserRouter>
          <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-grow">
                <AppRoutes />
              </main>
            </div>
          </LoadScript>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;