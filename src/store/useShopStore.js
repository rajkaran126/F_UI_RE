import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Wishlist and cart state — persisted locally until a backend is attached. */
export const useShopStore = create(
  persist(
    (set) => ({
      wishlist: [],
      cart: [],
      toggleWishlist: (id) =>
        set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [...s.wishlist, id] })),
      addToCart: (id, qty = 1) =>
        set((s) => {
          const found = s.cart.find((i) => i.id === id);
          return {
            cart: found ? s.cart.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)) : [...s.cart, { id, qty }],
          };
        }),
      updateQty: (id, qty) =>
        set((s) => ({ cart: qty > 0 ? s.cart.map((i) => (i.id === id ? { ...i, qty } : i)) : s.cart.filter((i) => i.id !== id) })),
      removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((i) => i.id !== id) })),
    }),
    { name: 'nexora:shop' },
  ),
);

export const selectCartCount = (s) => s.cart.reduce((n, i) => n + i.qty, 0);
export const selectWishlistCount = (s) => s.wishlist.length;
