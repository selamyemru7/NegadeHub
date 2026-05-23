import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, ShoppingBag, ArrowLeft, Plus, Minus, CreditCard, Wallet, Banknote, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { OrderStatus } from '../../types';
import { useNotification } from '../../context/NotificationContext';

const Cart: React.FC = () => {
  const { items, total, removeItem, updateQuantity, clearCart } = useCart();
  const { profile, user, lang } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'TELEBIRR' | 'CBEBIRR'>('COD');
  const [checkoutSuccess, setCheckoutSuccess] = useState<{ orderIds: string[] } | null>(null);
  const navigate = useNavigate();
  const { showToast } = useNotification();

  const labels = {
    EN: {
      emptyCart: 'Your wholesale cart is empty',
      emptySub: "Start browsing products from Ethiopia's top wholesalers.",
      explore: 'Explore Products',
      cartTitle: 'Wholesale Cart',
      etb: 'ETB',
      orderSummary: 'Order Summary',
      subtotal: 'Subtotal',
      platformFee: 'Platform Fee (1%)',
      delivery: 'Delivery',
      free: 'FREE',
      totalTitle: 'Total',
      paymentMode: 'Payment Mode',
      cashOnDelivery: 'Cash on Delivery',
      telebirr: 'Telebirr',
      cbebirr: 'CBE Birr',
      placeOrder: 'Place Wholesale Order',
      processing: 'Processing...',
      tos: 'By placing this order, you agree to NegadeHub B2B Terms of Service.',
      addressRequired: 'Please update your delivery address before checkout.',
      orderPlaced: 'Order placed successfully.',
      checkoutBlocked: 'Checkout is already in progress.',
      successTitle: 'Order Placed Successfully',
      successBodySingle: 'Your wholesale order has been submitted and is now awaiting supplier confirmation.',
      successBodyMulti: 'Your wholesale orders were submitted to multiple suppliers and are now awaiting confirmation.',
      trackOrder: 'Track Order',
      viewOrders: 'View Orders',
      continueShopping: 'Continue Shopping'
    },
    AM: {
      emptyCart: 'የጅምላ ቅርጫትዎ ባዶ ነው',
      emptySub: 'ከኢትዮጵያ ታላላቅ አቅራቢዎች ምርቶችን መፈለግ ይጀምሩ።',
      explore: 'ምርቶችን ያስሱ',
      cartTitle: 'የጅምላ ቅርጫት',
      etb: 'ብር',
      orderSummary: 'የትዕዛዝ ማጠቃለያ',
      subtotal: 'ንዑስ ድምር',
      platformFee: 'የመድረክ ክፍያ (፩%)',
      delivery: 'አቅርቦት',
      free: 'ነፃ',
      totalTitle: 'አጠቃላይ ድምር',
      paymentMode: 'የመክፈያ ዘዴ',
      cashOnDelivery: 'በእጅ የሚሰጥ ክፍያ',
      telebirr: 'ቴሌ ብር',
      cbebirr: 'ሲቢኢ ብር',
      placeOrder: 'ትዕዛዝ አረጋግጥ',
      processing: 'በሂደት ላይ...',
      tos: 'ትዕዛዙን በማረጋገጥ የነጋዴ ሀብን የአገልግሎት ውል ይቀበላሉ።',
      addressRequired: 'እባክዎ ከመክፈልዎ በፊት የመላኪያ አድራሻዎን ያዘምኑ።',
      orderPlaced: 'ትዕዛዝ በተሳካ ሁኔታ ተልኳል።',
      checkoutBlocked: 'ክፍያው በሂደት ላይ ነው።',
      successTitle: 'ትዕዛዙ በተሳካ ሁኔታ ተልኳል',
      successBodySingle: 'የጅምላ ትዕዛዝዎ ተልኳል እና አሁን የአቅራቢ ማረጋገጫን በመጠባበቅ ላይ ነው።',
      successBodyMulti: 'የጅምላ ትዕዛዞችዎ ለብዙ አቅራቢዎች ተልከዋል እና አሁን ማረጋገጫ በመጠባበቅ ላይ ናቸው።',
      trackOrder: 'ትዕዛዝ ተከታተል',
      viewOrders: 'ትዕዛዞችን እይ',
      continueShopping: 'ግብይት ቀጥል'
    }
  };

  const l = labels[lang];

  const handleCheckout = async () => {
    if (items.length === 0 || !user || !profile) return;
    if (isCheckingOut) {
      showToast(l.checkoutBlocked, 'info');
      return;
    }
    if (!profile.address?.trim()) {
      showToast(l.addressRequired, 'error');
      navigate('/register');
      return;
    }
    setIsCheckingOut(true);
    
    try {
      // Group items by supplier for multi-supplier orders
      const groupedItems = items.reduce((acc, item) => {
        const sId = item.supplierId || 'unknown';
        if (!acc[sId]) acc[sId] = [];
        acc[sId].push(item);
        return acc;
      }, {} as Record<string, typeof items>);

      const supplierIds = Object.keys(groupedItems);
      const orderPromises = supplierIds.map(async (sId) => {
        const supplierItems = groupedItems[sId];
        const supplierTotal = supplierItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        
        const docRef = doc(collection(db, 'orders'));
        const orderData = {
          orderId: docRef.id,
          retailerId: user.uid,
          retailerName: profile.shopName || profile.displayName,
          supplierId: sId,
          items: supplierItems,
          totalAmount: supplierTotal,
          commission: supplierTotal * 0.01, // 1% platform fee as seen in UI
          status: OrderStatus.PLACED,
          paymentMethod,
          deliveryAddress: profile.address || 'Standard Sub-city delivery',
          deliveryTime: '24-48 Hours',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        await setDoc(docRef, orderData);
        return docRef;
      });

      const results = await Promise.all(orderPromises);
      
      clearCart();
      showToast(l.orderPlaced, 'success');
      setCheckoutSuccess({ orderIds: results.map(r => r.id) });
    } catch (err) {
      console.error(err);
      alert('Checkout failed. Please check your connection and try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0 && !checkoutSuccess) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col items-center justify-center p-6 space-y-6">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-inner">
           <ShoppingBag className="w-10 h-10 text-[var(--muted)] opacity-30" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">{l.emptyCart}</h2>
          <p className="text-[var(--muted)] max-w-xs">{l.emptySub}</p>
        </div>
        <Link to="/retailer" className="btn-primary">
          {l.explore}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-24">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur px-6 py-4 flex items-center gap-4 border-b border-[var(--border)]">
        <Link to="/retailer" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold">{l.cartTitle}</h1>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:grid md:grid-cols-3 md:gap-12">
        <div className="md:col-span-2 space-y-6">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div 
                key={item.productId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white p-6 rounded-3xl border border-[var(--border)] shadow-sm flex items-center gap-6"
              >
                <div className="w-20 h-20 bg-gray-100 rounded-2xl flex-shrink-0 overflow-hidden">
                  <img 
                    src={item.image || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=200&h=200&fit=crop'} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-grow space-y-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold">{item.name}</h4>
                    <button onClick={() => removeItem(item.productId)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[var(--accent)]">{item.price.toLocaleString()} {l.etb}</p>
                    <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-xl border border-[var(--border)]">
                       <button 
                         onClick={() => updateQuantity(item.productId, Math.max(item.moq || 1, item.quantity - 1))}
                         className="p-1 bg-white rounded-lg shadow-sm border border-[var(--border)]"
                       >
                         <Minus className="w-3 h-3" />
                       </button>
                       <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                       <button 
                         onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                         disabled={Boolean(item.stock && item.quantity >= item.stock)}
                         className="p-1 bg-white rounded-lg shadow-sm border border-[var(--border)] disabled:opacity-50 disabled:cursor-not-allowed"
                       >
                         <Plus className="w-3 h-3" />
                       </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-8 md:mt-0 space-y-8">
           <div className="glass-card p-8 space-y-6 border border-[var(--border)]">
              <h3 className="text-xl font-bold font-mono uppercase tracking-widest border-b border-dashed border-[var(--border)] pb-4">{l.orderSummary}</h3>
              
              <div className="space-y-4">
                 <div className="flex justify-between text-sm">
                    <span className="text-[var(--muted)]">{l.subtotal}</span>
                    <span className="font-medium">{total.toLocaleString()} {l.etb}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                    <span className="text-[var(--muted)]">{l.platformFee}</span>
                    <span className="font-medium">{(total * 0.01).toLocaleString()} {l.etb}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                    <span className="text-[var(--muted)]">{l.delivery}</span>
                    <span className="font-bold text-green-600">{l.free}</span>
                 </div>
                 <div className="pt-4 border-t border-[var(--border)] flex justify-between">
                    <span className="font-bold uppercase tracking-wider">{l.totalTitle}</span>
                    <span className="text-2xl font-black text-[var(--ink)]">{(total * 1.01).toLocaleString()} {l.etb}</span>
                 </div>
              </div>

              <div className="space-y-4">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">{l.paymentMode}</h4>
                 <div className="flex flex-col gap-2">
                    {[
                      { id: 'COD', label: l.cashOnDelivery, icon: Banknote },
                      { id: 'TELEBIRR', label: l.telebirr, icon: Wallet },
                      { id: 'CBEBIRR', label: l.cbebirr, icon: CreditCard },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                          paymentMethod === m.id ? 'border-[var(--ink)] bg-gray-50 ring-1 ring-[var(--ink)]' : 'border-[var(--border)] hover:bg-gray-50'
                        }`}
                      >
                         <div className="flex items-center gap-3">
                            <m.icon className="w-5 h-5" />
                            <span className="text-sm font-medium">{m.label}</span>
                         </div>
                         {paymentMethod === m.id && <div className="w-2 h-2 bg-[var(--ink)] rounded-full animate-pulse" />}
                      </button>
                    ))}
                 </div>
              </div>

              <button 
                disabled={isCheckingOut}
                onClick={handleCheckout}
                className="btn-primary w-full py-4 text-center shadow-lg hover:shadow-xl transition-shadow"
              >
                {isCheckingOut ? l.processing : l.placeOrder}
              </button>
              
              <p className="text-[10px] text-center text-[var(--muted)] italic">
                {l.tos}
              </p>
           </div>
        </div>
      </main>

      <AnimatePresence>
        {checkoutSuccess && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white rounded-[2rem] p-8 shadow-2xl border border-[var(--border)] space-y-6 text-center"
            >
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight">{l.successTitle}</h3>
                <p className="text-sm text-[var(--muted)]">
                  {checkoutSuccess.orderIds.length > 1 ? l.successBodyMulti : l.successBodySingle}
                </p>
              </div>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    const target = checkoutSuccess.orderIds.length > 1
                      ? '/orders'
                      : `/orders/${checkoutSuccess.orderIds[0]}`;
                    setCheckoutSuccess(null);
                    navigate(target);
                  }}
                  className="btn-primary w-full py-3"
                >
                  {checkoutSuccess.orderIds.length > 1 ? l.viewOrders : l.trackOrder}
                </button>
                <button
                  onClick={() => {
                    setCheckoutSuccess(null);
                    navigate('/retailer');
                  }}
                  className="btn-secondary w-full py-3"
                >
                  {l.continueShopping}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Cart;
