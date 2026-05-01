import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState } from 'react';
import { FaBars, FaTimes, FaShoppingBag } from 'react-icons/fa';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { getTotalItems } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const totalItems = getTotalItems();

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#fbf9f7]/80 backdrop-blur-[20px]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo Section */}
        <Link to="/" className="flex items-center gap-2 group">
          <i className="fa-regular fa-leaf text-[#ac2d00] text-xl group-hover:scale-105 transition-transform duration-300"></i>
          <span className="font-almarai text-lg font-semibold tracking-tight text-[#1b1c1b]">
            Conscious Epicurean
          </span>
        </Link>

        {/* Desktop Menu */}
        {user && (
          <div className="hidden md:flex items-center gap-8">
            <Link 
              to="/home" 
              className="font-sans text-sm font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors duration-200"
            >
              الرئيسية
            </Link>
            <Link 
              to="/favorites" 
              className="font-sans text-sm font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors duration-200"
            >
              المفضلة
            </Link>
            <Link 
              to="/profile" 
              className="font-sans text-sm font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors duration-200"
            >
              حسابي
            </Link>
            {user.isAdmin && (
              <Link 
                to="/admin" 
                className="font-sans text-sm font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors duration-200"
              >
                لوحة الأدمن
              </Link>
            )}
          </div>
        )}

        {/* Right Side */}
        <div className="flex items-center gap-5">

          {/* 🛒 Cart Button with Beautiful Icon and Counter */}
          {user && (
            <button 
              onClick={() => navigate('/cart')} 
              className="relative group cursor-pointer"
            >
              <div className="flex items-center gap-2 bg-white hover:bg-[#ac2d00]/5 px-3 py-2 rounded-full transition-all duration-200 shadow-sm hover:shadow-md border border-[#1b1c1b]/10 group-hover:border-[#ac2d00]/30">
                <FaShoppingBag className="text-[#ac2d00] text-lg group-hover:scale-110 transition-transform duration-200" />
                <span className="text-sm font-medium text-[#1b1c1b]/70 hidden sm:inline">السلة</span>
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#ac2d00] text-white text-xs font-bold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center shadow-md animate-pulse">
                    {totalItems}
                  </span>
                )}
              </div>
            </button>
          )}

          {/* Auth Buttons */}
          {user ? (
            <button
              onClick={handleLogout}
              className="hidden md:block font-sans text-sm font-medium text-[#ac2d00] hover:bg-[#ac2d00]/5 px-4 py-1.5 rounded-full transition-all duration-200"
            >
              تسجيل خروج
            </button>
          ) : (
            <>
              <Link 
                className="hidden md:block font-sans text-sm font-medium text-[#1b1c1b]/60 hover:text-[#ac2d00] transition-colors duration-200" 
                to="/login"
              >
                دخول
              </Link>
              <Link 
                className="hidden md:block bg-[#ac2d00] text-white font-sans text-sm font-medium px-4 py-1.5 rounded-full hover:bg-[#d53e0b] transition-all duration-200 shadow-sm" 
                to="/register"
              >
                تسجيل جديد
              </Link>
            </>
          )}

          {/* Hamburger Menu */}
          {user && (
            <button
              className="md:hidden text-xl text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && user && (
        <div className="md:hidden bg-[#fbf9f7] px-6 py-5 space-y-4">
          <button onClick={() => handleNavigate('/home')} className="block w-full text-right font-sans text-base font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors py-2">
            الرئيسية
          </button>
          <button onClick={() => handleNavigate('/favorites')} className="block w-full text-right font-sans text-base font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors py-2">
            المفضلة
          </button>
          <button onClick={() => handleNavigate('/profile')} className="block w-full text-right font-sans text-base font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors py-2">
            حسابي
          </button>
          <button onClick={() => handleNavigate('/cart')} className="block w-full text-right font-sans text-base font-medium text-[#ac2d00] hover:text-[#d53e0b] transition-colors py-2">
            🛒 السلة {totalItems > 0 && `(${totalItems})`}
          </button>
          {user.isAdmin && (
            <button onClick={() => handleNavigate('/admin')} className="block w-full text-right font-sans text-base font-medium text-[#1b1c1b]/70 hover:text-[#ac2d00] transition-colors py-2">
              لوحة الأدمن
            </button>
          )}
          <button
            onClick={handleLogout}
            className="w-full text-right text-[#ac2d00] font-sans text-base font-medium py-2 pt-4"
          >
            تسجيل خروج
          </button>
        </div>
      )}
    </nav>
  );
}