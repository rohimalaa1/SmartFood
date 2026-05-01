import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [pointHistory, setPointHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    loadData();
    setTimeout(() => setAnimated(true), 100);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, pointsRes] = await Promise.all([
        API.get('/orders'),
        API.get('/user/points-history')
      ]);
      setOrders(ordersRes.data);
      setPointHistory(pointsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = (meal) => {
    navigate('/order', { state: { meal } });
  };

  const handleTrackOrder = (order) => {
    setTrackingOrder(order);
  };

  const closeTrackingModal = () => {
    setTrackingOrder(null);
  };

  const statusMap = {
    pending: { label: 'قيد التحضير', color: 'bg-[#f5a623]', icon: '👨‍🍳', description: 'جاري تجهيز طلبك في المطبخ' },
    preparing: { label: 'يتم تجهيزه', color: 'bg-[#3498db]', icon: '🍳', description: 'الوجبة في المطبخ جاهزة للتغليف' },
    on_the_way: { label: 'في الطريق', color: 'bg-[#9b59b6]', icon: '🚚', description: 'المندوب في طريقه إليك' },
    delivered: { label: 'تم التوصيل', color: 'bg-[#186a22]', icon: '✅', description: 'تم توصيل طلبك بنجاح، استمتع بوجبتك' }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7]">
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ac2d00]"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <i className="fa-regular fa-leaf text-[#ac2d00]/20 text-lg animate-pulse"></i>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f7] pt-24 pb-16 px-4 md:px-6">
      <div className="max-w-4xl mx-auto">
        
        {/* User Profile Card */}
        <div className={`bg-[#ffffff] rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6 mb-6 transition-all duration-700 ${
          animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}>
          <div className="flex items-center gap-5 mb-5">
            <div className="w-16 h-16 bg-gradient-to-br from-[#ac2d00] to-[#d53e0b] rounded-full flex items-center justify-center text-2xl shadow-md">
              <i className="fa-regular fa-user text-white text-xl"></i>
            </div>
            <div>
              <h1 className="font-sans text-xl md:text-2xl font-bold text-[#1b1c1b]">{user?.name}</h1>
              <p className="text-[#1b1c1b]/50 text-sm">{user?.email}</p>
              <p className="text-[#1b1c1b]/40 text-xs">{user?.phone}</p>
            </div>
          </div>
          
          <div className="border-t border-[#1b1c1b]/5 pt-4">
            <div className="flex justify-between items-center flex-wrap gap-3">
              <div>
                <span className="text-[#1b1c1b]/50 text-sm">نقاط الولاء</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-sans text-3xl font-bold text-[#ac2d00]">{user?.points}</span>
                  <span className="text-[#1b1c1b]/40 text-sm">نقطة</span>
                </div>
              </div>
              {user?.points >= 100 && (
                <div className="flex items-center gap-2 bg-[#358438]/10 px-3 py-1.5 rounded-full">
                  <i className="fa-regular fa-gift text-[#358438] text-sm"></i>
                  <span className="text-[#358438] text-xs font-medium">مؤهل لوجبة مجانية</span>
                </div>
              )}
            </div>
            
            {/* Progress Bar - Waste Reduction Style */}
            <div className="w-full bg-[#f5f3f1] rounded-full h-2 mt-3">
              <div 
                className="bg-gradient-to-r from-[#ac2d00] to-[#d53e0b] h-2 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min((user?.points / 100) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[#1b1c1b]/30 text-xs mt-2 font-light">كل 100 نقطة = وجبة مجانية</p>
          </div>
        </div>

        {/* Points History */}
        {pointHistory.length > 0 && (
          <div className={`bg-[#ffffff] rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6 mb-6 transition-all duration-700 delay-100 ${
            animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
            <h2 className="font-sans text-lg font-bold text-[#1b1c1b] mb-4 flex items-center gap-2">
              <i className="fa-regular fa-chart-line text-[#ac2d00]"></i>
              سجل النقاط
            </h2>
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {pointHistory.slice(0, 5).map((record, index) => (
                <div key={record._id} className="flex justify-between items-center pb-2 border-b border-[#1b1c1b]/5 last:border-0">
                  <span className="text-[#1b1c1b]/60 text-sm">{record.reason}</span>
                  <span className={`font-bold ${record.pointsChange > 0 ? 'text-[#186a22]' : 'text-[#ac2d00]'}`}>
                    {record.pointsChange > 0 ? `+${record.pointsChange}` : record.pointsChange}
                  </span>
                  <span className="text-[#1b1c1b]/30 text-xs">{new Date(record.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Section */}
        <div className={`bg-[#ffffff] rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6 transition-all duration-700 delay-200 ${
          animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}>
          <h2 className="font-sans text-lg font-bold text-[#1b1c1b] mb-4 flex items-center gap-2">
            <i className="fa-regular fa-clock text-[#ac2d00]"></i>
            طلباتي السابقة
          </h2>
          
          {orders.length === 0 ? (
            <div className="text-center py-10">
              <i className="fa-regular fa-receipt text-[#1b1c1b]/20 text-5xl mb-3"></i>
              <p className="text-[#1b1c1b]/40 text-sm">لا توجد طلبات سابقة</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, index) => {
                const status = statusMap[order.status] || { label: order.status, color: 'bg-gray-500', icon: '❓', description: '' };
                return (
                  <div 
                    key={order._id} 
                    className="bg-[#fbf9f7] rounded-xl p-4 transition-all duration-300 hover:-translate-y-1"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex flex-wrap gap-4">
                      <img
                        src={order.mealId?.image || 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=200'}
                        alt={order.mealId?.name}
                        className="w-20 h-20 rounded-lg object-cover shadow-sm"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <div>
                            <h3 className="font-sans font-bold text-[#1b1c1b]">{order.mealId?.name}</h3>
                            <p className="text-[#1b1c1b]/40 text-xs mt-1">
                              #{order._id.slice(-6)}
                            </p>
                            <p className="text-[#1b1c1b]/40 text-xs">
                              <i className="fa-regular fa-location-dot text-[10px] ml-1"></i>
                              {order.address}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-[#ac2d00]">{order.finalPrice} ج.م</div>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white ${status.color}`}>
                              <span>{status.icon}</span>
                              <span>{status.label}</span>
                            </span>
                            <div className="flex gap-2 mt-2">
                              <button
                                onClick={() => handleReorder(order.mealId)}
                                className="text-[#ac2d00] hover:text-[#d53e0b] text-xs transition-colors flex items-center gap-1"
                              >
                                <i className="fa-regular fa-rotate-right"></i>
                                إعادة الطلب
                              </button>
                              <button
                                onClick={() => handleTrackOrder(order)}
                                className="text-[#3498db] hover:text-[#5dade2] text-xs transition-colors flex items-center gap-1"
                              >
                                <i className="fa-regular fa-location-dot"></i>
                                تتبع
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {/* Sustainable Quote */}
        <div className={`text-center mt-10 transition-all duration-700 delay-300 ${
          animated ? 'opacity-100' : 'opacity-0'
        }`}>
          <p className="text-[#1b1c1b]/25 text-xs font-light italic">
            "Sustainability is the most sophisticated ingredient in the world."
          </p>
        </div>
      </div>

      {/* Tracking Modal - Updated Design */}
      {trackingOrder && (
        <div className="fixed inset-0 bg-[#1b1c1b]/80 flex items-center justify-center z-50 p-4 animate-fade-in" onClick={closeTrackingModal}>
          <div className="bg-[#ffffff] rounded-xl max-w-md w-full p-6 shadow-[0_20px_60px_rgba(27,28,27,0.2)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-sans text-lg font-bold text-[#1b1c1b] flex items-center gap-2">
                <i className="fa-regular fa-truck text-[#ac2d00]"></i>
                تتبع الطلب #{trackingOrder._id.slice(-6)}
              </h3>
              <button onClick={closeTrackingModal} className="text-[#1b1c1b]/40 hover:text-[#ac2d00] text-2xl transition-colors">
                &times;
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#1b1c1b]/5">
                <img src={trackingOrder.mealId?.image} alt="" className="w-14 h-14 rounded-lg object-cover shadow-sm" />
                <div>
                  <p className="font-sans font-bold text-[#1b1c1b]">{trackingOrder.mealId?.name}</p>
                  <p className="text-[#ac2d00] text-sm font-semibold">{trackingOrder.finalPrice} ج.م</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-[#1b1c1b]/60 text-sm flex items-center gap-2">
                  <i className="fa-regular fa-location-dot text-[#ac2d00] text-xs w-4"></i>
                  <span>{trackingOrder.address}</span>
                </p>
                <p className="text-[#1b1c1b]/60 text-sm flex items-center gap-2">
                  <i className="fa-regular fa-calendar text-[#ac2d00] text-xs w-4"></i>
                  <span>{new Date(trackingOrder.createdAt).toLocaleString()}</span>
                </p>
                <p className="text-[#1b1c1b]/60 text-sm flex items-center gap-2">
                  <i className="fa-regular fa-phone text-[#ac2d00] text-xs w-4"></i>
                  <span>{trackingOrder.phone || user?.phone}</span>
                </p>
              </div>
              
              {/* Status Card */}
              <div className="bg-[#f5f3f1] rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl shadow-sm">
                    {statusMap[trackingOrder.status]?.icon || '❓'}
                  </div>
                  <div>
                    <p className="font-sans font-bold text-[#1b1c1b]">{statusMap[trackingOrder.status]?.label || trackingOrder.status}</p>
                    <p className="text-[#1b1c1b]/50 text-sm">{statusMap[trackingOrder.status]?.description || 'جاري معالجة طلبك'}</p>
                  </div>
                </div>
              </div>
              
              <button onClick={closeTrackingModal} className="w-full bg-[#ac2d00] text-white font-sans font-medium py-2.5 rounded-full hover:bg-[#d53e0b] transition-all duration-200">
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
