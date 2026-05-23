import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Order, OrderStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Truck, MapPin, CheckCircle, Package, ArrowRight, Phone, LogOut } from 'lucide-react';

const DeliveryDashboard: React.FC = () => {
  const { user, logout, lang = 'EN' } = useAuth();

  const labels = {
    EN: {
      expressHub: 'Express Hub',
      globalLogistics: 'Global Logistics System',
      operations: 'Operations',
      activeShipments: 'Active Shipments',
      completedJobs: 'Completed Jobs',
      verifiedCarrier: 'Verified Carrier',
      goOffDuty: 'Go Off Duty',
      assignedManifest: 'Assigned Manifest',
      verifyCargo: 'Verify cargo and initiate route pathing.',
      networkSpeed: 'Network Speed',
      latency: '42ms latency',
      accessingCloud: 'Accessing logistics cloud...',
      noAssignmentsYet: 'No Assignments Yet',
      noAssignmentsSub: 'Assignments will appear here once the logistics team distributes the queue.',
      task: 'TASK',
      retailerDest: 'Retailer Destination',
      dropLocation: 'Drop Location',
      totalWeight: 'Total Weight/Items',
      skus: 'SKUs',
      acquireCargo: 'Acquire Cargo',
      finalDropoff: 'Final Drop-off'
    },
    AM: {
      expressHub: 'ፈጣን ማዕከል',
      globalLogistics: 'አጠቃላይ የሎጅስቲክስ ስርዓት',
      operations: 'ክዋኔዎች',
      activeShipments: 'የሚጓጓዙ እቃዎች',
      completedJobs: 'የተጠናቀቁ ስራዎች',
      verifiedCarrier: 'የተረጋገጠ አጓጓዥ',
      goOffDuty: 'ከስራ ውጣ',
      assignedManifest: 'የተመደቡ ስራዎች',
      verifyCargo: 'እቃዎችን ያረጋግጡ እና ጉዞ ይጀምሩ።',
      networkSpeed: 'የኢንተርኔት ፍጥነት',
      latency: '፵፪ ሚሴ መዘግየት',
      accessingCloud: 'የሎጅስቲክስ ስርዓትን በማግኘት ላይ...',
      noAssignmentsYet: 'ምንም ስራ አልተመደበም',
      noAssignmentsSub: 'የሎጅስቲክስ ቡድኑ ስራ ሲመድብልዎ እዚህ ይታያሉ።',
      task: 'ስራ',
      retailerDest: 'የችርቻሮ መድረሻ',
      dropLocation: 'የማስረከቢያ ቦታ',
      totalWeight: 'አጠቃላይ ክብደት/ብዛት',
      skus: 'እቃዎች',
      acquireCargo: 'እቃውን ተረከብ',
      finalDropoff: 'ለመጨረሻ አድርስ'
    }
  };

  const l = labels[lang];
  const [tasks, setTasks] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      if (!user) return;
      try {
        // Fetch orders being handled by this agent OR available to them
        // In a real app, maybe they can claim available orders too.
        // For now, let's show orders specifically assigned to them OR ready for claim.
        const q = query(
          collection(db, 'orders'),
          where('status', 'in', [OrderStatus.PACKED, OrderStatus.DISPATCHED])
        );
        const snap = await getDocs(q);
        const data = snap.docs
          .map(d => ({ ...d.data(), orderId: d.id } as Order))
          .filter(o => o.deliveryAgentId === user.uid);

        setTasks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [user]);

  const updateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      if (!orderId.startsWith('ORD-')) {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { status: newStatus, updatedAt: new Date().toISOString() });
      }
      setTasks(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      console.error(err);
    }
  };

  const displayTasks = tasks;

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col md:flex-row">
      {/* Sidebar - Desktop Only for now or bottom nav for mobile */}
      <aside className="w-full md:w-80 bg-slate-950 p-8 flex flex-col border-r border-white/5">
        <div className="flex items-center gap-4 mb-16">
            <div className="w-12 h-12 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-indigo-900/40 rotate-6 border-b-4 border-indigo-800">
               <Truck className="w-6 h-6" />
            </div>
            <div>
               <h1 className="text-xl font-black tracking-tight uppercase">{l.expressHub}</h1>
               <p className="text-[10px] text-slate-500 font-bold tracking-widest leading-none">{l.globalLogistics}</p>
            </div>
        </div>

        <nav className="flex-grow space-y-4">
           <div className="space-y-1">
             <p className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-4">{l.operations}</p>
             <button className="w-full flex items-center gap-4 px-6 py-4 bg-white/5 rounded-2xl border border-white/10 text-indigo-400 font-bold">
               <Package className="w-5 h-5" />
               <span className="text-sm">{l.activeShipments}</span>
               <span className="ml-auto bg-indigo-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black">
                 {displayTasks.length}
               </span>
             </button>
             <button className="w-full flex items-center gap-4 px-6 py-4 text-slate-500 hover:text-white transition-colors">
               <CheckCircle className="w-5 h-5" />
               <span className="text-sm font-bold">{l.completedJobs}</span>
             </button>
           </div>
        </nav>

        <div className="mt-auto space-y-6">
           <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-xs font-black ring-2 ring-white/10 ring-offset-2 ring-offset-slate-950">
                 {user?.displayName?.charAt(0) || 'A'}
              </div>
              <div>
                 <p className="text-xs font-black text-white">{user?.displayName}</p>
                 <p className="text-[10px] font-bold text-slate-500 uppercase">{l.verifiedCarrier}</p>
              </div>
           </div>
           <button 
             onClick={logout}
             className="w-full p-4 text-red-500 hover:bg-red-500/10 rounded-2xl transition-all text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
           >
             <LogOut className="w-4 h-4" /> {l.goOffDuty}
           </button>
        </div>
      </aside>

      {/* Main Jobs Area */}
      <main className="flex-grow p-6 md:p-12 overflow-y-auto max-h-screen bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-900 to-slate-950">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
           <div>
              <h2 className="text-3xl font-black tracking-tight">{l.assignedManifest}</h2>
              <p className="text-slate-500 text-sm font-medium">{l.verifyCargo}</p>
           </div>
           <div className="flex gap-3">
              <div className="bg-slate-950 border border-white/5 px-6 py-3 rounded-2xl flex flex-col items-end">
                 <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">{l.networkSpeed}</span>
                 <span className="text-emerald-500 text-xs font-black">{l.latency}</span>
              </div>
           </div>
        </header>

        <section className="space-y-8">
          <AnimatePresence>
            {loading ? (
              <div className="py-20 text-center animate-pulse text-slate-600 font-bold uppercase tracking-widest">{l.accessingCloud}</div>
            ) : displayTasks.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-16 text-center border-4 border-dashed border-white/5 rounded-[3rem] flex flex-col items-center gap-6"
              >
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-slate-700">
                     <Package className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-300">{l.noAssignmentsYet}</h3>
                    <p className="text-slate-500 text-sm mt-1">{l.noAssignmentsSub}</p>
                  </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {displayTasks.map((order) => (
                  <motion.div 
                    key={order.orderId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-[2.5rem] p-8 text-slate-900 space-y-8 shadow-2xl relative overflow-hidden group"
                  >
                    {/* Decorative accent */}
                    <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full blur-3xl opacity-20 ${order.status === OrderStatus.PACKED ? 'bg-orange-500' : 'bg-indigo-500'}`} />

                    <div className="flex justify-between items-start relative">
                       <div className="space-y-4">
                          <div className="flex items-center gap-2">
                             <div className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${order.status === OrderStatus.PACKED ? 'bg-orange-600 text-white' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'}`}>
                               {order.status}
                             </div>
                             <span className="text-[10px] font-black bg-slate-100 text-slate-400 px-3 py-1.5 rounded-full uppercase tracking-tighter">{l.task} #{order.orderId.slice(-6)}</span>
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{l.retailerDest}</p>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none italic serif">
                               {order.orderId === 'ORD-999' ? 'Abyssinia Mini Market' : 
                                order.orderId === 'ORD-888' ? 'Merkato General Store' : 'Wholesale Partner'}
                            </h3>
                          </div>
                       </div>
                       <a 
                          href={`tel:0912121212`}
                          className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-xl shadow-slate-200"
                        >
                           <Phone className="w-5 h-5" />
                        </a>
                    </div>

                    <div className="grid grid-cols-2 gap-6 py-6 border-y border-slate-100">
                       <div className="space-y-1">
                          <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest">{l.dropLocation}</p>
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0" />
                            <p className="text-xs font-bold text-slate-700 leading-tight">{order.deliveryAddress}</p>
                          </div>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest">{l.totalWeight}</p>
                          <div className="flex items-start gap-2">
                            <Package className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            <p className="text-xs font-bold text-slate-700">{order.items?.length || 1} {l.skus}</p>
                          </div>
                       </div>
                    </div>

                    <div className="pt-2">
                       {order.status === OrderStatus.PACKED ? (
                         <button 
                           onClick={() => updateStatus(order.orderId, OrderStatus.DISPATCHED)}
                           className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 hover:translate-x-1 transition-all shadow-xl shadow-slate-200 group-hover:bg-indigo-600 group-hover:translate-y-[-4px]"
                         >
                           {l.acquireCargo} <ArrowRight className="w-4 h-4" />
                         </button>
                       ) : (
                         <button 
                           onClick={() => updateStatus(order.orderId, OrderStatus.DELIVERED)}
                           className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100"
                         >
                           {l.finalDropoff} <CheckCircle className="w-5 h-5" />
                         </button>
                       )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
};

export default DeliveryDashboard;
