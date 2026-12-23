import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import type {
  AudienceFilter,
  CartItem,
  FitProfile,
  OutfitSlot,
  ProductColorway,
  SavedLook,
  SizeLabel,
  ToastMessage,
} from '../types';
import { getProductById, replaceProducts } from '../data/products';
import { api, IS_DEMO_MODE } from '../utils/api';
import { computeFitRecommendation, DEFAULT_FIT_PROFILE } from '../utils/fitEngine';

interface StoreContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;

  audience: AudienceFilter;
  setAudience: (audience: AudienceFilter) => void;

  fitProfile: FitProfile;
  updateFitProfile: (patch: Partial<FitProfile>) => void;
  resetFitProfile: () => void;

  cart: CartItem[];
  addToCart: (productId: string, size?: SizeLabel, colorway?: ProductColorway) => void;
  addOutfitToCart: (items: Partial<Record<OutfitSlot, string>>) => void;
  removeFromCart: (key: string) => void;
  updateCartQty: (key: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  savedLooks: SavedLook[];
  saveLook: (look: Omit<SavedLook, 'id' | 'createdAt'>) => void;
  removeSavedLook: (id: string) => void;

  builderSeed: Partial<Record<OutfitSlot, string>> | null;
  setBuilderSeed: (seed: Partial<Record<OutfitSlot, string>> | null) => void;

  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  theme: 'styleiq_theme_v1',
  audience: 'styleiq_audience_v1',
  profile: 'styleiq_fit_profile_v1',
  cart: 'styleiq_cart_v1',
  wishlist: 'styleiq_wishlist_v1',
  looks: 'styleiq_saved_looks_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [audience, setAudienceState] = useState<AudienceFilter>(() =>
    loadJson(STORAGE_KEYS.audience, 'all' as AudienceFilter)
  );

  const [fitProfile, setFitProfile] = useState<FitProfile>(() =>
    loadJson(STORAGE_KEYS.profile, DEFAULT_FIT_PROFILE)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadJson(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadJson(STORAGE_KEYS.wishlist, ['p-obsidian-trench', 'p-ivory-merino'])
  );
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>(() =>
    loadJson(STORAGE_KEYS.looks, [
      {
        id: 'look-seed-1',
        name: 'Gallery Opening Monochrome',
        occasion: 'Gallery Opening',
        palette: 'monochrome',
        harmonyScore: 97,
        avgFitScore: 96,
        createdAt: new Date().toISOString(),
        items: {
          outerwear: 'm-obsidian-blazer',
          top: 'm-mockneck-knit',
          bottom: 'm-obsidian-trousers',
          footwear: 'p-obsidian-loafer',
        },
      },
    ])
  );

  const [builderSeed, setBuilderSeed] = useState<Partial<Record<OutfitSlot, string>> | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    if (IS_DEMO_MODE) {
      // Products are bundled in src/data/products.ts; cart/profile/wishlist are local.
      setHydrated(true);
      return () => { active = false; };
    }
    Promise.all([api.catalog(), api.store()]).then(([catalog, remote]) => {
      if (!active) return;
      replaceProducts(catalog.products);
      const state = remote.state;
      if (state.fitProfile) setFitProfile(state.fitProfile as FitProfile);
      if (state.cart) setCart(state.cart as CartItem[]);
      if (state.wishlist) setWishlist(state.wishlist);
      if (state.savedLooks) setSavedLooks(state.savedLooks as SavedLook[]);
    }).catch((error: Error) => {
      if (active) setToasts([{ id: `api-${Date.now()}`, title: 'Store connection unavailable', description: error.message, tone: 'neutral' }]);
    }).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  const setTheme = useCallback((next: 'light' | 'dark') => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')),
    []
  );

  const setAudience = useCallback((next: AudienceFilter) => {
    setAudienceState(next);
    localStorage.setItem(STORAGE_KEYS.audience, JSON.stringify(next));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(fitProfile));
  }, [fitProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.looks, JSON.stringify(savedLooks));
  }, [savedLooks]);

  useEffect(() => {
    if (!hydrated || IS_DEMO_MODE) return;
    const timer = window.setTimeout(() => {
      api.saveStore({ fitProfile, cart, wishlist, savedLooks }).catch((error: Error) => {
        setToasts((prev) => [...prev.slice(-3), { id: `save-${Date.now()}`, title: 'Could not save your wardrobe', description: error.message, tone: 'neutral' }]);
      });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [hydrated, fitProfile, cart, wishlist, savedLooks]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'neutral') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const updateFitProfile = useCallback((patch: Partial<FitProfile>) => {
    setFitProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFitProfile = useCallback(() => {
    setFitProfile(DEFAULT_FIT_PROFILE);
    pushToast('Fit Twin reset', 'Restored calibrated default proportions.', 'neutral');
  }, [pushToast]);

  const addToCart = useCallback(
    (productId: string, explicitSize?: SizeLabel, explicitColorway?: ProductColorway) => {
      const product = getProductById(productId);
      if (!product) return;
      const rec = computeFitRecommendation(product, fitProfile);
      const size = explicitSize ?? rec.recommendedSize;
      const colorway = explicitColorway ?? product.colorways[0];
      const fitConfidence = rec.allSizeScores[size] ?? rec.confidence;
      const key = `${productId}__${size}__${colorway.name}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [...prev, { key, productId, size, colorway, quantity: 1, fitConfidence }];
      });

      pushToast(
        `Added to bag`,
        `${product.name} · Size ${size} (${fitConfidence}% Fit Match)`,
        'success'
      );
      setCartOpen(true);
    },
    [fitProfile, pushToast]
  );

  const addOutfitToCart = useCallback(
    (items: Partial<Record<OutfitSlot, string>>) => {
      const ids = Object.values(items).filter(Boolean) as string[];
      if (ids.length === 0) return;

      setCart((prev) => {
        let next = [...prev];
        for (const id of ids) {
          const product = getProductById(id);
          if (!product) continue;
          const rec = computeFitRecommendation(product, fitProfile);
          const size = rec.recommendedSize;
          const colorway = product.colorways[0];
          const key = `${id}__${size}__${colorway.name}`;
          const existing = next.find((i) => i.key === key);
          if (existing) {
            next = next.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
          } else {
            next.push({
              key,
              productId: id,
              size,
              colorway,
              quantity: 1,
              fitConfidence: rec.confidence,
            });
          }
        }
        return next;
      });

      pushToast(
        `Complete look added (${ids.length} pieces)`,
        'Auto-sized to your Fit Twin · 10% bundle eligible',
        'accent'
      );
      setCartOpen(true);
    },
    [fitProfile, pushToast]
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateCartQty = useCallback((key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: qty } : i)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          pushToast('Removed from wishlist', product?.name);
          return prev.filter((id) => id !== productId);
        }
        pushToast('Saved to wishlist', product?.name, 'neutral');
        return [...prev, productId];
      });
    },
    [pushToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const saveLook = useCallback(
    (look: Omit<SavedLook, 'id' | 'createdAt'>) => {
      const newLook: SavedLook = {
        ...look,
        id: `look-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setSavedLooks((prev) => [newLook, ...prev]);
      pushToast('Look saved to wardrobe', `${look.name} · ${look.harmonyScore}% Harmony`, 'accent');
    },
    [pushToast]
  );

  const removeSavedLook = useCallback((id: string) => {
    setSavedLooks((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () =>
      cart.reduce((acc, i) => {
        const p = getProductById(i.productId);
        return acc + (p ? p.price * i.quantity : 0);
      }, 0),
    [cart]
  );

  // Global Cmd+K / Ctrl+K shortcut for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      theme,
      toggleTheme,
      setTheme,
      audience,
      setAudience,
      fitProfile,
      updateFitProfile,
      resetFitProfile,
      cart,
      addToCart,
      addOutfitToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      cartCount,
      cartSubtotal,
      wishlist,
      toggleWishlist,
      isWishlisted,
      savedLooks,
      saveLook,
      removeSavedLook,
      builderSeed,
      setBuilderSeed,
      isCartOpen,
      setCartOpen,
      isSearchOpen,
      setSearchOpen,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      theme,
      toggleTheme,
      setTheme,
      audience,
      setAudience,
      fitProfile,
      updateFitProfile,
      resetFitProfile,
      cart,
      addToCart,
      addOutfitToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      cartCount,
      cartSubtotal,
      wishlist,
      toggleWishlist,
      isWishlisted,
      savedLooks,
      saveLook,
      removeSavedLook,
      builderSeed,
      isCartOpen,
      isSearchOpen,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
