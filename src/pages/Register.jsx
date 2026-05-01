import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [animated, setAnimated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setAnimated(true), 100);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/auth/signup', form);
      localStorage.setItem('registerEmail', form.email);
      navigate('/verify-otp');
    } catch (err) { 
      alert(err.response?.data?.message || 'حدث خطأ أثناء إنشاء الحساب'); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7] p-4">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 text-8xl opacity-5">🌿</div>
        <div className="absolute bottom-20 right-10 text-9xl opacity-5">🍃</div>
        <div className="absolute top-1/3 right-1/4 text-7xl opacity-3"></div>
      </div>

      {/* Register Card */}
      <div className={`w-full max-w-md transition-all duration-700 ease-out ${
        animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}>
        <div className="bg-[#ffffff] rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-8">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#f5f3f1] rounded-full mb-4">
              <i className="fa-regular fa-user-plus text-[#ac2d00] text-2xl"></i>
            </div>
            <h2 className="font-sans text-2xl md:text-3xl font-bold text-[#1b1c1b] mb-2">
              إنشاء حساب
            </h2>
            <p className="text-[#1b1c1b]/50 text-sm font-light">
              انضم إلينا واستمتع بتجربة طعام مستدامة
            </p>
            <div className="w-12 h-0.5 bg-[#ac2d00]/30 mx-auto mt-4"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                الاسم الكامل
              </label>
              <div className="relative">
                <i className="fa-regular fa-user absolute left-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/30 text-sm"></i>
                <input 
                  type="text" 
                  placeholder="أحمد محمد"
                  className="w-full px-11 py-3 rounded-xl bg-[#f5f3f1] text-[#1b1c1b] placeholder:text-[#1b1c1b]/30 focus:bg-[#ffffff] transition-all duration-200 outline-none focus:ring-1 focus:ring-[#ac2d00]/30" 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  required 
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <i className="fa-regular fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/30 text-sm"></i>
                <input 
                  type="email" 
                  placeholder="example@email.com"
                  className="w-full px-11 py-3 rounded-xl bg-[#f5f3f1] text-[#1b1c1b] placeholder:text-[#1b1c1b]/30 focus:bg-[#ffffff] transition-all duration-200 outline-none focus:ring-1 focus:ring-[#ac2d00]/30" 
                  value={form.email} 
                  onChange={e => setForm({...form, email: e.target.value})} 
                  required 
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                رقم الهاتف
              </label>
              <div className="relative">
                <i className="fa-regular fa-phone absolute left-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/30 text-sm"></i>
                <input 
                  type="tel" 
                  placeholder="0123456789"
                  className="w-full px-11 py-3 rounded-xl bg-[#f5f3f1] text-[#1b1c1b] placeholder:text-[#1b1c1b]/30 focus:bg-[#ffffff] transition-all duration-200 outline-none focus:ring-1 focus:ring-[#ac2d00]/30" 
                  value={form.phone} 
                  onChange={e => setForm({...form, phone: e.target.value})} 
                  required 
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <i className="fa-regular fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/30 text-sm"></i>
                <input 
                  type="password" 
                  placeholder="•••••••• (6 أحرف على الأقل)"
                  className="w-full px-11 py-3 rounded-xl bg-[#f5f3f1] text-[#1b1c1b] placeholder:text-[#1b1c1b]/30 focus:bg-[#ffffff] transition-all duration-200 outline-none focus:ring-1 focus:ring-[#ac2d00]/30" 
                  value={form.password} 
                  onChange={e => setForm({...form, password: e.target.value})} 
                  required 
                />
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#ac2d00] text-white font-sans font-medium py-3 rounded-full transition-all duration-300 hover:bg-[#d53e0b] hover:shadow-md active:scale-98 flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  <span>جاري إنشاء الحساب...</span>
                </>
              ) : (
                <>
                  <i className="fa-regular fa-arrow-left text-sm"></i>
                  <span>تسجيل وإرسال رمز التحقق</span>
                </>
              )}
            </button>
          </form>

          {/* Login Link */}
          <p className="text-center text-[#1b1c1b]/40 text-sm mt-6">
            لديك حساب؟{' '}
            <a href="/login" className="text-[#ac2d00] hover:text-[#d53e0b] font-medium transition-colors">
              سجل دخولك
            </a>
          </p>

          {/* Sustainability Info */}
          <div className="mt-6 pt-4 text-center border-t border-[#1b1c1b]/5">
            <div className="flex items-center justify-center gap-4 text-[#1b1c1b]/30 text-xs">
              <span className="flex items-center gap-1">
                <i className="fa-regular fa-leaf text-[#358438] text-[10px]"></i>
                عضوية
              </span>
              <span className="flex items-center gap-1">
                <i className="fa-regular fa-star text-[#ac2d00] text-[10px]"></i>
                نقاط ولاء
              </span>
              <span className="flex items-center gap-1">
                <i className="fa-regular fa-gift text-[#186a22] text-[10px]"></i>
                عروض حصرية
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}