  import { useState, useEffect } from 'react';
  import { useLocation, useNavigate } from 'react-router-dom';
  import { useAuth } from '../context/AuthContext';
  import API from '../api/axios';
  import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
  import toast from "react-hot-toast";
  const mapContainerStyle = { width: '100%', height: '100%' };
  const defaultCenter = { lat: 30.0444, lng: 31.2357 };
  const libraries = [];

  export default function Order() {
    const { state } = useLocation();
    const { meal, usedPoints: presetUsedPoints = 0 } = state || {};
    const { user } = useAuth();
    const navigate = useNavigate();
    const [address, setAddress] = useState('');
    const [usedPoints, setUsedPoints] = useState(presetUsedPoints);
    const [loading, setLoading] = useState(false);
    const [animated, setAnimated] = useState(false);

    useEffect(() => {
      setTimeout(() => setAnimated(true), 100);
    }, []);

    const { isLoaded, loadError } = useLoadScript({
      googleMapsApiKey: 'AIzaSyDhb42F6bW8VzLMAhJNhO5qew9GThIc1MY',
      libraries: libraries,
    });

    if (loadError) return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7]">
        <div className="bg-[#ffffff] rounded-xl p-6 text-center shadow-[0_12px_40px_rgba(27,28,27,0.06)]">
          <i className="fa-regular fa-circle-exclamation text-[#ac2d00] text-4xl mb-3"></i>
          <p className="text-[#1b1c1b]/60">خطأ في تحميل الخريطة</p>
        </div>
      </div>
    );
    
    if (!isLoaded) return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7]">
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ac2d00]"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <i className="fa-regular fa-leaf text-[#ac2d00]/20 text-lg animate-pulse"></i>
          </div>
        </div>
      </div>
    );

    if (!meal) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7] px-4">
          <div className={`bg-[#ffffff] rounded-xl p-8 text-center max-w-md shadow-[0_12px_40px_rgba(27,28,27,0.06)] transition-all duration-700 ${
            animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
            <div className="text-6xl mb-4 opacity-40">⚠️</div>
            <h2 className="font-sans text-xl font-bold text-[#1b1c1b] mb-3">لم يتم اختيار وجبة</h2>
            <button 
              onClick={() => navigate('/')} 
              className="bg-[#ac2d00] text-white px-6 py-2 rounded-full font-sans text-sm font-medium hover:bg-[#d53e0b] transition-all duration-200"
            >
              العودة للرئيسية
            </button>
          </div>
        </div>
      );
    }

    const handleOrder = async () => {
      if (!address.trim()) {
        // alert('الرجاء إدخال عنوان التوصيل');
        toast('الرجاء إدخال عنوان التوصيل!', {
    icon: '😁',
  });
        return;
      }
      const token = localStorage.getItem('token');
      if (!token) {
        alert('يجب تسجيل الدخول أولاً');
        navigate('/login');
        return;
      }
      setLoading(true);
      try {
        const orderData = {
          mealId: meal._id,
          address: address,
          usedPoints: usedPoints,
          quantity: 1,
        };
        await API.post('/orders', orderData, {
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        });
        // alert('✅ تم الطلب بنجاح!');
        toast.success('🫶🏽 تم الطلب بنجاح!')

        navigate('/profile');
      } catch (err) {
        console.error('Order error:', err);
        const msg = err.response?.data?.message || 'حدث خطأ';
        alert(msg);
      } finally {
        setLoading(false);
      }
    };

    const price = meal.discountPrice || meal.price;
    const canUsePoints = user?.points >= 100 && meal.isSurplus;
    const finalPrice = usedPoints === 100 ? 0 : price;
    const isForcedPoints = presetUsedPoints === 100;

    return (
      <div className="min-h-screen bg-[#fbf9f7] pt-24 pb-16 px-4 md:px-6">
        <div className="max-w-2xl mx-auto">
          
          {/* Header */}
          <div className={`text-center mb-8 transition-all duration-700 ${
            animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#ac2d00] rounded-full shadow-md mb-4">
              <i className="fa-regular fa-clipboard-list text-white text-2xl"></i>
            </div>
            <h1 className="font-sans text-2xl md:text-3xl font-bold text-[#1b1c1b] mb-2">
              إتمام الطلب
            </h1>
            <p className="text-[#1b1c1b]/50 text-sm font-light">
              تأكيد بيانات الطلب والتوصيل
            </p>
            <div className="w-12 h-0.5 bg-[#ac2d00]/30 mx-auto mt-4"></div>
          </div>

          {/* Order Card */}
          <div className={`bg-[#ffffff] rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] overflow-hidden transition-all duration-700 delay-100 ${
            animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
            
            {/* Meal Info */}
            <div className="p-6 border-b border-[#1b1c1b]/5">
              <div className="flex items-center gap-5">
                <img 
                  src={meal.image} 
                  alt={meal.name} 
                  className="w-20 h-20 rounded-xl object-cover shadow-sm"
                />
                <div className="flex-1">
                  <h3 className="font-sans text-lg font-bold text-[#1b1c1b]">{meal.name}</h3>
                  <div className="mt-2">
                    <span className="font-sans text-2xl font-bold text-[#ac2d00]">{finalPrice} ج.م</span>
                    {usedPoints !== 100 && meal.isSurplus && (
                      <span className="font-sans text-sm text-[#1b1c1b]/40 line-through mr-2">
                        {meal.price} ج.م
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Points Option */}
            {canUsePoints && (
              <div className="p-6 border-b border-[#1b1c1b]/5 bg-[#f5f3f1]/30">
                {isForcedPoints ? (
                  <div className="flex items-center gap-3 text-[#186a22]">
                    <i className="fa-regular fa-gift text-lg"></i>
                    <span className="text-sm font-medium">سيتم خصم 100 نقطة من رصيدك للحصول على هذه الوجبة مجاناً</span>
                  </div>
                ) : (
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={usedPoints === 100}
                      onChange={(e) => setUsedPoints(e.target.checked ? 100 : 0)}
                      className="w-5 h-5 rounded border-[#1b1c1b]/30 text-[#ac2d00] focus:ring-[#ac2d00]/30"
                    />
                    <span className="text-[#1b1c1b]/80 text-sm">استخدام 100 نقطة للحصول على الوجبة مجاناً</span>
                    <span className="text-[#ac2d00] text-xs font-medium bg-[#ac2d00]/10 px-2 py-0.5 rounded-full">
                      لديك {user?.points} نقطة
                    </span>
                  </label>
                )}
              </div>
            )}

            {/* Address + Map */}
            <div className="p-6">
              <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                عنوان التوصيل
              </label>
              <div className="relative">
                <i className="fa-regular fa-location-dot absolute right-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/30 text-sm"></i>
                <input
                  type="text"
                  placeholder="اكتب عنوانك بالكامل (شارع، مدينة، رقم المبنى)"
                  className="w-full pr-11 pl-4 py-3 rounded-xl bg-[#f5f3f1] text-[#1b1c1b] placeholder:text-[#1b1c1b]/30 focus:bg-[#ffffff] focus:outline-none focus:ring-1 focus:ring-[#ac2d00]/30 transition-all"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              
              {/* Map */}
              <div className="h-56 mt-4 rounded-xl overflow-hidden shadow-sm border border-[#1b1c1b]/5">
                <GoogleMap mapContainerStyle={mapContainerStyle} center={defaultCenter} zoom={14}>
                  <Marker position={defaultCenter} />
                </GoogleMap>
              </div>
              <p className="text-[#1b1c1b]/30 text-xs mt-2 flex items-center gap-1">
                <i className="fa-regular fa-info-circle"></i>
                يظهر موقعك التقريبي على الخريطة
              </p>
            </div>

            {/* Sustainability Note */}
            <div className="px-6 pb-3">
              <div className="flex items-center gap-2 text-[#1b1c1b]/30 text-xs">
                <i className="fa-regular fa-leaf text-[#358438]"></i>
                <span>بطلبك هذه الوجبة، تساهم في تقليل هدر الطعام</span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="p-6 pt-4">
              <button 
                onClick={handleOrder} 
                disabled={loading}
                className={`w-full py-3 rounded-full font-sans font-medium text-white transition-all duration-200 flex items-center justify-center gap-2 ${
                  loading 
                    ? 'bg-[#1b1c1b]/30 cursor-not-allowed' 
                    : 'bg-[#ac2d00] hover:bg-[#d53e0b] hover:shadow-md active:scale-98'
                }`}
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <span>جاري تأكيد الطلب...</span>
                  </>
                ) : (
                  <>
                    <i className="fa-regular fa-check-circle"></i>
                    <span>تأكيد الطلب</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sustainable Quote */}
          <div className={`text-center mt-10 transition-all duration-700 delay-200 ${
            animated ? 'opacity-100' : 'opacity-0'
          }`}>
            <p className="text-[#1b1c1b]/25 text-xs font-light italic">
              "Sustainability is the most sophisticated ingredient in the world."
            </p>
          </div>
        </div>
      </div>
    );
  }