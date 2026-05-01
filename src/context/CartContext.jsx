import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // تحميل من localStorage عند بدء التشغيل
  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      try {
        setCartItems(JSON.parse(saved));
        console.log('✅ Cart loaded from storage:', JSON.parse(saved));
      } catch (e) { console.error(e); }
    }
  }, []);

  // حفظ عند كل تغيير
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
    console.log('💾 Cart saved:', cartItems);
  }, [cartItems]);

  const addToCart = (meal, quantity = 1) => {
  console.log('➕ Adding to cart:', meal);
  setCartItems(prev => {
    const existing = prev.find(item => item?.mealId === meal._id);
    if (existing) {
      return prev.map(item =>
        item.mealId === meal._id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      return [...prev, {
        mealId: meal._id,
        name: meal.name || 'غير معروف',
        price: meal.discountPrice || meal.price || 0,
        image: meal.image || 'https://picsum.photos/200/150',
        quantity,
        isSurplus: !!meal.discountPrice,
      }];
    }
  });
};
console.log(localStorage.getItem('cart'));

  const removeFromCart = (mealId) => {
    setCartItems(prev => prev.filter(item => item.mealId !== mealId));
  };

  const updateQuantity = (mealId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(mealId);
      return;
    }
    setCartItems(prev =>
      prev.map(item => item.mealId === mealId ? { ...item, quantity } : item)
    );
  };

  const clearCart = () => setCartItems([]);

  const getTotalPrice = () => cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const getTotalItems = () => cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalPrice,
      getTotalItems,
    }}>
      {children}
    </CartContext.Provider>
  );
};