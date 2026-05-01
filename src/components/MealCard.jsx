import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import API from '../api/axios';
import StarRating from './StarRating';

export default function MealCard({ meal, onFavoriteToggle, isFavorite, rating = 0, totalReviews = 0 }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const userPoints = user?.points || 0;
  const isFree = userPoints >= 100 && meal.isSurplus;
  const displayPrice = isFree ? 0 : (meal.discountPrice || meal.price);

  // ✅ وظيفة للتحقق من تسجيل الدخول
  const requireAuth = (actionName) => {
    if (!user) {
      alert(`يرجى تسجيل الدخول أولاً لتتمكن من ${actionName}`);
      navigate('/register');
      return false;
    }
    return true;
  };

  const handleFavorite = async (e) => {
    e.stopPropagation();
    if (!requireAuth('إضافة المفضلة')) return;
    
    const mealIdString = String(meal._id);
    try {
      if (isFavorite) {
        await API.delete(`/favorites/${mealIdString}`);
      } else {
        await API.post('/favorites', { mealId: mealIdString });
      }
      onFavoriteToggle(meal._id);
    } catch (err) {
      console.error('Favorite error:', err);
      alert(err.response?.data?.message || 'خطأ');
    }
  };

  const handleAddToCart = (e) => {
    e?.stopPropagation();
    if (!requireAuth('إضافة الوجبة إلى السلة')) return;
    addToCart(meal, 1);
    setShowModal(false);
    alert('تمت إضافة الوجبة إلى السلة');
  };

  const handleOrder = (e) => {
    e?.stopPropagation();
    if (!requireAuth('الشراء')) return;
    navigate('/order', {
      state: { meal, usedPoints: isFree ? 100 : 0 }
    });
  };

  const handleDetails = (e) => {
    e?.stopPropagation();
    navigate(`/meal/${meal._id}`);
  };

  const modal = (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 9999 }}
      onClick={() => setShowModal(false)}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

      <div
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-y-auto animate-modal-up"
        style={{ maxHeight: '90vh', zIndex: 10000 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* زر إغلاق */}
        <button
          onClick={() => setShowModal(false)}
          className="absolute top-4 left-4 z-10 w-8 h-8 bg-black/30 rounded-full flex items-center justify-center text-white hover:bg-black/50 transition"
        >
          <i className="fa-solid fa-xmark text-sm"></i>
        </button>

        {/* زر المفضلة */}
        <button
          onClick={handleFavorite}
          className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex flex-col items-center justify-center shadow-lg transition-all duration-200 ${
            isFavorite ? 'bg-red-500 text-white' : 'bg-white text-[#1b1c1b]/40'
          }`}
        >
          <i className="fa-solid fa-heart text-base"></i>
          <span className="text-[8px] mt-0.5">{isFavorite ? 'مفضلة' : 'المفضلة'}</span>
        </button>

        {/* صورة */}
        <img
          src={meal.image || 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=400'}
          alt={meal.name}
          className="w-full h-56 object-cover rounded-t-3xl"
        />

        {/* التفاصيل */}
        <div className="p-5 pb-8">
          <div className="flex items-start justify-between mb-2">
            <h2 className="font-bold text-[#1b1c1b] text-xl flex-1">{meal.name}</h2>
            {meal.isSurplus && (
              <span className="text-xs bg-[#ac2d00]/10 text-[#ac2d00] px-2 py-0.5 rounded-full mr-2">عرض</span>
            )}
          </div>

          {meal.description && (
            <p className="text-[#1b1c1b]/50 text-sm mb-3 leading-relaxed line-clamp-2">
              {meal.description}
            </p>
          )}

          <div className="flex items-center gap-2 mb-4">
            <StarRating rating={rating} size="sm" />
            <span className="text-[#1b1c1b]/40 text-xs">({totalReviews} تقييم)</span>
          </div>

          <div className="flex items-center justify-between mb-5">
            <div>
              {isFree ? (
                <div className="text-2xl font-bold text-[#186a22]">مجاني 🎁</div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-[#ac2d00]">{displayPrice} ج.م</span>
                  {meal.isSurplus && (
                    <span className="line-through text-[#1b1c1b]/30 text-sm">{meal.price} ج.م</span>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={handleDetails}
              className="flex items-center gap-1 text-[#1b1c1b]/40 text-sm hover:text-[#ac2d00] transition"
            >
              <i className="fa-regular fa-circle-info"></i>
              <span>تفاصيل</span>
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleAddToCart}
              className="w-full bg-[#f5a623] text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#e09415] transition"
            >
              <i className="fa-regular fa-cart-shopping"></i>
              أضف إلى العربة
            </button>
            <button
              onClick={handleOrder}
              className="w-full bg-[#ac2d00] text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#d53e0b] transition"
            >
              <i className="fa-regular fa-credit-card"></i>
              {isFree ? '🎁 احصل مجاناً' : 'شراء الآن'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalUp {
          from { opacity: 0; transform: translateY(30px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-modal-up {
          animation: modalUp 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );

  return (
    <>
      {/* الكارت */}
      <div
        onClick={() => setShowModal(true)}
        className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-[#1b1c1b]/5 cursor-pointer"
      >
        <div className="relative">
          <img
            src={meal.image || 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=200'}
            alt={meal.name}
            className="w-full h-48 object-cover"
          />
          <button
            onClick={handleFavorite}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${
              isFavorite ? 'bg-red-500 text-white' : 'bg-white/90 text-[#1b1c1b]/40 hover:text-red-400'
            }`}
          >❤️
            <i className="fa-solid fa-heart text-sm"></i>
          </button>
          {meal.isSurplus && (
            <span className="absolute top-3 left-3 text-xs bg-[#ac2d00] text-white px-2 py-0.5 rounded-full">عرض</span>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-bold text-[#1b1c1b] text-base">{meal.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <StarRating rating={rating} size="sm" />
            <span className="text-[#1b1c1b]/40 text-xs">({totalReviews})</span>
          </div>
          <div className="mt-2">
            {isFree ? (
              <div className="text-lg font-bold text-[#186a22]">0 ج.م <span className="text-sm">(مجاني)</span></div>
            ) : (
              <>
                <span className="text-lg font-bold text-[#ac2d00]">{displayPrice} ج.م</span>
                {meal.isSurplus && <span className="line-through text-[#1b1c1b]/30 mr-2 text-sm">{meal.price} ج.م</span>}
              </>
            )}
          </div>
        </div>
      </div>

      {/* المودال عن طريق Portal */}
      {showModal && createPortal(modal, document.body)}
    </>
  );
}