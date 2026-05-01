import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import API from '../api/axios';

export default function MealDetails() {
  const { id } = useParams();
  const [meal, setMeal] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMeal();
    fetchReviews();
  }, [id]);

  const fetchMeal = async () => {
    try {
      const res = await API.get(`/meals/${id}`);
      setMeal(res.data);
    } catch (err) {
      alert('الوجبة غير موجودة');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await API.get(`/reviews/meal/${id}`);
      setReviews(res.data.reviews || []);
      setAverageRating(res.data.averageRating || 0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = () => {
    if (!user) {
      alert('يرجى تسجيل الدخول أولاً');
      navigate('/login');
      return;
    }
    addToCart(meal, quantity);
    alert(`تمت إضافة ${quantity} من ${meal.name} إلى السلة`);
    navigate('/cart');
  };

  const handleSubmitReview = async () => {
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
      await API.post('/reviews', {
        mealId: id,
        rating: userRating,
        comment: userComment
      });
      alert('تم إضافة تقييمك بنجاح!');
      setUserRating(0);
      setUserComment('');
      fetchReviews();
    } catch (err) {
      alert(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setSubmitting(false);
    }
  };

  // مكون نجوم مدمج (بدون مكتبات خارجية)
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

  if (loading) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  if (!meal) return null;

  const price = meal.discountPrice || meal.price;
  const isSurplus = !!meal.discountPrice;

  return (
    <div className="min-h-screen bg-[#fbf9f7] pt-24 pb-16 px-4 md:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Meal Info */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
          <div className="flex flex-col md:flex-row">
            <img src={meal.image} alt={meal.name} className="w-full md:w-1/2 h-80 object-cover" />
            <div className="p-6 flex-1">
              <h1 className="text-2xl font-bold text-[#1b1c1b]">{meal.name}</h1>
              {isSurplus && <span className="inline-block bg-[#ac2d00]/10 text-[#ac2d00] px-2 py-0.5 rounded-full text-sm mt-1">عرض خاص</span>}
              
              {/* Rating Display */}
              <div className="flex items-center gap-2 mt-2">
                <StarRating rating={averageRating} size="md" />
                <span className="text-[#1b1c1b]/50 text-sm">({reviews.length} تقييم)</span>
              </div>
              
              <p className="text-[#1b1c1b]/60 mt-4 leading-relaxed">{meal.description || 'لا يوجد وصف متاح'}</p>
              
              <div className="mt-4">
                <span className="text-2xl font-bold text-[#ac2d00]">{price} ج.م</span>
                {isSurplus && <span className="line-through text-[#1b1c1b]/30 mr-2">{meal.price} ج.م</span>}
              </div>
              
              <div className="mt-6">
                <label className="block text-[#1b1c1b] mb-2">الكمية:</label>
                <div className="flex items-center gap-3">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 rounded-full bg-[#f5f3f1] hover:bg-[#e8e4e1] transition">-</button>
                  <span className="text-[#1b1c1b] w-12 text-center font-medium">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 rounded-full bg-[#f5f3f1] hover:bg-[#e8e4e1] transition">+</button>
                </div>
              </div>
              
              <button onClick={handleAddToCart} className="mt-6 w-full bg-[#ac2d00] text-white font-medium py-2.5 rounded-full hover:bg-[#d53e0b] transition">
                🛒 إضافة إلى السلة
              </button>
            </div>
          </div>
        </div>
        
        {/* Reviews Section */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-[#1b1c1b] mb-4 flex items-center gap-2">
            <i className="fa-regular fa-comment text-[#ac2d00]"></i>
            تقييمات العملاء
          </h2>
          
          {/* Add Review Form */}
          {user && (
            <div className="bg-[#fbf9f7] rounded-xl p-4 mb-6">
              <h3 className="font-medium text-[#1b1c1b] mb-3">أضف تقييمك</h3>
              <div className="mb-3">
                <label className="block text-[#1b1c1b]/60 text-sm mb-1">تقييمك</label>
                <StarRating rating={userRating} size="lg" interactive={true} onRatingChange={setUserRating} />
              </div>
              <div className="mb-3">
                <textarea
                  rows="3"
                  placeholder="شاركنا رأيك في هذه الوجبة..."
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#ffffff] border border-[#1b1c1b]/10 focus:border-[#ac2d00] focus:outline-none transition"
                />
              </div>
              <button
                onClick={handleSubmitReview}
                disabled={submitting}
                className="bg-[#ac2d00] text-white px-4 py-2 rounded-full text-sm hover:bg-[#d53e0b] transition disabled:opacity-50"
              >
                {submitting ? 'جاري الإضافة...' : 'إرسال التقييم'}
              </button>
            </div>
          )}
          
          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="text-center py-8">
              <i className="fa-regular fa-star text-[#1b1c1b]/20 text-4xl mb-2"></i>
              <p className="text-[#1b1c1b]/40">لا توجد تقييمات بعد</p>
              <p className="text-[#1b1c1b]/30 text-sm">كن أول من يقيم هذه الوجبة</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review._id} className="border-b border-[#1b1c1b]/10 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-[#1b1c1b]">{review.userName}</p>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    <span className="text-[#1b1c1b]/30 text-xs">{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-[#1b1c1b]/60 text-sm mt-2">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}