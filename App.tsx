import React, { useState } from 'react';
import { 
  Home as HomeIcon, 
  ShoppingBasket, 
  Heart, 
  User, 
  Search, 
  Bell, 
  ChevronLeft, 
  Share2, 
  Play, 
  Verified, 
  AlertTriangle, 
  Plus, 
  Minus,
  ArrowRight,
  Trash2,
  Clock,
  CreditCard,
  Calendar,
  Layers,
  Smartphone,
  ShieldCheck,
  Lock,
  MapPin,
  Edit2,
  PlusCircle,
  Trash,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  History,
  Star,
  CheckCircle2,
  AlertCircle,
  Edit3,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES, PRODUCTS, Product, CartItem, Order, MOCK_ORDERS, MOCK_USER, UserProfile, Address, SearchHistoryItem, ScheduledOrder, MOCK_SEARCH_HISTORY } from './constants';

type Screen = 'welcome' | 'register' | 'home' | 'details' | 'cart' | 'payment' | 'activity' | 'profile' | 'search';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_USER);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(MOCK_USER.addresses.find(a => a.isDefault)?.id || '');
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>(MOCK_SEARCH_HISTORY);
  const [scheduledOrders, setScheduledOrders] = useState<ScheduledOrder[]>([]);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addToCart = (product: Product & { quantity?: number, deliveryType?: string, deliveryDate?: string, deliveryTime?: string, deliveryAddress?: string }) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing && !product.deliveryDate) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + (product.quantity || 1) } : item);
      }
      return [...prev, { ...product, quantity: product.quantity || 1 } as CartItem];
    });
  };

  const reorder = (order: Order) => {
    setCart(prev => {
      let newCart = [...prev];
      order.items.forEach(item => {
        const existing = newCart.find(c => c.id === item.id);
        if (existing) {
          newCart = newCart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + item.quantity } : c);
        } else {
          newCart.push({ ...item });
        }
      });
      return newCart;
    });
    setCurrentScreen('cart');
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
    showToast('Item removed successfully');
  };

  const updateCartItemDelivery = (id: string, scheduling: any) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, ...scheduling } : item));
    showToast('Delivery schedule updated successfully');
  };

  const updateScheduledOrder = (id: string, scheduling: any) => {
    setScheduledOrders(prev => prev.map(order => order.id === id ? { ...order, ...scheduling } : order));
    showToast('Delivery schedule updated successfully');
  };

  const removeFromScheduledOrders = (id: string) => {
    setScheduledOrders(prev => prev.filter(order => order.id !== id));
    showToast('Scheduled order removed successfully');
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen onLogin={() => setCurrentScreen('home')} onCreateAccount={() => setCurrentScreen('register')} />;
      case 'register':
        return <RegisterScreen onBack={() => setCurrentScreen('welcome')} onRegister={() => setCurrentScreen('home')} onLogin={() => setCurrentScreen('home')} />;
      case 'home':
        return (
          <HomeScreen 
            onProductClick={(p) => { setSelectedProduct(p); setCurrentScreen('details'); }} 
            onCartClick={() => setCurrentScreen('cart')}
            cartCount={cart.length}
            onChange={setCurrentScreen}
          />
        );
      case 'details':
        return selectedProduct ? (
          <DetailsScreen 
            product={selectedProduct} 
            onBack={() => setCurrentScreen('home')} 
            onAddToCart={(scheduling) => { 
              addToCart({ ...selectedProduct, ...scheduling }); 
              setCurrentScreen('cart'); 
            }}
            addresses={userProfile.addresses}
            onUpdateProfile={setUserProfile}
            userProfile={userProfile}
          />
        ) : null;
      case 'cart':
        return (
          <CartScreen 
            cart={cart} 
            onBack={() => setCurrentScreen('home')} 
            onUpdateQty={updateQuantity} 
            onRemove={removeFromCart} 
            onCheckout={() => setCurrentScreen('payment')}
            onSchedule={(order) => setScheduledOrders(prev => [...prev, order])}
            scheduledOrders={scheduledOrders}
            onUpdateDelivery={updateCartItemDelivery}
            onUpdateScheduledOrder={updateScheduledOrder}
            onRemoveScheduledOrder={removeFromScheduledOrders}
            addresses={userProfile.addresses}
          />
        );
      case 'payment':
        return (
          <PaymentScreen 
            onBack={() => setCurrentScreen('cart')} 
            total={cartTotal} 
            addresses={userProfile.addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={setSelectedAddressId}
            onAddAddress={() => setCurrentScreen('profile')}
            onConfirm={() => {
              alert('Order Placed Successfully!');
              setCart([]);
              setCurrentScreen('home');
            }}
          />
        );
      case 'activity':
        return <ActivityScreen orders={orders} onReorder={reorder} />;
      case 'profile':
        return (
          <ProfileScreen 
            profile={userProfile} 
            onUpdateProfile={setUserProfile}
            onBack={() => setCurrentScreen('home')}
          />
        );
      case 'search':
        return (
          <SearchScreen 
            history={searchHistory} 
            onClearHistory={() => setSearchHistory([])}
            onProductClick={(p) => { setSelectedProduct(p); setCurrentScreen('details'); }}
            onBack={() => setCurrentScreen('home')}
          />
        );
      default:
        return <WelcomeScreen onLogin={() => setCurrentScreen('home')} onCreateAccount={() => setCurrentScreen('register')} />;
    }
  };

  return (
    <div className="min-h-screen bg-background-light flex justify-center">
      <div className="w-full max-w-[430px] bg-white shadow-2xl min-h-screen relative overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
        
        {['home', 'cart', 'activity', 'profile', 'search'].includes(currentScreen) && (
          <BottomNav current={currentScreen === 'search' ? 'market' : currentScreen} onChange={(s) => setCurrentScreen(s === 'market' ? 'search' : s as Screen)} cartCount={cart.length} />
        )}

        <AnimatePresence>
          {toast && <Toast message={toast.message} type={toast.type} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// --- Screens ---

function WelcomeScreen({ onLogin, onCreateAccount }: { onLogin: () => void, onCreateAccount: () => void }) {
  return (
    <div className="flex-1 flex flex-col px-6 bg-gradient-to-b from-primary/10 via-background-light to-background-light">
      <div className="h-12 flex items-center justify-between">
        <span className="font-bold text-sm">9:41</span>
        <div className="flex gap-1.5">
          <div className="w-4 h-4 bg-slate-900 rounded-sm" />
          <div className="w-4 h-4 bg-slate-900 rounded-sm" />
          <div className="w-4 h-4 bg-slate-900 rounded-sm" />
        </div>
      </div>
      
      <div className="flex-grow flex flex-col items-center justify-center">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
          <div className="relative bg-primary p-6 rounded-full shadow-lg shadow-primary/20">
            <ShoppingBasket className="w-16 h-16 text-white" />
          </div>
        </div>
        
        <h1 className="text-slate-900 tracking-tight text-4xl font-extrabold leading-tight text-center pb-2">
          Productive Family
        </h1>
        <p className="text-slate-600 text-lg font-medium leading-relaxed max-w-[280px] text-center">
          A warm, community-driven food marketplace for home-cooked meals.
        </p>
      </div>
      
      <div className="pb-12 pt-6 flex flex-col gap-4">
        <button 
          onClick={onLogin}
          className="w-full h-14 bg-primary text-white text-lg font-bold rounded-xl shadow-lg shadow-primary/25 active:scale-[0.98] transition-transform"
        >
          Login
        </button>
        <button 
          onClick={onCreateAccount}
          className="w-full h-14 bg-primary/10 text-primary text-lg font-bold rounded-xl active:scale-[0.98] transition-transform"
        >
          Create Account
        </button>
        <p className="text-slate-400 text-sm text-center mt-4">
          By continuing, you agree to our Terms of Service
        </p>
      </div>
      
      <div className="flex justify-center pb-2">
        <div className="w-32 h-1.5 bg-slate-300 rounded-full"></div>
      </div>
    </div>
  );
}

function RegisterScreen({ onBack, onRegister, onLogin }: { onBack: () => void, onRegister: () => void, onLogin: () => void }) {
  return (
    <div className="flex-1 flex flex-col bg-white">
      <div className="flex items-center p-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h2 className="flex-1 text-center font-bold text-lg pr-10">Create Account</h2>
      </div>
      
      <div className="px-6 py-4 flex-1 overflow-y-auto scrollbar-hide">
        <h1 className="text-3xl font-extrabold mb-2">Join our family</h1>
        <p className="text-slate-500 mb-8">Start sharing and enjoying home-cooked meals today.</p>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">First Name</label>
            <input type="text" placeholder="e.g. Sarah" className="w-full h-14 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/50 outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Last Name</label>
            <input type="text" placeholder="e.g. Smith" className="w-full h-14 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/50 outline-none" />
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email Address</label>
            <input type="email" placeholder="sarah@example.com" className="w-full h-14 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/50 outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Phone Number</label>
            <input type="tel" placeholder="+1 (555) 000-0000" className="w-full h-14 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/50 outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Delivery Location</label>
            <div className="relative rounded-xl overflow-hidden h-40 bg-slate-100 border border-slate-200">
              <img src="https://picsum.photos/seed/map/400/200" alt="Map" className="w-full h-full object-cover opacity-50" />
              <div className="absolute inset-0 flex items-center justify-center">
                <MapPin className="w-8 h-8 text-primary" />
              </div>
              <div className="absolute bottom-4 left-4 right-4 bg-white p-3 rounded-lg shadow-sm flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>
                <span className="text-xs font-medium truncate">Al Olaya District, Riyadh</span>
              </div>
            </div>
          </div>
        </div>
        
        <p className="text-xs text-center text-slate-400 mt-6">
          By registering, you agree to our <span className="text-primary font-semibold">Terms of Service</span> and <span className="text-primary font-semibold">Privacy Policy</span>.
        </p>
        
        <button 
          onClick={onRegister}
          className="w-full h-14 bg-primary text-white font-bold rounded-xl mt-8 shadow-lg shadow-primary/20"
        >
          Register
        </button>
        
        <p className="text-center mt-6 mb-8">
          Already have an account? <button onClick={onLogin} className="text-primary font-bold">Login</button>
        </p>
      </div>
    </div>
  );
}

function HomeScreen({ onProductClick, onCartClick, cartCount, onChange }: { onProductClick: (p: Product) => void, onCartClick: () => void, cartCount: number, onChange: (s: Screen) => void }) {
  return (
    <div className="flex-1 flex flex-col bg-background-light pb-20">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden">
            <img src="https://picsum.photos/seed/avatar/100/100" alt="User" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Welcome back,</p>
            <p className="font-bold">Ahmed Ali</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onChange('search')} className="p-2 bg-white rounded-full shadow-sm">
            <Search className="w-6 h-6 text-slate-600" />
          </button>
          <button className="p-2 bg-white rounded-full shadow-sm relative">
            <Bell className="w-6 h-6 text-slate-600" />
            <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 space-y-6">
        {/* Live Kitchen Banner */}
        <div className="relative rounded-2xl overflow-hidden aspect-[16/9] shadow-lg">
          <img src="https://picsum.photos/seed/kitchen/800/450" alt="Live Kitchen" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute top-4 left-4 bg-primary px-3 py-1 rounded-full">
            <span className="text-[10px] font-bold text-white uppercase tracking-wider">Live Kitchen</span>
          </div>
          <div className="absolute bottom-4 left-4">
            <h3 className="text-white text-xl font-bold">Freshly Baked Honey Pastries</h3>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 bg-primary/80 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Play className="w-6 h-6 text-white fill-white" />
            </div>
          </div>
        </div>
        
        {/* Categories */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Categories</h2>
            <button className="text-primary text-sm font-semibold">View All</button>
          </div>
          <div className="flex gap-4 overflow-x-auto scrollbar-hide -mx-4 px-4">
            {CATEGORIES.map(cat => (
              <div key={cat.id} className="flex flex-col items-center gap-2 min-w-[80px]">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl">
                  {cat.icon}
                </div>
                <span className="text-xs font-semibold text-slate-600">{cat.name}</span>
              </div>
            ))}
          </div>
        </section>
        
        {/* Best Selling */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Best Selling</h2>
            <button className="text-primary text-sm font-semibold">See More</button>
          </div>
          <div className="flex gap-4 overflow-x-auto scrollbar-hide -mx-4 px-4">
            {PRODUCTS.slice(0, 4).map(product => (
              <div key={product.id} className="min-w-[180px]">
                <ProductCard product={product} onClick={() => onProductClick(product)} />
              </div>
            ))}
          </div>
        </section>
        
        {/* Community Favorites */}
        <section className="pb-8">
          <h2 className="text-xl font-bold mb-4">Community Favorites</h2>
          <div className="bg-primary/5 rounded-2xl p-4 flex gap-4 relative overflow-hidden">
            <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0">
              <img src={PRODUCTS[2].image} alt={PRODUCTS[2].name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-900">{PRODUCTS[2].name}</h3>
              <p className="text-xs text-slate-500 line-clamp-2 mb-2">{PRODUCTS[2].description}</p>
              <div className="flex items-center justify-between">
                <span className="text-primary font-bold">${PRODUCTS[2].price.toFixed(2)}</span>
                <div className="flex items-center">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                        <img src={`https://picsum.photos/seed/${i}/50/50`} alt="User" />
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-400 ml-2">+12 orders today</span>
                </div>
              </div>
            </div>
            <button className="absolute bottom-4 right-4 w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <ShoppingBasket className="w-6 h-6" />
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-slate-900 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold">3</div>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function DetailsScreen({ product, onBack, onAddToCart, addresses, onUpdateProfile, userProfile }: { 
  product: Product, 
  onBack: () => void, 
  onAddToCart: (scheduling?: any) => void,
  addresses: Address[],
  onUpdateProfile: (p: UserProfile) => void,
  userProfile: UserProfile
}) {
  const [qty, setQty] = useState(1);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [reviews, setReviews] = useState(product.reviews || []);
  
  // Delivery Scheduling State
  const [isAsap, setIsAsap] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses.find(a => a.isDefault)?.id || addresses[0]?.id || '');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddressLabel, setNewAddressLabel] = useState('');
  const [newAddressLine1, setNewAddressLine1] = useState('');

  const timeSlots = [
    '9:00 AM – 12:00 PM',
    '12:00 PM – 3:00 PM',
    '3:00 PM – 6:00 PM',
    '6:00 PM – 9:00 PM'
  ];

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });

  const handleSubmitReview = () => {
    if (userRating === 0) {
      alert('Please select a rating');
      return;
    }
    const newReview = {
      id: `r-${Date.now()}`,
      userName: 'You',
      rating: userRating,
      comment: userComment,
      date: new Date().toISOString().split('T')[0]
    };
    setReviews([newReview, ...reviews]);
    setUserRating(0);
    setUserComment('');
    alert('Review submitted! Thank you.');
  };

  const handleAddAddress = () => {
    if (!newAddressLabel || !newAddressLine1) return;
    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label: newAddressLabel,
      line1: newAddressLine1,
      isDefault: addresses.length === 0
    };
    onUpdateProfile({ ...userProfile, addresses: [...addresses, newAddr] });
    setSelectedAddressId(newAddr.id);
    setShowAddAddress(false);
    setNewAddressLabel('');
    setNewAddressLine1('');
  };

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);

  const handleAddToCart = () => {
    if (!isAsap && (!selectedDate || !selectedTimeSlot)) {
      alert('Please select delivery date and time');
      return;
    }
    if (!selectedAddressId) {
      alert('Please select a delivery address');
      return;
    }
    onAddToCart({
      quantity: qty,
      deliveryType: isAsap ? 'ASAP' : 'Scheduled',
      deliveryDate: isAsap ? 'Today (ASAP)' : selectedDate,
      deliveryTime: isAsap ? 'ASAP' : selectedTimeSlot,
      deliveryAddress: selectedAddress?.line1
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-white pb-32">
      <div className="flex items-center p-4 justify-between sticky top-0 z-10 bg-white/80 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h2 className="font-bold text-lg">Product Details</h2>
        <button className="p-2 hover:bg-slate-100 rounded-full">
          <Share2 className="w-6 h-6" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {/* Product Gallery */}
        <div className="relative h-[400px]">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
          </div>
          {product.oldPrice && (
            <div className="absolute top-4 left-4 bg-red-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
              20% OFF
            </div>
          )}
        </div>
        
        <div className="px-4 py-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h1 className="text-3xl font-bold">{product.name}</h1>
              <p className="text-primary font-bold text-xl mt-1">${product.price.toFixed(2)}</p>
            </div>
            <button className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Heart className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex items-center gap-3 py-4 border-y border-slate-100 my-4">
            <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden">
              <img src="https://picsum.photos/seed/chef/100/100" alt="Chef" />
            </div>
            <div className="flex-1">
              <p className="font-bold">Prepared by {product.chef}</p>
              <div className="flex items-center gap-1">
                <Verified className="w-4 h-4 text-primary" />
                <span className="text-xs text-slate-500">Verified Chef • {product.rating} stars</span>
              </div>
            </div>
          </div>

          {/* Video Section */}
          <div className="mb-6">
            <h3 className="font-bold text-lg mb-3">Preparation Video</h3>
            <div className="relative aspect-video rounded-2xl overflow-hidden">
              <img src="https://picsum.photos/seed/kitchen-prep/800/450" alt="Prep" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg">
                  <Play className="w-6 h-6 text-white fill-white" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="mb-6">
            <h3 className="font-bold text-lg mb-2">Ingredients</h3>
            <p className="text-slate-600 leading-relaxed">{product.description}</p>
          </div>
          
          <div className="mb-8 p-4 bg-orange-50 border border-orange-100 rounded-2xl flex gap-3">
            <AlertTriangle className="w-6 h-6 text-orange-600 shrink-0" />
            <div>
              <h3 className="text-orange-800 text-sm font-bold uppercase tracking-wider mb-1">Allergy Warning</h3>
              <p className="text-orange-700 text-sm">{product.allergies}</p>
            </div>
          </div>

          {/* Delivery Scheduling Section */}
          <section className="mb-8 space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg">Delivery Scheduling</h3>
            </div>

            {/* ASAP vs Scheduled */}
            <div className="flex gap-3">
              <button 
                onClick={() => setIsAsap(true)}
                className={`flex-1 py-4 rounded-2xl text-sm font-bold transition-all border ${
                  isAsap ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-slate-50 text-slate-500 border-transparent'
                }`}
              >
                Immediate (ASAP)
              </button>
              <button 
                onClick={() => setIsAsap(false)}
                className={`flex-1 py-4 rounded-2xl text-sm font-bold transition-all border ${
                  !isAsap ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-slate-50 text-slate-500 border-transparent'
                }`}
              >
                Schedule Date
              </button>
            </div>

            {!isAsap && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Date Picker */}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Delivery Date</p>
                  <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-2">
                    {days.map(date => {
                      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                      const fullDate = date.toISOString().split('T')[0];
                      return (
                        <button 
                          key={fullDate}
                          onClick={() => setSelectedDate(fullDate)}
                          className={`min-w-[80px] py-4 rounded-2xl flex flex-col items-center gap-1 transition-all border ${
                            selectedDate === fullDate ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white border-slate-100 text-slate-600'
                          }`}
                        >
                          <span className="text-[10px] font-bold uppercase opacity-60">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                          <span className="text-sm font-bold">{date.getDate()}</span>
                          <span className="text-[10px] font-bold opacity-60">{date.toLocaleDateString('en-US', { month: 'short' })}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slot Picker */}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Time Slot</p>
                  <div className="grid grid-cols-2 gap-3">
                    {timeSlots.map(slot => (
                      <button 
                        key={slot}
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`py-4 rounded-2xl text-xs font-bold transition-all border ${
                          selectedTimeSlot === slot ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white border-slate-100 text-slate-600'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </section>

          {/* Address Selection Section */}
          <section className="mb-8 space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg">Delivery Address</h3>
              </div>
              <button 
                onClick={() => setShowAddAddress(true)}
                className="text-primary text-xs font-bold flex items-center gap-1"
              >
                <PlusCircle className="w-4 h-4" /> Add New
              </button>
            </div>

            <div className="space-y-3">
              {addresses.map(addr => (
                <button 
                  key={addr.id}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`w-full p-4 rounded-2xl text-left transition-all border flex items-start gap-3 ${
                    selectedAddressId === addr.id ? 'bg-primary/5 border-primary shadow-sm' : 'bg-white border-slate-100'
                  }`}
                >
                  <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedAddressId === addr.id ? 'border-primary' : 'border-slate-200'
                  }`}>
                    {selectedAddressId === addr.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm">{addr.label}</span>
                      {addr.isDefault && <span className="text-[8px] font-bold bg-slate-900 text-white px-1.5 py-0.5 rounded uppercase tracking-tighter">Default</span>}
                    </div>
                    <p className="text-xs text-slate-500">{addr.line1}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Order Summary Section */}
          <section className="mb-8">
            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400">Order Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Product</span>
                  <span className="font-bold">{product.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Quantity</span>
                  <span className="font-bold">{qty}x</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Delivery</span>
                  <span className="font-bold text-primary">{isAsap ? 'Immediate (ASAP)' : `${selectedDate} @ ${selectedTimeSlot || '...'}`}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Address</span>
                  <span className="font-bold truncate max-w-[180px]">{selectedAddress?.line1 || 'Not selected'}</span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-2xl text-primary">${(product.price * qty).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Reviews Section */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Customer Reviews</h3>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-sm font-bold">{product.rating}</span>
                <span className="text-xs text-slate-400">({reviews.length})</span>
              </div>
            </div>

            {/* Add Review Form */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6">
              <p className="text-sm font-bold mb-3">Rate this product</p>
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setUserRating(star)}>
                    <Star className={`w-6 h-6 ${userRating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} />
                  </button>
                ))}
              </div>
              <textarea 
                placeholder="Share your experience..." 
                value={userComment}
                onChange={(e) => setUserComment(e.target.value)}
                className="w-full h-24 p-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/30 text-sm mb-3 resize-none"
              />
              <button 
                onClick={handleSubmitReview}
                className="w-full py-3 bg-slate-900 text-white text-xs font-bold rounded-xl uppercase tracking-wider"
              >
                Submit Review
              </button>
            </div>

            {/* Review List */}
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white p-4 rounded-2xl border border-slate-50 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-bold">{review.userName}</p>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-3 h-3 ${review.rating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400">{review.date}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Similar from {product.chef.split("'")[0]}</h3>
              <button className="text-primary text-sm font-semibold">See all</button>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-4">
              {PRODUCTS.filter(p => p.id !== product.id).map(p => (
                <div key={p.id} className="min-w-[140px] flex flex-col gap-2">
                  <div className="aspect-square rounded-xl overflow-hidden">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-sm font-bold truncate">{p.name}</p>
                  <p className="text-xs text-primary font-bold">${p.price.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer Actions */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 bg-white/80 backdrop-blur-md border-t border-slate-100 flex flex-col gap-3 z-20">
        <div className="flex gap-4">
          <div className="flex items-center bg-slate-100 rounded-xl px-2 h-14 border border-slate-200">
            <button onClick={() => setQty(q => Math.max(1, q - 1))} className="p-2 text-slate-500"><Minus className="w-5 h-5" /></button>
            <span className="px-3 font-bold text-lg">{qty}</span>
            <button onClick={() => setQty(q => q + 1)} className="p-2 text-primary"><Plus className="w-5 h-5" /></button>
          </div>
          <button 
            onClick={handleAddToCart}
            className="flex-1 bg-slate-900 text-white font-bold h-14 rounded-xl flex items-center justify-center gap-2 shadow-lg"
          >
            <ShoppingBasket className="w-6 h-6" />
            Add to Cart
          </button>
        </div>
        <button 
          onClick={handleAddToCart}
          className="w-full h-14 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform"
        >
          Order Now
        </button>
      </div>

      {/* Quick Add Address Modal */}
      <AnimatePresence>
        {showAddAddress && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddAddress(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-[430px] bg-white rounded-t-[40px] p-8 shadow-2xl"
            >
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-8" />
              <h3 className="text-2xl font-bold mb-6">Add New Address</h3>
              <div className="space-y-4 mb-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Address Label (e.g. Home, Office)</label>
                  <input 
                    type="text" 
                    value={newAddressLabel}
                    onChange={e => setNewAddressLabel(e.target.value)}
                    placeholder="Home"
                    className="w-full h-14 px-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Address Line 1</label>
                  <input 
                    type="text" 
                    value={newAddressLine1}
                    onChange={e => setNewAddressLine1(e.target.value)}
                    placeholder="Street name, District"
                    className="w-full h-14 px-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <button 
                onClick={handleAddAddress}
                className="w-full h-16 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20"
              >
                Save Address
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MonthlyDeliveryPlanner({ 
  cart, 
  onSchedule, 
  scheduledOrders,
  onEditOrder,
  onRemoveOrder
}: { 
  cart: CartItem[], 
  onSchedule: (o: ScheduledOrder) => void, 
  scheduledOrders: ScheduledOrder[],
  onEditOrder: (o: ScheduledOrder) => void,
  onRemoveOrder: (id: string) => void
}) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  const [recurring, setRecurring] = useState<'weekly' | 'monthly' | undefined>();
  const [orderToRemove, setOrderToRemove] = useState<string | null>(null);

  const daysInMonth = 31; // Simplified
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handleSchedule = () => {
    if (!selectedDate || cart.length === 0) return;
    
    const newOrder: ScheduledOrder = {
      id: `sch-${Date.now()}`,
      date: `2024-03-${selectedDate.padStart(2, '0')}`,
      timeSlot: selectedSlot,
      items: [...cart],
      recurring,
      status: 'scheduled'
    };
    onSchedule(newOrder);
    alert(`Order scheduled for March ${selectedDate}`);
  };

  return (
    <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
          <Calendar className="w-5 h-5" />
        </div>
        <h3 className="font-bold text-lg">Monthly Delivery Planner</h3>
      </div>

      <div className="space-y-4">
        <p className="text-xs font-bold text-slate-400 uppercase">Select Date (March)</p>
        <div className="grid grid-cols-7 gap-2">
          {days.map(d => {
            const dateStr = `2024-03-${d.toString().padStart(2, '0')}`;
            const isScheduled = scheduledOrders.some(o => o.date === dateStr);
            return (
              <button 
                key={d}
                onClick={() => setSelectedDate(d.toString())}
                className={`h-10 rounded-xl text-xs font-bold transition-all border ${
                  selectedDate === d.toString() ? 'bg-primary text-white border-primary shadow-md' : 
                  isScheduled ? 'bg-orange-50 text-primary border-primary/30' :
                  'bg-slate-50 text-slate-600 border-transparent hover:border-slate-200'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(['morning', 'afternoon', 'evening'] as const).map(slot => (
            <button 
              key={slot}
              onClick={() => setSelectedSlot(slot)}
              className={`py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
                selectedSlot === slot ? 'bg-primary text-white border-primary shadow-md' : 'bg-slate-50 text-slate-400 border-transparent'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button 
            onClick={() => setRecurring(recurring === 'weekly' ? undefined : 'weekly')}
            className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
              recurring === 'weekly' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-400 border-transparent'
            }`}
          >
            Weekly Recurring
          </button>
          <button 
            onClick={() => setRecurring(recurring === 'monthly' ? undefined : 'monthly')}
            className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
              recurring === 'monthly' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-400 border-transparent'
            }`}
          >
            Monthly Recurring
          </button>
        </div>

        <button 
          onClick={handleSchedule}
          disabled={!selectedDate || cart.length === 0}
          className="w-full h-14 bg-slate-900 text-white font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-50"
        >
          Schedule for March {selectedDate || '...'}
        </button>
      </div>

      {scheduledOrders.length > 0 && (
        <div className="pt-6 border-t border-slate-50">
          <p className="text-xs font-bold text-slate-400 uppercase mb-4">Scheduled Orders</p>
          <div className="space-y-3">
            {scheduledOrders.map(order => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{order.date}</p>
                    <p className="text-[10px] text-slate-400 uppercase font-bold">{order.timeSlot} • {order.items.length} items</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => onEditOrder(order)}
                    className="p-2 text-primary hover:bg-primary/5 rounded-lg"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setOrderToRemove(order.id)}
                    className="p-2 text-slate-300 hover:text-red-500 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <span className="text-[8px] font-bold px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full uppercase tracking-wider">
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence>
        {orderToRemove && (
          <ConfirmModal 
            title="Remove Scheduled Order?"
            message="Are you sure you want to remove this scheduled delivery?"
            onConfirm={() => {
              onRemoveOrder(orderToRemove);
              setOrderToRemove(null);
            }}
            onCancel={() => setOrderToRemove(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function CartScreen({ 
  cart, 
  onBack, 
  onUpdateQty, 
  onRemove, 
  onCheckout, 
  onSchedule, 
  scheduledOrders,
  onUpdateDelivery,
  onUpdateScheduledOrder,
  onRemoveScheduledOrder,
  addresses
}: { 
  cart: CartItem[], 
  onBack: () => void, 
  onUpdateQty: (id: string, d: number) => void, 
  onRemove: (id: string) => void, 
  onCheckout: () => void, 
  onSchedule: (o: ScheduledOrder) => void, 
  scheduledOrders: ScheduledOrder[],
  onUpdateDelivery: (id: string, scheduling: any) => void,
  onUpdateScheduledOrder: (id: string, scheduling: any) => void,
  onRemoveScheduledOrder: (id: string) => void,
  addresses: Address[]
}) {
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<CartItem | ScheduledOrder | null>(null);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      onRemove(itemToDelete);
      setItemToDelete(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-background-light pb-24">
      <div className="flex items-center justify-between p-4 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden">
            <img src="https://picsum.photos/seed/avatar/100/100" alt="User" />
          </div>
          <div>
            <p className="text-xs text-primary font-bold uppercase tracking-wider">Welcome back</p>
            <p className="font-bold">Sarah Jenkins</p>
          </div>
        </div>
        <button className="p-2 bg-orange-50 rounded-full relative">
          <Bell className="w-6 h-6 text-primary" />
          <div className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full border-2 border-white" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pt-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Your Kitchen Basket</h2>
          <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full">{cart.length} Items</span>
        </div>
        
        <div className="space-y-4">
          {cart.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl text-center">
              <ShoppingBasket className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500">Your basket is empty</p>
              <button onClick={onBack} className="text-primary font-bold mt-2">Go shopping</button>
            </div>
          ) : cart.map(item => (
            <div key={item.id} className="relative group">
              {/* Swipe Background */}
              <div className="absolute inset-0 bg-red-500 rounded-2xl flex items-center justify-end px-6">
                <Trash2 className="text-white w-6 h-6" />
              </div>

              <motion.div 
                drag="x"
                dragConstraints={{ left: -100, right: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) {
                    setItemToDelete(item.id);
                  }
                }}
                className="bg-white p-4 rounded-2xl flex gap-4 shadow-sm relative z-10"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-900">{item.name}</h3>
                      <button 
                        onClick={() => setEditingItem(item)}
                        className="text-[10px] font-bold text-primary uppercase tracking-wider px-2 py-1 bg-primary/5 rounded-lg"
                      >
                        Edit Delivery
                      </button>
                    </div>
                    <p className="text-primary font-bold">${item.price.toFixed(2)}</p>
                    {item.deliveryDate && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        <span className="text-[8px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">{item.deliveryType}</span>
                        <span className="text-[8px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded uppercase">{item.deliveryDate}</span>
                        {item.deliveryTime && <span className="text-[8px] font-bold bg-slate-900 text-white px-1.5 py-0.5 rounded uppercase">{item.deliveryTime}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center bg-slate-50 rounded-lg px-1 py-1 border border-slate-100">
                      <button onClick={() => onUpdateQty(item.id, -1)} className="p-1 text-slate-400"><Minus className="w-4 h-4" /></button>
                      <span className="px-3 font-bold text-sm">{item.quantity}</span>
                      <button onClick={() => onUpdateQty(item.id, 1)} className="p-1 text-primary"><Plus className="w-4 h-4" /></button>
                    </div>
                    <button onClick={() => setItemToDelete(item.id)} className="p-2 text-slate-300 hover:text-red-500">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          ))}
        </div>

        <MonthlyDeliveryPlanner 
          cart={cart} 
          onSchedule={onSchedule} 
          scheduledOrders={scheduledOrders}
          onEditOrder={setEditingItem}
          onRemoveOrder={onRemoveScheduledOrder}
        />
        
        <section>
          <h2 className="text-2xl font-bold mb-4">Live Track & History</h2>
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-lg">Order #8842</h3>
                  <span className="bg-orange-50 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">In Progress</span>
                </div>
                <p className="text-xs text-slate-500">From: Mama's Spices Kitchen</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            
            <div className="relative mb-8">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-3">
                <span className="text-primary">Preparing</span>
                <span className="text-slate-300">On the way</span>
                <span className="text-slate-300">Delivered</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '65%' }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="h-full bg-primary rounded-full relative"
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-4 border-primary rounded-full shadow-sm" />
                </motion.div>
              </div>
            </div>
            
            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <Smartphone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Estimated Arrival</p>
                  <p className="text-sm font-bold">25-30 mins</p>
                </div>
              </div>
              <button className="bg-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm border border-slate-100">
                Track Map
              </button>
            </div>
          </div>
        </section>
        
        <div className="space-y-2 pt-4">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="font-bold text-slate-900">${total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Delivery Fee</span>
            <span className="font-bold text-primary">Free</span>
          </div>
          <div className="flex justify-between text-2xl font-bold pt-4">
            <span>Total Amount</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
        
        <button 
          onClick={onCheckout}
          disabled={cart.length === 0}
          className="w-full h-16 bg-primary text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform disabled:opacity-50"
        >
          Proceed to Checkout <ArrowRight className="w-6 h-6" />
        </button>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {itemToDelete && (
          <ConfirmModal 
            title="Remove Item?"
            message="Are you sure you want to remove this item from your basket?"
            onConfirm={handleDeleteConfirm}
            onCancel={() => setItemToDelete(null)}
          />
        )}
      </AnimatePresence>

      {/* Edit Delivery Modal */}
      <AnimatePresence>
        {editingItem && (
          <EditDeliveryModal 
            item={editingItem}
            addresses={addresses}
            onClose={() => setEditingItem(null)}
            onSave={(scheduling) => {
              if ('status' in editingItem) {
                onUpdateScheduledOrder(editingItem.id, scheduling);
              } else {
                onUpdateDelivery(editingItem.id, scheduling);
              }
              setEditingItem(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DeliveryMap({ progress }: { progress: number }) {
  return (
    <div className="relative h-24 w-full bg-slate-100 rounded-2xl overflow-hidden mb-4 border border-slate-200">
      <img 
        src="https://picsum.photos/seed/map-mini/400/100" 
        alt="Map" 
        className="w-full h-full object-cover opacity-40 grayscale" 
      />
      <div className="absolute inset-0">
        {/* Path line */}
        <svg className="w-full h-full">
          <motion.path
            d="M 40 60 Q 150 20 250 70 T 380 40"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <motion.path
            d="M 40 60 Q 150 20 250 70 T 380 40"
            fill="none"
            stroke="#ee9d2b"
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: progress / 100 }}
            transition={{ duration: 2, ease: "easeInOut" }}
          />
        </svg>
        
        {/* Start Point (Restaurant) */}
        <div className="absolute left-[32px] top-[52px]">
          <div className="w-4 h-4 bg-white border-2 border-slate-300 rounded-full flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
          </div>
        </div>

        {/* Delivery Point (User) */}
        <div className="absolute right-[32px] top-[32px]">
          <div className="w-6 h-6 bg-white border-2 border-primary rounded-full flex items-center justify-center shadow-sm">
            <MapPin className="w-3 h-3 text-primary" />
          </div>
        </div>

        {/* Moving Courier */}
        <motion.div 
          className="absolute"
          initial={{ offsetDistance: "0%" }}
          animate={{ offsetDistance: `${progress}%` }}
          transition={{ duration: 2, ease: "easeInOut" }}
          style={{
            offsetPath: "path('M 40 60 Q 150 20 250 70 T 380 40')",
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg border-2 border-white">
            <Smartphone className="w-4 h-4 text-white" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function ActivityScreen({ orders, onReorder }: { orders: Order[], onReorder: (o: Order) => void }) {
  return (
    <div className="flex-1 flex flex-col bg-background-light pb-24">
      <div className="flex items-center justify-between p-4 bg-white">
        <h2 className="text-xl font-bold">Order History</h2>
        <button className="p-2 bg-slate-50 rounded-full">
          <Search className="w-5 h-5 text-slate-400" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pt-6 space-y-6">
        {orders.map(order => {
          const isInProgress = order.status === 'preparing' || order.status === 'delivering';
          
          return (
            <div key={order.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-50">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold">Order #{order.id}</h3>
                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      order.status === 'completed' ? 'bg-green-50 text-green-600' : 
                      order.status === 'preparing' ? 'bg-orange-50 text-orange-600' : 
                      order.status === 'delivering' ? 'bg-blue-50 text-blue-600' :
                      'bg-slate-50 text-slate-600'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{order.date}</p>
                </div>
                <p className="font-bold text-primary">${order.total.toFixed(2)}</p>
              </div>

              {isInProgress && (
                <div className="mb-4">
                  <DeliveryMap progress={order.progress} />
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-bold text-slate-600">Delivery Progress</p>
                    <p className="text-xs font-bold text-primary">{order.progress}%</p>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${order.progress}%` }}
                      transition={{ duration: 2, ease: "easeOut" }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                  {order.estimatedArrival && (
                    <div className="flex items-center gap-2 mt-3 text-slate-500">
                      <Clock className="w-3 h-3 text-primary" />
                      <span className="text-[10px] font-medium">Estimated arrival: {order.estimatedArrival}</span>
                    </div>
                  )}
                </div>
              )}
              
              <div className="flex gap-3 mb-4 overflow-x-auto scrollbar-hide">
                {order.items.map((item, idx) => (
                  <div key={idx} className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-100">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => onReorder(order)}
                  className="flex-1 h-12 bg-primary/10 text-primary font-bold rounded-xl text-sm active:scale-[0.98] transition-transform"
                >
                  Reorder
                </button>
                <button className="flex-1 h-12 bg-slate-50 text-slate-600 font-bold rounded-xl text-sm active:scale-[0.98] transition-transform">
                  View Details
                </button>
              </div>
            </div>
          );
        })}
        
        {orders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <ShoppingBasket className="w-16 h-16 mb-4 opacity-20" />
            <p>No orders yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product, onClick }: { product: Product, onClick: () => void, key?: string | number }) {
  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-50 active:scale-[0.98] transition-transform"
    >
      <div className="relative h-32">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        <button className="absolute top-2 right-2 p-1.5 bg-white/80 backdrop-blur-sm rounded-full">
          <Heart className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>
      <div className="p-3">
        <h4 className="text-sm font-bold truncate mb-1">{product.name}</h4>
        <div className="flex justify-between items-center">
          <span className="text-primary font-bold text-sm">${product.price.toFixed(2)}</span>
          <div className="flex items-center gap-1">
            <Verified className="w-3 h-3 text-blue-500" />
            <span className="text-[10px] text-slate-400 truncate max-w-[60px]">{product.chef.split(' ')[0]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SearchScreen({ history, onClearHistory, onProductClick, onBack }: { history: SearchHistoryItem[], onClearHistory: () => void, onProductClick: (p: Product) => void, onBack: () => void }) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const historyProducts = history.map(h => PRODUCTS.find(p => p.id === h.productId)).filter(Boolean) as Product[];
  
  const suggestions = query.length > 0 ? PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase()) || 
    p.chef.toLowerCase().includes(query.toLowerCase()) ||
    p.category.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5) : [];

  const filteredProducts = PRODUCTS.filter(p => {
    const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase()) || p.chef.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = activeCategory ? p.category === activeCategory : true;
    return matchesQuery && matchesCategory;
  });

  const categoriesWithHistory = CATEGORIES.map(cat => ({
    ...cat,
    items: historyProducts.filter(p => p.category === cat.id)
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="flex-1 flex flex-col bg-background-light pb-24">
      <div className="bg-white p-4 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search dishes, families..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-12 pl-10 pr-4 bg-slate-100 rounded-2xl border-none outline-none focus:ring-2 focus:ring-primary/30"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            )}
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-2xl border transition-colors ${showFilters ? 'bg-primary border-primary text-white' : 'bg-white border-slate-100 text-slate-400'}`}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="overflow-hidden border-t border-slate-50 pt-4"
          >
            <p className="text-xs font-bold text-slate-400 uppercase mb-3">Filters</p>
            <div className="flex flex-wrap gap-2">
              {['Price Range', 'Best Selling', 'Highest Rated', 'Discounted', 'New Arrivals'].map(f => (
                <button key={f} className="px-4 py-2 bg-slate-50 rounded-full text-xs font-bold text-slate-600 border border-slate-100">
                  {f}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pt-6 space-y-8">
        {query.length > 0 ? (
          <section className="space-y-4">
            {suggestions.length > 0 && (
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-3">Suggestions</p>
                <div className="space-y-3">
                  {suggestions.map(s => (
                    <button 
                      key={s.id} 
                      onClick={() => onProductClick(s)}
                      className="w-full flex items-center gap-3 text-left hover:bg-slate-50 p-2 rounded-xl transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden">
                        <img src={s.image} alt={s.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{s.name}</p>
                        <p className="text-[10px] text-slate-400">{s.chef}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              {filteredProducts.map(p => (
                <ProductCard key={p.id} product={p} onClick={() => onProductClick(p)} />
              ))}
            </div>
          </section>
        ) : (
          <>
            {history.length > 0 && (
              <section>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg">Recent Searches</h3>
                  <button onClick={onClearHistory} className="text-xs font-bold text-slate-400 hover:text-primary">Clear All</button>
                </div>
                
                <div className="space-y-4">
                  {categoriesWithHistory.map(cat => (
                    <div key={cat.id} className="bg-white rounded-3xl overflow-hidden border border-slate-50 shadow-sm">
                      <button 
                        onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{cat.icon}</span>
                          <span className="font-bold">{cat.name}</span>
                          <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500">{cat.items.length}</span>
                        </div>
                        {activeCategory === cat.id ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                      </button>
                      
                      <AnimatePresence>
                        {activeCategory === cat.id && (
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            exit={{ height: 0 }}
                            className="overflow-hidden bg-slate-50/50"
                          >
                            <div className="p-4 space-y-3">
                              {cat.items.map(p => (
                                <button 
                                  key={p.id} 
                                  onClick={() => onProductClick(p)}
                                  className="w-full flex items-center gap-3 text-left bg-white p-3 rounded-2xl shadow-sm border border-slate-100"
                                >
                                  <div className="w-12 h-12 rounded-xl overflow-hidden">
                                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm font-bold">{p.name}</p>
                                    <p className="text-[10px] text-slate-400">{p.chef}</p>
                                  </div>
                                  <History className="w-4 h-4 text-slate-300" />
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h3 className="font-bold text-lg mb-4">Popular Categories</h3>
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat.id}
                    className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-50 shadow-sm hover:border-primary/30 transition-all"
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="font-bold text-sm">{cat.name}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function ProfileScreen({ profile, onUpdateProfile, onBack }: { profile: UserProfile, onUpdateProfile: (p: UserProfile) => void, onBack: () => void }) {
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editedProfile, setEditedProfile] = useState(profile);

  const handleSaveInfo = () => {
    onUpdateProfile(editedProfile);
    setIsEditingInfo(false);
  };

  const handleAddAddress = () => {
    const newAddress: Address = {
      id: `addr-${Date.now()}`,
      label: 'New Address',
      line1: 'Enter Address Line 1',
      isDefault: profile.addresses.length === 0,
    };
    onUpdateProfile({ ...profile, addresses: [...profile.addresses, newAddress] });
  };

  const handleDeleteAddress = (id: string) => {
    onUpdateProfile({ ...profile, addresses: profile.addresses.filter(a => a.id !== id) });
  };

  const handleSetDefault = (id: string) => {
    onUpdateProfile({
      ...profile,
      addresses: profile.addresses.map(a => ({ ...a, isDefault: a.id === id }))
    });
  };

  const handleUpdateAddress = (id: string, field: keyof Address, value: string) => {
    onUpdateProfile({
      ...profile,
      addresses: profile.addresses.map(a => a.id === id ? { ...a, [field]: value } : a)
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-background-light pb-24">
      <div className="flex items-center p-4 justify-between sticky top-0 z-10 bg-white/80 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h2 className="font-bold text-lg">My Profile</h2>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pt-6 space-y-8">
        {/* Personal Information */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg">Personal Information</h3>
            <button 
              onClick={() => isEditingInfo ? handleSaveInfo() : setIsEditingInfo(true)}
              className="text-primary flex items-center gap-1 text-sm font-bold"
            >
              {isEditingInfo ? 'Save' : <><Edit2 className="w-4 h-4" /> Edit</>}
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">First Name</label>
                {isEditingInfo ? (
                  <input 
                    type="text" 
                    value={editedProfile.firstName} 
                    onChange={e => setEditedProfile({...editedProfile, firstName: e.target.value})}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50"
                  />
                ) : (
                  <p className="font-semibold">{profile.firstName}</p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Last Name</label>
                {isEditingInfo ? (
                  <input 
                    type="text" 
                    value={editedProfile.lastName} 
                    onChange={e => setEditedProfile({...editedProfile, lastName: e.target.value})}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50"
                  />
                ) : (
                  <p className="font-semibold">{profile.lastName}</p>
                )}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Phone Number</label>
              {isEditingInfo ? (
                <input 
                  type="text" 
                  value={editedProfile.phone} 
                  onChange={e => setEditedProfile({...editedProfile, phone: e.target.value})}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50"
                />
              ) : (
                <p className="font-semibold">{profile.phone}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
              {isEditingInfo ? (
                <input 
                  type="email" 
                  value={editedProfile.email} 
                  onChange={e => setEditedProfile({...editedProfile, email: e.target.value})}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50"
                />
              ) : (
                <p className="font-semibold">{profile.email}</p>
              )}
            </div>
          </div>
        </section>

        {/* Address Management */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg">Address Management</h3>
            <button 
              onClick={handleAddAddress}
              className="text-primary flex items-center gap-1 text-sm font-bold"
            >
              <PlusCircle className="w-4 h-4" /> Add New
            </button>
          </div>

          <div className="space-y-4">
            {profile.addresses.map(address => (
              <div key={address.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-50 relative group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <input 
                        type="text" 
                        value={address.label} 
                        onChange={e => handleUpdateAddress(address.id, 'label', e.target.value)}
                        className="font-bold text-slate-900 bg-transparent border-none outline-none focus:ring-0 p-0 h-auto"
                      />
                      {address.isDefault && <span className="text-[8px] font-bold text-primary uppercase bg-primary/10 px-2 py-0.5 rounded-full ml-2">Default</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleSetDefault(address.id)}
                      disabled={address.isDefault}
                      className={`text-[10px] font-bold px-3 py-1 rounded-lg border transition-colors ${address.isDefault ? 'bg-primary text-white border-primary' : 'text-slate-400 border-slate-100 hover:border-primary/50'}`}
                    >
                      Set Default
                    </button>
                    <button 
                      onClick={() => handleDeleteAddress(address.id)}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <input 
                    type="text" 
                    placeholder="Address Line 1"
                    value={address.line1} 
                    onChange={e => handleUpdateAddress(address.id, 'line1', e.target.value)}
                    className="w-full text-sm text-slate-600 bg-slate-50 rounded-xl px-4 py-3 border border-transparent focus:border-primary/30 outline-none"
                  />
                  <input 
                    type="text" 
                    placeholder="Address Line 2 (Optional)"
                    value={address.line2 || ''} 
                    onChange={e => handleUpdateAddress(address.id, 'line2', e.target.value)}
                    className="w-full text-sm text-slate-600 bg-slate-50 rounded-xl px-4 py-3 border border-transparent focus:border-primary/30 outline-none"
                  />
                  <input 
                    type="text" 
                    placeholder="Address Line 3 (Optional)"
                    value={address.line3 || ''} 
                    onChange={e => handleUpdateAddress(address.id, 'line3', e.target.value)}
                    className="w-full text-sm text-slate-600 bg-slate-50 rounded-xl px-4 py-3 border border-transparent focus:border-primary/30 outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function PaymentScreen({ onBack, total, addresses, selectedAddressId, onSelectAddress, onAddAddress, onConfirm }: { 
  onBack: () => void, 
  total: number, 
  addresses: Address[], 
  selectedAddressId: string, 
  onSelectAddress: (id: string) => void,
  onAddAddress: () => void,
  onConfirm: () => void
}) {
  const [method, setMethod] = useState('visa');
  const selectedAddress = addresses.find(a => a.id === selectedAddressId);
  
  return (
    <div className="flex-1 flex flex-col bg-background-light pb-32">
      <div className="flex items-center p-4 justify-between sticky top-0 z-10 bg-background-light/80 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h2 className="font-bold text-lg">Secure Payment</h2>
        <div className="w-10" />
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 space-y-6">
        {/* Address Selection Section */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">Delivery Address</h3>
            <button onClick={onAddAddress} className="text-primary text-sm font-bold flex items-center gap-1">
              <PlusCircle className="w-4 h-4" /> Add New
            </button>
          </div>
          <div className="space-y-3">
            {addresses.map(addr => (
              <div 
                key={addr.id}
                onClick={() => onSelectAddress(addr.id)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${selectedAddressId === addr.id ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white'}`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedAddressId === addr.id ? 'border-primary' : 'border-slate-300'}`}>
                      {selectedAddressId === addr.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{addr.label}</p>
                      <p className="text-xs text-slate-500">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Payment Method Section */}
        <section>
          <h3 className="font-bold text-lg mb-4">Payment Method</h3>
          <div className="space-y-3">
            {[
              { id: 'visa', name: 'Visa', icon: <CreditCard className="w-5 h-5" /> },
              { id: 'mastercard', name: 'Mastercard', icon: <CreditCard className="w-5 h-5" /> },
              { id: 'tabby', name: 'Tabby', sub: 'Pay in 4 installments', icon: <Calendar className="w-5 h-5" /> },
              { id: 'tamara', name: 'Tamara', sub: 'Split in 3 payments', icon: <Layers className="w-5 h-5" /> },
            ].map(m => (
              <div key={m.id}>
                <label 
                  className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer ${method === m.id ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white'}`}
                >
                  <input 
                    type="radio" 
                    name="payment" 
                    className="hidden" 
                    checked={method === m.id} 
                    onChange={() => setMethod(m.id)} 
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${method === m.id ? 'border-primary' : 'border-slate-300'}`}>
                    {method === m.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                    {m.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{m.name}</p>
                    {m.sub && <p className="text-[10px] text-slate-400">{m.sub}</p>}
                  </div>
                </label>

                {/* Card Details for Visa/Mastercard */}
                {method === m.id && (m.id === 'visa' || m.id === 'mastercard') && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="overflow-hidden mt-3 space-y-3 px-2"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Cardholder Name</label>
                      <input type="text" placeholder="John Doe" className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Card Number</label>
                      <input type="text" placeholder="0000 0000 0000 0000" className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Expiry Date</label>
                        <input type="text" placeholder="MM/YY" className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">CVV</label>
                        <input type="password" placeholder="***" className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary/50" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Final Confirmation Section */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50 space-y-4">
          <h3 className="font-bold text-lg border-b border-slate-50 pb-4">Order Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Selected Address</span>
              <span className="font-bold text-right max-w-[150px] truncate">{selectedAddress?.label || 'Not selected'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-bold uppercase">{method}</span>
            </div>
            <div className="pt-3 border-t border-slate-50 flex justify-between items-center">
              <span className="font-bold text-lg">Order Total</span>
              <span className="font-bold text-2xl text-primary">SAR {(total * 3.75).toFixed(2)}</span>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50 space-y-4">
          <div className="flex items-center gap-3 text-slate-600">
            <ShieldCheck className="w-5 h-5 text-green-500" />
            <p className="text-xs font-medium">PCI DSS Compliant & SSL Encrypted</p>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            By clicking "Confirm & Pay", you agree to our Terms of Service and Privacy Policy. Your payment information is processed securely.
          </p>
        </section>
      </div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 bg-white border-t border-slate-100 z-20">
        <button 
          onClick={onConfirm}
          className="w-full h-16 bg-primary text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform"
        >
          Confirm & Pay <ShieldCheck className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

// --- Components ---

function BottomNav({ current, onChange, cartCount }: { current: string, onChange: (s: string) => void, cartCount: number }) {
  const tabs = [
    { id: 'home', icon: HomeIcon, label: 'Home' },
    { id: 'market', icon: Search, label: 'Market' },
    { id: 'cart', icon: ShoppingBasket, label: 'Cart', badge: cartCount },
    { id: 'activity', icon: Clock, label: 'Activity' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-slate-100 flex justify-around items-center h-20 px-2 z-50">
      {tabs.map(tab => (
        <button 
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex flex-col items-center gap-1 flex-1 transition-colors ${current === tab.id ? 'text-primary' : 'text-slate-400'}`}
        >
          <div className="relative">
            <tab.icon className="w-6 h-6" />
            {tab.badge !== undefined && tab.badge > 0 && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-white text-[8px] font-bold rounded-full flex items-center justify-center border border-white">
                {tab.badge}
              </div>
            )}
          </div>
          <span className="text-[10px] font-bold">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

function ConfirmModal({ title, message, onConfirm, onCancel }: { title: string, message: string, onConfirm: () => void, onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-sm bg-white rounded-[32px] p-8 shadow-2xl text-center"
      >
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Trash2 className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-slate-500 text-sm mb-8">{message}</p>
        <div className="flex gap-3">
          <button 
            onClick={onCancel}
            className="flex-1 h-14 bg-slate-50 text-slate-600 font-bold rounded-2xl"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 h-14 bg-red-500 text-white font-bold rounded-2xl shadow-lg shadow-red-200"
          >
            Confirm
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function EditDeliveryModal({ item, addresses, onClose, onSave }: { item: CartItem | ScheduledOrder, addresses: Address[], onClose: () => void, onSave: (scheduling: any) => void }) {
  const [selectedDate, setSelectedDate] = useState((item as any).deliveryDate || (item as any).date || '');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState((item as any).deliveryTime || (item as any).timeSlot || '');
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '');

  const timeSlots = [
    '9:00 AM – 12:00 PM',
    '12:00 PM – 3:00 PM',
    '3:00 PM – 6:00 PM',
    '6:00 PM – 9:00 PM'
  ];

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });

  const isRestricted = (item as any).status === 'delivering' || (item as any).status === 'completed';

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="relative w-full max-w-[430px] bg-white rounded-t-[40px] p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-8" />
        <h3 className="text-2xl font-bold mb-2">Edit Delivery</h3>
        <p className="text-slate-400 text-sm mb-8">Update your delivery schedule for this item.</p>

        {isRestricted ? (
          <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold mb-8">
            This order is already {(item as any).status} and cannot be modified.
          </div>
        ) : (
          <div className="space-y-8">
            {/* Date Picker */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select New Date</p>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-2">
                {days.map(date => {
                  const fullDate = date.toISOString().split('T')[0];
                  return (
                    <button 
                      key={fullDate}
                      onClick={() => setSelectedDate(fullDate)}
                      className={`min-w-[80px] py-4 rounded-2xl flex flex-col items-center gap-1 transition-all border ${
                        selectedDate === fullDate ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white border-slate-100 text-slate-600'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase opacity-60">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                      <span className="text-sm font-bold">{date.getDate()}</span>
                      <span className="text-[10px] font-bold opacity-60">{date.toLocaleDateString('en-US', { month: 'short' })}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slot Picker */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select New Time Slot</p>
              <div className="grid grid-cols-2 gap-3">
                {timeSlots.map(slot => (
                  <button 
                    key={slot}
                    onClick={() => setSelectedTimeSlot(slot)}
                    className={`py-4 rounded-2xl text-xs font-bold transition-all border ${
                      selectedTimeSlot === slot ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white border-slate-100 text-slate-600'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Address Selection */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Delivery Address</p>
              <div className="space-y-3">
                {addresses.map(addr => (
                  <button 
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`w-full p-4 rounded-2xl text-left transition-all border flex items-start gap-3 ${
                      selectedAddressId === addr.id ? 'bg-primary/5 border-primary shadow-sm' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedAddressId === addr.id ? 'border-primary' : 'border-slate-300'
                    }`}>
                      {selectedAddressId === addr.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-sm block">{addr.label}</span>
                      <p className="text-xs text-slate-500">{addr.line1}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => onSave({ 
                deliveryDate: selectedDate, 
                date: selectedDate,
                deliveryTime: selectedTimeSlot,
                timeSlot: selectedTimeSlot,
                deliveryAddress: addresses.find(a => a.id === selectedAddressId)?.line1
              })}
              className="w-full h-16 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20"
            >
              Update Schedule
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function Toast({ message, type }: { message: string, type: 'success' | 'error' }) {
  return (
    <motion.div 
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[200] w-[90%] max-w-sm"
    >
      <div className={`p-4 rounded-2xl shadow-xl flex items-center gap-3 ${
        type === 'success' ? 'bg-slate-900 text-white' : 'bg-red-500 text-white'
      }`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
          type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-white/20 text-white'
        }`}>
          {type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
        </div>
        <p className="text-sm font-bold">{message}</p>
      </div>
    </motion.div>
  );
}
