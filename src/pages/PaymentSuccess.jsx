import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../api/axios';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const confirmPayment = async () => {
      if (!sessionId) {
        setStatus('error');
        return;
      }
      try {
        await API.post('/payments/confirm-payment', { sessionId });
        setStatus('success');
        
        // عد تنازلي للعودة التلقائية إلى صفحة الطلبات
        const interval = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(interval);
              navigate('/profile');
            }
            return prev - 1;
          });
        }, 1000);
        
        return () => clearInterval(interval);
      } catch (err) {
        console.error('Payment confirmation error:', err);
        setStatus('error');
      }
    };
    
    confirmPayment();
  }, [sessionId, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7] pt-20 pb-16 px-4">
      <div className="max-w-md w-full mx-auto">
        {status === 'loading' && (
          <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-8 text-center border border-[#1b1c1b]/5">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#ac2d00]"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <i className="fa-regular fa-leaf text-[#ac2d00]/30 text-lg animate-pulse"></i>
              </div>
            </div>
            <h2 className="text-xl font-bold text-[#1b1c1b] mb-2">جاري تأكيد الدفع</h2>
            <p className="text-[#1b1c1b]/50 text-sm">الرجاء الانتظار، جاري التحقق من معاملتك...</p>
          </div>
        )}
        
        {status === 'success' && (
          <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-8 text-center border border-[#1b1c1b]/5 animate-fade-in-up">
            <div className="w-20 h-20 bg-[#186a22]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fa-regular fa-circle-check text-[#186a22] text-4xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-[#1b1c1b] mb-2">تم الدفع بنجاح!</h2>
            <p className="text-[#1b1c1b]/60 text-sm mb-4">
              شكراً لتسوقك معنا. سيتم تحضير طلبك وإرساله قريباً.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate('/profile')}
                className="bg-[#ac2d00] text-white font-medium py-2.5 rounded-full hover:bg-[#d53e0b] transition-colors"
              >
                <i className="fa-regular fa-clock ml-2"></i>
                عرض طلباتي
              </button>
              <button
                onClick={() => navigate('/home')}
                className="text-[#ac2d00] font-medium py-2.5 rounded-full hover:text-[#d53e0b] transition-colors"
              >
                <i className="fa-regular fa-shop ml-2"></i>
                متابعة التسوق
              </button>
            </div>
            <p className="text-[#1b1c1b]/30 text-xs mt-6">
              سيتم توجيهك تلقائياً خلال {countdown} ثوانٍ
            </p>
          </div>
        )}
        
        {status === 'error' && (
          <div className="bg-white rounded-xl shadow-[0_12px_40px_rgba(27,28,27,0.06)] p-8 text-center border border-[#1b1c1b]/5">
            <div className="w-20 h-20 bg-[#ac2d00]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fa-regular fa-circle-exclamation text-[#ac2d00] text-4xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-[#1b1c1b] mb-2">حدث خطأ في الدفع</h2>
            <p className="text-[#1b1c1b]/60 text-sm mb-6">
              لم يتم تأكيد الدفع. قد تكون هناك مشكلة في الاتصال أو البطاقة.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate('/cart')}
                className="bg-[#ac2d00] text-white font-medium py-2.5 rounded-full hover:bg-[#d53e0b] transition-colors"
              >
                <i className="fa-regular fa-arrow-right ml-2"></i>
                العودة إلى السلة
              </button>
              <button
                onClick={() => window.location.reload()}
                className="text-[#ac2d00] font-medium py-2.5 rounded-full hover:text-[#d53e0b] transition-colors"
              >
                <i className="fa-regular fa-rotate-right ml-2"></i>
                إعادة المحاولة
              </button>
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}