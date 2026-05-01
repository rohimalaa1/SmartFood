import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';
import toast from "react-hot-toast";
export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [animated, setAnimated] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setAnimated(true), 100);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/signin', { identifier, password });
      login(res.data.token, res.data.user);
      toast.success('Successfully toasted!')
      navigate('/');
    } catch (err) { 
      // alert('بيانات غير صحيحة');
      toast.error( " بيانات غير صحيحة")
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
        <div className="absolute top-1/2 left-1/4 text-7xl opacity-3"></div>
      </div>

      {/* Login Card */}
      <div className={`w-full max-w-md transition-all duration-700 ease-out ${
        animated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}>
        <div className="bg-[#ffffff] rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-8">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#f5f3f1] rounded-full mb-4">
              <i className="fa-regular fa-leaf text-[#ac2d00] text-2xl"></i>
            </div>
            <h2 className="font-sans text-2xl md:text-3xl font-bold text-[#1b1c1b] mb-2">
              مرحباً بعودتك
            </h2>
            <p className="text-[#1b1c1b]/50 text-sm font-light">
              سجل دخولك للاستمرار في رحلتك المستدامة
            </p>
            <div className="w-12 h-0.5 bg-[#ac2d00]/30 mx-auto mt-4"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                البريد الإلكتروني أو رقم الهاتف
              </label>
              <div className="relative">
                <i className="fa-regular fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/30 text-sm"></i>
                <input 
                  type="text" 
                  className="w-full px-11 py-3 rounded-xl bg-[#f5f3f1] text-[#1b1c1b] placeholder:text-[#1b1c1b]/30 focus:bg-[#ffffff] transition-all duration-200 outline-none focus:ring-1 focus:ring-[#ac2d00]/30" 
                  placeholder="example@email.com أو 0123456789"
                  value={identifier} 
                  onChange={e => setIdentifier(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div>
              <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <i className="fa-regular fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-[#1b1c1b]/30 text-sm"></i>
                <input 
                  type="password" 
                  className="w-full px-11 py-3 rounded-xl bg-[#f5f3f1] text-[#1b1c1b] placeholder:text-[#1b1c1b]/30 focus:bg-[#ffffff] transition-all duration-200 outline-none focus:ring-1 focus:ring-[#ac2d00]/30" 
                  placeholder="••••••••"
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                />
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="text-left">
              <a href="/forgot-password" className="text-[#1b1c1b]/40 text-xs hover:text-[#ac2d00] transition-colors">
                نسيت كلمة المرور؟
              </a>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#ac2d00] text-white font-sans font-medium py-3 rounded-full transition-all duration-300 hover:bg-[#d53e0b] hover:shadow-md active:scale-98 flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  <span>جاري الدخول...</span>
                </>
              ) : (
                <>
                  <i className="fa-regular fa-arrow-left text-sm"></i>
                  <span>دخول</span>
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <p className="text-center text-[#1b1c1b]/40 text-sm mt-6">
            ليس لديك حساب؟{' '}
            <a href="/register" className="text-[#ac2d00] hover:text-[#d53e0b] font-medium transition-colors">
              إنشاء حساب جديد
            </a>
          </p>

          {/* Sustainability Quote */}
          <div className="mt-6 pt-4 text-center">
            <p className="text-[#1b1c1b]/25 text-[10px] font-light italic">
              "Sustainability is the most sophisticated ingredient in the world."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}