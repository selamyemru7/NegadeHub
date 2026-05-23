import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { Order } from '../../types';
import { motion } from 'motion/react';
import { ArrowLeft, Package, ChevronRight, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const Orders: React.FC = () => {
  const { user, profile, lang = 'EN' } = useAuth();
  
  const labels: Record<string, Record<string, string>> = {
    EN: {
      history: 'Wholesale History',
      fetching: 'Fetching orders...',
      noOrders: 'No orders placed yet.',
      startShopping: 'Start Shopping',
      product: 'Product',
      products: 'Products',
      orderedOn: 'Ordered on',
      recently: 'Recently',
      idString: 'ID:'
    },
    AM: {
      history: 'የጅምላ ታሪክ',
      fetching: 'ትዕዛዞችን በማምጣት ላይ...',
      noOrders: 'እስካሁን ምንም ትዕዛዝ አልተሰጠም።',
      startShopping: 'ግብይት ይጀምሩ',
      product: 'ምርት',
      products: 'ምርቶች',
      orderedOn: 'የታዘዘበት ቀን',
      recently: 'በቅርቡ',
      idString: 'መለያ፡'
    }
  };
  
  const l = labels[lang] || labels.EN;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const resolveOrderDate = (value: unknown): Date | null => {
    if (!value) return null;
    if (typeof value === 'object' && value !== null && 'seconds' in (value as Record<string, unknown>)) {
      const seconds = (value as { seconds: number }).seconds;
      return new Date(seconds * 1000);
    }
    if (value instanceof Date) return value;
    const date = new Date(value as string);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  useEffect(() => {
    if (!user || !profile) return;
    const fetchOrders = async () => {
      try {
        let q;
        if (profile.role === 'RETAILER') {
          q = query(collection(db, 'orders'), where('retailerId', '==', user.uid));
        } else if (profile.role === 'SUPPLIER') {
          q = query(collection(db, 'orders'), where('supplierId', '==', user.uid));
        } else {
          // Admin or others see all? Or restrict based on logic.
          q = query(collection(db, 'orders'), limit(50));
        }

        const snap = await getDocs(q);
        const ordersData = snap.docs.map(d => ({ ...d.data() as any, orderId: d.id } as Order));
        
        // Sort in memory to avoid needing a composite index
        ordersData.sort((a, b) => {
          const getTime = (date: any) => {
            if (!date) return 0;
            if (typeof date === 'object' && 'seconds' in date) return date.seconds * 1000;
            return new Date(date).getTime();
          };
          return getTime(b.createdAt) - getTime(a.createdAt);
        });
        setOrders(ordersData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user, profile]);

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-12">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur px-6 py-4 flex items-center gap-4 border-b border-[var(--border)]">
        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold">{l.history}</h1>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <div className="space-y-4">
          {loading ? (
            <p className="text-center p-12 text-[var(--muted)] animate-pulse">{l.fetching}</p>
          ) : orders.length === 0 ? (
            <div className="text-center p-12 bg-white rounded-3xl border border-dashed border-[var(--border)] space-y-4">
               <Package className="w-12 h-12 text-[var(--muted)] mx-auto opacity-20" />
               <p className="text-[var(--muted)]">{l.noOrders}</p>
              <Link to={profile?.role === 'RETAILER' ? '/retailer' : '/'} className="text-[var(--accent)] font-bold hover:underline">{l.startShopping}</Link>
            </div>
          ) : (
            orders.map((order, idx) => (
              <motion.div
                key={order.orderId}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link 
                  to={`/orders/${order.orderId}`}
                  className="block bg-white p-6 rounded-3xl border border-[var(--border)] hover:border-[var(--ink)] transition-all group"
                >
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-[var(--muted)] group-hover:bg-[var(--ink)] group-hover:text-white transition-colors">
                        <Package className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                           <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 px-2 py-0.5 rounded">{l.idString} {order.orderId.slice(0, 8)}</span>
                           <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">{order.status}</span>
                        </div>
                        <h4 className="font-bold">{order.items.length} {order.items.length > 1 ? l.products : l.product} • {order.totalAmount.toLocaleString()} ETB</h4>
                        <div className="flex items-center gap-1 text-[10px] text-[var(--muted)]">
                           <Calendar className="w-3 h-3" />
                           <span>{l.orderedOn} {resolveOrderDate(order.createdAt) ? format(resolveOrderDate(order.createdAt) as Date, 'MMM dd, yyyy') : l.recently}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-[var(--muted)] group-hover:text-[var(--ink)] transition-colors" />
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Orders;
