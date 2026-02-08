import { useEffect } from "react";
import { createContext, useContext, useState } from "react";
import {
  getCart,
  addToCart as addToCartApi,
  removeFromCart as removeFromCartApi,
} from "../api/cartApi";

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  console.log(cart);

  const addToCart = async (course) => {
    await addToCartApi(course._id);
    updateCart();
  };

  const removeFromCart = async (courseId) => {
    await removeFromCartApi(courseId);
    updateCart();
  };

  const updateCart = async () => {
    getCart().then((res) => {
      console.log(res);
      setCart(res.data.cart || []);
    });
  };

  const cartCount = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0,
  );

  useEffect(() => {
    updateCart();
  }, []);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, cartCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
