import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import MealCard from '../components/MealCard';
import { useNavigate } from 'react-router-dom';

export default function Favorites() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get('/favorites');
      console.log("Favorites API Response:", response.data);
      
      // Safe extraction - handling different possible data structures
      let favoriteMeals = [];
      
      if (Array.isArray(response.data)) {
        favoriteMeals = response.data
          .map(item => {
            // Case 1: item has mealId with _id
            if (item?.mealId?._id) {
              return item.mealId;
            }
            // Case 2: item has mealId directly (if populated)
            if (item?.mealId && typeof item.mealId === 'object' && item.mealId.name) {
              return item.mealId;
            }
            // Case 3: item is directly the meal object
            if (item?._id && item.name) {
              return item;
            }
            // Case 4: invalid item
            return null;
          })
          .filter(meal => meal !== null);
      }
      
      setFavorites(favoriteMeals);
    } catch (err) {
      console.error('Error loading favorites:', err);
      setError('حدث خطأ أثناء تحميل المفضلة');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (id) => {
    const idStr = id.toString();
    try {
      await API.delete(`/favorites/${id}`);
      // Remove from local state
      setFavorites(prev => prev.filter(meal => meal._id.toString() !== idStr));
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء إزالة من المفضلة');
    }
  };

  const handleBuy = (meal) => navigate('/order', { state: { meal } });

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

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f7] px-4">
        <div className="bg-[#ffffff] rounded-xl p-8 text-center max-w-md">
          <div className="text-5xl mb-4">😢</div>
          <h3 className="font-sans text-lg font-semibold text-[#1b1c1b] mb-2">{error}</h3>
          <p className="text-[#1b1c1b]/50 text-sm mb-5">يرجى المحاولة مرة أخرى</p>
          <button 
            onClick={loadFavorites}
            className="bg-[#ac2d00] text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-[#d53e0b] transition-colors"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f7] pb-16 px-4 md:px-6 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-right">
          <h1 className="font-sans text-2xl md:text-3xl font-bold text-[#1b1c1b] mb-2">
            <i className="fa-regular fa-heart text-[#ac2d00] ml-2"></i>
            المفضلة
          </h1>
          <p className="text-[#1b1c1b]/40 text-sm font-light">
            وجباتك المفضلة في مكان واحد
          </p>
          <div className="w-12 h-0.5 bg-[#ac2d00]/30 mt-3"></div>
        </div>

        {/* Favorites Grid */}
        {favorites.length === 0 ? (
          <div className="bg-[#ffffff] rounded-xl p-16 text-center">
            <div className="text-6xl mb-4 opacity-40">❤️</div>
            <h3 className="font-sans text-lg font-semibold text-[#1b1c1b] mb-2">
              لا توجد وجبات في المفضلة
            </h3>
            <p className="text-[#1b1c1b]/40 text-sm mb-5">
              أضف وجباتك المفضلة بالضغط على أيقونة القلب
            </p>
            <button 
              onClick={() => navigate('/home')}
              className="bg-[#ac2d00] text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-[#d53e0b] transition-colors"
            >
              استكشاف الوجبات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {favorites.map((meal, index) => (
              <div
                key={meal._id || index}
                className="transition-all duration-700 ease-out"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <MealCard
                  meal={meal}
                  isFavorite={true}
                  onFavoriteToggle={() => toggleFavorite(meal._id)}
                  onBuy={handleBuy}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sustainable Quote Footer */}
      <div className="max-w-7xl mx-auto mt-16 pt-8 text-center">
        <p className="text-[#1b1c1b]/30 text-xs font-light">
          "Sustainability is the most sophisticated ingredient in the world."
        </p>
      </div>
    </div>
  );
}