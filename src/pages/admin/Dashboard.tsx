import React, { useEffect, useState } from 'react';
import { collection, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { UserProfile, UserRole, Order, OrderStatus, SupplierVerificationStatus } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  ShieldCheck, 
  ShieldAlert, 
  TrendingUp, 
  Search, 
  CheckCircle, 
  X,
  LogOut,
  Truck,
  Package,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import logo from '../../../asset/logo.png';

const AdminDashboard: React.FC = () => {
  const { logout, user, lang = 'EN' } = useAuth();
  
  const labels: Record<string, Record<string, string>> = {
    EN: {
      ecosystem: 'Ecosystem',
      logistics: 'Logistics',
      financials: 'Financials',
      marketplace: 'Marketplace',
      exitPanel: 'Exit Panel',
      systemAdmin: 'System Administration & Monitoring',
      platformSync: 'Platform Sync',
      liveConnection: 'Live Connection',
      activeRetailers: 'Active Retailers',
      verifiedSuppliers: 'Verified Suppliers',
      suspendedUsers: 'Suspended Users',
      adminBalance: 'Admin Balance',
      ecosystemDirectory: 'Ecosystem Directory',
      searchAccounts: 'Search accounts...',
      identity: 'Identity',
      businessRole: 'Business Role',
      licenseDoc: 'License/Doc',
      status: 'Status',
      actions: 'Actions',
      syncingDb: 'Syncing database...',
      noMembers: 'No matching members found.',
      viewCredentials: 'View Credentials',
      noLicense: 'No License',
      standardAccount: 'Standard Account',
      suspended: 'Suspended',
      reviewing: 'Reviewing',
      active: 'Active',
      deliveryQueue: 'Delivery Assignment Queue',
      assignedTo: 'Assigned to:',
      assignAgent: 'Assign Agent',
      noOrdersLogistics: 'No orders waiting for logistics assignment.',
      selectDeliveryAgent: 'Select Delivery Agent',
      noVerifiedAgents: 'No verified delivery agents found.',
      onboardAgents: 'Onboard agents in the ecosystem tab.',
      verifySupplier: 'Verify Supplier',
      rejectSupplier: 'Reject Supplier',
      pendingReview: 'Pending Review',
      verificationRejected: 'Verification Rejected',
      approved: 'Approved',
      rejectReviewTitle: 'Reject Supplier Verification',
      rejectReviewHint: 'Add a reason. Supplier can update profile and re-submit.',
      rejectionReason: 'Rejection Reason',
      submitRejection: 'Submit Rejection',
      cancel: 'Cancel',
      suspendUser: 'Suspend User',
      platformFinancials: 'Platform Financials',
      detailedCommission: 'Detailed commission tracking and payout management coming soon.',
      requestDataExport: 'Request Data Export',
      globalMarketplace: 'Global Marketplace',
      globalProduct: 'Global product moderation and wholesale category structuring coming soon.',
      auditSkus: 'Audit Active SKU\'s'
    },
    AM: {
      ecosystem: 'ምህዳር',
      logistics: 'ሎጅስቲክስ',
      financials: 'የፋይናንስ',
      marketplace: 'ገበያ',
      exitPanel: 'መውጫ',
      systemAdmin: 'የስርዓት አስተዳደር እና ቁጥጥር',
      platformSync: 'የስርዓት ማመሳሰል',
      liveConnection: 'አሁን እየሰራ ነው',
      activeRetailers: 'ንቁ ቸርቻሪዎች',
      verifiedSuppliers: 'የተረጋገጡ አቅራቢዎች',
      suspendedUsers: 'የታገዱ ተጠቃሚዎች',
      adminBalance: 'የአስተዳዳሪ ቀሪ ሂሳብ',
      ecosystemDirectory: 'የአባላት ማውጫ',
      searchAccounts: 'አካውንቶችን ይፈልጉ...',
      identity: 'ማንነት',
      businessRole: 'የንግድ ሚና',
      licenseDoc: 'ፈቃድ/ሰነድ',
      status: 'ሁኔታ',
      actions: 'እርምጃዎች',
      syncingDb: 'መረጃ በማመሳሰል ላይ...',
      noMembers: 'ምንም ተዛማጅ አባላት አልተገኙም።',
      viewCredentials: 'ማረጋገጫ አሳይ',
      noLicense: 'ምንም ፈቃድ የለም',
      standardAccount: 'መደበኛ አካውንት',
      suspended: 'ታግዷል',
      reviewing: 'እየታየ ነው',
      active: 'ንቁ',
      deliveryQueue: 'የአቅርቦት ምደባ ተራ',
      assignedTo: 'የተመደበው ለ፡',
      assignAgent: 'ወኪል መድብ',
      noOrdersLogistics: 'ለሎጅስቲክስ ምደባ የሚጠብቅ ትዕዛዝ የለም።',
      selectDeliveryAgent: 'አድራሽ ወኪል ይምረጡ',
      noVerifiedAgents: 'ምንም የተረጋገጠ አድራሽ ወኪል አልተገኘም።',
      onboardAgents: 'ስርዓቱ ውስጥ ወኪሎችን ይመዝግቡ',
      verifySupplier: 'አቅራቢን አረጋግጥ',
      rejectSupplier: 'አቅራቢን ውድቅ አድርግ',
      pendingReview: 'እየታየ ነው',
      verificationRejected: 'ውድቅ ተደርጓል',
      approved: 'ጸድቋል',
      rejectReviewTitle: 'የአቅራቢ ማረጋገጫ ውድቅ',
      rejectReviewHint: 'ምክንያት ያስገቡ። አቅራቢው መረጃውን አሻሽሎ ዳግም ማመልከት ይችላል።',
      rejectionReason: 'የውድቅ ምክንያት',
      submitRejection: 'ውድቅ አረጋግጥ',
      cancel: 'ሰርዝ',
      suspendUser: 'ተጠቃሚን አግድ',
      platformFinancials: 'የስርዓት ፋይናንስ',
      detailedCommission: 'የኮሚሽን ክትትል እና ክፍያ ቁጥጥር በሂደት ላይ ነው።',
      requestDataExport: 'የመረጃ ሰነድ ጠይቅ',
      globalMarketplace: 'ዓለም አቀፍ የገበያ ማውጫ',
      globalProduct: 'የምርት ቁጥጥር እና የጅምላ ምድብ አስተዳደር በቅርቡ ይመጣል።',
      auditSkus: 'የነቁ ምርቶችን ኦዲት አድርግ'
    }
  };
  
  const l = labels[lang] || labels.EN;
    const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'users' | 'logistics' | 'products' | 'analytics'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [assigningOrder, setAssigningOrder] = useState<Order | null>(null);
  const [actionLoadingUid, setActionLoadingUid] = useState<string | null>(null);
  const [rejectingSupplier, setRejectingSupplier] = useState<UserProfile | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        setUsers(usersSnap.docs.map(d => d.data() as UserProfile));
        
        const ordersSnap = await getDocs(collection(db, 'orders'));
        setOrders(ordersSnap.docs.map(d => ({ ...d.data(), orderId: d.id } as Order)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const assignAgent = async (orderId: string, agent: UserProfile) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { 
        deliveryAgentId: agent.uid,
        status: OrderStatus.PACKED,
        updatedAt: new Date().toISOString()
      });
      setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, deliveryAgentId: agent.uid, status: OrderStatus.PACKED } : o));
      await addDoc(collection(db, 'audit_logs'), {
        action: 'ASSIGN_DELIVERY_AGENT',
        targetCollection: 'orders',
        targetId: orderId,
        actorUid: user?.uid || '',
        timestamp: new Date().toISOString(),
        details: {
          assignedAgentId: agent.uid,
          assignedAgentName: agent.displayName,
        },
      });
      setAssigningOrder(null);
    } catch (err) {
      console.error(err);
    }
  };

  const getSupplierStatus = (supplier: UserProfile): SupplierVerificationStatus => {
    if (supplier.verificationStatus) return supplier.verificationStatus;
    return supplier.isVerified ? SupplierVerificationStatus.APPROVED : SupplierVerificationStatus.PENDING;
  };

  const verifyUser = async (uid: string) => {
    if (!window.confirm('Approve this supplier? They will be able to list products.')) return;
    setActionLoadingUid(uid);
    try {
      const userRef = doc(db, 'users', uid);
      const nowIso = new Date().toISOString();
      await updateDoc(userRef, {
        isVerified: true,
        verificationStatus: SupplierVerificationStatus.APPROVED,
        verificationNote: 'Supplier verified and approved by admin.',
        verificationReviewedAt: nowIso,
        verificationReviewedBy: user?.uid || 'admin',
      });
      await addDoc(collection(db, 'audit_logs'), {
        action: 'VERIFY_SUPPLIER',
        targetCollection: 'users',
        targetId: uid,
        actorUid: user?.uid || '',
        timestamp: nowIso,
        details: {
          verificationStatus: SupplierVerificationStatus.APPROVED,
        },
      });
      setUsers(prev => prev.map(u => u.uid === uid ? {
        ...u,
        isVerified: true,
        verificationStatus: SupplierVerificationStatus.APPROVED,
        verificationNote: 'Supplier verified and approved by admin.',
        verificationReviewedAt: nowIso,
        verificationReviewedBy: user?.uid || 'admin',
      } : u));
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoadingUid(null);
    }
  };

  const submitSupplierRejection = async () => {
    if (!rejectingSupplier) return;
    const reason = rejectionReason.trim();
    if (!reason) return;
    setActionLoadingUid(rejectingSupplier.uid);
    try {
      const userRef = doc(db, 'users', rejectingSupplier.uid);
      const nowIso = new Date().toISOString();
      await updateDoc(userRef, {
        isVerified: false,
        verificationStatus: SupplierVerificationStatus.REJECTED,
        verificationNote: reason,
        verificationReviewedAt: nowIso,
        verificationReviewedBy: user?.uid || 'admin',
      });
      await addDoc(collection(db, 'audit_logs'), {
        action: 'REJECT_SUPPLIER',
        targetCollection: 'users',
        targetId: rejectingSupplier.uid,
        actorUid: user?.uid || '',
        timestamp: nowIso,
        details: {
          verificationStatus: SupplierVerificationStatus.REJECTED,
          reason,
        },
      });
      setUsers(prev => prev.map(u => u.uid === rejectingSupplier.uid ? {
        ...u,
        isVerified: false,
        verificationStatus: SupplierVerificationStatus.REJECTED,
        verificationNote: reason,
        verificationReviewedAt: nowIso,
        verificationReviewedBy: user?.uid || 'admin',
      } : u));
      setRejectingSupplier(null);
      setRejectionReason('');
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoadingUid(null);
    }
  };

  const suspendUser = async (uid: string) => {
    if (!window.confirm('Suspend this user? They will lose access to the platform.')) return;
    try {
      const nowIso = new Date().toISOString();
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, { isSuspended: true, updatedAt: nowIso });
      await addDoc(collection(db, 'audit_logs'), {
        action: 'SUSPEND_USER',
        targetCollection: 'users',
        targetId: uid,
        actorUid: user?.uid || '',
        timestamp: nowIso,
      });
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, isSuspended: true } : u));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter(u => 
    (u.shopName?.toLowerCase() || u.displayName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    u.phoneNumber?.includes(searchTerm)
  );

  const pendingSuppliers = users.filter(
    u => u.role === UserRole.SUPPLIER && !u.isSuspended && getSupplierStatus(u) === SupplierVerificationStatus.PENDING,
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white p-6 flex flex-col hidden lg:flex">
        <div className="flex items-center gap-3 mb-10 px-2">
           <img src={logo} alt="NegadeHub Logo" className="h-8 w-auto brightness-0 invert" />
           <h1 className="font-bold text-lg tracking-tight">NegadeHQ</h1>
        </div>

        <nav className="flex-grow space-y-1">
          {[
            { id: 'users', label: l.ecosystem, icon: Users },
            { id: 'logistics', label: l.logistics, icon: Truck },
            { id: 'analytics', label: l.financials, icon: TrendingUp },
            { id: 'products', label: l.marketplace, icon: ShieldCheck },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-indigo-600 shadow-lg shadow-indigo-900/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-semibold text-sm">{item.label}</span>
              {item.id === 'users' && pendingSuppliers.length > 0 && (
                <span className="ml-auto bg-amber-500 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full">
                  {pendingSuppliers.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <button 
          onClick={logout}
          className="mt-auto flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/5 transition-all text-sm font-semibold"
        >
          <LogOut className="w-5 h-5" />
          <span>{l.exitPanel}</span>
        </button>
      </aside>

      {/* Content */}
      <main className="flex-grow p-8 lg:p-12 overflow-y-auto max-h-screen">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight capitalize">{activeTab === 'users' ? l.ecosystem : activeTab === 'logistics' ? l.logistics : activeTab === 'analytics' ? l.financials : l.marketplace} Control</h2>
            <p className="text-slate-500 text-sm">{l.systemAdmin}</p>
          </div>

          <div className="flex gap-4">
            <div className="bg-white p-3 rounded-2xl border border-slate-200 flex items-center gap-3 shadow-sm px-6">
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{l.platformSync}</span>
                <span className="text-xs font-bold text-emerald-500">{l.liveConnection}</span>
              </div>
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            </div>
          </div>
        </header>

        {activeTab === 'users' && (
          <div className="space-y-12">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: l.activeRetailers, value: users.filter(u => u.role === UserRole.RETAILER).length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: l.verifiedSuppliers, value: users.filter(u => u.role === UserRole.SUPPLIER && u.isVerified).length, icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: l.suspendedUsers, value: (users as any).filter((u: any) => u.isSuspended).length, icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
                { label: l.adminBalance, value: '1,240.00 ETB', icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                   <div className={`${stat.bg} ${stat.color} w-10 h-10 rounded-xl flex items-center justify-center mb-4`}>
                      <stat.icon className="w-5 h-5" />
                   </div>
                   <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Main Users Table */}
            <section className="space-y-6">
               <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold italic serif">{l.ecosystemDirectory}</h3>
                  <div className="relative">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                     <input 
                      type="text" 
                      placeholder={l.searchAccounts} 
                      className="bg-white border-slate-200 rounded-2xl pl-10 pr-4 py-2 text-sm w-80 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                     />
                  </div>
               </div>

               <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
                  <table className="w-full text-left">
                     <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                           <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">{l.identity}</th>
                           <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">{l.businessRole}</th>
                           <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">{l.licenseDoc}</th>
                           <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">{l.status}</th>
                           <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">{l.actions}</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50 italic serif">
                        {loading ? (
                          <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400">{l.syncingDb}</td></tr>
                        ) : filteredUsers.length === 0 ? (
                           <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400">{l.noMembers}</td></tr>
                        ) : (
                          filteredUsers.map(u => (
                            (() => {
                              const supplierStatus = u.role === UserRole.SUPPLIER ? getSupplierStatus(u) : null;
                              return (
                            <tr key={u.uid} className="hover:bg-slate-50/50 transition-colors group">
                               <td className="px-8 py-6">
                                  <div className="flex items-center gap-4">
                                     <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-400 uppercase text-lg group-hover:scale-110 transition-transform">
                                        {u.shopName?.charAt(0) || u.displayName?.charAt(0)}
                                     </div>
                                     <div className="not-italic">
                                        <p className="font-black text-slate-900 leading-tight">{u.shopName || u.displayName}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{u.email}</p>
                                        <p className="text-[10px] text-indigo-500 font-bold">{u.phoneNumber}</p>
                                     </div>
                                  </div>
                               </td>
                               <td className="px-8 py-6">
                                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                                    u.role === UserRole.SUPPLIER ? 'bg-purple-50 text-purple-600' :
                                    u.role === UserRole.RETAILER ? 'bg-blue-50 text-blue-600' :
                                    u.role === UserRole.DELIVERY_AGENT ? 'bg-amber-50 text-amber-600' :
                                    'bg-slate-100 text-slate-600'
                                  }`}>
                                     {u.role}
                                  </span>
                               </td>
                               <td className="px-8 py-6">
                                  {u.role === UserRole.SUPPLIER ? (
                                    u.businessLicenseUrl ? (
                                      <a href={u.businessLicenseUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] hover:underline uppercase not-italic">
                                        <CheckCircle className="w-3 h-3" /> {l.viewCredentials}
                                      </a>
                                    ) : (
                                      <span className="text-[10px] text-red-400 font-bold uppercase not-italic">{l.noLicense}</span>
                                    )
                                  ) : (
                                    <span className="text-[10px] text-slate-300 font-bold uppercase not-italic">{l.standardAccount}</span>
                                  )}
                               </td>
                               <td className="px-8 py-6">
                                  {(u as any).isSuspended ? (
                                    <span className="text-[10px] bg-red-600 text-white px-3 py-1 rounded-full font-black uppercase tracking-widest">{l.suspended}</span>
                                  ) : u.role === UserRole.SUPPLIER && supplierStatus === SupplierVerificationStatus.PENDING ? (
                                    <span className="text-[10px] bg-amber-100 text-amber-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">{l.pendingReview}</span>
                                  ) : u.role === UserRole.SUPPLIER && supplierStatus === SupplierVerificationStatus.REJECTED ? (
                                    <div className="space-y-1">
                                      <span className="text-[10px] bg-rose-100 text-rose-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">{l.verificationRejected}</span>
                                      {u.verificationNote && (
                                        <p className="text-[10px] text-rose-600 max-w-[220px] truncate not-italic">{u.verificationNote}</p>
                                      )}
                                    </div>
                                  ) : u.role === UserRole.SUPPLIER && supplierStatus === SupplierVerificationStatus.APPROVED ? (
                                    <span className="text-[10px] bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">{l.approved}</span>
                                  ) : (
                                    <span className="text-[10px] bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full font-black uppercase tracking-widest italic tracking-normal">{l.active}</span>
                                  )}
                               </td>
                               <td className="px-8 py-6 text-right not-italic">
                                  <div className="flex items-center justify-end gap-2">
                                     {u.role === UserRole.SUPPLIER && !(u as any).isSuspended && supplierStatus !== SupplierVerificationStatus.APPROVED && (
                                       <button 
                                        onClick={() => verifyUser(u.uid)}
                                        disabled={actionLoadingUid === u.uid}
                                        className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all shadow-sm disabled:opacity-50"
                                        title={l.verifySupplier}
                                       >
                                          <CheckCircle className="w-5 h-5" />
                                       </button>
                                     )}
                                     {u.role === UserRole.SUPPLIER && !(u as any).isSuspended && supplierStatus !== SupplierVerificationStatus.APPROVED && (
                                       <button
                                        onClick={() => {
                                          setRejectingSupplier(u);
                                          setRejectionReason(u.verificationNote || '');
                                        }}
                                        disabled={actionLoadingUid === u.uid}
                                        className="p-3 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-sm disabled:opacity-50"
                                        title={l.rejectSupplier}
                                       >
                                          <X className="w-5 h-5" />
                                       </button>
                                     )}
                                     {!(u as any).isSuspended && (
                                       <button 
                                        onClick={() => suspendUser(u.uid)}
                                        className="p-3 bg-red-50 text-red-600 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                        title={l.suspendUser}
                                       >
                                          <ShieldAlert className="w-5 h-5" />
                                       </button>
                                     )}
                                     <button className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors">
                                        <Search className="w-5 h-5" />
                                     </button>
                                  </div>
                               </td>
                            </tr>
                              );
                            })()
                          ))
                        )}
                     </tbody>
                  </table>
               </div>
            </section>
          </div>
        )}

        <AnimatePresence>
          {rejectingSupplier && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => {
                  if (actionLoadingUid) return;
                  setRejectingSupplier(null);
                  setRejectionReason('');
                }}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="relative w-full max-w-xl bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-8 space-y-6"
              >
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold">{l.rejectReviewTitle}</h3>
                  <p className="text-sm text-slate-500">{l.rejectReviewHint}</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Supplier</p>
                  <p className="font-bold text-slate-900">{rejectingSupplier.shopName || rejectingSupplier.displayName}</p>
                  <p className="text-xs text-slate-500">{rejectingSupplier.phoneNumber}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-500">{l.rejectionReason}</label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="input-field min-h-[120px] py-3"
                    placeholder="e.g. Business license document is missing or invalid. Please upload a clear document and re-submit."
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={Boolean(actionLoadingUid)}
                    onClick={() => {
                      setRejectingSupplier(null);
                      setRejectionReason('');
                    }}
                    className="px-6 py-3 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold disabled:opacity-60"
                  >
                    {l.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(actionLoadingUid) || !rejectionReason.trim()}
                    onClick={submitSupplierRejection}
                    className="btn-primary bg-rose-600 hover:bg-rose-700 px-6 py-3 rounded-2xl font-bold disabled:opacity-60"
                  >
                    {l.submitRejection}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {activeTab === 'logistics' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold italic serif">{l.deliveryQueue}</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              {orders.filter(o => [OrderStatus.CONFIRMED, OrderStatus.PACKED].includes(o.status)).map(order => (
                <div key={order.orderId} className="bg-white p-6 rounded-3xl border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                      <Package className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">ORDER #{order.orderId.slice(-6)}</p>
                      <h4 className="font-bold text-slate-900">{order.deliveryAddress}</h4>
                      <p className="text-[10px] text-slate-500 font-medium">Status: <span className="text-indigo-600 uppercase font-black">{order.status}</span></p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {order.deliveryAgentId ? (
                      <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 italic">
                         <CheckCircle className="w-4 h-4" />
                         <span className="text-xs font-bold uppercase tracking-tight">{l.assignedTo} {users.find(u => u.uid === order.deliveryAgentId)?.displayName || 'Agent'}</span>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setAssigningOrder(order)}
                        className="btn-primary py-3 px-6 text-sm flex items-center gap-2"
                      >
                         {l.assignAgent}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {orders.filter(o => [OrderStatus.CONFIRMED, OrderStatus.PACKED].includes(o.status)).length === 0 && (
                <div className="py-20 text-center text-slate-400 font-medium">
                   {l.noOrdersLogistics}
                </div>
              )}
            </div>

            {/* Assignment Selection Modal */}
            <AnimatePresence>
              {assigningOrder && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    onClick={() => setAssigningOrder(null)}
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl p-8 space-y-6"
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-bold italic serif">{l.selectDeliveryAgent}</h3>
                      <button onClick={() => setAssigningOrder(null)} className="p-2 hover:bg-slate-50 rounded-full border border-slate-100">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                      {users.filter(u => u.role === UserRole.DELIVERY_AGENT && u.isVerified).map(agent => (
                        <button 
                          key={agent.uid}
                          onClick={() => assignAgent(assigningOrder.orderId, agent)}
                          className="w-full flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all text-left group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                               {agent.displayName.charAt(0)}
                            </div>
                            <div>
                               <p className="font-bold text-slate-900">{agent.displayName}</p>
                               <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 group-hover:text-indigo-400">{agent.phoneNumber}</p>
                            </div>
                          </div>
                          <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      ))}
                      {users.filter(u => u.role === UserRole.DELIVERY_AGENT && u.isVerified).length === 0 && (
                        <div className="text-center py-10">
                          <p className="text-slate-400 text-sm font-medium">{l.noVerifiedAgents}</p>
                          <p className="text-[10px] text-slate-300 uppercase font-black mt-1">{l.onboardAgents}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}
        {activeTab === 'analytics' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
             <div className="w-24 h-24 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-indigo-600">
                <TrendingUp className="w-12 h-12" />
             </div>
             <div>
                <h3 className="text-2xl font-black text-slate-900">{l.platformFinancials}</h3>
                <p className="text-slate-400">{l.detailedCommission}</p>
             </div>
             <button className="btn-primary px-10 py-4">{l.requestDataExport}</button>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
             <div className="w-24 h-24 bg-emerald-50 rounded-[2rem] flex items-center justify-center text-emerald-600">
                <ShieldCheck className="w-12 h-12" />
             </div>
             <div>
                <h3 className="text-2xl font-black text-slate-900">{l.globalMarketplace}</h3>
                <p className="text-slate-400">{l.globalProduct}</p>
             </div>
             <button className="btn-primary px-10 py-4 bg-emerald-600 hover:bg-emerald-700">{l.auditSkus}</button>
          </div>
        )}
      </main>
    </div>
  );
};


export default AdminDashboard;
