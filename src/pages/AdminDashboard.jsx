import { useEffect, useState } from 'react';
import API from '../api/axios';
import imageCompression from 'browser-image-compression';

// ✅ مكون النجوم للعرض فقط
const StarRating = ({ rating, size = 'sm' }) => {
  const sizes = { sm: 'text-sm', md: 'text-base', lg: 'text-xl', xl: 'text-2xl' };
  const starClass = sizes[size] || sizes.md;
  
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={`${starClass} ${star <= Math.round(rating) ? 'text-yellow-500' : 'text-gray-300'}`}>
          ★
        </span>
      ))}
    </div>
  );
};

function AdminDashboard() {
  const [stats, setStats] = useState({ totalSold: 0, totalSurplusLeft: 0, totalRevenue: 0 });
  const [surplusMeals, setSurplusMeals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [animated, setAnimated] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [newMeal, setNewMeal] = useState({
    name: '',
    price: '',
    isSurplus: false,
    discountPrice: '',
    quantity: '',
    description: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    loadData();
    setTimeout(() => setAnimated(true), 100);
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, paymentFilter]);

  const loadData = async () => {
    try {
      const statsRes = await API.get('/admin/stats');
      const ordersRes = await API.get('/admin/orders');
      const surplusRes = await API.get('/admin/surplus');
      const reviewsRes = await API.get('/reviews/admin');
      
      setOrders(ordersRes.data);
      setFilteredOrders(ordersRes.data);
      setSurplusMeals(surplusRes.data);
      setReviews(reviewsRes.data);
      
      const totalRevenue = ordersRes.data.reduce((sum, order) => sum + (order.paidAmount || 0), 0);
      setStats({ 
        totalSold: statsRes.data.totalSold, 
        totalSurplusLeft: statsRes.data.totalSurplusLeft,
        totalRevenue: totalRevenue
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filterOrders = () => {
    let filtered = [...orders];
    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order._id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (paymentFilter !== 'all') {
      filtered = filtered.filter(order => order.paymentMethod === paymentFilter);
    }
    setFilteredOrders(filtered);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const options = { maxSizeMB: 1, maxWidthOrHeight: 800, useWebWorker: true };
      const compressedFile = await imageCompression(file, options);
      setImageFile(compressedFile);
      setPreview(URL.createObjectURL(compressedFile));
    } catch (error) {
      console.error('Error compressing image:', error);
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const addMeal = async () => {
    if (!newMeal.name || !newMeal.price) {
      alert('الاسم والسعر الأصلي مطلوبان');
      return;
    }
    if (newMeal.isSurplus && (!newMeal.discountPrice || !newMeal.quantity)) {
      alert('السعر بعد الخصم والكمية مطلوبان للوجبات الفائضة');
      return;
    }

    const formData = new FormData();
    formData.append('name', newMeal.name);
    formData.append('price', newMeal.price);
    formData.append('isSurplus', newMeal.isSurplus);
    formData.append('description', newMeal.description || '');
    if (newMeal.isSurplus) {
      formData.append('discountPrice', newMeal.discountPrice);
      formData.append('quantity', newMeal.quantity);
    }
    if (imageFile) formData.append('image', imageFile);

    try {
      await API.post('/admin/meal', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      alert('تمت إضافة الوجبة بنجاح');
      setNewMeal({ name: '', price: '', isSurplus: false, discountPrice: '', quantity: '', description: '' });
      setImageFile(null);
      setPreview(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'خطأ في الإضافة');
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await API.put('/admin/orders/status', { orderId, status });
      loadData();
    } catch (err) { alert(err.message); }
  };

  const updatePaymentStatus = async (orderId) => {
    try {
      const order = orders.find(o => o._id === orderId);
      await API.put(`/orders/${orderId}/payment`, { paymentStatus: 'paid', paidAmount: order?.finalPrice });
      alert('✅ تم تأكيد الدفع بنجاح');
      loadData();
    } catch (err) { alert(err.message); }
  };

  const updateQuantity = async (surplusId, quantity) => {
    try {
      await API.put('/admin/surplus', { surplusId, quantity });
      loadData();
    } catch (err) { alert(err.message); }
  };

  const deleteSurplus = async (surplusId) => {
    if (confirm('هل أنت متأكد من حذف هذه الوجبة؟')) {
      try {
        await API.delete(`/admin/surplus/${surplusId}`);
        loadData();
      } catch (err) { alert(err.message); }
    }
  };

  const deleteReview = async (reviewId) => {
    if (confirm('هل أنت متأكد من حذف هذا التقييم؟')) {
      try {
        await API.delete(`/reviews/admin/${reviewId}`);
        loadData();
      } catch (err) { alert(err.message); }
    }
  };

  const statusMap = {
    pending: { label: 'قيد التحضير', color: 'bg-[#f5a623]' },
    preparing: { label: 'يتم تجهيزه', color: 'bg-[#3498db]' },
    on_the_way: { label: 'في الطريق', color: 'bg-[#9b59b6]' },
    delivered: { label: 'تم التوصيل', color: 'bg-[#186a22]' }
  };

  const orderCounts = {
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    on_the_way: orders.filter(o => o.status === 'on_the_way').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  return (
    <div className="min-h-screen bg-[#fbf9f7] pt-24 pb-16 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className={`text-center mb-10 transition-all duration-700 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#ac2d00] rounded-full shadow-md mb-4">
            <i className="fa-regular fa-shield-haltered text-white text-2xl"></i>
          </div>
          <h1 className="font-sans text-3xl md:text-4xl font-bold text-[#1b1c1b] mb-2">لوحة تحكم الأدمن</h1>
          <p className="text-[#1b1c1b]/50 text-sm font-light">إدارة الوجبات، الطلبات، والخصومات</p>
          <div className="w-12 h-0.5 bg-[#ac2d00]/30 mx-auto mt-4"></div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-[#1b1c1b]/50 text-sm font-light">إجمالي الوجبات المباعة</p><p className="font-sans text-3xl font-bold text-[#ac2d00] mt-1">{stats.totalSold}</p></div>
              <div className="w-12 h-12 bg-[#f5f3f1] rounded-full flex items-center justify-center"><i className="fa-regular fa-box text-[#ac2d00] text-xl"></i></div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-[#1b1c1b]/50 text-sm font-light">الوجبات الفائضة المتبقية</p><p className="font-sans text-3xl font-bold text-[#186a22] mt-1">{stats.totalSurplusLeft}</p></div>
              <div className="w-12 h-12 bg-[#f5f3f1] rounded-full flex items-center justify-center"><i className="fa-regular fa-leaf text-[#186a22] text-xl"></i></div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-[#1b1c1b]/50 text-sm font-light">إجمالي الإيرادات</p><p className="font-sans text-3xl font-bold text-[#ac2d00] mt-1">{stats.totalRevenue} ج.م</p></div>
              <div className="w-12 h-12 bg-[#f5f3f1] rounded-full flex items-center justify-center"><i className="fa-regular fa-chart-line text-[#ac2d00] text-xl"></i></div>
            </div>
          </div>
        </div>

        {/* Order Status Summary */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          <div className="bg-[#f5a623]/10 rounded-xl p-3 text-center border border-[#f5a623]/20"><div className="text-[#f5a623] font-bold text-xl">{orderCounts.pending}</div><div className="text-[#1b1c1b]/50 text-xs">قيد التحضير</div></div>
          <div className="bg-[#3498db]/10 rounded-xl p-3 text-center border border-[#3498db]/20"><div className="text-[#3498db] font-bold text-xl">{orderCounts.preparing}</div><div className="text-[#1b1c1b]/50 text-xs">يتم تجهيزه</div></div>
          <div className="bg-[#9b59b6]/10 rounded-xl p-3 text-center border border-[#9b59b6]/20"><div className="text-[#9b59b6] font-bold text-xl">{orderCounts.on_the_way}</div><div className="text-[#1b1c1b]/50 text-xs">في الطريق</div></div>
          <div className="bg-[#186a22]/10 rounded-xl p-3 text-center border border-[#186a22]/20"><div className="text-[#186a22] font-bold text-xl">{orderCounts.delivered}</div><div className="text-[#1b1c1b]/50 text-xs">تم التوصيل</div></div>
        </div>

        {/* Add New Meal Form */}
        <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6 mb-8">
          <h2 className="font-sans text-lg font-bold text-[#1b1c1b] mb-5 flex items-center gap-2"><i className="fa-regular fa-plus text-[#ac2d00]"></i> إضافة وجبة جديدة</h2>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex flex-col min-w-[150px]">
              <label className="text-[#1b1c1b]/60 text-sm mb-1">الاسم</label>
              <input type="text" placeholder="اسم الوجبة" className="bg-[#f5f3f1] rounded-xl px-4 py-2 text-[#1b1c1b] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ac2d00]/30" value={newMeal.name} onChange={(e) => setNewMeal({ ...newMeal, name: e.target.value })} />
            </div>
            <div className="flex flex-col min-w-[120px]">
              <label className="text-[#1b1c1b]/60 text-sm mb-1">السعر الأصلي</label>
              <input type="number" placeholder="السعر" className="bg-[#f5f3f1] rounded-xl px-4 py-2 text-[#1b1c1b] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ac2d00]/30" value={newMeal.price} onChange={(e) => setNewMeal({ ...newMeal, price: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-[#1b1c1b]/70 text-sm cursor-pointer">
                <input type="checkbox" checked={newMeal.isSurplus} onChange={(e) => setNewMeal({ ...newMeal, isSurplus: e.target.checked })} className="w-4 h-4 rounded border-[#1b1c1b]/30 text-[#ac2d00]" />
                وجبة فائضة (خصم)
              </label>
            </div>
            {newMeal.isSurplus && (
              <>
                <div className="flex flex-col min-w-[120px]">
                  <label className="text-[#1b1c1b]/60 text-sm mb-1">السعر بعد الخصم</label>
                  <input type="number" placeholder="السعر بعد الخصم" className="bg-[#f5f3f1] rounded-xl px-4 py-2 text-[#1b1c1b] focus:bg-white focus:outline-none" value={newMeal.discountPrice} onChange={(e) => setNewMeal({ ...newMeal, discountPrice: e.target.value })} />
                </div>
                <div className="flex flex-col min-w-[100px]">
                  <label className="text-[#1b1c1b]/60 text-sm mb-1">الكمية المتاحة</label>
                  <input type="number" placeholder="الكمية" className="bg-[#f5f3f1] rounded-xl px-4 py-2 text-[#1b1c1b] focus:bg-white focus:outline-none" value={newMeal.quantity} onChange={(e) => setNewMeal({ ...newMeal, quantity: e.target.value })} />
                </div>
              </>
            )}
            <div className="flex flex-col w-full md:w-auto min-w-[200px]">
              <label className="text-[#1b1c1b]/60 text-sm mb-1">وصف الوجبة</label>
              <textarea rows="2" placeholder="مكونات الوجبة..." className="bg-[#f5f3f1] rounded-xl px-4 py-2 text-[#1b1c1b] focus:bg-white focus:outline-none resize-none" value={newMeal.description} onChange={(e) => setNewMeal({ ...newMeal, description: e.target.value })} />
            </div>
            <div className="flex flex-col">
              <label className="text-[#1b1c1b]/60 text-sm mb-1">صورة الوجبة</label>
              <input type="file" accept="image/*" onChange={handleFileChange} className="text-[#1b1c1b]/60 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-[#ac2d00] file:text-white hover:file:bg-[#d53e0b]" />
            </div>
            {preview && <img src={preview} alt="Preview" className="w-14 h-14 object-cover rounded-lg shadow-sm" />}
            <button onClick={addMeal} className="bg-[#ac2d00] text-white font-medium px-6 py-2 rounded-full hover:bg-[#d53e0b] transition shadow-sm hover:shadow-md"><i className="fa-regular fa-plus ml-1"></i> إضافة</button>
          </div>
        </div>

        {/* Surplus Meals Table */}
        <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6 mb-8">
          <h2 className="font-sans text-lg font-bold text-[#1b1c1b] mb-5 flex items-center gap-2"><i className="fa-regular fa-tag text-[#ac2d00]"></i> الوجبات الفائضة الحالية</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#f5f3f1]"><tr><th className="text-right p-3 text-sm">الاسم</th><th className="text-right p-3 text-sm">السعر بعد الخصم</th><th className="text-right p-3 text-sm">الكمية</th><th className="text-right p-3 text-sm">إجراءات</th></tr></thead>
              <tbody>
                {surplusMeals.map((s) => {
                  if (!s.mealId) return null;
                  return (<tr key={s._id} className="border-b border-[#1b1c1b]/5"><td className="p-3">{s.mealId.name}</td><td className="p-3 text-[#ac2d00]">{s.discountPrice} ج.م</td><td className="p-3"><input type="number" defaultValue={s.quantity} onBlur={(e) => updateQuantity(s._id, parseInt(e.target.value))} className="w-24 bg-[#f5f3f1] rounded-lg px-2 py-1" /></td><td className="p-3"><button onClick={() => deleteSurplus(s._id)} className="text-[#ac2d00] hover:text-[#d53e0b] text-sm"><i className="fa-regular fa-trash-can"></i> حذف</button></td></tr>);
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Orders Management Table */}
        <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6 mb-8">
          <div className="flex flex-wrap justify-between items-center mb-5 gap-4">
            <h2 className="font-sans text-lg font-bold text-[#1b1c1b] flex items-center gap-2"><i className="fa-regular fa-truck text-[#ac2d00]"></i> إدارة الطلبات</h2>
            <div className="flex flex-wrap gap-3">
              <input type="text" placeholder="بحث..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-[#f5f3f1] rounded-full px-4 py-2 text-sm w-40 focus:outline-none focus:ring-1 focus:ring-[#ac2d00]/30" />
              <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="bg-[#f5f3f1] rounded-full px-4 py-2 text-sm">
                <option value="all">جميع الطلبات</option><option value="cash">كاش</option><option value="card">فيزا</option><option value="wallet">محفظة</option>
              </select>
              <button onClick={() => { const csv = filteredOrders.map(o => `${o._id.slice(-6)},${o.mealId?.name},${o.userId?.name},${o.finalPrice},${o.paidAmount},${o.paymentMethod}`).join('\n'); const blob = new Blob([csv], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'orders.csv'; a.click(); }} className="bg-[#186a22] text-white rounded-full px-4 py-2 text-sm hover:bg-[#1e7e2a]">📥 تصدير CSV</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead><tr className="bg-[#f5f3f1]"><th className="text-right p-3 text-sm">#</th><th className="text-right p-3 text-sm">الوجبة</th><th className="text-right p-3 text-sm">المستخدم</th><th className="text-right p-3 text-sm">الهاتف</th><th className="text-right p-3 text-sm">العنوان</th><th className="text-right p-3 text-sm">المبلغ</th><th className="text-right p-3 text-sm">المدفوع</th><th className="text-right p-3 text-sm">طريقة الدفع</th><th className="text-right p-3 text-sm">حالة الدفع</th><th className="text-right p-3 text-sm">حالة الطلب</th><th className="text-right p-3 text-sm">تغيير الحالة</th></tr></thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const status = statusMap[order.status] || { label: order.status, color: 'bg-gray-500' };
                  return (<tr key={order._id} className="border-b border-[#1b1c1b]/5"><td className="p-3 font-mono text-xs">#{order._id.slice(-6)}</td><td className="p-3">{order.mealId?.name}</td><td className="p-3">{order.userId?.name}</td><td className="p-3">{order.userId?.phone}</td><td className="p-3 text-sm">{order.address}</td><td className="p-3 text-[#ac2d00]">{order.finalPrice} ج.م</td><td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs ${order.paymentStatus === 'paid' ? 'bg-[#186a22]/20 text-[#186a22]' : 'bg-[#f5a623]/20 text-[#f5a623]'}`}>{order.paidAmount || 0} ج.م</span></td><td className="p-3">{order.paymentMethod === 'cash' ? '💵 كاش' : order.paymentMethod === 'card' ? '💳 فيزا' : '📱 محفظة'}</td><td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs ${order.paymentStatus === 'paid' ? 'bg-[#186a22]/20 text-[#186a22]' : 'bg-[#f5a623]/20 text-[#f5a623]'}`}>{order.paymentStatus === 'paid' ? 'مدفوع' : 'قيد الانتظار'}</span>{order.paymentMethod === 'cash' && order.paymentStatus !== 'paid' && <button onClick={() => updatePaymentStatus(order._id)} className="block mt-1 text-[#ac2d00] text-xs">تأكيد الدفع</button>}</td><td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs text-white ${status.color}`}>{status.label}</span></td><td className="p-3"><select onChange={(e) => updateStatus(order._id, e.target.value)} defaultValue={order.status} className="bg-[#f5f3f1] rounded-lg px-3 py-1.5 text-sm"><option value="pending">قيد التحضير</option><option value="preparing">يتم تجهيزه</option><option value="on_the_way">في الطريق</option><option value="delivered">تم التوصيل</option></select></td></tr>);
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reviews Management */}
        <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-6">
          <h2 className="font-sans text-lg font-bold text-[#1b1c1b] mb-5 flex items-center gap-2">
            <i className="fa-regular fa-star text-[#ac2d00]"></i>
            إدارة التقييمات
          </h2>
          {reviews.length === 0 ? (
            <div className="text-center py-8"><i className="fa-regular fa-star text-[#1b1c1b]/20 text-4xl mb-2"></i><p className="text-[#1b1c1b]/40">لا توجد تقييمات بعد</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#f5f3f1]">
                  <tr><th className="text-right p-3 text-sm">المستخدم</th><th className="text-right p-3 text-sm">الوجبة</th><th className="text-right p-3 text-sm">التقييم</th><th className="text-right p-3 text-sm">التعليق</th><th className="text-right p-3 text-sm">التاريخ</th><th className="text-right p-3 text-sm">إجراءات</th></tr>
                </thead>
                <tbody>
                  {reviews.map((review) => (
                    <tr key={review._id} className="border-b border-[#1b1c1b]/5">
                      <td className="p-3">{review.userId?.name || review.userName}</td>
                      <td className="p-3">{review.mealId?.name}</td>
                      <td className="p-3"><StarRating rating={review.rating} size="sm" /></td>
                      <td className="p-3 text-sm max-w-xs truncate">{review.comment}</td>
                      <td className="p-3 text-sm text-[#1b1c1b]/50">{new Date(review.createdAt).toLocaleDateString()}</td>
                      <td className="p-3"><button onClick={() => deleteReview(review._id)} className="text-[#ac2d00] hover:text-[#d53e0b] text-sm"><i className="fa-regular fa-trash-can"></i> حذف</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={`text-center mt-12 ${animated ? 'opacity-100' : 'opacity-0'}`}>
          <p className="text-[#1b1c1b]/25 text-xs font-light italic">"Sustainability is the most sophisticated ingredient in the world."</p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;