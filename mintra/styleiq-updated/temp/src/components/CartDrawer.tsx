import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { getProductById } from '../data/products';
import { formatPrice } from '../utils/fitEngine';
import { api, IS_DEMO_MODE, type Address, type CheckoutCustomer } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export const CartDrawer: React.FC = () => {
  const { user } = useAuth();
  const {
    cart,
    isCartOpen,
    setCartOpen,
    removeFromCart,
    updateCartQty,
    clearCart,
    cartSubtotal,
    pushToast,
  } = useStore();

  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);
  const [orderId, setOrderId] = useState<string>('');
  const [customer, setCustomer] = useState<CheckoutCustomer>({ name: '', email: '', phone: '', address: { line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' } });
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);

  React.useEffect(() => { if (user) { setCustomer((current) => ({ ...current, name: current.name || user.name, email: current.email || user.email })); if (!IS_DEMO_MODE) api.addresses().then((result) => setSavedAddresses(result.addresses)).catch(() => setSavedAddresses([])); } else setSavedAddresses([]); }, [user]);
  const applySavedAddress = (id: string) => { const address = savedAddresses.find((item) => item._id === id); if (!address) return; setCustomer((current) => ({ ...current, name: address.fullName || current.name, phone: address.phone || current.phone, address: { line1: address.line1, line2: address.line2 || '', city: address.city, state: address.state, postalCode: address.postalCode, country: address.country || 'India' } })); };

  const bundleDiscount = cart.length >= 3 ? Math.round(cartSubtotal * 0.1) : 0;
  const promoDiscount = promoApplied ? Math.round(cartSubtotal * 0.15) : 0;
  const finalTotal = Math.max(0, cartSubtotal - bundleDiscount - promoDiscount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promo.trim().toUpperCase() === 'STYLEIQ15') {
      setPromoApplied(true);
      pushToast('Promo applied', '15% StyleIQ VIP savings unlocked.', 'success');
    } else {
      pushToast('Try code STYLEIQ15', 'Use STYLEIQ15 for 15% off your order.');
    }
  };

  const handleCheckout = async () => {
    try {
      if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim() || !customer.address.line1.trim() || !customer.address.city.trim() || !customer.address.state.trim() || !customer.address.postalCode.trim()) {
        pushToast('Delivery details required', 'Fill in your name, email, phone and complete delivery address before placing the order.', 'neutral');
        return;
      }
      if (IS_DEMO_MODE) {
        setOrderId(`SIQ-DEMO-${Date.now().toString(36).toUpperCase()}`);
      } else {
        const result = await api.checkout(promoApplied ? promo.trim().toUpperCase() : undefined, customer);
        setOrderId(result.order.orderNumber);
      }
      setCheckedOut(true);
      clearCart();
      setPromoApplied(false);
      setPromo('');
    } catch (error) {
      pushToast('Checkout unavailable', error instanceof Error ? error.message : 'Please try again.', 'neutral');
    }
  };

  const handleClose = () => {
    setCartOpen(false);
    setTimeout(() => setCheckedOut(false), 300);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 290 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[440px] bg-[#FAF9F6] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E5E1D9] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#0D0D0D]" />
                <h2 className="font-editorial text-2xl font-medium">Your Bag</h2>
                <span className="text-[11px] font-mono text-[#5C5954]">({cart.length})</span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bag"
                className="p-1.5 hover:bg-[#F2F0EC] rounded-full cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {checkedOut ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12"
                >
                  <div className="w-16 h-16 rounded-full bg-[#245C4B]/10 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-[#245C4B]" />
                  </div>
                  <h3 className="font-editorial text-3xl">Order Confirmed</h3>
                  <p className="text-sm text-[#5C5954] max-w-xs leading-relaxed">
                    Your order has been recorded. The store team can review its details and update delivery status.
                  </p>
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#1E3A8A]">
                    Order #{orderId || 'SIQ-260418'}
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-4 px-6 py-3 bg-[#0D0D0D] text-[#FAF9F6] text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Continue Exploring
                  </button>
                </motion.div>
              ) : cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-16">
                  <div className="w-14 h-14 rounded-full bg-[#F2F0EC] flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-[#8F897F]" />
                  </div>
                  <div>
                    <p className="font-editorial text-2xl">Your bag is empty</p>
                    <p className="text-xs text-[#5C5954] mt-1">
                      Build a complete AI-styled outfit or explore the collection.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <Link
                      to="/builder"
                      onClick={handleClose}
                      className="px-5 py-2.5 bg-[#0D0D0D] text-[#FAF9F6] text-[11px] uppercase tracking-[0.14em]"
                    >
                      Open AI Builder
                    </Link>
                    <Link
                      to="/shop"
                      onClick={handleClose}
                      className="px-5 py-2.5 border border-[#0D0D0D] text-[#0D0D0D] text-[11px] uppercase tracking-[0.14em]"
                    >
                      Shop All
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {cart.length >= 3 && (
                    <div className="p-3 bg-[#245C4B]/10 border border-[#245C4B]/20 rounded-sm flex items-center gap-2 text-xs text-[#245C4B]">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>10% Complete Look Bundle discount automatically applied.</span>
                    </div>
                  )}

                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    return (
                      <div
                        key={item.key}
                        className="flex gap-4 pb-5 border-b border-[#E5E1D9]/80"
                      >
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={handleClose}
                          className="w-20 h-26 bg-[#F2F0EC] rounded-sm overflow-hidden shrink-0"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${product.slug}`}
                                onClick={handleClose}
                                className="text-[13px] font-medium text-[#0D0D0D] leading-snug hover:text-[#1E3A8A]"
                              >
                                {product.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.key)}
                                aria-label="Remove item"
                                className="text-[#8F897F] hover:text-[#0D0D0D] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-[11px] text-[#5C5954]">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: item.colorway.hex }}
                              />
                              <span>{item.colorway.name}</span>
                              <span>·</span>
                              <span className="font-medium text-[#0D0D0D]">Size {item.size}</span>
                            </div>
                            <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-mono text-[#245C4B] bg-[#245C4B]/10 px-2 py-0.5 rounded-full">
                              <span>{item.fitConfidence}% Fit Match</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <div className="inline-flex items-center border border-[#DCD7CE] rounded-sm">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, item.quantity - 1)}
                                className="px-2 py-1 hover:bg-[#F2F0EC] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs font-mono">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, item.quantity + 1)}
                                className="px-2 py-1 hover:bg-[#F2F0EC] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-[13px] font-mono font-medium">
                              {formatPrice(product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {!checkedOut && cart.length > 0 && (
              <div className="border-t border-[#E5E1D9] px-6 py-5 bg-white/80 dark:bg-[#131317] space-y-4 max-h-[58vh] overflow-y-auto">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs uppercase tracking-[0.14em] font-semibold">Delivery details</h3>
                    <span className="text-[10px] text-[#8F897F]">Required for order placement</span>
                  </div>
                  {IS_DEMO_MODE && <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 p-2">Demo mode is active: test checkouts are not saved to MongoDB. Set VITE_DEMO_MODE=false in the frontend .env to use connected checkout.</p>}
                  {!IS_DEMO_MODE && <p className="text-[11px] text-[#5C5954] bg-[#F2F0EC] p-2">Payment method: Cash on Delivery. Online payments are not enabled yet. Sign in with a verified email to see this order in My Account.</p>}
                  {!IS_DEMO_MODE && user && savedAddresses.length > 0 && <select aria-label="Use a saved address" defaultValue="" onChange={(e) => applySavedAddress(e.target.value)} className="w-full border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs"><option value="">Choose a saved address (optional)</option>{savedAddresses.map((address) => <option key={address._id} value={address._id}>{address.label}: {address.line1}, {address.city}</option>)}</select>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input aria-label="Customer name" placeholder="Full name *" autoComplete="name" value={customer.name} onChange={(e) => setCustomer((v) => ({ ...v, name: e.target.value }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs" />
                    <input aria-label="Email address" placeholder="Email *" type="email" autoComplete="email" value={customer.email} onChange={(e) => setCustomer((v) => ({ ...v, email: e.target.value }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs" />
                    <input aria-label="Phone number" placeholder="Phone number *" type="tel" autoComplete="tel" value={customer.phone} onChange={(e) => setCustomer((v) => ({ ...v, phone: e.target.value }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs sm:col-span-2" />
                    <input aria-label="Address line 1" placeholder="Address line 1 *" autoComplete="address-line1" value={customer.address.line1} onChange={(e) => setCustomer((v) => ({ ...v, address: { ...v.address, line1: e.target.value } }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs sm:col-span-2" />
                    <input aria-label="Address line 2" placeholder="Address line 2 (optional)" autoComplete="address-line2" value={customer.address.line2 || ''} onChange={(e) => setCustomer((v) => ({ ...v, address: { ...v.address, line2: e.target.value } }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs sm:col-span-2" />
                    <input aria-label="City" placeholder="City *" autoComplete="address-level2" value={customer.address.city} onChange={(e) => setCustomer((v) => ({ ...v, address: { ...v.address, city: e.target.value } }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs" />
                    <input aria-label="State" placeholder="State *" autoComplete="address-level1" value={customer.address.state} onChange={(e) => setCustomer((v) => ({ ...v, address: { ...v.address, state: e.target.value } }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs" />
                    <input aria-label="Postal code" placeholder="PIN code *" autoComplete="postal-code" value={customer.address.postalCode} onChange={(e) => setCustomer((v) => ({ ...v, address: { ...v.address, postalCode: e.target.value } }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs" />
                    <input aria-label="Country" placeholder="Country" autoComplete="country-name" value={customer.address.country || 'India'} onChange={(e) => setCustomer((v) => ({ ...v, address: { ...v.address, country: e.target.value } }))} className="min-w-0 border border-[#DCD7CE] bg-[#FAF9F6] px-3 py-2 text-xs" />
                  </div>
                </div>
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#8F897F] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promo}
                      onChange={(e) => setPromo(e.target.value)}
                      placeholder="Promo code (STYLEIQ15)"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-[#DCD7CE] bg-[#FAF9F6] rounded-sm focus:outline-none focus:border-[#0D0D0D]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-[#0D0D0D] text-[11px] uppercase tracking-[0.12em] hover:bg-[#0D0D0D] hover:text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#5C5954]">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatPrice(cartSubtotal)}</span>
                  </div>
                  {bundleDiscount > 0 && (
                    <div className="flex justify-between text-[#245C4B]">
                      <span>AI Outfit Bundle (10%)</span>
                      <span className="font-mono">-{formatPrice(bundleDiscount)}</span>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-[#1E3A8A]">
                      <span>Promo STYLEIQ15 (15%)</span>
                      <span className="font-mono">-{formatPrice(promoDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C5954]">
                    <span>Express Insured Shipping</span>
                    <span className="font-mono text-[#245C4B]">Complimentary</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[#0D0D0D] pt-2 border-t border-[#E5E1D9]">
                    <span>Total</span>
                    <span className="font-mono">{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] transition-colors rounded-sm cursor-pointer"
                >
                  Complete Order · {formatPrice(finalTotal)}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
