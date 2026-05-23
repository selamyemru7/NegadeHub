import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Product } from '../../types';
import { motion } from 'motion/react';
import { ChevronLeft, ShoppingCart, Minus, Plus, ShieldCheck, Truck, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const { addItem } = useCart();
  const { lang = 'EN' } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const labels = {
    EN: {
      loading: 'Loading...',
      notFound: 'Product not found',
      etb: 'ETB',
      reviews: 'reviews',
      verifiedVendor: 'Verified Wholesale Vendor',
      nextDayDel: 'Next Day Delivery Available',
      delSub: 'To all subcities in Addis Ababa',
      description: 'Description',
      descFallback: 'No description provided by the supplier. This is a bulk wholesale product focused on standard quality for local retailers.',
      selectQuantity: 'Select Quantity',
      moq: 'Minimum Order Quantity:',
      addToCart: 'Add to Wholesale Cart',
      addedToCart: 'Added to cart',
      outOfStock: 'Out of stock',
    },
    AM: {
      loading: 'በመጫን ላይ...',
      notFound: 'ምርት አልተገኘም',
      etb: 'ብር',
      reviews: 'ግምገማዎች',
      verifiedVendor: 'የተረጋገጠ የጅምላ አቅራቢ',
      nextDayDel: 'የነጋ አቅርቦት አለ',
      delSub: 'በአዲስ አበባ ለሚገኙ ሁሉም ክፍለ ከተሞች',
      description: 'መግለጫ',
      descFallback: 'በአቅራቢው ምንም መግለጫ አልተሰጠም። ይህ ለችርቻሮ ነጋዴዎች የተዘጋጀ የጅምላ ምርት ነው።',
      selectQuantity: 'ብዛት ይምረጡ',
      moq: 'አነስተኛ የትዕዛዝ መጠን:',
      addToCart: 'ወደ ጅምላ ቅርጫት ጨምር',
      addedToCart: 'ወደ ቅርጫት ታክሏል',
      outOfStock: 'ከክምችት ውጭ',
    }
  };

  const l = labels[lang];

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ ...docSnap.data(), productId: docSnap.id } as Product);
          setQuantity(docSnap.data().moq || 1);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div className="p-8 text-center">{l.loading}</div>;
  if (!product) return <div className="p-8 text-center uppercase tracking-widest font-mono">{l.notFound}</div>;

  const handleAddToCart = () => {
    if (!product || product.stock <= 0 || isAdding) return;
    setIsAdding(true);
    addItem(product, quantity);
    showToast(l.addedToCart, 'success');
    navigate('/retailer/cart');
  };

  return (
    <div className="min-h-screen bg-white pb-12">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur px-6 py-4 flex items-center justify-between border-b border-[var(--border)]">
        <Link to="/retailer" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h3 className="font-bold flex-grow text-center truncate px-4">{product.name}</h3>
        <Link to="/retailer/cart" className="p-2 hover:bg-gray-100 rounded-full transition-colors relative">
          <ShoppingCart className="w-6 h-6" />
        </Link>
      </header>

      <main className="max-w-4xl mx-auto p-0 md:p-8 md:grid md:grid-cols-2 md:gap-12">
        {/* Image Gallery */}
        <div className="relative aspect-square md:rounded-3xl overflow-hidden bg-gray-100 shadow-xl self-start">
          <img src={product.images?.[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=400&fit=crop'} alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Content */}
        <div className="p-6 space-y-8 md:p-0">
          <div className="space-y-4">
             <div className="flex items-center gap-2">
                <span className="text-[10px] bg-gray-100 px-2 py-1 rounded font-bold uppercase tracking-widest">{product.category}</span>
                <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold">
                  <Star className="w-3 h-3 fill-current" />
                  <span>4.8 (120 {l.reviews})</span>
                </div>
             </div>
             
             <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
             
             <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-[var(--accent)]">{product.price.toLocaleString()}</span>
                <span className="text-[var(--muted)]">{l.etb} / {product.unit}</span>
             </div>
          </div>

          <div className="space-y-4 p-4 bg-gray-50 rounded-2xl border border-dashed border-[var(--border)]">
             <div className="flex items-center gap-4 text-sm">
                <ShieldCheck className="w-5 h-5 text-green-600" />
                <div>
                   <p className="font-bold">{l.verifiedVendor}</p>
                   <p className="text-xs text-[var(--muted)]">{product.supplierName}</p>
                </div>
             </div>
             <div className="flex items-center gap-4 text-sm">
                <Truck className="w-5 h-5 text-blue-600" />
                <div>
                   <p className="font-bold">{l.nextDayDel}</p>
                   <p className="text-xs text-[var(--muted)]">{l.delSub}</p>
                </div>
             </div>
          </div>

          <div className="space-y-2">
             <h4 className="text-sm font-bold uppercase tracking-widest text-[var(--muted)]">{l.description}</h4>
             <p className="text-[var(--muted)] leading-relaxed">
               {product.description || l.descFallback}
             </p>
          </div>

          <div className="space-y-4 pt-6 border-t border-[var(--border)]">
             <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{l.selectQuantity}</span>
                <div className="flex items-center gap-4 bg-gray-100 p-2 rounded-2xl">
                   <button 
                     onClick={() => setQuantity(Math.max(product.moq, quantity - 1))}
                     className="p-2 bg-white rounded-xl shadow-sm hover:bg-gray-50 active:scale-95"
                   >
                     <Minus className="w-4 h-4" />
                   </button>
                   <span className="w-12 text-center font-bold">{quantity}</span>
                   <button 
                     onClick={() => setQuantity(Math.min(quantity + 1, Math.max(1, product.stock || quantity + 1)))}
                     className="p-2 bg-white rounded-xl shadow-sm hover:bg-gray-50 active:scale-95"
                   >
                     <Plus className="w-4 h-4" />
                   </button>
                </div>
             </div>
             
             <p className="text-[10px] text-[var(--muted)] text-right italic font-mono uppercase tracking-tighter">
                {l.moq} {product.moq} {product.unit}
             </p>

             <motion.button 
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={handleAddToCart}
               disabled={product.stock <= 0 || isAdding}
               className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-3 shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {product.stock <= 0 ? l.outOfStock : l.addToCart} <ShoppingCart className="w-5 h-5" />
             </motion.button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductDetails;
