import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#fbf9f7] py-12 w-full mt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          
          {/* Logo + Slogan */}
          <div className="text-center md:text-right">
            <div className="flex items-center justify-center md:justify-start gap-2.5">
              <i className="fa-regular fa-leaf text-[#ac2d00] text-xl"></i>
              <h3 className="font-sans font-semibold text-[#1b1c1b] text-lg tracking-tight">
                Conscious Epicurean
              </h3>
            </div>
            <p className="text-[#1b1c1b]/40 text-sm mt-1.5 font-light">
              أكل طازج، أسعار مميزة، ونظام ولاء مستدام
            </p>
          </div>

          {/* Links - Tertiary style buttons */}
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
            <Link 
              to="/about" 
              className="text-[#1b1c1b]/50 hover:text-[#ac2d00] transition-colors duration-200 font-sans"
            >
              عن المطعم
            </Link>
            <Link 
              to="/contact" 
              className="text-[#1b1c1b]/50 hover:text-[#ac2d00] transition-colors duration-200 font-sans"
            >
              تواصل معنا
            </Link>
            <Link 
              to="/terms" 
              className="text-[#1b1c1b]/50 hover:text-[#ac2d00] transition-colors duration-200 font-sans"
            >
              الشروط والأحكام
            </Link>
          </div>

          {/* Copyright */}
          <div className="text-[#1b1c1b]/30 text-xs text-center md:text-left font-light">
            © {new Date().getFullYear()} Conscious Epicurean. جميع الحقوق محفوظة.
          </div>

        </div>
      </div>
    </footer>
  );
}