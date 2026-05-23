import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, limit, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Product } from '../../types';
import { motion } from 'motion/react';
import { Search, ShoppingCart, ListOrdered, User, TrendingUp, Package, LayoutDashboard, LogOut, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import logo from '../../../asset/logo.png';

const RetailerDashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { items } = useCart();
  const { profile, user, logout, lang, setLang } = useAuth();

  const labels = {
    EN: { 
      title: 'NegadeHub', 
      browse: 'Browse Products', 
      search: 'Search products...', 
      history: 'View History', 
      suppliers: 'Verified Suppliers', 
      profile: 'My Profile', 
      logout: 'Logout',
      categories: {
        'All': 'All',
        'Food & Grains': 'Food & Grains',
        'Household': 'Household',
        'Confectionery': 'Confectionery',
        'Beverages': 'Beverages',
        'Personal Care': 'Personal Care'
      },
      allSuppliers: 'All Suppliers',
      liveShipments: 'Live Shipments',
      inventorySpend: 'Inventory Spend (MTD)',
      needCredit: 'Need Credit?',
      applyCredit: 'Apply for NegadePay Net-30',
      checkEligibility: 'Check Eligibility',
      minOrder: 'Min Order',
      viewDetails: 'View Details',
      noProducts: 'No products found.',
      etb: 'ETB',
      browseBottom: 'Browse'
    },
    AM: { 
      title: 'ነጋዴ ሀብ', 
      browse: 'ምርቶችን ይፈልጉ', 
      search: 'ምርቶችን ይፈልጉ...', 
      history: 'ታሪክ ይመልከቱ', 
      suppliers: 'የተረጋገጡ አቅራቢዎች', 
      profile: 'መገለጫዬ', 
      logout: 'ውጣ',
      categories: {
        'All': 'ሁሉም',
        'Food & Grains': 'ምግብ እና እህሎች',
        'Household': 'የቤት ዕቃዎች',
        'Confectionery': 'ጣፋጮች',
        'Beverages': 'መጠጦች',
        'Personal Care': 'የግል እንክብካቤ'
      },
      allSuppliers: 'ሁሉም አቅራቢዎች',
      liveShipments: 'በሂደት ላይ ያሉ ትዕዛዞች',
      inventorySpend: 'የወር ወጪ (በብር)',
      needCredit: 'ብድር ይፈልጋሉ?',
      applyCredit: 'ለነጋዴ ክፍያ ማመልከት',
      checkEligibility: 'ብቁነትን ያረጋግጡ',
      minOrder: 'አነስተኛ ትዕዛዝ',
      viewDetails: 'ዝርዝር ይመልከቱ',
      noProducts: 'ምንም ምርት አልተገኘም።',
      etb: 'ብር',
      browseBottom: 'አስስ'
    }
  };

  const [stats, setStats] = useState({ activeOrders: 0, monthlySpend: 0 });

  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        // Products
        const pSnap = await getDocs(query(collection(db, 'products'), limit(24)));
        setProducts(pSnap.docs.map(d => ({ ...d.data(), productId: d.id } as Product)));

        // Orders for stats
        const oSnap = await getDocs(query(collection(db, 'orders'), where('retailerId', '==', user.uid)));
        const ordersData = oSnap.docs.map(d => d.data());
        
        const activeCount = ordersData.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length;
        const monthSpend = ordersData.reduce((sum, o) => {
          const createdAt = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt);
          const isThisMonth = new Date().getMonth() === new Date(createdAt).getMonth();
          return isThisMonth ? sum + (o.totalAmount || 0) : sum;
        }, 0);

        setStats({ activeOrders: activeCount, monthlySpend: monthSpend });
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const getProducts = () => {
    return products;
  };

  const allVisibleProducts = getProducts();
  
  const suppliersInCategory = Array.from(new Set(
    allVisibleProducts
      .filter(p => activeCategory === 'All' || p.category === activeCategory)
      .map(p => JSON.stringify({ id: p.supplierId, name: p.supplierName }))
  )).map((s: any) => JSON.parse(s) as { id: string, name: string });

  const filteredProducts = allVisibleProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.supplierName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSupplier = !selectedSupplierId || p.supplierId === selectedSupplierId;
    return matchesSearch && matchesCategory && matchesSupplier;
  });

  return (
    <div className="min-h-screen pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-50 glass-card px-6 py-4 rounded-none border-t-0 border-x-0 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="NegadeHub Logo" className="h-10 w-auto" />
            <div className="hidden sm:block text-left">
              <h2 className="text-xl font-bold">{labels[lang].title}</h2>
              <p className="text-[10px] text-[var(--muted)] uppercase tracking-widest">{profile?.shopName || 'Retailer'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
             <button 
               onClick={() => setLang(lang === 'EN' ? 'AM' : 'EN')}
               className="text-[10px] font-black border border-[var(--border)] px-2 py-1 rounded bg-gray-50 hover:bg-white"
             >
               {lang === 'EN' ? 'አማርኛ' : 'EN'}
             </button>
             <Link to="/retailer/cart" className="relative p-2 hover:bg-gray-100 rounded-full transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {items.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[var(--accent)] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {items.length}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-1 sm:gap-2">
              <Link 
                to="/register" 
                title={labels[lang].profile}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors flex items-center gap-2"
              >
                <User className="w-6 h-6" />
              </Link>
              <div className="h-6 w-px bg-[var(--border)] mx-1"></div>
              <button 
                onClick={logout} 
                title={labels[lang].logout}
                className="p-2 hover:bg-red-50 text-red-500 rounded-full transition-colors"
              >
                <LogOut className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-12">
        {/* Search Section */}
        <section className="space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input 
              type="text" 
              placeholder={labels[lang].search}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-12 py-4 text-lg bg-white"
            />
          </div>
          
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {['All', 'Food & Grains', 'Household', 'Confectionery', 'Beverages', 'Personal Care'].map(cat => (
                <button 
                  key={cat} 
                  onClick={() => {
                    setActiveCategory(cat);
                    setSelectedSupplierId(null);
                  }}
                  className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-medium border transition-all ${activeCategory === cat ? 'bg-[var(--ink)] text-white border-transparent' : 'bg-white border-[var(--border)] text-[var(--muted)]'}`}
                >
                  {labels[lang].categories[cat as keyof typeof labels['EN']['categories']]}
                </button>
              ))}
            </div>

            {suppliersInCategory.length > 0 && activeCategory !== 'All' && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 overflow-x-auto pb-4 scrollbar-hide"
              >
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedSupplierId(null)}
                    className={`px-4 py-2 rounded-xl whitespace-nowrap text-[10px] font-bold uppercase tracking-tight border transition-all ${!selectedSupplierId ? 'bg-indigo-600 text-white border-transparent shadow-lg shadow-indigo-200' : 'bg-white border-[var(--border)] text-[var(--muted)] hover:border-indigo-200'}`}
                  >
                    {labels[lang].allSuppliers}
                  </button>
                  <div className="w-px h-8 bg-[var(--border)] mx-1 self-center" />
                  {suppliersInCategory.map(s => (
                    <button 
                      key={s.id} 
                      onClick={() => setSelectedSupplierId(s.id === selectedSupplierId ? null : s.id)}
                      className={`flex flex-col items-center gap-1 group transition-all active:scale-95`}
                    >
                      <div className={`px-4 py-2 rounded-xl whitespace-nowrap text-[10px] font-bold uppercase tracking-tight border transition-all flex items-center gap-2 ${selectedSupplierId === s.id ? 'bg-indigo-600 text-white border-transparent shadow-lg shadow-indigo-200' : 'bg-white border-[var(--border)] text-[var(--muted)] group-hover:border-indigo-200'}`}>
                        {s.name}
                        <CheckCircle2 className={`w-3 h-3 ${selectedSupplierId === s.id ? 'text-white' : 'text-emerald-500'}`} />
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Stats Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                 <Package className="w-6 h-6" />
               </div>
               <div>
                  <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">{labels[lang].liveShipments}</p>
                  <p className="text-2xl font-black text-slate-900">{stats.activeOrders}</p>
               </div>
               <Link to="/orders" className="ml-auto p-2 hover:bg-slate-50 rounded-xl text-indigo-400">
                  <ChevronRight className="w-5 h-5" />
               </Link>
             </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                 <TrendingUp className="w-6 h-6" />
               </div>
               <div>
                  <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">{labels[lang].inventorySpend}</p>
                  <p className="text-2xl font-black text-slate-900">{stats.monthlySpend.toLocaleString()} <span className="text-xs font-bold text-slate-400">{labels[lang].etb}</span></p>
               </div>
             </div>
          </div>
          <div className="hidden lg:block bg-[var(--ink)] p-6 rounded-3xl border border-black/5 shadow-2xl relative overflow-hidden group">
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent" />
             <div className="relative z-10 flex items-center justify-between h-full">
                <div className="space-y-1">
                   <h4 className="text-white font-black italic tracking-tight">{labels[lang].needCredit}</h4>
                   <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest">{labels[lang].applyCredit}</p>
                </div>
                <button className="bg-white text-slate-900 text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest hover:scale-105 transition-all">
                  {labels[lang].checkEligibility}
                </button>
             </div>
          </div>
        </section>

        {/* Product Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold italic serif">{labels[lang].suppliers}</h3>
            <Link to="/orders" className="text-sm font-medium text-[var(--accent)] flex items-center gap-1 hover:underline">
              {labels[lang].history} <ListOrdered className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="data-grid">
            {isLoading ? (
              <div className="col-span-full text-center py-12 text-[var(--muted)]">Loading products...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="col-span-full text-center py-12 text-[var(--muted)]">{labels[lang].noProducts}</div>
            ) : (
              filteredProducts.map((p, idx) => (
                <motion.div 
                  key={p.productId}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white rounded-3xl border border-[var(--border)] overflow-hidden hover:shadow-xl transition-shadow group flex flex-col h-full"
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=400&fit=crop'} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-black/5">
                      {labels[lang].categories[p.category as keyof typeof labels['EN']['categories']] || p.category}
                    </div>
                  </div>
                  <div className="p-6 space-y-4 flex flex-col flex-grow">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-1">
                           <p className="text-[10px] uppercase font-bold tracking-widest text-[var(--muted)]">{p.supplierName}</p>
                           <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                         </div>
                      </div>
                      <h4 className="text-lg font-bold">{p.name}</h4>
                    </div>
                    
                    <div className="flex flex-col gap-1 pb-4 border-b border-gray-100">
                       <p className="text-2xl font-bold text-[var(--ink)]">
                         {p.price.toLocaleString()} <span className="text-xs font-normal text-[var(--muted)]">{labels[lang].etb} / {p.unit}</span>
                       </p>
                       <p className="text-xs text-[var(--muted)]">{labels[lang].minOrder}: {p.moq} {p.unit}</p>
                    </div>

                    <div className="pt-2 mt-auto">
                      <Link 
                        to={`/retailer/product/${p.productId}`}
                        className="btn-primary w-full block text-center"
                      >
                        {labels[lang].viewDetails}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Basic Mobile Navigation Bar */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur border border-[var(--border)] px-4 py-3 rounded-full flex items-center gap-2 shadow-2xl z-50 md:hidden">
        <button className="flex items-center gap-2 px-4 py-2 bg-[var(--ink)] text-white rounded-full">
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-xs font-medium">{labels[lang].browseBottom}</span>
        </button>
        <Link to="/orders" className="p-3 text-[var(--muted)] hover:bg-gray-100 rounded-full">
            <ListOrdered className="w-6 h-6" />
        </Link>
        <Link to="/retailer/cart" className="p-3 text-[var(--muted)] hover:bg-gray-100 rounded-full relative">
            <ShoppingCart className="w-6 h-6" />
            {items.length > 0 && <div className="absolute top-2 right-2 w-2 h-2 bg-[var(--accent)] rounded-full border border-white" />}
        </Link>
      </nav>
    </div>
  );
};

export default RetailerDashboard;
