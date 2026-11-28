import { createContext, useState } from 'react';

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product) => {
    const existingProduct = cartItems.find(
      (item) => item.id === product.id
    );

    if (existingProduct) {
      setCartItems(
        cartItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems([
        ...cartItems,
        { ...product, quantity: 1 }
      ]);
    }
  };
  const increaseQuantity=(productId)=>{
    setCartItems(
        cartItems.map((item)=>item.id===productId ? {...item,quantity: item.quantity+1}:item)
    );
  };
  const decreaseQuantity=(productId)=>{
    setCartItems(
        cartItems.map((item)=>item.id===productId ? {...item,quantity:item.quantity-1}:item).filter((item)=>item.quantity>0)
    ); 
  };
  const clearCart=()=>{
    setCartItems([]);
  };
  return (
    <CartContext.Provider value={{ cartItems, addToCart ,increaseQuantity ,decreaseQuantity,clearCart}}>
      {children}
    </CartContext.Provider>
  );
}