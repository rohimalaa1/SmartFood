import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

export default function VerifyOtp() {
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();
  const email = localStorage.getItem('registerEmail');

  const handleVerify = async () => {
    try {
      await API.post('/auth/verify-otp', { email, otp });
      alert('تم التحقق، يمكنك تسجيل الدخول الآن');
      navigate('/login');
    } catch (err) { alert('رمز غير صحيح أو منتهي'); }
  };

  return (
    <div className="min-h-screen bg-[#fbf9f7] pt-24 pb-16 px-4 md:px-6 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#ac2d00] rounded-full shadow-md mb-4">
            <i className="fa-regular fa-envelope text-white text-2xl"></i>
          </div>
          <h1 className="font-sans text-2xl md:text-3xl font-bold text-[#1b1c1b] mb-2">تحقق من بريدك</h1>
          <p className="text-[#1b1c1b]/50 text-sm font-light">أدخل رمز التحقق المرسل إلى بريدك الإلكتروني</p>
          <div className="w-12 h-0.5 bg-[#ac2d00]/30 mx-auto mt-4"></div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-[0_20px_40px_-12px_rgba(27,28,27,0.1)] p-6 md:p-8">
          
          {/* Email Display */}
          <div className="text-center mb-6">
            <p className="text-[#1b1c1b]/60 text-sm mb-1">تم الإرسال إلى</p>
            <p className="font-sans font-medium text-[#ac2d00] text-lg">{email}</p>
          </div>

          {/* OTP Input */}
          <div className="mb-6">
            <label className="block text-[#1b1c1b]/70 text-sm font-medium mb-2 text-right">
              رمز التحقق (OTP)
            </label>
            <input 
              type="text" 
              placeholder="أدخل الرقم المكون من 5 أرقام" 
              className="w-full px-4 py-3 rounded-xl bg-[#fbf9f7] text-[#1b1c1b] text-center text-2xl tracking-widest font-mono border border-[#1b1c1b]/10 focus:border-[#ac2d00] focus:outline-none transition-all" 
              value={otp} 
              onChange={e => setOtp(e.target.value)} 
              maxLength={5} 
              autoFocus
            />
          </div>

          {/* Verify Button */}
          <button 
            onClick={handleVerify} 
            className="w-full bg-[#ac2d00] text-white font-sans font-medium py-3 rounded-full hover:bg-[#d53e0b] transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <i className="fa-regular fa-check-circle"></i>
            <span>تحقق</span>
          </button>

          {/* Resend Link */}
          <div className="text-center mt-6">
            <p className="text-[#1b1c1b]/40 text-sm">
              لم تصلك رسالة؟{' '}
              <button className="text-[#ac2d00] hover:text-[#d53e0b] transition-colors font-medium">
                إعادة الإرسال
              </button>
            </p>
          </div>
        </div>

        {/* Sustainable Quote */}
        <div className="text-center mt-10">
          <p className="text-[#1b1c1b]/25 text-xs font-light italic">
            "Sustainability is the most sophisticated ingredient in the world."
          </p>
        </div>
      </div>
    </div>
  );
}