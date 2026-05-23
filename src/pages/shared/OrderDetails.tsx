import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Order, OrderStatus, UserProfile } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import { ArrowLeft, Package, Truck, CheckCircle2, MapPin, Clock, ShieldCheck, Star, Phone } from 'lucide-react';

const OrderDetails: React.FC = () => {
    const { lang = 'EN' } = useAuth();
  
  const labels: Record<string, Record<string, string>> = {
    EN: {
      tracking: 'Tracking order...',
      notFound: 'Order not found',
      placed: 'Order Placed',
      confirmed: 'Confirmed',
      packed: 'Packed',
      outForDelivery: 'Out for Delivery',
      delivered: 'Delivered',
      waitingConfirm: 'Waiting for wholesaler to confirm',
      stockVerified: 'Stock verified by supplier',
      beingPrepared: 'Being prepared for pickup',
      agentOnWay: 'Our agent is on the way',
      packageReceived: 'Package received by retail store',
      trackOrder: 'Track Order',
      idStr: 'ID:',
      liveUpdating: 'LIVE UPDATING',
      deliveryInProgress: 'Delivery in progress',
      agent: 'Agent:',
      mins: 'MINS',
      estArrival: 'EST. ARRIVAL',
      agentNear: 'Agent is currently near',
      orderRecap: 'Order Recap',
      totalBill: 'Total Bill',
      deliveryAddress: 'Delivery Address',
      rateSupplier: 'Rate this Wholesale Supplier',
      feedbackHelps: 'Your feedback helps the Addis Ababa community.',
      submitReview: 'Submit Review'
    },
    AM: {
      tracking: 'ትዕዛዙን በመከታተል ላይ...',
      notFound: 'ትዕዛዙ አልተገኘም',
      placed: 'ትዕዛዝ ገብቷል',
      confirmed: 'ተረጋግጧል',
      packed: 'ታሽጓል',
      outForDelivery: 'በመንገድ ላይ',
      delivered: 'ደርሷል',
      waitingConfirm: 'የጅምላ አከፋፋዩን ማረጋገጫ በመጠባበቅ ላይ',
      stockVerified: 'ክምችቱ በአቅራቢው ተረጋግጧል',
      beingPrepared: 'ለማንሳት በመዘጋጀት ላይ',
      agentOnWay: 'ወኪላችን በመንገድ ላይ ነው',
      packageReceived: 'እቃው በችርቻሮ ሱቅ ተቀብሏል',
      trackOrder: 'ትዕዛዝ ተከታተል',
      idStr: 'መለያ፡',
      liveUpdating: 'ቀጥታ መረጃ ይሻሻላል',
      deliveryInProgress: 'አቅርቦት በሂደት ላይ ነው',
      agent: 'ወኪል፡',
      mins: 'ደቂቃዎች',
      estArrival: 'የሚደርስበት ጊዜ',
      agentNear: 'ወኪሉ አሁን እዚህ አካባቢ ነው',
      orderRecap: 'የትዕዛዝ ማጠቃለያ',
      totalBill: 'አጠቃላይ ሂሳብ',
      deliveryAddress: 'የአቅርቦት አድራሻ',
      rateSupplier: 'ይህን የጅምላ አቅራቢ ደረጃ ይስጡ',
      feedbackHelps: 'አስተያየትዎ የአዲስ አበባን ማህበረሰብ ይረዳል።',
      submitReview: 'ግምገማ አስገባ'
    }
  };
  
  const l = labels[lang] || labels.EN;

const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [agent, setAgent] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, 'orders', id), async (snap) => {
      if (snap.exists()) {
        const orderData = { ...snap.data(), orderId: snap.id } as Order;
        setOrder(orderData);
        
        if (orderData.deliveryAgentId) {
          try {
            const agentSnap = await getDoc(doc(db, 'users', orderData.deliveryAgentId));
            if (agentSnap.exists()) {
              setAgent(agentSnap.data() as UserProfile);
            } else {
              setAgent(null);
            }
          } catch (error) {
            // Access may be restricted by security rules for non-admin users.
            setAgent(null);
          }
        }
      }
      setLoading(false);
    });
    return unsub;
  }, [id]);

  if (loading) return <div className="p-8 text-center text-xs font-mono uppercase tracking-widest">{l.tracking}</div>;
  if (!order) return <div className="p-8 text-center uppercase tracking-widest font-mono">{l.notFound}</div>;

  const steps = [
    { id: OrderStatus.PLACED, label: l.placed, icon: Clock, desc: l.waitingConfirm },
    { id: OrderStatus.CONFIRMED, label: l.confirmed, icon: ShieldCheck, desc: l.stockVerified },
    { id: OrderStatus.PACKED, label: l.packed, icon: Package, desc: l.beingPrepared },
    { id: OrderStatus.DISPATCHED, label: l.outForDelivery, icon: Truck, desc: l.agentOnWay },
    { id: OrderStatus.DELIVERED, label: l.delivered, icon: CheckCircle2, desc: l.packageReceived },
  ];

  const currentStepIdx = Math.max(steps.findIndex(s => s.id === order.status), 0);

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-12">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur px-6 py-4 flex items-center gap-4 border-b border-[var(--border)]">
        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="font-bold flex-grow">{l.trackOrder}</h1>
          <p className="text-[10px] text-[var(--muted)] font-mono uppercase tracking-widest">{l.idStr} {order.orderId.slice(0, 8)}</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Status Tracker */}
        <section className="bg-white p-8 rounded-3xl border border-[var(--border)] shadow-sm space-y-12">
          <div className="flex flex-col gap-8 relative">
             {/* Vertical Line */}
             <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-gray-100" />
             <div 
               className="absolute left-[27px] top-4 w-0.5 bg-[var(--accent)] transition-all duration-1000" 
               style={{ height: `${(currentStepIdx / (steps.length - 1)) * 100}%` }}
             />

             {steps.map((step, idx) => {
               const isActive = idx <= currentStepIdx;
               const isCurrent = idx === currentStepIdx;
               return (
                 <div key={step.id} className={`flex items-start gap-6 relative z-10 ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-white shadow-md transition-all ${isActive ? 'bg-[var(--ink)] text-white scale-110 ring-4 ring-rose-50' : 'bg-gray-100 text-gray-400'}`}>
                       <step.icon className="w-6 h-6" />
                    </div>
                    <div className="pt-2">
                       <h4 className={`text-lg font-bold ${isCurrent ? 'text-[var(--ink)]' : 'text-[var(--muted)]'}`}>{step.label}</h4>
                       <p className="text-xs text-[var(--muted)]">{step.desc}</p>
                       {isCurrent && (
                         <motion.div 
                           initial={{ opacity: 0, x: -10 }}
                           animate={{ opacity: 1, x: 0 }}
                           className="mt-2 text-[10px] bg-green-50 text-green-600 px-2 py-1 rounded font-bold inline-block"
                         >
                           LIVE UPDATING
                         </motion.div>
                       )}
                    </div>
                 </div>
               );
             })}
          </div>
        </section>

        {/* GPS Simulation Card */}
        {order.status === OrderStatus.DISPATCHED && (
          <motion.section 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-3xl border border-blue-100 shadow-xl shadow-blue-50 relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-blue-50/30 opacity-50 pointer-events-none" />
             <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg animate-pulse">
                         <Truck className="w-6 h-6" />
                      </div>
                      <div>
                         <h4 className="font-bold">{l.deliveryInProgress}</h4>
                         <p className="text-xs text-[var(--muted)]">{l.agent} {agent?.displayName || 'Samuel Bekele'}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      {agent?.phoneNumber && (
                        <a 
                          href={`tel:${agent.phoneNumber}`}
                          className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-200"
                        >
                          <Phone className="w-5 h-5" />
                        </a>
                      )}
                      <div className="text-right">
                         <p className="text-2xl font-black text-blue-600 italic">8 {l.mins}</p>
                         <p className="text-[10px] text-[var(--muted)] uppercase tracking-widest">{l.estArrival}</p>
                      </div>
                   </div>
                </div>
                
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: '0%' }}
                     animate={{ width: '75%' }}
                     transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                     className="h-full bg-blue-600 shadow-lg shadow-blue-200"
                   />
                </div>
                
                <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 p-2 rounded-xl border border-blue-100">
                   <MapPin className="w-3 h-3" />
                   <span>{l.agentNear} <strong>Bole Medhanialem</strong></span>
                </div>
             </div>
          </motion.section>
        )}

        {/* Order Info */}
        <section className="bg-white p-8 rounded-3xl border border-[var(--border)] shadow-sm space-y-6">
           <h3 className="font-bold border-b border-dashed border-[var(--border)] pb-4 uppercase tracking-widest text-xs">{l.orderRecap}</h3>
           <div className="space-y-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                   <span className="text-[var(--muted)]">{item.quantity} x {item.name} ({item.unit})</span>
                   <span className="font-bold">{item.price.toLocaleString()} ETB</span>
                </div>
              ))}
              <div className="pt-4 border-t border-[var(--border)] flex justify-between items-baseline">
                 <span className="font-bold">{l.totalBill}</span>
                 <span className="text-2xl font-black">{order.totalAmount.toLocaleString()} ETB</span>
              </div>
           </div>
           <div className="bg-gray-50 p-4 rounded-2xl space-y-2">
              <p className="text-xs font-bold text-[var(--muted)] uppercase">{l.deliveryAddress}</p>
              <p className="text-sm font-medium">{order.deliveryAddress}</p>
           </div>

           {order.status === OrderStatus.DELIVERED && (
             <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="p-6 bg-yellow-50 rounded-2xl border border-yellow-100 space-y-4"
             >
                <div className="text-center space-y-1">
                   <h4 className="font-bold">{l.rateSupplier}</h4>
                   <p className="text-xs text-[var(--muted)]">{l.feedbackHelps}</p>
                </div>
                <div className="flex justify-center gap-3">
                   {[1, 2, 3, 4, 5].map(s => (
                     <button key={s} className="p-1 hover:scale-125 transition-transform">
                        <Star className="w-8 h-8 text-yellow-400" />
                     </button>
                   ))}
                </div>
                <button className="btn-primary w-full py-3 text-sm">{l.submitReview}</button>
             </motion.div>
           )}
        </section>
      </main>
    </div>
  );
};

export default OrderDetails;
