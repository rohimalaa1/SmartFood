import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import MealCard from '../components/MealCard';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [allMeals, setAllMeals] = useState([]);
  const [meals, setMeals] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [reviewsData, setReviewsData] = useState({});
  const [restaurantReviews, setRestaurantReviews] = useState([]);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);

  const heroImages = [
    'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1600',
    'https://images.pexels.com/photos/704569/pexels-photo-704569.jpeg?auto=compress&cs=tinysrgb&w=1600',
    'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=1600',
    'https://images.pexels.com/photos/842571/pexels-photo-842571.jpeg?auto=compress&cs=tinysrgb&w=1600',
  ];

  useEffect(() => {
    loadData();
    fetchRestaurantReviews();
  }, [user]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setMeals([...allMeals]);
    } else {
      const filtered = allMeals.filter(meal =>
        meal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (meal.description && meal.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setMeals(filtered);
    }
  }, [searchTerm, allMeals]);

  useEffect(() => {
    const interval = setInterval(() => {
      setFadeIn(false);
      setTimeout(() => {
        setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
        setFadeIn(true);
      }, 500);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const mealsRes = await API.get('/meals');
      if (mealsRes.data && mealsRes.data.length > 0) {
        setAllMeals(mealsRes.data);
        setMeals(mealsRes.data);
      }

      // جلب التقييمات
      const reviewsMap = {};
      for (const meal of mealsRes.data) {
        try {
          const res = await API.get(`/reviews/meal/${meal._id}`);
          reviewsMap[meal._id] = {
            avgRating: res.data.averageRating || 0,
            totalReviews: res.data.totalReviews || 0
          };
        } catch (err) {
          reviewsMap[meal._id] = { avgRating: 0, totalReviews: 0 };
        }
      }
      setReviewsData(reviewsMap);

      // جلب المفضلة فقط إذا كان المستخدم مسجلاً
      if (user) {
        const favsRes = await API.get('/favorites');
        setFavorites(favsRes.data.map(meal => meal._id.toString()));
      } else {
        setFavorites([]);
      }
    } catch (err) {
      console.error('❌ Error loading meals:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurantReviews = async () => {
    try {
      const res = await API.get('/reviews/restaurant');
      setRestaurantReviews(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitRestaurantReview = async () => {
    if (!user) {
      alert('يرجى تسجيل الدخول أولاً');
      navigate('/login');
      return;
    }
    if (userRating === 0) {
      alert('الرجاء اختيار تقييم');
      return;
    }
    if (!userComment.trim()) {
      alert('الرجاء كتابة تعليق');
      return;
    }
    setSubmitting(true);
    try {
      await API.post('/reviews/restaurant', {
        rating: userRating,
        comment: userComment
      });
      alert('شكراً لتقييمك!');
      setUserRating(0);
      setUserComment('');
      fetchRestaurantReviews();
    } catch (err) {
      alert(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFavorite = async (id) => {
    // ✅ منع إضافة المفضلة للمستخدم غير المسجل
    if (!user) {
      alert('يرجى تسجيل الدخول أولاً لإضافة المفضلة');
      navigate('/login');
      return;
    }
    
    const idStr = id.toString();
    const isFavorite = favorites.includes(idStr);
    
    // تحديث الواجهة فوراً
    setFavorites(prev =>
      isFavorite ? prev.filter(f => f !== idStr) : [...prev, idStr]
    );
    
    // إرسال الطلب إلى الخادم
    try {
      if (isFavorite) {
        await API.delete(`/favorites/${idStr}`);
      } else {
        await API.post('/favorites', { mealId: idStr });
      }
    } catch (err) {
      // في حالة الخطأ، نرجع الحالة السابقة
      setFavorites(prev =>
        isFavorite ? [...prev, idStr] : prev.filter(f => f !== idStr)
      );
      console.error('Favorite error:', err);
      alert('حدث خطأ');
    }
  };

  const handleBuy = (meal) => {
    // ✅ منع الشراء للمستخدم غير المسجل
    if (!user) {
      alert('يرجى تسجيل الدخول أولاً للشراء');
      navigate('/login');
      return;
    }
    navigate('/order', { state: { meal } });
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setMeals([...allMeals]);
  };

  const StarRating = ({ rating, size = 'sm', interactive = false, onRatingChange }) => {
    const sizes = { sm: 'text-sm', md: 'text-base', lg: 'text-xl', xl: 'text-2xl' };
    const starClass = sizes[size] || sizes.md;

    const handleClick = (index) => {
      if (interactive && onRatingChange) onRatingChange(index + 1);
    };

    return (
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleClick(i)}
            className={`${starClass} ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} ${i < rating ? 'text-yellow-500' : 'text-gray-300'}`}
            disabled={!interactive}
          >
            {i < rating ? '★' : '☆'}
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ac2d00]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f7]">

      <div className="relative h-[70vh] md:h-[80vh] overflow-hidden">
        <div className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${fadeIn ? 'opacity-100' : 'opacity-0'}`}>
          <img src={heroImages[currentImageIndex]} alt="Food" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-[#fbf9f7]/90"></div>
        </div>

        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setFadeIn(false);
                setTimeout(() => {
                  setCurrentImageIndex(index);
                  setFadeIn(true);
                }, 200);
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                currentImageIndex === index ? 'bg-[#f5a623] w-6' : 'bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>

        <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-md rounded-full shadow-lg mb-6">
              <span className="text-4xl">🍽️</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              اكتشف وجباتك <span className="text-[#f5a623]">المفضلة</span>
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto drop-shadow">
              أكل طازج، أسعار مميزة، ونقاط ولاء
            </p>

            <div className="max-w-md mx-auto">
              <div className="relative">
                <i className="fa-regular fa-search absolute right-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/40"></i>
                <input
                  type="text"
                  placeholder="ابحث عن وجبة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white rounded-full py-3 pr-12 pl-4 text-[#1b1c1b] shadow-lg focus:outline-none focus:ring-2 focus:ring-[#f5a623] transition"
                />
                {searchTerm && (
                  <button
                    onClick={handleClearSearch}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/40 hover:text-[#ac2d00] transition"
                  >
                    <i className="fa-regular fa-times"></i>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-[#1b1c1b]">قائمة الوجبات</h2>
          <div className="w-16 h-0.5 bg-[#ac2d00] mx-auto mt-3"></div>
          <p className="text-[#1b1c1b]/50 mt-3">اختر ما يناسب ذوقك</p>
          {searchTerm && (
            <p className="text-sm text-[#ac2d00] mt-2">نتائج البحث عن: "{searchTerm}"</p>
          )}
        </div>

        {meals.length === 0 && allMeals.length > 0 && searchTerm ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-[#1b1c1b] mb-2">لا توجد نتائج</h3>
            <p className="text-[#1b1c1b]/50">لم نجد وجبات تطابق بحثك</p>
            <button
              onClick={handleClearSearch}
              className="mt-4 text-[#ac2d00] text-sm hover:underline"
            >
              عرض جميع الوجبات
            </button>
          </div>
        ) : meals.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-[#1b1c1b] mb-2">لا توجد وجبات</h3>
            <p className="text-[#1b1c1b]/50">سيتم إضافة وجبات جديدة قريباً</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {meals.map((meal, index) => (
              <div
                key={meal._id}
                className="animate-fade-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <MealCard
                  meal={meal}
                  isFavorite={favorites.includes(meal._id.toString())}
                  onFavoriteToggle={toggleFavorite}
                  onBuy={handleBuy}
                  rating={reviewsData[meal._id]?.avgRating || 0}
                  totalReviews={reviewsData[meal._id]?.totalReviews || 0}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16 bg-white rounded-2xl shadow-sm my-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-[#1b1c1b]">آراء عملائنا</h2>
          <div className="w-16 h-0.5 bg-[#ac2d00] mx-auto mt-3"></div>
        </div>

        <div className="bg-[#fbf9f7] rounded-xl p-6 mb-8 max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-[#1b1c1b] mb-4">أضف رأيك عن المطعم</h3>
          <div className="mb-4">
            <StarRating rating={userRating} size="lg" interactive={true} onRatingChange={setUserRating} />
          </div>
          <div className="mb-4">
            <textarea
              rows="3"
              placeholder="شاركنا رأيك..."
              value={userComment}
              onChange={(e) => setUserComment(e.target.value)}
              className="w-full p-3 rounded-xl bg-white border border-[#1b1c1b]/10 focus:border-[#ac2d00] focus:outline-none"
            />
          </div>
          <button
            onClick={handleSubmitRestaurantReview}
            disabled={submitting}
            className="bg-[#ac2d00] text-white px-6 py-2 rounded-full hover:bg-[#d53e0b] transition disabled:opacity-50"
          >
            {submitting ? 'جاري الإضافة...' : 'إرسال التقييم'}
          </button>
        </div>

        {restaurantReviews.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#1b1c1b]/40">لا توجد تقييمات بعد</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurantReviews.slice(0, 6).map((review) => (
              <div key={review._id} className="bg-[#fbf9f7] rounded-xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#ac2d00] to-[#d53e0b] rounded-full flex items-center justify-center text-white font-bold">
                    {review.userName?.charAt(0).toUpperCase() || '👤'}
                  </div>
                  <div>
                    <p className="font-medium text-[#1b1c1b]">{review.userName}</p>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                </div>
                <p className="text-[#1b1c1b]/60 text-sm">{review.comment}</p>
                <p className="text-[#1b1c1b]/30 text-xs mt-3">{new Date(review.createdAt).toLocaleDateString('ar-EG')}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-up {
          opacity: 0;
          animation: fadeUp 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}