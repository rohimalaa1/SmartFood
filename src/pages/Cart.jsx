import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import API from '../api/axios';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
  : null;

export default function Cart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { cartItems, getTotalPrice, clearCart, removeFromCart, updateQuantity } = useCart();
  const [favorites, setFavorites] = useState([]);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimated(true), 100);
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    if (user) {
      try {
        const res = await API.get('/favorites');
        setFavorites(res.data);
      } catch (err) { console.error(err); }
    }
  };

  const createOrder = async () => {
    const orders = [];
    for (const item of cartItems) {
      const res = await API.post('/orders', {
        mealId: item.mealId,
        address,
        quantity: item.quantity,
        usedPoints: 0,
        paymentMethod: paymentMethod,
      });
      orders.push(res.data.order);
    }
    return orders;
  };

  const handleCashOrder = async () => {
    if (!address.trim()) {
      alert('الرجاء إدخال عنوان التوصيل');
      return;
    }
    setProcessingPayment(true);
    try {
      const orders = await createOrder();
      if (!orders.length) throw new Error('فشل إنشاء الطلب');
      alert('✅ تم تأكيد طلبك بنجاح! سيتم الدفع عند التوصيل.');
      clearCart();
      navigate('/profile');
    } catch (err) {
      alert(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleStripeCheckout = async () => {
    if (!stripePromise) {
      alert('نظام الدفع بالبطاقات غير متاح حالياً');
      return;
    }
    if (!address.trim()) {
      alert('الرجاء إدخال عنوان التوصيل');
      return;
    }
    setProcessingPayment(true);
    try {
      const orders = await createOrder();
      if (!orders.length) throw new Error('فشل إنشاء الطلب');
      const response = await API.post('/payments/create-checkout-session', {
        orderId: orders[0]._id
      });
      const { sessionId } = response.data;
      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) throw error;
    } catch (err) {
      alert(err.response?.data?.message || 'حدث خطأ في الدفع');
      setProcessingPayment(false);
    }
  };

  const handleWalletPayment = async () => {
    if (!address.trim()) {
      alert('الرجاء إدخال عنوان التوصيل');
      return;
    }
    setProcessingPayment(true);
    try {
      const orders = await createOrder();
      if (!orders.length) throw new Error('فشل إنشاء الطلب');
      alert('✅ تم خصم المبلغ من محفظتك الإلكترونية بنجاح!');
      clearCart();
      navigate('/profile');
    } catch (err) {
      alert(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleCheckout = () => {
    if (paymentMethod === 'cash') handleCashOrder();
    else if (paymentMethod === 'card') handleStripeCheckout();
    else if (paymentMethod === 'wallet') handleWalletPayment();
  };

  const totalPrice = getTotalPrice();
  const validCartItems = cartItems.filter(item => item && item.mealId && item.name);
  const userPoints = user?.points || 0;
  const pointsNeeded = 100 - userPoints;
  const nextFreeMeal = userPoints >= 100;

  // مكون النجوم البسيط
  const StarRating = ({ rating }) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={`text-xs ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}>
            ★
          </span>
        ))}
      </div>
    );
  };

  // مكون عرض الوجبة في السلة
  const CartItem = ({ item }) => (
    <div className="flex items-center gap-4 py-4 border-b border-[#1b1c1b]/10 last:border-0">
      <img 
        src={item.image || 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=100'} 
        className="w-20 h-20 rounded-xl object-cover shadow-sm" 
        alt={item.name}
        onError={(e) => e.target.src = 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=100'}
      />
      <div className="flex-1">
        <h3 className="font-bold text-[#1b1c1b]">{item.name}</h3>
        <div className="text-[#ac2d00] font-semibold text-sm mt-1">{item.price} ج.م / قطعة</div>
        <div className="flex items-center gap-3 mt-2">
          <button 
            onClick={() => updateQuantity(item.mealId, (item.quantity || 1) - 1)} 
            className="w-7 h-7 rounded-full bg-[#f5f3f1] text-[#1b1c1b] hover:bg-[#e8e4e1] transition"
          >
            -
          </button>
          <span className="text-[#1b1c1b] w-8 text-center font-medium">{item.quantity || 1}</span>
          <button 
            onClick={() => updateQuantity(item.mealId, (item.quantity || 1) + 1)} 
            className="w-7 h-7 rounded-full bg-[#f5f3f1] text-[#1b1c1b] hover:bg-[#e8e4e1] transition"
          >
            +
          </button>
        </div>
      </div>
      <div className="text-right">
        <div className="text-xl font-bold text-[#ac2d00]">{(item.price || 0) * (item.quantity || 1)} ج.م</div>
        <button 
          onClick={() => removeFromCart(item.mealId)} 
          className="text-[#1b1c1b]/30 hover:text-[#ac2d00] text-sm transition mt-1"
        >
          <i className="fa-regular fa-trash-can ml-1"></i> إزالة
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fbf9f7] pt-24 pb-16 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className={`text-center mb-10 transition-all duration-700 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#ac2d00] rounded-full shadow-md mb-4">
            <i className="fa-regular fa-cart-shopping text-white text-2xl"></i>
          </div>
          <h1 className="font-sans text-3xl md:text-4xl font-bold text-[#1b1c1b] mb-2">سلة التسوق</h1>
          <p className="text-[#1b1c1b]/50 text-sm font-light">مراجعة طلبك واختيار طريقة الدفع</p>
          <div className="w-12 h-0.5 bg-[#ac2d00]/30 mx-auto mt-4"></div>
        </div>

        {/* Points Section - تحفيزية */}
        {user && (
          <div className={`max-w-3xl mx-auto mb-8 bg-gradient-to-r from-[#ac2d00]/10 to-[#d53e0b]/10 rounded-xl p-4 border border-[#ac2d00]/20 transition-all duration-700 delay-100 ${
            animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#ac2d00]/20 rounded-full flex items-center justify-center">
                  <i className="fa-regular fa-star text-[#ac2d00]"></i>
                </div>
                <div>
                  <div className="text-sm text-[#1b1c1b]/60">نقاط الولاء</div>
                  <div className="font-bold text-[#ac2d00]">{userPoints} نقطة</div>
                </div>
              </div>
              <div className="flex-1 max-w-md">
                <div className="h-2 bg-[#e8e4e1] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#ac2d00] to-[#d53e0b] rounded-full transition-all duration-500" style={{ width: `${Math.min((userPoints / 100) * 100, 100)}%` }}></div>
                </div>
              </div>
              <div className="text-sm">
                {nextFreeMeal ? (
                  <span className="text-[#186a22] font-medium"><i className="fa-regular fa-gift ml-1"></i> أنت مؤهل لوجبة مجانية!</span>
                ) : (
                  <span className="text-[#1b1c1b]/50">تبقى {pointsNeeded} نقطة لوجبة مجانية</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cart and Checkout Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Cart Items Column */}
          <div className={`lg:col-span-2 transition-all duration-700 delay-200 ${
            animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
            <div className="bg-white rounded-2xl shadow-[0_20px_40px_-12px_rgba(27,28,27,0.1)] p-6">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1b1c1b]/10">
                <h2 className="text-lg font-bold text-[#1b1c1b] flex items-center gap-2">
                  <i className="fa-regular fa-basket-shopping text-[#ac2d00]"></i>
                  المنتجات
                  <span className="bg-[#f5f3f1] text-[#1b1c1b]/60 text-xs px-2 py-0.5 rounded-full mr-2">{validCartItems.length} عناصر</span>
                </h2>
                {validCartItems.length > 0 && (
                  <button 
                    onClick={() => clearCart()}
                    className="text-xs text-[#1b1c1b]/40 hover:text-[#ac2d00] transition"
                  >
                    <i className="fa-regular fa-trash-can ml-1"></i> تفريغ السلة
                  </button>
                )}
              </div>
              
              {validCartItems.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 mx-auto bg-[#f5f3f1] rounded-full flex items-center justify-center mb-4">
                    <i className="fa-regular fa-cart-empty text-[#1b1c1b]/30 text-4xl"></i>
                  </div>
                  <p className="text-[#1b1c1b]/40">سلة التسوق فارغة</p>
                  <button 
                    onClick={() => navigate('/home')}
                    className="mt-6 bg-[#ac2d00] text-white px-6 py-2.5 rounded-full text-sm hover:bg-[#d53e0b] transition shadow-md hover:shadow-lg"
                  >
                    <i className="fa-regular fa-shop ml-2"></i>
                    استكشاف الوجبات
                  </button>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-[#1b1c1b]/10">
                    {validCartItems.map((item) => (
                      <CartItem key={item.mealId} item={item} />
                    ))}
                  </div>
                  
                  {/* Summary */}
                  <div className="mt-6 pt-4 border-t border-[#1b1c1b]/10">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[#1b1c1b]/60">المجموع الفرعي</span>
                      <span className="text-[#1b1c1b]">{totalPrice} ج.م</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[#1b1c1b]/60">الضريبة (14%)</span>
                      <span className="text-[#1b1c1b]">{Math.round(totalPrice * 0.14)} ج.م</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-[#1b1c1b]/10">
                      <span className="font-bold text-[#1b1c1b] text-lg">الإجمالي</span>
                      <span className="text-2xl font-bold text-[#ac2d00]">{totalPrice} ج.م</span>
                    </div>
                    <p className="text-xs text-[#1b1c1b]/30 mt-2 text-center">يشمل الضريبة والخدمة</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Checkout Column */}
          {validCartItems.length > 0 && (
            <div className={`transition-all duration-700 delay-300 ${
              animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}>
              <div className="bg-white rounded-2xl shadow-[0_20px_40px_-12px_rgba(27,28,27,0.1)] p-6 sticky top-24">
                <h2 className="text-lg font-bold text-[#1b1c1b] mb-4 flex items-center gap-2">
                  <i className="fa-regular fa-credit-card text-[#ac2d00]"></i>
                  طريقة الدفع
                </h2>
                
                <div className="space-y-3 mb-6">
                  <label className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${paymentMethod === 'cash' ? 'bg-[#ac2d00]/10 border border-[#ac2d00]' : 'bg-[#fbf9f7] border border-[#1b1c1b]/10'}`}>
                    <input type="radio" name="paymentMethod" value="cash" checked={paymentMethod === 'cash'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 accent-[#ac2d00]" />
                    <div className="w-8 h-8 rounded-full bg-[#ac2d00]/20 flex items-center justify-center"><i className="fa-regular fa-money-bill text-[#ac2d00] text-sm"></i></div>
                    <div className="flex-1"><div className="font-bold text-[#1b1c1b] text-sm">💵 كاش عند التوصيل</div><div className="text-xs text-[#1b1c1b]/50">ادفع نقداً عند استلام طلبك</div></div>
                    {paymentMethod === 'cash' && <i className="fa-regular fa-circle-check text-[#ac2d00]"></i>}
                  </label>
                  <label className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${paymentMethod === 'card' ? 'bg-[#ac2d00]/10 border border-[#ac2d00]' : 'bg-[#fbf9f7] border border-[#1b1c1b]/10'}`}>
                    <input type="radio" name="paymentMethod" value="card" checked={paymentMethod === 'card'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 accent-[#ac2d00]" />
                    <div className="w-8 h-8 rounded-full bg-[#ac2d00]/20 flex items-center justify-center"><i className="fa-regular fa-credit-card text-[#ac2d00] text-sm"></i></div>
                    <div className="flex-1"><div className="font-bold text-[#1b1c1b] text-sm">💳 بطاقة ائتمان / فيزا</div><div className="text-xs text-[#1b1c1b]/50">ادفع بأمان عبر Stripe</div></div>
                    {paymentMethod === 'card' && <i className="fa-regular fa-circle-check text-[#ac2d00]"></i>}
                  </label>
                  <label className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${paymentMethod === 'wallet' ? 'bg-[#ac2d00]/10 border border-[#ac2d00]' : 'bg-[#fbf9f7] border border-[#1b1c1b]/10'}`}>
                    <input type="radio" name="paymentMethod" value="wallet" checked={paymentMethod === 'wallet'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 accent-[#ac2d00]" />
                    <div className="w-8 h-8 rounded-full bg-[#ac2d00]/20 flex items-center justify-center"><i className="fa-regular fa-wallet text-[#ac2d00] text-sm"></i></div>
                    <div className="flex-1"><div className="font-bold text-[#1b1c1b] text-sm">📱 محفظة إلكترونية</div><div className="text-xs text-[#1b1c1b]/50">ادفع عبر محفظتك الرقمية</div></div>
                    {paymentMethod === 'wallet' && <i className="fa-regular fa-circle-check text-[#ac2d00]"></i>}
                  </label>
                </div>

                <div className="mb-6">
                  <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                    <i className="fa-regular fa-location-dot text-[#ac2d00] ml-1"></i>
                    عنوان التوصيل
                  </label>
                  <textarea
                    rows="2"
                    className="w-full p-3 rounded-xl bg-[#fbf9f7] border border-[#1b1c1b]/10 focus:border-[#ac2d00] focus:outline-none transition text-[#1b1c1b] placeholder:text-sm"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="شارع النيل، رقم المبنى 5، القاهرة"
                  />
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={processingPayment || !address.trim()}
                  className={`w-full py-3 rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                    processingPayment || !address.trim()
                      ? 'bg-[#1b1c1b]/20 cursor-not-allowed text-[#1b1c1b]/40'
                      : 'bg-[#ac2d00] text-white hover:bg-[#d53e0b] shadow-md hover:shadow-lg'
                  }`}
                >
                  {processingPayment ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      <span>جاري المعالجة...</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-regular fa-lock"></i>
                      <span>تأكيد الطلب</span>
                    </>
                  )}
                </button>
                
                <p className="text-center text-[#1b1c1b]/30 text-xs mt-4 flex items-center justify-center gap-1">
                  <i className="fa-regular fa-shield-check"></i>
                  معلوماتك آمنة ومشفرة
                </p>
              </div>
            </div>
          )}

          {/* Favorites Column */}
          {favorites.length > 0 && (
            <div className={`lg:col-span-3 mt-8 transition-all duration-700 delay-400 ${
              animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}>
              <div className="bg-white rounded-2xl shadow-[0_20px_40px_-12px_rgba(27,28,27,0.1)] p-6">
                <h2 className="text-lg font-bold text-[#1b1c1b] mb-4 flex items-center gap-2">
                  <i className="fa-regular fa-heart text-[#ac2d00]"></i>
                  قد يعجبك أيضاً
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {favorites.slice(0, 4).map((meal) => (
                    <div key={meal._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#fbf9f7] transition">
                      <img 
                        src={meal.image || 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=100'} 
                        className="w-12 h-12 rounded-lg object-cover shadow-sm" 
                        alt={meal.name}
                      />
                      <div className="flex-1">
                        <p className="text-[#1b1c1b] text-sm font-medium">{meal.name}</p>
                        <p className="text-[#ac2d00] text-xs font-semibold">{meal.discountPrice || meal.price} ج.م</p>
                      </div>
                      <button
                        onClick={() => {
                          updateQuantity(meal._id, (cartItems.find(i => i?.mealId === meal._id)?.quantity || 0) + 1);
                          alert('✅ تمت إضافة الوجبة إلى السلة');
                        }}
                        className="w-7 h-7 rounded-full bg-[#f5f3f1] hover:bg-[#ac2d00] text-[#1b1c1b] hover:text-white transition flex items-center justify-center"
                      >+
                        <i className="fa-regular fa-plus text-sm"></i>
                      </button>
                    </div>
                  ))}
                </div>
                {favorites.length > 4 && (
                  <div className="text-center mt-4">
                    <button onClick={() => navigate('/favorites')} className="text-[#ac2d00] text-sm hover:underline">
                      عرض المزيد من المفضلة ({favorites.length - 4}+)
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}