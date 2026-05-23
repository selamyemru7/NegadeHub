import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where, orderBy, updateDoc, doc, addDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Order, OrderStatus, Product, SupplierVerificationStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  Plus, 
  Settings, 
  BarChart3, 
  PackageCheck, 
  Truck, 
  Clock, 
  CheckCircle2, 
  XCircle,
  MoreVertical,
  ChevronRight,
  LogOut,
  Upload,
  Edit2,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import logo from '../../../asset/logo.png';

const SupplierDashboard: React.FC = () => {
  const { user, profile, logout, updateProfile, lang = 'EN' } = useAuth();

  const labels = {
    EN: {
      supplierCentral: 'Supplier Central',
      incomingOrders: 'Incoming Orders',
      inventoryManager: 'Inventory Manager',
      businessInsights: 'Business Insights',
      verifiedPartner: 'Verified Business Partner',
      logout: 'Logout',
      manageOperations: 'Manage your wholesale operations in real-time.',
      addProduct: 'Add Product',
      verificationRequired: 'Verification Required',
      verificationPending: 'Verification Pending',
      verificationRejected: 'Verification Rejected',
      cancelOrder: 'Cancel Order',
      confirmOrder: 'Confirm Order',
      packOrder: 'Pack Order',
      agentAssigned: 'Agent Assigned',
      awaitingLogistics: 'Awaiting Logistics',
      pickupScheduled: 'Pick-up Scheduled',
      outForDelivery: 'Out for Delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      items: 'Items',
      stockLevel: 'Stock level',
      units: 'units',
      addNewSku: 'Add New SKU',
      bulkUpload: 'Bulk upload supported',
      editProduct: 'Edit Product',
      newProduct: 'New Product Listing',
      productName: 'Product Name',
      productImage: 'Product Image',
      upload: 'UPLOAD',
      pasteUrl: 'Select a file from your computer or paste a direct image URL below.',
      price: 'Price',
      unit: 'Unit (e.g. 50kg Bag)',
      moq: 'MOQ',
      category: 'Category',
      description: 'Description',
      saveChanges: 'Save Changes',
      publish: 'Publish to Marketplace',
      storeProfile: 'Store Profile',
      configureProfile: 'Configure your public wholesale presence.',
      shopLogo: 'Shop Logo',
      shopName: 'Shop Name',
      ownerName: 'Owner Name',
      contactPhone: 'Contact Phone',
      operatingHours: 'Operating Hours',
      minOrderValue: 'Min Order Value (ETB)',
      deliveryLead: 'Delivery Lead Time',
      warehouseAddress: 'Warehouse Address',
      verifiedDesc: 'Your business identity and license have been verified. This builds trust with retailers and enables access to wholesale credit facilities.',
      cancel: 'Cancel',
      saving: 'Saving...',
      saveStoreProfile: 'Save Store Profile',
      totalRevenue: 'Total Revenue',
      completedOrders: 'Completed Orders',
      pendingFulfillment: 'Pending fulfillment',
      revPerf: 'Revenue Performance',
      last7: 'Last 7 Days',
      orderVol: 'Order Volume',
      downloadReport: 'Download Report'
      ,
      deleteProductTitle: 'Delete Product',
      deleteProductWarning: 'This action permanently removes the product from your inventory.',
      deleteProductPrompt: 'Are you sure you want to continue?',
      keepProduct: 'Keep Product',
      deleteForever: 'Delete Forever',
      deleting: 'Deleting...'
    },
    AM: {
      supplierCentral: 'የአቅራቢ ማዕከል',
      incomingOrders: 'አዳዲስ ትዕዛዞች',
      inventoryManager: 'የእቃ አስተዳደር',
      businessInsights: 'የንግድ ግንዛቤዎች',
      verifiedPartner: 'የተረጋገጠ አጋር',
      logout: 'ውጣ',
      manageOperations: 'የጅምላ ስራዎን በቅጽበት ያስተዳድሩ።',
      addProduct: 'ምርት ጨምር',
      verificationRequired: 'ማረጋገጫ ያስፈልጋል',
      verificationPending: 'ማረጋገጫ በመጠባበቅ ላይ',
      verificationRejected: 'ማረጋገጫ ውድቅ ተደርጓል',
      cancelOrder: 'ትዕዛዝ ሰርዝ',
      confirmOrder: 'ትዕዛዝ አረጋግጥ',
      packOrder: 'ትዕዛዙን አሽግ',
      agentAssigned: 'ወኪል ተመድቧል',
      awaitingLogistics: 'ሎጅስቲክስ በመጠባበቅ ላይ',
      pickupScheduled: 'የማንሻ ጊዜ ተይዟል',
      outForDelivery: 'በመንገድ ላይ',
      delivered: 'ደርሷል',
      cancelled: 'ተሰርዟል',
      items: 'እቃዎች',
      stockLevel: 'የክምችት መጠን',
      units: 'አሃዶች',
      addNewSku: 'አዲስ ምርት ጨምር',
      bulkUpload: 'በብዛት መጫን ይቻላል',
      editProduct: 'ምርት አስተካክል',
      newProduct: 'አዲስ ምርት',
      productName: 'የምርት ስም',
      productImage: 'የምርት ምስል',
      upload: 'ጫን',
      pasteUrl: 'ከኮምፒውተርዎ ፋይል ይምረጡ ወይም የምስል ሊንክ ያስገቡ።',
      price: 'ዋጋ',
      unit: 'መለኪያ (ምሳሌ፡ ፶ ኪ.ግ)',
      moq: 'አነስተኛ የትዕዛዝ ብዛት',
      category: 'ምድብ',
      description: 'መግለጫ',
      saveChanges: 'ለውጦችን አስቀምጥ',
      publish: 'ወደ ገበያ አውጣ',
      storeProfile: 'የሱቅ መገለጫ',
      configureProfile: 'የጅምላ ንግድዎን ገጽታ ያዘጋጁ።',
      shopLogo: 'የሱቅ አርማ',
      shopName: 'የሱቅ ስም',
      ownerName: 'የባለቤት ስም',
      contactPhone: 'ስልክ ቁጥር',
      operatingHours: 'የስራ ሰዓታት',
      minOrderValue: 'አነስተኛ ትዕዛዝ ብር',
      deliveryLead: 'የአቅርቦት ጊዜ',
      warehouseAddress: 'የመጋዘን አድራሻ',
      verifiedDesc: 'የንግድ ማንነትዎ እና ፈቃድዎ ተረጋግጧል። ይህ በቸርቻሪዎች ዘንድ እምነትን ይገነባል እና ብድርን ያስችላል።',
      cancel: 'ሰርዝ',
      saving: 'እያስቀመጠ ነው...',
      saveStoreProfile: 'መገለጫውን አስቀምጥ',
      totalRevenue: 'አጠቃላይ ገቢ',
      completedOrders: 'የተጠናቀቁ ትዕዛዞች',
      pendingFulfillment: 'በሂደት ላይ ያሉ',
      revPerf: 'የገቢ አፈጻጸም',
      last7: 'የመጨረሻዎቹ ፯ ቀናት',
      orderVol: 'የትዕዛዝ መጠን',
      downloadReport: 'ሪፖርት አውርድ',
      deleteProductTitle: 'ምርት ሰርዝ',
      deleteProductWarning: 'ይህ እርምጃ ምርቱን ከክምችትዎ በቋሚነት ያስወግዳል።',
      deleteProductPrompt: 'መቀጠል ይፈልጋሉ?',
      keepProduct: 'አታስወግድ',
      deleteForever: 'በቋሚነት ሰርዝ',
      deleting: 'በማስወገድ ላይ...'
    }
  };

  const l = labels[lang];
  const supplierVerificationStatus = profile?.verificationStatus;
  const verificationBannerText =
    supplierVerificationStatus === SupplierVerificationStatus.REJECTED
      ? l.verificationRejected
      : l.verificationPending;
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'analytics'>('orders');
  const [filter, setFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productPendingDelete, setProductPendingDelete] = useState<Product | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState(false);
  const [settingsData, setSettingsData] = useState({
    displayName: profile?.displayName || '',
    shopName: profile?.shopName || '',
    phoneNumber: profile?.phoneNumber || '',
    address: profile?.address || '',
    minOrderValue: profile?.minOrderValue || 0,
    deliveryLeadTime: profile?.deliveryLeadTime || '1-2 Days',
    operatingHours: profile?.operatingHours || '8:00 AM - 6:00 PM',
    photoURL: profile?.photoURL || '',
  });

  useEffect(() => {
    if (profile) {
      setSettingsData({
        displayName: profile.displayName || '',
        shopName: profile.shopName || '',
        phoneNumber: profile.phoneNumber || '',
        address: profile.address || '',
        minOrderValue: profile.minOrderValue || 0,
        deliveryLeadTime: profile.deliveryLeadTime || '1-2 Days',
        operatingHours: profile.operatingHours || '8:00 AM - 6:00 PM',
        photoURL: profile.photoURL || '',
      });
    }
  }, [profile]);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: 0,
    unit: 'Unit',
    moq: 1,
    stock: 0,
    category: 'General',
    description: '',
    images: ['https://images.unsplash.com/photo-1553413077-190dd305871c?w=400&h=400&fit=crop']
  });

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (isSubmittingProduct) return;
    if (!profile?.isVerified) {
      alert('Only verified suppliers can add or edit products.');
      return;
    }

    try {
      setIsSubmittingProduct(true);
      if (editingProduct) {
        // Update existing real product
        const productRef = doc(db, 'products', editingProduct.productId);
        const updateData = {
          ...newProduct,
          updatedAt: new Date().toISOString(),
        };
        await updateDoc(productRef, updateData);
        setProducts(prev => prev.map(p => p.productId === editingProduct.productId ? { ...editingProduct, ...updateData } as Product : p));
        setEditingProduct(null);
      } else {
        // Add new product
        const productData = {
          ...newProduct,
          supplierId: user.uid,
          supplierName: profile?.shopName || profile?.displayName,
          updatedAt: new Date().toISOString(),
        };

        const docRef = doc(collection(db, 'products'));
        const finalProductData = {
          ...productData,
          productId: docRef.id
        };
        await setDoc(docRef, finalProductData);
        setProducts(prev => [finalProductData as Product, ...prev]);
      }
      setIsAddingProduct(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Operation failed. Please check your connection.');
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!profile?.isVerified) {
      alert('Only verified suppliers can manage products.');
      return;
    }

    try {
      setIsDeletingProduct(true);
      // Real Firestore deletion
      await deleteDoc(doc(db, 'products', product.productId));
      setProducts(prev => prev.filter(p => p.productId !== product.productId));
      
      if (editingProduct?.productId === product.productId) {
        setIsAddingProduct(false);
        resetForm();
      }
      setProductPendingDelete(null);
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete product. You may not have permission or are offline.');
    } finally {
      setIsDeletingProduct(false);
    }
  };

  const openEditModal = (product: Product) => {
    if (!profile?.isVerified) {
      alert('Only verified suppliers can manage products.');
      return;
    }
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      price: product.price,
      unit: product.unit,
      moq: product.moq,
      stock: product.stock,
      category: product.category,
      description: product.description,
      images: product.images
    });
    setIsAddingProduct(true);
  };

  const resetForm = () => {
    setNewProduct({
      name: '',
      price: 0,
      unit: 'Unit',
      moq: 1,
      stock: 0,
      category: 'General',
      description: '',
      images: ['https://images.unsplash.com/photo-1553413077-190dd305871c?w=400&h=400&fit=crop']
    });
    setEditingProduct(null);
  };

  const handleSettingsImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Image is too large. Please select an image under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setSettingsData(prev => ({ ...prev, photoURL: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await updateProfile({
        ...settingsData,
      });
      // Optionally add a small delay for better UX feel
      setTimeout(() => {
        setIsSettingsOpen(false);
        setIsSavingSettings(false);
      }, 500);
    } catch (err) {
      console.error(err);
      setIsSavingSettings(false);
    }
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check file size (limit to 2MB for Base64 storage in Firestore)
    if (file.size > 2 * 1024 * 1024) {
      alert('Image is too large. Please select an image under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setNewProduct(prev => ({ ...prev, images: [base64String] }));
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch Orders for this supplier
        const ordersQ = query(
          collection(db, 'orders'), 
          where('supplierId', '==', user.uid)
        );
        const ordersSnap = await getDocs(ordersQ);
        const ordersData = ordersSnap.docs.map(d => ({ ...d.data(), orderId: d.id } as Order));
        ordersData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(ordersData);

        // Fetch Products for this supplier
        const productsQ = query(collection(db, 'products'), where('supplierId', '==', user.uid));
        const productsSnap = await getDocs(productsQ);
        setProducts(productsSnap.docs.map(d => ({ ...d.data(), productId: d.id } as Product)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      if (!orderId.startsWith('ORD-')) {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { status: newStatus, updatedAt: new Date().toISOString() });
      }
      setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredOrders = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);

  const displayOrders = filteredOrders;

  const newOrdersCount = orders.filter(o => o.status === OrderStatus.PLACED).length;

  const analyticsData = orders.length > 0 ? Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = format(date, 'MMM dd');
    const dayOrders = orders.filter(o => format(new Date(o.createdAt), 'MMM dd') === dateStr);
    return {
      name: dateStr,
      revenue: dayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
      orders: dayOrders.length
    };
  }) : [
    { name: format(new Date(Date.now() - 518400000), 'MMM dd'), revenue: 45000, orders: 1 },
    { name: format(new Date(Date.now() - 432000000), 'MMM dd'), revenue: 52000, orders: 2 },
    { name: format(new Date(Date.now() - 345600000), 'MMM dd'), revenue: 38000, orders: 1 },
    { name: format(new Date(Date.now() - 259200000), 'MMM dd'), revenue: 65000, orders: 3 },
    { name: format(new Date(Date.now() - 172800000), 'MMM dd'), revenue: 48000, orders: 2 },
    { name: format(new Date(Date.now() - 86400000), 'MMM dd'), revenue: 55000, orders: 2 },
    { name: format(new Date(), 'MMM dd'), revenue: 72000, orders: 4 },
  ];

  const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== OrderStatus.CANCELLED ? (o.totalAmount || 0) : 0), 0) || 120000;

  const displayProducts = products;

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex">
      {/* Sidebar - Desktop */}
      <aside className="w-72 bg-[var(--ink)] text-white p-8 flex flex-col hidden lg:flex">
        <div className="flex items-center gap-4 mb-12">
           <img src={logo} alt="NegadeHub Logo" className="h-10 w-auto brightness-0 invert" />
           <div>
              <h1 className="font-bold tracking-tight">NegadeHub</h1>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">{l.supplierCentral}</p>
           </div>
        </div>

        <nav className="flex-grow space-y-2">
            {[
              { id: 'orders', label: l.incomingOrders, icon: Package, badge: newOrdersCount },
              { id: 'inventory', label: l.inventoryManager, icon: PackageCheck },
              { id: 'analytics', label: l.businessInsights, icon: BarChart3 },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${activeTab === item.id ? 'bg-[var(--accent)]' : 'hover:bg-white/5'}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-auto bg-white text-[var(--accent)] px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-white/10 space-y-4">
            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl">
               <div className="relative flex-shrink-0">
                 {profile?.photoURL ? (
                   <img src={profile.photoURL} alt="" className="w-10 h-10 rounded-full object-cover border border-white/20" />
                 ) : (
                   <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center font-bold text-white uppercase">
                     {profile?.displayName?.charAt(0) || 'S'}
                   </div>
                 )}
                 {profile?.isVerified && (
                   <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 border-2 border-[var(--ink)]">
                     <CheckCircle2 className="w-2.5 h-2.5" />
                   </div>
                 )}
               </div>
               <div className="overflow-hidden">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold truncate">{profile?.displayName}</p>
                  </div>
                  <p className="text-[10px] text-gray-400 truncate tracking-wide uppercase">{profile?.shopName}</p>
               </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-400 hover:bg-red-500/10 transition-all font-medium"
            >
              <LogOut className="w-5 h-5" />
              <span>{l.logout}</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-8 lg:p-12 space-y-12">
        <header className="flex justify-between items-center">
           <div>
              <h2 className="text-3xl font-bold tracking-tight capitalize">
                {activeTab === 'orders' ? l.incomingOrders : activeTab === 'inventory' ? l.inventoryManager : l.businessInsights}
              </h2>
              <p className="text-[var(--muted)]">{l.manageOperations}</p>
           </div>
           
           <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSettingsOpen(true)}
                className="p-3 bg-white rounded-2xl border border-[var(--border)] shadow-sm hover:bg-gray-50 transition-colors"
              >
                 <Settings className="w-6 h-6" />
              </button>
              {activeTab === 'inventory' && (
                <div className="flex flex-col items-end">
                  <button 
                    onClick={() => {
                      if (!profile?.isVerified) {
                        alert('Your account is not verified yet. Please complete your profile and wait for admin approval to add products.');
                        return;
                      }
                      setIsAddingProduct(true);
                    }}
                    disabled={!profile?.isVerified}
                    className={`btn-primary flex items-center gap-2 ${(!profile?.isVerified) ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                  >
                     <Plus className="w-5 h-5" /> {l.addProduct}
                  </button>
                  {!profile?.isVerified && (
                    <span className="text-[10px] text-red-500 font-bold mt-1 uppercase tracking-tighter">{verificationBannerText}</span>
                  )}
                </div>
              )}
           </div>
        </header>

        {activeTab === 'inventory' && !profile?.isVerified && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                <Clock className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black uppercase tracking-widest text-amber-700">
                  {verificationBannerText}
                </p>
                <p className="text-sm text-amber-900">
                  Product creation and updates are disabled until admin verification is completed.
                </p>
                {profile?.verificationNote && (
                  <p className="text-xs text-amber-800">
                    Admin note: {profile.verificationNote}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="space-y-6">
             <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {['ALL', ...Object.values(OrderStatus)].map(s => (
                  <button 
                    key={s} 
                    onClick={() => setFilter(s as any)}
                    className={`px-6 py-2 rounded-full whitespace-nowrap text-xs font-bold border transition-all ${filter === s ? 'bg-[var(--ink)] text-white border-transparent' : 'bg-white border-[var(--border)] text-[var(--muted)]'}`}
                  >
                    {s}
                  </button>
                ))}
             </div>

             <div className="space-y-4">
                <AnimatePresence>
                  {displayOrders.map((order) => (
                    <motion.div 
                      key={order.orderId}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white p-8 rounded-3xl border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow group"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-start gap-6">
                           <div className="p-4 bg-gray-50 rounded-2xl flex-shrink-0">
                              <Package className="w-8 h-8 text-gray-400" />
                           </div>
                           <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">{order.orderId}</span>
                                <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${order.status === OrderStatus.PLACED ? 'bg-yellow-50 text-yellow-600' : 'bg-green-50 text-green-600'}`}>
                                  {order.status}
                                </span>
                              </div>
                              <h4 className="text-xl font-bold italic serif">
                                {order.retailerId === 'r1' ? 'Abyssinia Mini Market' : 
                                 order.retailerId === 'r2' ? 'Merkato Wholesale' : 
                                 `Retailer #${order.retailerId.slice(-4)}`}
                              </h4>
                              <p className="text-xs text-[var(--muted)]">{order.items.length} {l.items} • {order.totalAmount?.toLocaleString()} ETB</p>
                           </div>
                        </div>

                        <div className="flex items-center gap-3">
                           {order.status === OrderStatus.PLACED && (
                             <>
                               <button 
                                 onClick={() => updateOrderStatus(order.orderId, OrderStatus.CANCELLED)}
                                 className="p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-colors border border-transparent hover:border-red-100"
                                 title={l.cancelOrder}
                               >
                                 <XCircle className="w-6 h-6" />
                               </button>
                               <button 
                                 onClick={() => updateOrderStatus(order.orderId, OrderStatus.CONFIRMED)}
                                 className="btn-primary py-3 px-8 flex items-center gap-2"
                               >
                                 <CheckCircle2 className="w-5 h-5" /> {l.confirmOrder}
                               </button>
                             </>
                           )}
                           
                           {order.status === OrderStatus.CONFIRMED && (
                             <button 
                               onClick={() => updateOrderStatus(order.orderId, OrderStatus.PACKED)}
                               className="bg-blue-600 text-white py-3 px-8 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors"
                             >
                               <PackageCheck className="w-5 h-5" /> Pack Order
                             </button>
                           )}

                           {order.status === OrderStatus.PACKED && (
                             <div className="flex flex-col items-end gap-1">
                               <div className="flex items-center gap-2 text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl font-bold text-sm border border-indigo-100 italic">
                                 <Truck className="w-4 h-4" /> 
                                 {order.deliveryAgentId ? l.agentAssigned : l.awaitingLogistics}
                               </div>
                               {order.deliveryAgentId && (
                                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                   {l.pickupScheduled}
                                 </p>
                               )}
                             </div>
                           )}

                           {order.status === OrderStatus.DISPATCHED && (
                             <div className="flex items-center gap-2 text-purple-600 bg-purple-50 px-4 py-2 rounded-xl font-bold text-sm border border-purple-100">
                               <Truck className="w-4 h-4" /> {l.outForDelivery}
                             </div>
                           )}

                           {order.status === OrderStatus.DELIVERED && (
                             <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl font-bold text-sm">
                               <CheckCircle2 className="w-4 h-4" /> {l.delivered}
                             </div>
                           )}

                           {order.status === OrderStatus.CANCELLED && (
                             <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-xl font-bold text-sm">
                               <XCircle className="w-4 h-4" /> {l.cancelled}
                             </div>
                           )}

                           <button className="p-3 text-gray-400 hover:bg-gray-100 rounded-2xl transition-colors">
                               <ChevronRight className="w-6 h-6" />
                           </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
             </div>
          </section>
        )}

        {activeTab === 'inventory' && (
          <section className="space-y-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               <AnimatePresence>
                {displayProducts.map(p => (
                  <motion.div 
                    key={p.productId} 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white p-6 rounded-3xl border border-[var(--border)] relative group/card space-y-4 hover:shadow-xl transition-all"
                  >
                     <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover/card:opacity-100 transition-opacity z-10">
                       <button 
                         onClick={() => openEditModal(p)}
                         className="p-2 bg-white/90 backdrop-blur shadow-md hover:bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 transition-all"
                         title="Edit Product"
                       >
                          <Edit2 className="w-4 h-4" />
                       </button>
                       <button 
                        onClick={() => setProductPendingDelete(p)}
                         className="p-2 bg-white/90 backdrop-blur shadow-md hover:bg-red-50 text-red-600 rounded-xl border border-red-100 transition-all"
                         title="Delete Product"
                       >
                          <Trash2 className="w-4 h-4" />
                       </button>
                     </div>
                     <div className="aspect-square bg-gray-50 rounded-2xl mb-2 overflow-hidden border border-gray-100">
                        <img 
                          src={p.images[0] || 'https://images.unsplash.com/photo-1553413077-190dd305871c?w=400'} 
                          alt="" 
                          className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-500" 
                        />
                     </div>
                     <div>
                       <div className="flex justify-between items-start gap-2">
                         <h4 className="font-bold text-slate-800 line-clamp-2 leading-tight h-10">{p.name}</h4>
                         <span className="text-[10px] font-black bg-gray-50 text-gray-400 px-2 py-0.5 rounded uppercase tracking-tighter shrink-0">{p.category.split(' ')[0]}</span>
                       </div>
                       <div className="mt-2 flex items-baseline gap-1">
                         <p className="text-xl font-black text-[var(--accent)]">{p.price.toLocaleString()}</p>
                         <span className="text-[10px] font-bold text-gray-400 uppercase">ETB / {p.unit}</span>
                       </div>
                       <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                         <span>Stock level</span>
                         <span className={`${p.stock < 10 ? 'text-red-500' : 'text-emerald-500'}`}>{p.stock} units</span>
                       </div>
                     </div>
                  </motion.div>
                ))}
               </AnimatePresence>
               
                <motion.div 
                   layout
                   onClick={() => {
                     if (!profile?.isVerified) {
                       alert('Your account is not verified yet. Please complete your profile and wait for admin approval to add products.');
                       return;
                     }
                     setIsAddingProduct(true);
                   }}
                   className={`border-4 border-dashed rounded-3xl flex flex-col items-center justify-center p-8 min-h-[320px] transition-all cursor-pointer group ${(!profile?.isVerified) ? 'border-gray-100 opacity-50 grayscale cursor-not-allowed' : 'border-gray-200 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-white'}`}
                >
                   <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${(!profile?.isVerified) ? 'bg-gray-50 text-gray-300' : 'bg-gray-100 group-hover:bg-[var(--accent)] group-hover:text-white'}`}>
                     <Plus className="w-8 h-8" />
                   </div>
                   <p className="font-bold">{l.addNewSku}</p>
                   {(!profile?.isVerified) ? (
                     <div className="space-y-1 text-center">
                       <p className="text-[10px] text-red-500 font-bold uppercase mt-2">{verificationBannerText}</p>
                       {profile?.verificationNote && (
                         <p className="text-[10px] text-slate-500 normal-case max-w-[220px]">{profile.verificationNote}</p>
                       )}
                     </div>
                   ) : (
                     <p className="text-xs mt-1">{l.bulkUpload}</p>
                   )}
                </motion.div>
             </div>

             {/* Add Product Modal */}
             <AnimatePresence>
               {isAddingProduct && (
                 <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }}
                      onClick={() => setIsAddingProduct(false)}
                      className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
                    />
                    <motion.form
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 20 }}
                      onSubmit={handleAddProduct}
                      className="relative w-full max-w-xl bg-white rounded-[2rem] shadow-2xl flex flex-col max-h-[90vh]"
                    >
                      <div className="p-8 pb-0 flex justify-between items-center mb-2">
                        <h3 className="text-2xl font-bold">{editingProduct ? l.editProduct : l.newProduct}</h3>
                        <button type="button" onClick={() => { setIsAddingProduct(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-full">
                          <XCircle className="w-6 h-6" />
                        </button>
                      </div>

                      <div className="p-8 pt-4 overflow-y-auto space-y-6 flex-grow">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2 space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase">{l.productName}</label>
                            <input required className="input-field" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                          </div>
                          <div className="col-span-2 space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase">{l.productImage}</label>
                            <div className="flex gap-4">
                              <div className="relative group cursor-pointer">
                                <div className="w-24 h-24 rounded-2xl bg-gray-100 overflow-hidden flex-shrink-0 border-2 border-dashed border-gray-200 group-hover:border-[var(--accent)] transition-all flex items-center justify-center">
                                   {newProduct.images[0] ? (
                                     <img src={newProduct.images[0]} alt="Preview" className="w-full h-full object-cover" />
                                   ) : (
                                     <div className="flex flex-col items-center gap-1 text-gray-400">
                                        <Upload className="w-6 h-6" />
                                        <span className="text-[10px] font-bold">{l.upload}</span>
                                     </div>
                                   )}
                                </div>
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  className="absolute inset-0 opacity-0 cursor-pointer" 
                                  onChange={handleImageUpload}
                                />
                              </div>
                              <div className="flex-grow space-y-2">
                                <p className="text-[10px] text-gray-400 font-medium">{l.pasteUrl}</p>
                                <input 
                                  placeholder="Or paste https://images.unsplash.com/..." 
                                  className="input-field text-sm" 
                                  value={newProduct.images[0]?.startsWith('data:') ? '' : newProduct.images[0]} 
                                  onChange={e => setNewProduct({...newProduct, images: [e.target.value]})} 
                                />
                              </div>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase">{l.price} (ETB)</label>
                            <input type="number" required className="input-field" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase">{l.unit}</label>
                            <input required className="input-field" value={newProduct.unit} onChange={e => setNewProduct({...newProduct, unit: e.target.value})} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase">{l.moq}</label>
                            <input type="number" required className="input-field" value={newProduct.moq} onChange={e => setNewProduct({...newProduct, moq: Number(e.target.value)})} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase">Stock Level</label>
                            <input type="number" required className="input-field" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} />
                          </div>
                          <div className="col-span-2 space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase">{l.category}</label>
                            <select 
                              className="input-field" 
                              value={newProduct.category} 
                              onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                            >
                              {['Food & Grains', 'Household', 'Confectionery', 'Beverages', 'Personal Care', 'General'].map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 uppercase">{l.description}</label>
                          <textarea className="input-field min-h-[100px] py-3" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
                        </div>
                      </div>

                      <div className="p-8 pt-0 flex gap-4">
                        {editingProduct && (
                          <button 
                            type="button" 
                            disabled={isSubmittingProduct}
                            onClick={() => setProductPendingDelete(editingProduct)}
                            className="bg-red-50 text-red-600 px-6 py-4 rounded-2xl font-bold hover:bg-red-500 hover:text-white transition-all disabled:opacity-50"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={isSubmittingProduct}
                          className="btn-primary flex-grow py-4 text-lg shadow-xl shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                           {isSubmittingProduct ? l.saving : (editingProduct ? l.saveChanges : l.publish)}
                        </button>
                      </div>
                    </motion.form>
                 </div>
               )}
             </AnimatePresence>

             {/* Delete Product Confirmation Modal */}
             <AnimatePresence>
               {productPendingDelete && (
                 <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => {
                        if (isDeletingProduct) return;
                        setProductPendingDelete(null);
                      }}
                      className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92, y: 16 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.92, y: 16 }}
                      className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl border border-[var(--border)] p-8 space-y-6"
                    >
                      <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500">{l.deleteProductTitle}</p>
                        <h4 className="text-2xl font-black tracking-tight text-slate-900">{productPendingDelete.name}</h4>
                        <p className="text-sm text-slate-600">{l.deleteProductWarning}</p>
                        <p className="text-xs text-slate-400">{l.deleteProductPrompt}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={isDeletingProduct}
                          onClick={() => setProductPendingDelete(null)}
                          className="flex-1 py-3 rounded-2xl border border-[var(--border)] text-slate-600 hover:bg-gray-50 font-bold transition-all disabled:opacity-60"
                        >
                          {l.keepProduct}
                        </button>
                        <button
                          type="button"
                          disabled={isDeletingProduct}
                          onClick={() => handleDeleteProduct(productPendingDelete)}
                          className="flex-1 py-3 rounded-2xl bg-rose-600 text-white font-bold hover:bg-rose-700 transition-all disabled:opacity-60"
                        >
                          {isDeletingProduct ? l.deleting : l.deleteForever}
                        </button>
                      </div>
                    </motion.div>
                 </div>
               )}
             </AnimatePresence>
          </section>
        )}

        {/* Settings Modal */}
        <AnimatePresence>
          {isSettingsOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                onClick={() => setIsSettingsOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
              />
              <motion.form
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                onSubmit={handleUpdateSettings}
                className="relative w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <div>
                    <h3 className="text-2xl font-bold">{l.storeProfile}</h3>
                    <p className="text-xs text-gray-400 font-medium">{l.configureProfile}</p>
                  </div>
                  <button type="button" onClick={() => setIsSettingsOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-8 space-y-8 overflow-y-auto">
                  <div className="flex flex-col md:flex-row gap-8 items-center md:items-start border-b border-gray-100 pb-8">
                    <div className="relative group">
                       <div className="w-32 h-32 rounded-3xl bg-gray-100 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden group-hover:border-indigo-500 transition-all">
                          {settingsData.photoURL ? (
                            <img src={settingsData.photoURL} alt="Shop Logo" className="w-full h-full object-cover" />
                          ) : (
                            <div className="flex flex-col items-center text-gray-400">
                               <Upload className="w-8 h-8" />
                               <span className="text-[10px] font-bold mt-1 uppercase">{l.shopLogo}</span>
                            </div>
                          )}
                       </div>
                       <input 
                         type="file" 
                         accept="image/*" 
                         onChange={handleSettingsImageUpload}
                         className="absolute inset-0 opacity-0 cursor-pointer" 
                       />
                       <div className="absolute -bottom-2 -right-2 bg-white p-2 rounded-xl shadow-lg border border-gray-100 group-hover:scale-110 transition-transform">
                          <Edit2 className="w-4 h-4 text-indigo-600" />
                       </div>
                    </div>
                    <div className="flex-grow space-y-4 w-full">
                       <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 uppercase">Shop Name</label>
                          <input 
                            required 
                            className="input-field" 
                            value={settingsData.shopName} 
                            onChange={e => setSettingsData({...settingsData, shopName: e.target.value})} 
                            placeholder="e.g. Al-Najah Wholesale"
                          />
                       </div>
                       <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 uppercase">Owner Name</label>
                          <input 
                            required 
                            className="input-field" 
                            value={settingsData.displayName} 
                            onChange={e => setSettingsData({...settingsData, displayName: e.target.value})} 
                          />
                       </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase">Contact Phone</label>
                      <input 
                        required 
                        className="input-field" 
                        value={settingsData.phoneNumber} 
                        onChange={e => setSettingsData({...settingsData, phoneNumber: e.target.value})} 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase">Operating Hours</label>
                      <input 
                        className="input-field" 
                        value={settingsData.operatingHours} 
                        onChange={e => setSettingsData({...settingsData, operatingHours: e.target.value})} 
                        placeholder="e.g. Mon-Fri, 8AM - 8PM"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase">Min Order Value (ETB)</label>
                      <input 
                        type="number"
                        className="input-field" 
                        value={settingsData.minOrderValue} 
                        onChange={e => setSettingsData({...settingsData, minOrderValue: Number(e.target.value)})} 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase">Delivery Lead Time</label>
                      <select 
                        className="input-field" 
                        value={settingsData.deliveryLeadTime} 
                        onChange={e => setSettingsData({...settingsData, deliveryLeadTime: e.target.value})} 
                      >
                        <option value="Same Day">Same Day</option>
                        <option value="1-2 Days">1-2 Days</option>
                        <option value="3-5 Days">3-5 Days</option>
                        <option value="1 Week">1 Week</option>
                      </select>
                    </div>
                    <div className="col-span-2 space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase">Warehouse Address</label>
                      <textarea 
                        className="input-field min-h-[80px] py-3" 
                        value={settingsData.address} 
                        onChange={e => setSettingsData({...settingsData, address: e.target.value})}
                        placeholder="Complete location for logistics pick-up"
                      />
                    </div>
                  </div>

                  <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex gap-4 items-start">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-100">
                       <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-indigo-900">Verified Business Partner</h4>
                      <p className="text-[11px] text-indigo-600 leading-relaxed">Your business identity and license have been verified. This builds trust with retailers and enables access to wholesale credit facilities.</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 pt-4 border-t border-gray-50 flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => setIsSettingsOpen(false)} 
                    disabled={isSavingSettings}
                    className="px-8 py-4 rounded-2xl font-bold bg-gray-50 text-gray-400 hover:bg-gray-100 transition-all flex-grow disabled:opacity-50"
                  >
                     Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSavingSettings}
                    className="btn-primary flex-[2] py-4 shadow-xl shadow-indigo-100 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                     {isSavingSettings ? (
                       <>
                         <Clock className="w-5 h-5 animate-spin" /> Saving...
                       </>
                     ) : 'Save Store Profile'}
                  </button>
                </div>
              </motion.form>
            </div>
          )}
        </AnimatePresence>

        {activeTab === 'analytics' && (
          <section className="space-y-8 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Total Revenue', value: `${totalRevenue.toLocaleString()} ETB`, change: '+12.5%', icon: BarChart3, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                { label: 'Completed Orders', value: orders.filter(o => o.status === OrderStatus.DELIVERED).length || 24, change: '+5.2%', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Pending fulfillment', value: orders.filter(o => o.status !== OrderStatus.DELIVERED && o.status !== OrderStatus.CANCELLED).length || 4, change: '-2.4%', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-8 rounded-3xl border border-[var(--border)] shadow-sm">
                   <div className="flex justify-between items-start mb-4">
                      <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                         <stat.icon className="w-6 h-6" />
                      </div>
                      <span className={`text-xs font-bold ${stat.change.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>{stat.change}</span>
                   </div>
                   <h3 className="text-3xl font-bold">{stat.value}</h3>
                   <p className="text-sm text-[var(--muted)]">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[2rem] border border-[var(--border)] shadow-sm">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold">Revenue Performance</h3>
                  <button className="text-xs font-bold text-indigo-600 hover:underline">Last 7 Days</button>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2rem] border border-[var(--border)] shadow-sm">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold">Order Volume</h3>
                  <button className="text-xs font-bold text-gray-400 hover:underline">Download Report</button>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <Tooltip 
                        cursor={{ fill: '#F8FAFC' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                      />
                      <Bar dataKey="orders" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default SupplierDashboard;
