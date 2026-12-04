import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Wishlist, cart and (demo) session — persisted locally until a backend is attached.
 * Cart items: { id, qty } for catalogue products, or { id, qty, custom: { name, price, parts } }
 * for one-off items such as a PC Builder configuration.
 */
export const useShopStore = create(
  persist(
    (set) => ({
      wishlist: [],
      cart: [],
      user: null,
      toggleWishlist: (id) =>
        set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [...s.wishlist, id] })),
      addToCart: (id, qty = 1, custom) =>
        set((s) => {
          const found = s.cart.find((i) => i.id === id);
          return {
            cart: found ? s.cart.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)) : [...s.cart, { id, qty, ...(custom ? { custom } : {}) }],
          };
        }),
      updateQty: (id, qty) =>
        set((s) => ({ cart: qty > 0 ? s.cart.map((i) => (i.id === id ? { ...i, qty } : i)) : s.cart.filter((i) => i.id !== id) })),
      removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((i) => i.id !== id) })),
      clearCart: () => set({ cart: [] }),
      signIn: (user) => set({ user }),
      signOut: () => set({ user: null }),
    }),
    { name: 'nexora:shop' },
  ),
);

export const selectCartCount = (s) => s.cart.reduce((n, i) => n + i.qty, 0);
export const selectWishlistCount = (s) => s.wishlist.length;
