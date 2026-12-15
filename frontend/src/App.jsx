const generateId = () => (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); });
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '/api';
const BIKES = ['ALL', 'Duke 200', 'Duke 250', 'Duke 390', 'RC 200', 'RC 390', '250 Adventure', '390 Adventure', '890 Duke R'];
const CATEGORIES = ['ALL', 'Exhaust', 'Suspension', 'Brakes', 'Protection', 'Ergonomics', 'Electronics', 'Drivetrain', 'Wheels', 'Maintenance', 'Touring'];

const INDIAN_CITIES = [
  { city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
  { city: 'Mysuru', state: 'Karnataka', pincode: '570001' },
  { city: 'Mangaluru', state: 'Karnataka', pincode: '575001' },
  { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' },
  { city: 'Coimbatore', state: 'Tamil Nadu', pincode: '641001' },
  { city: 'Madurai', state: 'Tamil Nadu', pincode: '625001' },
  { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
  { city: 'Pune', state: 'Maharashtra', pincode: '411001' },
  { city: 'Nagpur', state: 'Maharashtra', pincode: '440001' },
  { city: 'Hyderabad', state: 'Telangana', pincode: '500001' },
  { city: 'New Delhi', state: 'Delhi', pincode: '110001' },
  { city: 'Gurugram', state: 'Haryana', pincode: '122001' },
  { city: 'Noida', state: 'Uttar Pradesh', pincode: '201301' },
  { city: 'Kochi', state: 'Kerala', pincode: '682001' },
  { city: 'Thiruvananthapuram', state: 'Kerala', pincode: '695001' },
  { city: 'Kolkata', state: 'West Bengal', pincode: '700001' },
  { city: 'Jaipur', state: 'Rajasthan', pincode: '302001' },
  { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' },
  { city: 'Chandigarh', state: 'Chandigarh', pincode: '160017' },
  { city: 'Goa', state: 'Goa', pincode: '403001' }
];

const INITIAL_REVIEWS = [
  { user: 'Rohan S. (Bengaluru)', rating: 5, date: '12 Nov 2026', comment: 'Direct bolt-on fitment for my Duke 390. Build quality and finish are pure OEM standard.' },
  { user: 'Vikram M. (Pune)', rating: 5, date: '28 Nov 2026', comment: 'Installed in 20 minutes at home. Noticeable improvement in throttle response and looks killer.' },
  { user: 'Ananya K. (Chennai)', rating: 4, date: '04 Dec 2026', comment: 'Genuine KTM PowerParts packaging and fast delivery. Worth every rupee.' }
];

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const checkFieldOnBlur = (field, value, setErr, toast) => {
  const v = value.trim();
  if (!v) return;
  let msg = '';
  if (field === 'email' && !isValidEmail(v)) msg = 'Please Enter a Valid Email Address.';
  if (field === 'mobile' && v.length !== 10) msg = 'Please Enter a Valid 10-Digit Mobile Number.';
  if (field === 'pincode' && v.length !== 6) msg = 'Please Enter a Valid 6-Digit Pincode.';
  if (field === 'card' && v.length !== 16) msg = 'Please Enter a Valid 16-Digit Card Number.';
  if (field === 'cvv' && v.length !== 3) msg = 'Please Enter a Valid 3-Digit CVV.';
  if (msg) {
    if (setErr) setErr(msg);
    if (toast) toast('✗ ' + msg);
  }
};
const onlyAlphabets = (val) => val.replace(/[^a-zA-Z\s]/g, '').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const onlyDigits = (val, max) => val.replace(/\D/g, '').slice(0, max);
const onlyAlphanumericAddr = (val) => val.replace(/[^a-zA-Z0-9\s,.\-#/]/g, '').replace(/\b[a-z]/g, (c) => c.toUpperCase());

function ProductImageSlider({ product, onOpen, heightClass = 'h-44', compact = false }) {
  const [slide, setSlide] = useState(1);

  const prevSlide = (e) => {
    e.stopPropagation();
    setSlide((prev) => (prev === 1 ? 3 : prev - 1));
  };

  const nextSlide = (e) => {
    e.stopPropagation();
    setSlide((prev) => (prev % 3) + 1);
  };

  return (
    <div onClick={() => onOpen(product)} className="relative overflow-hidden rounded-lg mb-3 bg-zinc-950 group cursor-pointer">
      <img
        src={`/images/${product.sku}_${slide}.jpg`}
        alt={product.name}
        className={`w-full ${heightClass} object-cover transition-transform duration-300 group-hover:scale-105`}
      />
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous Photo"
        className={`cursor-pointer absolute left-1.5 top-1/2 -translate-y-1/2 ${compact ? 'w-6 h-6 text-xs' : 'w-7 h-7 text-sm'} rounded-full bg-black/70 hover:bg-orange-600 text-white font-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition`}
      >
        ‹
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next Photo"
        className={`cursor-pointer absolute right-1.5 top-1/2 -translate-y-1/2 ${compact ? 'w-6 h-6 text-xs' : 'w-7 h-7 text-sm'} rounded-full bg-black/70 hover:bg-orange-600 text-white font-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition`}
      >
        ›
      </button>
      <div onClick={(e) => e.stopPropagation()} className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/65 px-2 py-1 rounded-full">
        {[1, 2, 3].map((dot) => (
          <button
            key={dot}
            type="button"
            onClick={() => setSlide(dot)}
            aria-label={`Photo ${dot}`}
            className={`cursor-pointer h-1.5 rounded-full transition-all ${slide === dot ? 'w-4 bg-orange-500' : 'w-1.5 bg-white/65 hover:bg-white'}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [selectedBike, setSelectedBike] = useState('ALL');
  const [savedGarageBike, setSavedGarageBike] = useState('');
  const [bikeDropdownOpen, setBikeDropdownOpen] = useState(false);
  const [garageDropdownOpen, setGarageDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [view, setView] = useState('HOME');
  const [activeProduct, setActiveProduct] = useState(null);
  const [activeImgIndex, setActiveImgIndex] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [toastMsg, setToastMsg] = useState('');
  const [formError, setFormError] = useState('');

  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  const [user, setUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [authMode, setAuthMode] = useState('SIGNIN');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [loginForm, setLoginForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [forgotForm, setForgotForm] = useState({ email: '', mobile: '', newPassword: '' });

  const [adminToken, setAdminToken] = useState('');
  const [adminData, setAdminData] = useState({ orders: [], users: [], enquiries: [] });
  const [adminTab, setAdminTab] = useState('ORDERS');
  const [selectedAdminMonth, setSelectedAdminMonth] = useState('ALL');
  const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);
  const [adminMode, setAdminMode] = useState('LOGIN');
  const [adminForm, setAdminForm] = useState({ email: '', password: '' });
  const [adminForgotForm, setAdminForgotForm] = useState({ email: 'admin@ktmpitshop.in', newPassword: '' });
  const [showAdminPassBox, setShowAdminPassBox] = useState(false);
  const [adminRefreshMsg, setAdminRefreshMsg] = useState('');
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminSuccess, setAdminSuccess] = useState('');

  const [addressForm, setAddressForm] = useState({ fullName: '', mobile: '', street: '', city: '', state: '', pincode: '' });
  const [cart, setCart] = useState([]);
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [cardDetails, setCardDetails] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() => generateId());

  const [activePolicy, setActivePolicy] = useState(null);
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= 20) setNavVisible(true);
      else if (y > lastScrollY.current) setNavVisible(true);
      else setNavVisible(false);
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const [aiStep, setAiStep] = useState('ASK_NAME');
  const [aiUser, setAiUser] = useState({ name: '', mobile: '' });
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState([
    { sender: 'ai', text: 'Hi! Welcome to KTM ChatBot. Before we check parts, what is your name?' }
  ]);
  const chatBoxRef = useRef(null);
  const chatEndRef = useRef(null);
  useEffect(() => {
    axios.get(`${API}/products`, { params: { bike: selectedBike, category: selectedCategory, q: search } })
      .then(res => setProducts(res.data))
      .catch(() => setProducts([]));
  }, [selectedBike, selectedCategory, search]);

  useEffect(() => {
    if (aiOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, aiOpen]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (aiOpen && chatBoxRef.current && !chatBoxRef.current.contains(e.target)) setAiOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [aiOpen]);

    useEffect(() => {
    const onKey = (e) => {
      if (view !== 'PRODUCT') return;
      if (e.key === 'ArrowRight') setActiveImgIndex(prev => (prev % 3) + 1);
      if (e.key === 'ArrowLeft') setActiveImgIndex(prev => (prev === 1 ? 3 : prev - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view]);

  const navigateTo = (nextView) => {
    setFormError('');
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHomeAndReset = () => {
    setSelectedBike('ALL');
    setSavedGarageBike('');
    setSelectedCategory('ALL');
    setSearch('');
    navigateTo('HOME');
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const openProductDetail = (product) => {
    setActiveProduct(product);
    setActiveImgIndex(1);
    setIsZoomed(false);
    navigateTo('PRODUCT');
  };

  const handleBuyNow = (product) => {
    setBuyNowItem(product);
    if (user) {
      setAddressForm({ fullName: '', mobile: '', street: '', city: '', state: '', pincode: '' });
      navigateTo('ADDRESS');
    } else {
      setAuthMode('SIGNIN');
      setAuthError('');
      setAuthSuccess('');
      setLoginForm({ name: '', email: '', mobile: '', password: '' });
      navigateTo('LOGIN');
    }
  };

  const addToCart = (product, silent = false) => {
    setCart(prev => {
      const found = prev.find(i => i.id === product.id);
      return found ? prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i) : [...prev, { ...product, qty: 1 }];
    });
    if (!silent) showToast("✓ Added to Cart");
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter(i => i.qty > 0));
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const checkoutItems = buyNowItem ? [{ ...buyNowItem, qty: 1 }] : cart;
  const checkoutSubtotal = buyNowItem ? buyNowItem.price : subtotal;

  const handleSaveGarage = async (bike) => {
    setSavedGarageBike(bike);
    setSelectedBike(bike || 'ALL');
    if (bike) {
      navigateTo('CATALOG');
      await axios.post(`${API}/garage`, { email: user?.email || 'guest@ktm.in', bikeModel: bike });
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (!loginForm.name.trim()) return setAuthError('Please enter your full name.');
    if (loginForm.mobile.length !== 10) return setAuthError('Please Enter a Valid 10-Digit Mobile Number.');
    if (!isValidEmail(loginForm.email)) return setAuthError('Please Enter a Valid Email Address.');
    if (loginForm.password.length < 4) return setAuthError('Please create a password (minimum 4 characters).');
    try {
      const res = await axios.post(`${API}/auth/register`, {
        fullName: onlyAlphabets(loginForm.name.trim()),
        mobile: loginForm.mobile,
        email: loginForm.email,
        password: loginForm.password
      });
      setAuthSuccess(res.data.message);
      setLoginForm({ name: '', email: '', mobile: '', password: '' });
      setAuthMode('SIGNIN');
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Account registration failed.');
    }
  };
  
  const openUserProfile = async (activeUser) => {
    try {
      const res = await axios.get(`${API}/user/profile`, { params: { email: activeUser.email } });
      setUserOrders(res.data.orders || []);
    } catch {
      setUserOrders([]);
    }
    navigateTo('PROFILE');
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (!isValidEmail(loginForm.email)) return setAuthError('Please Enter a Valid Email Address.');
    if (!loginForm.password.trim()) return setAuthError('Please enter your password.');
    try {
      const res = await axios.post(`${API}/auth/login`, { email: loginForm.email, password: loginForm.password });
      setUser(res.data);
      setAddressForm({ fullName: '', mobile: '', street: '', city: '', state: '', pincode: '' });
      navigateTo((buyNowItem || cart.length > 0) ? 'ADDRESS' : 'HOME');
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Wrong email or password.');
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (!isValidEmail(forgotForm.email)) return setAuthError('Please Enter a Valid Email Address.');
    if (forgotForm.mobile.length !== 10) return setAuthError('Please Enter a Valid 10-Digit Mobile Number.');
    if (forgotForm.newPassword.length < 4) return setAuthError('Please enter a new password (minimum 4 characters).');
    try {
      const res = await axios.post(`${API}/auth/forgot-password`, forgotForm);
      setAuthSuccess(res.data.message);
      setForgotForm({ email: '', mobile: '', newPassword: '' });
      setLoginForm({ name: '', email: '', mobile: '', password: '' });
      setAuthMode('SIGNIN');
    } catch (err) {
      setAuthError(err.response?.data?.error || 'User not present with this email and mobile number.');
    }
  };

  const loadAdminDashboard = async (token) => {
    const res = await axios.get(`${API}/admin/orders`, { headers: { 'X-Admin-Token': token } });
    setAdminData(res.data);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminSuccess('');
    if (!isValidEmail(adminForm.email)) return setAdminError('Please enter a valid admin email address.');
    if (!adminForm.password.trim()) return setAdminError('Please enter admin password.');
    try {
      const res = await axios.post(`${API}/admin/login`, adminForm);
      setAdminToken(res.data.token);
      await loadAdminDashboard(res.data.token);
      navigateTo('ADMIN');
    } catch (err) {
      setAdminError(err.response?.data?.error || 'Invalid Admin Email or Password.');
    }
  };

  const handleAdminForgotSubmit = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminSuccess('');
    if (!isValidEmail(adminForgotForm.email)) return setAdminError('Please enter a valid admin email address.');
    if (adminForgotForm.newPassword.length < 4) return setAdminError('Please enter a new password (minimum 4 characters).');
    try {
      const res = await axios.post(`${API}/admin/change-password`, adminForgotForm);
      setAdminSuccess(res.data.message);
      setAdminForgotForm({ email: '', newPassword: '' });
      setAdminForm({ email: '', password: '' });
      setAdminMode('LOGIN');
    } catch (err) {
      setAdminError(err.response?.data?.error || 'Admin account not found.');
    }
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!addressForm.fullName.trim()) return setFormError('Please enter the recipient full name.');
    if (addressForm.mobile.length !== 10) return setFormError('Please Enter a Valid 10-Digit Mobile Number.');
    if (!addressForm.street.trim()) return setFormError('Please enter your house number and street address.');
    if (!addressForm.city.trim()) return setFormError('Please enter your city or town.');
    if (!addressForm.state.trim()) return setFormError('Please enter your state.');
    if (addressForm.pincode.length !== 6) return setFormError('Please Enter a Valid 6-Digit Pincode.');
    setIdempotencyKey(generateId());
    navigateTo('PAYMENT');
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setFormError('');
    if (paymentMethod === 'CARD') {
      if (cardDetails.number.length !== 16) return setFormError('Please Enter a Valid 16-Digit Card Number.');
      if (!cardDetails.name.trim()) return setFormError('Please enter the cardholder name.');
      if (cardDetails.expiry.length < 4) return setFormError('Please enter a valid card expiry date (MM/YY).');
      if (cardDetails.cvv.length !== 3) return setFormError('Please Enter a Valid 3-Digit CVV.');
    }
    if (paymentMethod === 'UPI' && upiId.trim() && !upiId.includes('@')) return setFormError('Please enter a valid UPI ID.');
    setProcessing(true);
    const fullAddr = `${addressForm.fullName} (${addressForm.mobile}), ${addressForm.street}, ${addressForm.city}, ${addressForm.state} - ${addressForm.pincode}`;
    setTimeout(async () => {
      try {
        const res = await axios.post(`${API}/orders/checkout`, {
          userEmail: user.email,
          shippingAddress: fullAddr,
          paymentMethod,
          totalAmount: checkoutSubtotal,
          items: checkoutItems.map(c => ({ productId: c.id, productName: c.name, quantity: c.qty, price: c.price }))
        }, { headers: { 'Idempotency-Key': idempotencyKey } });
        setCompletedOrder(res.data);
        if (buyNowItem) setBuyNowItem(null); else setCart([]);
        navigateTo('SUCCESS');
      } catch (err) {
        setFormError(err.response?.data?.error || 'Order failed.');
      } finally {
        setProcessing(false);
      }
    }, 1400);
  };

  const handleAiSend = async (e) => {
    e.preventDefault();
    const text = aiInput.trim();
    if (!text) return;
    setAiMessages(prev => [...prev, { sender: 'user', text }]);
    setAiInput('');
    if (aiStep === 'ASK_NAME') {
      if (/^(hi|hello|hey|hii)$/i.test(text)) {
        setAiMessages(prev => [...prev, { sender: 'ai', text: 'Hi there! Please enter your name so I can assist you.' }]);
        return;
      }
      setAiUser(prev => ({ ...prev, name: text }));
      setAiStep('ASK_MOBILE');
      setAiMessages(prev => [...prev, { sender: 'ai', text: `Nice to meet you, ${text}! Please enter your 10-digit mobile number.` }]);
      return;
    }
    if (aiStep === 'ASK_MOBILE') {
      if (text.length !== 10) {
        setAiMessages(prev => [...prev, { sender: 'ai', text: 'Please Enter a Valid 10-Digit Mobile Number.' }]);
        return;
      }
      setAiUser(prev => ({ ...prev, mobile: text }));
      setAiStep('READY');
      setAiMessages(prev => [...prev, { sender: 'ai', text: `Thank you ${aiUser.name}! How can I help you today? Ask about any KTM bike or part.` }]);
      axios.post(`${API}/ai/advisor`, {
        userName: aiUser.name || 'Rider',
        mobile: text,
        bikeModel: savedGarageBike || selectedBike || 'ALL',
        question: 'New Rider Enquiry Registered'
      }).catch(() => {});
      return;
    }
    try {
      const res = await axios.post(`${API}/ai/advisor`, {
        userName: aiUser.name || user?.name || 'Rider',
        mobile: aiUser.mobile || user?.mobile || 'N/A',
        bikeModel: savedGarageBike || selectedBike || 'ALL',
        question: text
      });
      setAiMessages(prev => [...prev, { sender: 'ai', text: res.data.reply }]);
    } catch (err) {
      setAiMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I could not reach the KTM Pitshop server right now. Please try again in a moment!' }]);
    }
  };
  const suggestions = search.trim()
    ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.compatibleBike.toLowerCase().includes(search.toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="min-h-screen min-w-[1280px] bg-gray-100 text-gray-900 flex flex-col">
      {toastMsg && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] sm:w-auto max-w-md text-center text-white px-4 sm:px-6 py-3 rounded-xl shadow-2xl font-bold text-xs sm:text-sm ${toastMsg.startsWith("✗") ? "bg-red-600 border border-red-400" : "bg-green-700 border border-green-500"}`}>
          {toastMsg}
        </div>
      )}

      <header className="bg-zinc-950 text-white px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-40">
        <div onClick={goHomeAndReset} className="cursor-pointer flex items-center gap-2.5 group">
          <img src="/ktm-logo.svg" alt="KTM Pitshop Logo" className="w-9 h-9 md:w-10 md:h-10 group-hover:rotate-12 transition duration-300" />
          <div className="leading-none">
            <div className="flex items-center gap-1">
              <span className="bg-orange-600 font-black px-2 py-0.5 rounded text-sm md:text-base tracking-wider">KTM</span>
              <span className="font-black text-lg md:text-xl tracking-tight">PITSHOP<span className="text-orange-500 text-xs ml-0.5"></span></span>
            </div>
            <p className="text-[9px] text-gray-400 tracking-widest uppercase mt-0.5">Ready to Race Store</p>
          </div>
        </div>

        <div className="relative flex-1 max-w-2xl flex">
          <div className="relative">
            <button
              type="button"
              onClick={() => setBikeDropdownOpen(prev => !prev)}
              onBlur={() => setTimeout(() => setBikeDropdownOpen(false), 180)}
              className="cursor-pointer h-full bg-gray-200 hover:bg-orange-500 hover:text-white text-black text-xs font-bold px-2.5 sm:px-3.5 rounded-l border-r border-gray-300 flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150"
            >
              <span>{selectedBike === 'ALL' ? 'All Bikes' : selectedBike}</span>
              <span className="text-[10px]">▼</span>
            </button>
            {bikeDropdownOpen && (
              <div className="absolute left-0 top-full mt-1 w-44 sm:w-52 max-w-[85vw] max-h-64 overflow-y-auto bg-white text-black border border-gray-300 rounded-xl shadow-2xl z-50 py-1">
                {BIKES.map(b => (
                  <button
                    key={b}
                    type="button"
                    onMouseDown={() => {
                      setSelectedBike(b);
                      setSavedGarageBike(b === 'ALL' ? '' : b);
                      setBikeDropdownOpen(false);
                      navigateTo('CATALOG');
                    }}
                    className={`cursor-pointer w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-orange-500 hover:text-white transition-colors duration-150 flex items-center justify-between ${selectedBike === b ? 'bg-orange-100 text-orange-700 font-black' : ''}`}
                  >
                    <span>{b === 'ALL' ? 'All Bikes' : `KTM ${b}`}</span>
                    {selectedBike === b && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <input
            value={search}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            onChange={e => { setSearch(e.target.value); setShowSuggestions(true); }}
            placeholder="Search Exhaust, Brembo, WP Fork, Crash Guard..."
            className="flex-1 px-3 py-2 text-black bg-white text-sm outline-none"
          />
          <button onClick={() => navigateTo('CATALOG')} className="cursor-pointer bg-orange-500 hover:bg-orange-600 px-4 font-bold rounded-r text-black text-sm">Go</button>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white text-black border rounded-lg shadow-2xl z-50 overflow-hidden">
              {suggestions.map(item => (
                <div key={item.id} onMouseDown={() => { openProductDetail(item); setShowSuggestions(false); }} className="flex items-center gap-3 px-3 py-2 hover:bg-orange-50 cursor-pointer border-b last:border-b-0">
                  <img loading="lazy" decoding="async" src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate">{item.name}</p>
                    <p className="text-[11px] text-gray-500">Fits: KTM {item.compatibleBike}</p>
                  </div>
                  <span className="text-xs font-black text-orange-600">₹{item.price.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm">
          <button
            onClick={() => {
              if (adminToken) { loadAdminDashboard(adminToken); navigateTo('ADMIN'); }
              else { setAdminMode('LOGIN'); setAdminError(''); setAdminSuccess(''); setAdminForm({ email: '', password: '' }); setAdminForgotForm({ email: '', newPassword: '' }); navigateTo('ADMIN_LOGIN'); }
            }}
            className="cursor-pointer border border-orange-500/70 hover:bg-orange-600 text-orange-400 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"
          >
            Admin
          </button>
          <button
            onClick={() => {
              if (user) { openUserProfile(user); }
              else { setAuthMode('SIGNIN'); setAuthError(''); setAuthSuccess(''); setLoginForm({ name: '', email: '', mobile: '', password: '' }); setForgotForm({ email: '', mobile: '', newPassword: '' }); navigateTo('LOGIN'); }
            }}
            className="cursor-pointer text-left hover:bg-zinc-900 px-2.5 py-1 rounded-lg border border-transparent hover:border-zinc-700 transition"
          >
            <p className="text-[11px] text-gray-400">Hello, {user ? user.name : 'Sign in'}</p>
            <p className="font-bold text-white">Account</p>
          </button>
          <button onClick={() => navigateTo('CART')} className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition">
            <span>🛒 Cart</span>
            <span className="bg-orange-500 text-black px-2 py-0.5 rounded-full text-xs font-black">{cart.reduce((s, i) => s + i.qty, 0)}</span>
          </button>
        </div>
      </header>

      <div className="bg-zinc-900 text-white px-4 md:px-6 py-2 flex flex-wrap justify-between items-center gap-2 border-b border-orange-600 text-xs md:text-sm">
        <div className="flex items-center gap-2">
          <span className="bg-orange-600 text-[11px] font-bold px-2 py-0.5 rounded">MY GARAGE</span>
          <span>{savedGarageBike ? `Verified Fitment: KTM ${savedGarageBike}` : 'Choose Your Bike Model To Verify Fitment:'}</span>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setGarageDropdownOpen(prev => !prev)}
            onBlur={() => setTimeout(() => setGarageDropdownOpen(false), 180)}
            className="cursor-pointer bg-gray-200 hover:bg-orange-500 hover:text-white text-black text-xs font-bold px-3 sm:px-4 py-1.5 rounded-lg border border-gray-300 flex items-center gap-2 whitespace-nowrap transition-colors duration-150"
          >
            <span>{savedGarageBike ? `KTM ${savedGarageBike}` : 'Choose Your Bike'}</span>
            <span className="text-[10px]">▼</span>
          </button>
          {garageDropdownOpen && (
            <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1 w-48 sm:w-52 max-w-[85vw] max-h-64 overflow-y-auto bg-white text-black border border-gray-300 rounded-xl shadow-2xl z-50 py-1">
              <button
                type="button"
                onMouseDown={() => {
                  handleSaveGarage('');
                  setGarageDropdownOpen(false);
                }}
                className={`cursor-pointer w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-orange-500 hover:text-white transition-colors duration-150 flex items-center justify-between ${!savedGarageBike ? 'bg-orange-100 text-orange-700 font-black' : ''}`}
              >
                <span>Choose Your Bike</span>
                {!savedGarageBike && <span>✓</span>}
              </button>
              {BIKES.filter(b => b !== 'ALL').map(b => (
                <button
                  key={b}
                  type="button"
                  onMouseDown={() => {
                    handleSaveGarage(b);
                    setGarageDropdownOpen(false);
                  }}
                  className={`cursor-pointer w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-orange-500 hover:text-white transition-colors duration-150 flex items-center justify-between ${savedGarageBike === b ? 'bg-orange-100 text-orange-700 font-black' : ''}`}
                >
                  <span>KTM {b}</span>
                  {savedGarageBike === b && <span>✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-zinc-800 text-gray-200 px-4 md:px-6 py-2 flex gap-2 md:gap-4 overflow-x-auto text-xs font-semibold">
        <button onClick={goHomeAndReset} className={`cursor-pointer px-3 py-1 rounded whitespace-nowrap ${view === 'HOME' ? 'bg-orange-600 text-white' : 'hover:bg-zinc-700'}`}>Home</button>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => { setSelectedCategory(cat); navigateTo('CATALOG'); }} className={`cursor-pointer px-3 py-1 rounded whitespace-nowrap ${view === 'CATALOG' && selectedCategory === cat ? 'bg-orange-600 text-white' : 'hover:bg-zinc-700'}`}>
            {cat === 'ALL' ? 'All Parts' : cat}
          </button>
        ))}
      </div>
      {view === 'HOME' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-10">
          <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-orange-700 text-white rounded-2xl p-6 md:p-10 shadow-xl grid grid-cols-12 gap-6 items-center">
            <div className="col-span-7 space-y-4">
              <span className="bg-orange-600 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">Official KTM PowerParts Store</span>
              <h1 className="text-2xl md:text-4xl font-black leading-tight">READY TO RACE PERFORMANCE &amp; OEM UPGRADES</h1>
              <p className="text-sm text-gray-300">Precision-engineered Akrapovic Exhausts, WP APEX Suspension, Brembo Brakes, and Touring Protection—guaranteed 100% Bolt-on Fitment for Your KTM.</p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button onClick={() => { setSelectedBike('ALL'); setSelectedCategory('ALL'); navigateTo('CATALOG'); }} className="cursor-pointer bg-orange-500 hover:bg-orange-600 text-black font-black px-6 py-3 rounded-lg text-sm shadow">Shop All Parts</button>
                <button onClick={() => setAiOpen(true)} className="cursor-pointer bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3 rounded-lg text-sm border border-white/20 inline-flex items-center gap-2"><img src="/chatbot-logo.svg" alt="ChatBot" className="w-6 h-6 rounded-full shadow-sm" /><span>KTM ChatBot</span></button>
              </div>
            </div>
            <div className="col-span-5 grid grid-cols-2 gap-3">
              {products.slice(0, 4).map(item => (
                <div key={item.id} onClick={() => openProductDetail(item)} className="bg-zinc-900/90 border border-white/15 rounded-xl p-2.5 cursor-pointer hover:border-orange-500 transition">
                  <ProductImageSlider product={item} onOpen={openProductDetail} heightClass="h-24" compact={true} />
                  <p className="text-[11px] font-bold truncate text-white">{item.name}</p>
                  <p className="text-xs font-black text-orange-400">₹{item.price.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-black mb-4">Shop by KTM Motorcycle Model</h2>
            <div className="grid grid-cols-4 gap-4">
              {BIKES.filter(b => b !== 'ALL').map((bike, idx) => {
                const samplePart = products.find(p => p.compatibleBike === bike) || products[idx];
                return (
                  <div key={bike} onClick={() => { setSelectedBike(bike); setSelectedCategory('ALL'); navigateTo('CATALOG'); }} className="bg-white border hover:border-orange-500 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition group">
                    {samplePart && (
                      <div className="h-28 overflow-hidden bg-zinc-900">
                        <img loading="lazy" decoding="async" src={samplePart.imageUrl} alt={bike} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      </div>
                    )}
                    <div className="p-3 text-center">
                      <p className="text-[11px] font-bold text-orange-600 uppercase">KTM</p>
                      <p className="font-black text-sm md:text-base">{bike}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">Explore Parts →</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg md:text-xl font-black">Top-Rated Performance Parts</h2>
              <button onClick={() => navigateTo('CATALOG')} className="cursor-pointer text-sm font-bold text-orange-600 hover:underline">View All Parts →</button>
            </div>
            <div className="grid grid-cols-4 gap-4 md:gap-5">
              {products.slice(0, 8).map(p => (
                <div key={p.id} className="w-full bg-white border rounded-xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition">
                  <div>
                    <ProductImageSlider product={p} onOpen={openProductDetail} heightClass="h-44" />
                    <span className="inline-flex items-center w-fit text-[11px] font-bold px-2.5 py-1 rounded bg-orange-100 text-orange-800 leading-none">Fits: KTM {p.compatibleBike}</span>
                    <h3 onClick={() => openProductDetail(p)} className="font-bold text-sm mt-2 cursor-pointer hover:text-orange-600 line-clamp-2">{p.name}</h3>
                    <p className="text-xs text-yellow-600 font-semibold mt-1">★ {p.rating} ({p.reviewCount})</p>
                    <p className="text-lg font-black mt-1">₹{p.price.toLocaleString()}</p>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button onClick={() => addToCart(p)} className="cursor-pointer w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded-full text-xs transition">Add to Cart</button>
                    <button onClick={() => handleBuyNow(p)} className="cursor-pointer w-full bg-orange-500 hover:bg-orange-600 text-black font-bold py-2 rounded-full text-xs transition">Buy Now</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}
      {view === 'CATALOG' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-5">
            <h2 className="text-base md:text-lg font-bold">
              {products.length} Parts Found {selectedBike !== 'ALL' ? `for KTM ${selectedBike}` : ''} {selectedCategory !== 'ALL' ? `in ${selectedCategory}` : ''}
            </h2>
            {(selectedBike !== 'ALL' || selectedCategory !== 'ALL' || search) && (
              <button onClick={() => { setSelectedBike('ALL'); setSavedGarageBike(''); setSelectedCategory('ALL'); setSearch(''); }} className="cursor-pointer text-xs font-bold text-orange-600 underline">Reset Filters</button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-4 md:gap-5">
            {products.map(p => {
              const fits = !savedGarageBike || p.compatibleBike === savedGarageBike;
              return (
                <div key={p.id} className="w-full bg-white border rounded-xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition">
                  <div>
                    <div className="relative">
                      <ProductImageSlider product={p} onOpen={openProductDetail} heightClass="h-44" />
                      
                    </div>
                    <span className={`inline-flex items-center gap-1 w-fit text-[11px] font-bold px-2.5 py-1 rounded-md leading-none ${fits ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>
                      {savedGarageBike ? (fits ? `✓ Fits Your ${savedGarageBike}` : `✗ Fits ${p.compatibleBike}`) : `Fits: KTM ${p.compatibleBike}`}
                    </span>
                    <h3 onClick={() => openProductDetail(p)} className="font-bold text-sm mt-2 cursor-pointer hover:text-orange-600">{p.name}</h3>
                    <p className="text-xs text-yellow-600 font-semibold mt-1">★ {p.rating} ({p.reviewCount} reviews)</p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-xl font-black">₹{p.price.toLocaleString()}</span>
                      <span className="text-xs text-gray-400 line-through">₹{p.mrp.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-green-700 mt-1">In stock ({p.stockCount} left)</p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <button onClick={() => openProductDetail(p)} className="cursor-pointer w-full border border-gray-300 hover:bg-gray-50 font-semibold py-1.5 rounded-full text-xs">View Details &amp; Reviews</button>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => addToCart(p)} className="cursor-pointer w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded-full text-xs transition">Add to Cart</button>
                      <button onClick={() => handleBuyNow(p)} className="cursor-pointer w-full bg-orange-500 hover:bg-orange-600 text-black font-bold py-2 rounded-full text-xs transition">Buy Now</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {view === 'PRODUCT' && activeProduct && (
        <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 space-y-8">
          <button onClick={() => navigateTo('CATALOG')} className="cursor-pointer text-sm font-bold text-orange-600 hover:underline">← Back to Results</button>

          <div className="bg-white border rounded-xl p-4 sm:p-6 grid grid-cols-12 gap-6 shadow-sm">
            <div className="col-span-6 flex flex-col-reverse sm:flex-row gap-3">
              <div className="flex sm:flex-col gap-2 justify-center sm:justify-start">
                {[1, 2, 3].map(idx => (
                  <img
                    key={idx}
                    src={`/images/${activeProduct.sku}_${idx}.jpg`}
                    alt={`Angle ${idx}`}
                    onMouseEnter={() => setActiveImgIndex(idx)}
                    onClick={() => setActiveImgIndex(idx)}
                    className={`w-16 h-16 md:w-20 md:h-20 object-cover rounded-lg cursor-pointer border-2 transition ${activeImgIndex === idx ? 'border-orange-600 ring-2 ring-orange-200' : 'border-gray-200 opacity-75 hover:opacity-100'}`}
                  />
                ))}
              </div>
              <div className="flex-1">
                <div className="relative overflow-hidden rounded-xl border bg-zinc-950 group">
                  <div
                    onMouseEnter={() => setIsZoomed(true)}
                    onMouseLeave={() => { setIsZoomed(false); setZoomOrigin('50% 50%'); }}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = ((e.clientX - rect.left) / rect.width) * 100;
                      const y = ((e.clientY - rect.top) / rect.height) * 100;
                      setZoomOrigin(`${x}% ${y}%`);
                    }}
                    onClick={() => setIsZoomed(prev => !prev)}
                    className={`w-full h-72 md:h-96 overflow-hidden ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
                  >
                    <img
                      src={`/images/${activeProduct.sku}_${activeImgIndex}.jpg`}
                      alt={activeProduct.name}
                      style={{
                        transformOrigin: zoomOrigin,
                        transform: isZoomed ? 'scale(1.45)' : 'scale(1)'
                      }}
                      className="w-full h-full object-cover transition-transform duration-150 ease-out"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveImgIndex(prev => (prev === 1 ? 3 : prev - 1))}
                    aria-label="Previous Photo"
                    className="cursor-pointer absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-orange-600 text-white font-black text-lg flex items-center justify-center shadow-lg transition"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImgIndex(prev => (prev % 3) + 1)}
                    aria-label="Next Photo"
                    className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-orange-600 text-white font-black text-lg flex items-center justify-center shadow-lg transition"
                  >
                    ›
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full">
                    {[1, 2, 3].map(dot => (
                      <button
                        key={dot}
                        type="button"
                        onClick={() => setActiveImgIndex(dot)}
                        aria-label={`Slide ${dot}`}
                        className={`cursor-pointer h-2.5 rounded-full transition-all ${activeImgIndex === dot ? 'w-6 bg-orange-500' : 'w-2.5 bg-white/60 hover:bg-white'}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-center text-xs text-gray-500 mt-2">{activeImgIndex} of 3</p>
              </div>
            </div>

            <div className="col-span-3 space-y-3">
              <span className="inline-block bg-orange-100 text-orange-800 text-xs font-bold px-2.5 py-1 rounded">SKU: {activeProduct.sku}</span>
              <h1 className="text-xl md:text-2xl font-black">{activeProduct.name}</h1>
              <p className="text-sm text-yellow-600 font-bold">★ {activeProduct.rating} out of 5 ({activeProduct.reviewCount} global ratings)</p>
              <hr />
              <div>
                <span className="text-2xl font-black text-red-700">₹{activeProduct.price.toLocaleString()}</span>
                <span className="text-xs text-gray-500 ml-2 line-through">M.R.P.: ₹{activeProduct.mrp.toLocaleString()}</span>
                <p className="text-xs text-gray-500">Inclusive of All GST Taxes</p>
              </div>
              <div className="bg-green-50 border border-green-300 px-3 py-2.5 rounded-lg text-xs text-green-900 font-semibold flex items-center gap-2">
                <span className="text-green-600 font-black text-sm shrink-0">✓</span>
                <span>Guaranteed Direct Bolt-On Fitment for KTM {activeProduct.compatibleBike}</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{activeProduct.description}</p>
            </div>

            <div className="col-span-3 border rounded-xl p-4 sm:p-5 h-fit space-y-3 bg-gray-50">
              <p className="text-2xl font-black">₹{activeProduct.price.toLocaleString()}</p>
              <p className="text-xs text-green-700 font-bold">FREE Prime Pitstop Delivery</p>
              <p className="text-sm font-bold text-green-700">In Stock ({activeProduct.stockCount} units ready)</p>
              <button onClick={() => addToCart(activeProduct)} className="cursor-pointer w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2.5 rounded-full text-sm shadow-sm">Add to Cart</button>
              <button
                onClick={() => handleBuyNow(activeProduct)}
                className="cursor-pointer w-full bg-orange-500 hover:bg-orange-600 text-black font-bold py-2.5 rounded-full text-sm shadow-sm transition"
              >
                Buy Now
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-xl p-4 md:p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-black">Verified Rider Reviews ({reviews.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reviews.map((rev, i) => (
                <div key={i} className="border rounded-lg p-4 bg-gray-50 space-y-1">
                  <p className="font-bold text-sm">{rev.user}</p>
                  <p className="text-xs text-yellow-600 font-bold">{'★'.repeat(rev.rating)} • Verified Purchase</p>
                  <p className="text-[11px] text-gray-400">{rev.date}</p>
                  <p className="text-xs text-gray-700 pt-1">{rev.comment}</p>
                </div>
              ))}
            </div>
            <form
              noValidate
              onSubmit={e => {
                e.preventDefault();
                if (!newReviewText.trim()) return showToast('✗ Please enter your review comment first.');
                setReviews(prev => [{ user: `${user?.name || 'KTM Rider'} (Verified)`, rating: Number(newReviewRating), date: 'Just now', comment: newReviewText }, ...prev]);
                setNewReviewText('');
                showToast('✓ Thank you! Your review has been posted.');
              }}
              className="pt-3 border-t flex flex-wrap gap-2"
            >
              <select value={newReviewRating} onChange={e => setNewReviewRating(e.target.value)} className="cursor-pointer border rounded px-3 py-2 text-xs font-bold">
                <option value={5}>5 ★</option>
                <option value={4}>4 ★</option>
                <option value={3}>3 ★</option>
              </select>
              <input value={newReviewText} onChange={e => setNewReviewText(onlyAlphanumericAddr(e.target.value))} placeholder="Write Your Review About Fitment and Performance..." className="flex-1 min-w-[200px] border rounded px-3 py-2 text-xs" />
              <button type="submit" className="cursor-pointer bg-zinc-900 text-white px-4 py-2 rounded text-xs font-bold">Post Review</button>
            </form>
          </div>
        </main>
      )}
      {view === 'ADMIN_LOGIN' && (
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-950 text-white p-6 md:p-8 border border-orange-600 rounded-2xl shadow-xl space-y-4">
            <span className="bg-orange-600 text-[10px] font-black px-2.5 py-1 rounded uppercase">Staff Access</span>
            <h2 className="text-2xl font-black">KTM Pitshop Admin Login</h2>
            <p className="text-xs text-gray-400">Sign in to Inspect Customer Orders, Revenue, and Registered Riders.</p>
            {adminError && <div className="bg-red-950 border border-red-500 text-red-300 text-xs font-bold p-3 rounded-lg">✗ {adminError}</div>}

            <form noValidate autoComplete="off" onSubmit={handleAdminLogin} className="space-y-3">
              <div>
                <label className="text-xs font-bold block mb-1 text-gray-300">Admin Email <span className="text-orange-500 font-black">*</span></label>
                <input type="email" autoComplete="off" value={adminForm.email} onBlur={() => checkFieldOnBlur('email', adminForm.email, setAdminError, showToast)} onChange={e => { setAdminError(''); setAdminForm({ ...adminForm, email: e.target.value }); }} placeholder="Enter Admin Email Address" className="w-full bg-zinc-900 border border-zinc-700 p-2.5 rounded-lg text-sm text-white" />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1 text-gray-300">Admin Password <span className="text-orange-500 font-black">*</span></label>
                <input type="password" autoComplete="new-password" value={adminForm.password} onChange={e => setAdminForm({ ...adminForm, password: e.target.value })} placeholder="Enter Admin Password" className="w-full bg-zinc-900 border border-zinc-700 p-2.5 rounded-lg text-sm text-white" />
              </div>
              <button type="submit" className="cursor-pointer w-full bg-orange-600 hover:bg-orange-700 py-2.5 rounded-lg font-black text-sm text-white mt-2 transition">
                Admin Login
              </button>
            </form>
          </div>
        </main>
      )}

      {view === 'ADMIN' && adminToken && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h1 className="text-2xl font-black">KTM Pitshop Admin Dashboard</h1>
              {adminRefreshMsg && <p className="text-xs font-bold text-green-700 mt-1">{adminRefreshMsg}</p>}
              <p className="text-xs text-gray-500">Orders &amp; Registered Customer Accounts</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setShowAdminPassBox(prev => !prev); setAdminError(''); setAdminSuccess(''); setAdminForgotForm({ email: 'admin@ktmpitshop.in', newPassword: '' }); }}
                className="cursor-pointer bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition shadow-sm"
              >
                🔑 {showAdminPassBox ? 'Close Password Form' : 'Change Password'}
              </button>
              <button
                onClick={async () => { await loadAdminDashboard(adminToken); setAdminRefreshMsg('✓ Order list refreshed'); showToast('✓ Order list refreshed'); setTimeout(() => setAdminRefreshMsg(''), 3000); }}
                className="cursor-pointer bg-zinc-900 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition shadow-sm"
              >
                ↻ Refresh Orders
              </button>
              <button
                onClick={() => { setAdminToken(''); setShowAdminPassBox(false); goHomeAndReset(); }}
                className="cursor-pointer bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition shadow-sm"
              >
                Logout
              </button>
            </div>
          </div>

          {showAdminPassBox && (
            <div className="bg-white border border-orange-300 rounded-xl p-5 max-w-md shadow-sm space-y-3">
              <h3 className="text-sm font-black text-orange-600">Change Admin Password</h3>
              {adminError && <div className="bg-red-50 border border-red-300 text-red-700 text-xs font-bold p-2.5 rounded-lg">✗ {adminError}</div>}
              {adminSuccess && <div className="bg-green-50 border border-green-300 text-green-800 text-xs font-bold p-2.5 rounded-lg">✓ {adminSuccess}</div>}
              <form noValidate autoComplete="off" onSubmit={handleAdminForgotSubmit} className="space-y-3">
                <div>
                  <label className="text-xs font-bold block mb-1">New Admin Password <span className="text-red-600 font-black">*</span></label>
                  <input type="password" autoComplete="new-password" value={adminForgotForm.newPassword} onChange={e => setAdminForgotForm({ email: 'admin@ktmpitshop.in', newPassword: e.target.value })} placeholder="Enter New Admin Password" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <button type="submit" className="cursor-pointer w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg font-bold text-xs transition">
                  Save New Password
                </button>
              </form>
            </div>
          )}

          {(() => {
            const months = Array.from(new Set(adminData.orders.map(o => o.orderMonth || 'Dec 2026')));
            const filteredOrders = selectedAdminMonth === 'ALL'
              ? adminData.orders
              : adminData.orders.filter(o => (o.orderMonth || 'Dec 2026') === selectedAdminMonth);

            return (
              <>
                <div className="bg-white border rounded-xl p-4 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-black uppercase tracking-wider text-gray-700">Month-Wise Sales Summary</h2>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setMonthDropdownOpen(prev => !prev)}
                        onBlur={() => setTimeout(() => setMonthDropdownOpen(false), 180)}
                        className="cursor-pointer bg-gray-100 hover:bg-orange-500 hover:text-white text-gray-900 border border-gray-300 px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-colors duration-150"
                      >
                        <span>
                          {selectedAdminMonth === 'ALL'
                            ? `All Months (${adminData.orders.length})`
                            : `${selectedAdminMonth} (${adminData.orders.filter(o => (o.orderMonth || 'Dec 2026') === selectedAdminMonth).length})`}
                        </span>
                        <span className="text-[10px]">▼</span>
                      </button>
                      {monthDropdownOpen && (
                        <div className="absolute right-0 top-full mt-1 w-52 max-h-60 overflow-y-auto bg-white text-black border border-gray-300 rounded-xl shadow-2xl z-50 py-1">
                          <button
                            type="button"
                            onMouseDown={() => {
                              setSelectedAdminMonth('ALL');
                              setMonthDropdownOpen(false);
                            }}
                            className={`cursor-pointer w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-orange-500 hover:text-white transition-colors duration-150 flex items-center justify-between ${selectedAdminMonth === 'ALL' ? 'bg-orange-100 text-orange-700 font-black' : ''}`}
                          >
                            <span>All Months ({adminData.orders.length})</span>
                            {selectedAdminMonth === 'ALL' && <span>✓</span>}
                          </button>
                          {months.map(m => (
                            <button
                              key={m}
                              type="button"
                              onMouseDown={() => {
                                setSelectedAdminMonth(m);
                                setMonthDropdownOpen(false);
                              }}
                              className={`cursor-pointer w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-orange-500 hover:text-white transition-colors duration-150 flex items-center justify-between ${selectedAdminMonth === m ? 'bg-orange-100 text-orange-700 font-black' : ''}`}
                            >
                              <span>{m} ({adminData.orders.filter(o => (o.orderMonth || 'Dec 2026') === m).length})</span>
                              {selectedAdminMonth === m && <span>✓</span>}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {months.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                      {months.map(m => {
                        const mOrders = adminData.orders.filter(o => (o.orderMonth || 'Dec 2026') === m);
                        const mTotal = mOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
                        const mReceived = mOrders.filter(o => o.paymentMethod !== 'COD').reduce((s, o) => s + Number(o.totalAmount || 0), 0);
                        const mPending = mOrders.filter(o => o.paymentMethod === 'COD').reduce((s, o) => s + Number(o.totalAmount || 0), 0);
                        return (
                          <div
                            key={m}
                            onClick={() => setSelectedAdminMonth(m)}
                            className={`cursor-pointer border rounded-xl p-3.5 transition ${selectedAdminMonth === m ? 'border-orange-500 bg-orange-50/60' : 'bg-gray-50 hover:border-orange-300'}`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-black text-sm text-gray-900">{m}</span>
                              <span className="bg-zinc-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">{mOrders.length} Orders</span>
                            </div>
                            <p className="text-lg font-black text-orange-600 mt-1">₹{mTotal.toLocaleString()}</p>
                            <div className="text-[11px] text-gray-600 mt-1 space-y-0.5">
                              <p>Received: <strong className="text-green-700">₹{mReceived.toLocaleString()}</strong></p>
                              <p>Pending: <strong className="text-amber-600">₹{mPending.toLocaleString()}</strong></p>
                              <p>Profit: <strong className="text-emerald-700">₹{Math.round(mTotal * 0.28).toLocaleString()}</strong></p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white border rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Total Orders</p>
              <p className="text-2xl font-black mt-1 text-gray-900">{filteredOrders.length}</p>
            </div>
            <div className="bg-white border border-green-200 rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Amount Received</p>
              <p className="text-2xl font-black text-green-700 mt-1">
                ₹{filteredOrders
                  .filter(o => o.paymentMethod !== 'COD')
                  .reduce((s, o) => s + Number(o.totalAmount || 0), 0)
                  .toLocaleString()}
              </p>
              <p className="text-[10px] text-green-600 font-semibold mt-0.5">Card &amp; UPI Paid</p>
            </div>
            <div className="bg-white border border-amber-200 rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Pending Amount</p>
              <p className="text-2xl font-black text-amber-600 mt-1">
                ₹{filteredOrders
                  .filter(o => o.paymentMethod === 'COD')
                  .reduce((s, o) => s + Number(o.totalAmount || 0), 0)
                  .toLocaleString()}
              </p>
              <p className="text-[10px] text-amber-600 font-semibold mt-0.5">COD to Collect</p>
            </div>
            <div className="bg-white border rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Gross Revenue</p>
              <p className="text-2xl font-black text-gray-900 mt-1">
                ₹{filteredOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0).toLocaleString()}
              </p>
              <p className="text-[10px] text-gray-400 font-semibold mt-0.5">All Orders Total</p>
            </div>
            <div className="bg-white border border-emerald-200 rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Net Profit (28%)</p>
              <p className="text-2xl font-black text-emerald-700 mt-1">
                ₹{Math.round(filteredOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0) * 0.28).toLocaleString()}
              </p>
              <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">OEM Margin</p>
            </div>
            <div className="bg-white border rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Registered Riders</p>
              <p className="text-2xl font-black text-orange-600 mt-1">{adminData.users.length}</p>
              <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Active Accounts</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAdminTab('ORDERS')}
              className={`cursor-pointer px-5 py-2.5 rounded-xl text-xs font-black transition ${adminTab === 'ORDERS' ? 'bg-zinc-950 text-white shadow' : 'bg-white border text-gray-700 hover:bg-orange-50'}`}
            >
              📦 Customer Order List ({filteredOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('ENQUIRIES')}
              className={`cursor-pointer px-5 py-2.5 rounded-xl text-xs font-black transition flex items-center gap-2 ${adminTab === 'ENQUIRIES' ? 'bg-orange-600 text-white shadow' : 'bg-white border text-gray-700 hover:bg-orange-50'}`}
            >
              <span>💬 ChatBot Enquiry ({(adminData.enquiries || []).length})</span>
            </button>
          </div>

          {adminTab === 'ORDERS' ? (
            <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b bg-zinc-950 text-white font-bold text-sm">Customer Order List ({filteredOrders.length})</div>
              {filteredOrders.length === 0 ? (
                <p className="p-6 text-sm text-gray-500 text-center">No Orders Placed Yet. Place an Order from the Storefront to See It Appear Here.</p>
              ) : (
                <div className="divide-y">
                  {filteredOrders.map(o => (
                    <div key={o.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-orange-50/40 text-xs">
                      <div className="space-y-1">
                        <span className="font-black text-orange-600 text-sm">{o.orderNumber}</span>
                        <span className="ml-2 text-[11px] text-gray-400">{o.transactionId}</span>
                      <span className="ml-2 bg-orange-100 text-orange-800 text-[10px] font-bold px-2 py-0.5 rounded">{o.orderDate || o.orderMonth || "Dec 2026"}</span>
                        <p className="font-bold text-gray-900">{o.userEmail}</p>
                        <p className="text-gray-600">{o.shippingAddress}</p>
                      </div>
                      <div className="space-y-1">
                        {(o.items || []).map((it, idx) => (
                          <p key={idx} className="text-gray-800">• {it.productName} <strong>(x{it.quantity})</strong></p>
                        ))}
                      </div>
                      <div className="md:text-right space-y-1">
                        <span className="bg-green-100 text-green-800 font-bold px-2.5 py-0.5 rounded">{o.paymentMethod} • {o.paymentStatus}</span>
                        <p className="font-black text-base text-gray-900">₹{Number(o.totalAmount).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b bg-orange-600 text-white font-bold text-sm">
                ChatBot Rider Enquiries ({(adminData.enquiries || []).length})
              </div>
              {(adminData.enquiries || []).length === 0 ? (
                <p className="p-6 text-sm text-gray-500 text-center">No ChatBot Enquiries Yet. Ask a Question in KTM ChatBot to Capture Rider Details Here.</p>
              ) : (
                <div className="divide-y">
                  {(adminData.enquiries || []).map(eq => (
                    <div key={eq.id} className="p-4 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-orange-50/40 text-xs">
                      <div className="space-y-1 min-w-[220px]">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-gray-900">{eq.userName}</span>
                          <span className="bg-orange-100 text-orange-800 text-[10px] font-bold px-2 py-0.5 rounded">{eq.bikeModel}</span>
                        </div>
                        <p className="font-bold text-orange-600">📱 +91 {eq.mobile}</p>
                        <p className="text-[11px] text-gray-400">{eq.createdAt}</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        <p className="font-bold text-gray-900">Enquiry: <span className="font-normal text-gray-700">&ldquo;{eq.question}&rdquo;</span></p>
                        <p className="text-[11px] text-gray-600 bg-gray-50 border rounded-lg p-2.5 whitespace-pre-line">{eq.reply}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

              </>
            );
          })()}
        </main>
      )}

      {view === 'SUCCESS' && completedOrder && (
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white p-8 border rounded-2xl shadow-md text-center space-y-3">
            <div className="w-14 h-14 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-3xl font-black mx-auto">✓</div>
            <h2 className="text-2xl font-black text-green-700">Order Confirmed!</h2>
            <p className="text-sm text-gray-600">Thank You, <strong>{user?.name}</strong>. Your KTM Performance Parts Are Being Packed.</p>
            <div className="bg-gray-50 p-4 rounded-xl text-left text-xs space-y-1.5 border">
              <p><strong>Order Number:</strong> {completedOrder.orderNumber}</p>
              <p><strong>Transaction ID:</strong> {completedOrder.transactionId}</p>
              <p><strong>Payment Mode:</strong> {completedOrder.paymentMethod} ({completedOrder.paymentStatus})</p>
              <p><strong>Delivery Address:</strong> {completedOrder.shippingAddress}</p>
            </div>
            <button onClick={goHomeAndReset} className="cursor-pointer mt-4 bg-orange-600 text-white px-6 py-2.5 rounded-lg font-bold text-sm">Return to Home Page</button>
          </div>
        </main>
      )}
                  {view === 'PROFILE' && user && (
        <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 space-y-6">
          <div className="bg-white border rounded-2xl p-6 shadow-sm flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-orange-600 text-white font-black text-2xl flex items-center justify-center">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="bg-green-100 text-green-800 text-[10px] font-black px-2 py-0.5 rounded uppercase">Verified KTM Rider</span>
                <h1 className="text-2xl font-black mt-1">{user.name}</h1>
                <p className="text-xs text-gray-500">{user.email} • +91 {user.mobile}</p>
              </div>
            </div>
            <button
              onClick={() => { setUser(null); setUserOrders([]); showToast('✓ Signed out successfully'); goHomeAndReset(); }}
              className="cursor-pointer bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition"
            >
              Sign Out
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-3">
              <h2 className="text-base font-black text-orange-600 border-b pb-2">Rider Account Details</h2>
              <div className="text-xs space-y-2">
                <p><span className="text-gray-500 font-bold">Full Name:</span> {user.name}</p>
                <p><span className="text-gray-500 font-bold">Email Address:</span> {user.email}</p>
                <p><span className="text-gray-500 font-bold">Mobile Number:</span> {user.mobile}</p>
                <p><span className="text-gray-500 font-bold">My Garage Bike:</span> {savedGarageBike ? `KTM ${savedGarageBike}` : 'Not selected yet'}</p>
              </div>
            </div>

            <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-3">
              <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-base font-black text-orange-600">Saved Delivery Address</h2>
                <button onClick={() => navigateTo('ADDRESS')} className="cursor-pointer text-xs font-bold text-orange-600 hover:underline">Edit Address</button>
              </div>
              {addressForm.street ? (
                <div className="text-xs space-y-1 text-gray-700">
                  <p className="font-bold text-gray-900">{addressForm.fullName} ({addressForm.mobile})</p>
                  <p>{addressForm.street}</p>
                  <p>{addressForm.city}, {addressForm.state} - {addressForm.pincode}</p>
                </div>
              ) : userOrders.length > 0 ? (
                <p className="text-xs text-gray-700">{userOrders[userOrders.length - 1].shippingAddress}</p>
              ) : (
                <p className="text-xs text-gray-500">No Saved Delivery Address Yet. Add One During Checkout or Click Edit Address.</p>
              )}
            </div>
          </div>

          <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b bg-zinc-950 text-white font-bold text-sm">
              My Order History ({userOrders.length})
            </div>
            {userOrders.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-xs text-gray-500">You Haven&apos;t Placed Any Orders Yet.</p>
                <button onClick={goHomeAndReset} className="cursor-pointer bg-orange-600 hover:bg-orange-700 text-white px-5 py-2 rounded-lg text-xs font-bold">Browse Products</button>
              </div>
            ) : (
              <div className="divide-y">
                {[...userOrders].reverse().map(o => (
                  <div key={o.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="font-black text-orange-600">{o.orderNumber}</span>
                      <span className="ml-2 text-[11px] text-gray-400">{o.transactionId}</span>
                      <p className="text-gray-600">{o.shippingAddress}</p>
                    </div>
                    <div className="space-y-0.5">
                      {(o.items || []).map((it, idx) => (
                        <p key={idx} className="text-gray-800">• {it.productName} <strong>(x{it.quantity})</strong></p>
                      ))}
                    </div>
                    <div className="sm:text-right">
                      <span className="bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded">{o.paymentMethod}</span>
                      <p className="font-black text-sm mt-1">₹{Number(o.totalAmount).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      )}

{view === 'CART' && (
        <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6">
          <h1 className="text-2xl font-black mb-4">Shopping Cart</h1>
          {cart.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border text-center space-y-4">
              <p className="text-gray-600">Your KTM Pitshop Cart is Empty.</p>
              <button onClick={goHomeAndReset} className="cursor-pointer bg-orange-500 hover:bg-orange-600 text-black font-bold px-6 py-2.5 rounded-lg text-sm">Browse Products</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-white p-4 md:p-6 rounded-xl border space-y-4">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center gap-4 border-b pb-4 last:border-b-0">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      onClick={() => openProductDetail(item)}
                      className="w-20 h-20 object-cover rounded cursor-pointer transition-transform duration-300 hover:scale-105"
                    />
                    <div className="flex-1">
                      <h3
                        onClick={() => openProductDetail(item)}
                        className="font-bold text-sm cursor-pointer hover:text-orange-600 transition"
                      >
                        {item.name}
                      </h3>
                      <p className="text-xs text-green-700">In Stock • Fits KTM {item.compatibleBike}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button onClick={() => updateCartQty(item.id, -1)} className="cursor-pointer px-2.5 py-0.5 border rounded font-bold">-</button>
                        <span className="text-sm font-bold">{item.qty}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} className="cursor-pointer px-2.5 py-0.5 border rounded font-bold">+</button>
                      </div>
                    </div>
                    <p className="font-black text-base">₹{(item.price * item.qty).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white p-6 rounded-xl border h-fit space-y-4">
                <p className="text-lg">Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items): <span className="font-black">₹{subtotal.toLocaleString()}</span></p>
                <button
                  onClick={() => {
                    setBuyNowItem(null);
                    if (user) { setAddressForm({ fullName: '', mobile: '', street: '', city: '', state: '', pincode: '' }); navigateTo('ADDRESS'); }
                    else { setAuthMode('SIGNIN'); setAuthError(''); setAuthSuccess(''); setLoginForm({ name: '', email: '', mobile: '', password: '' }); navigateTo('LOGIN'); }
                  }}
                  className="cursor-pointer w-full bg-yellow-400 hover:bg-yellow-500 py-2.5 rounded-full font-bold text-sm"
                >
                  Proceed to Buy
                </button>
              </div>
            </div>
          )}
        </main>
      )}

            {view === 'LOGIN' && (
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white p-6 md:p-8 border rounded-2xl shadow-md space-y-5">
            <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl text-xs font-black">
              <button type="button" onClick={() => { setAuthMode('SIGNIN'); setAuthError(''); setLoginForm({ name: '', email: '', mobile: '', password: '' }); }} className={`cursor-pointer py-2.5 rounded-lg transition ${authMode === 'SIGNIN' || authMode === 'FORGOT' ? 'bg-orange-600 text-white shadow' : 'text-gray-600'}`}>Sign in</button>
              <button type="button" onClick={() => { setAuthMode('REGISTER'); setAuthError(''); setAuthSuccess(''); setLoginForm({ name: '', email: '', mobile: '', password: '' }); }} className={`cursor-pointer py-2.5 rounded-lg transition ${authMode === 'REGISTER' ? 'bg-orange-600 text-white shadow' : 'text-gray-600'}`}>Create Account</button>
            </div>
            {authError && <div className="bg-red-50 border border-red-300 text-red-700 text-xs font-bold p-3 rounded-lg">✗ {authError}</div>}
            {authSuccess && <div className="bg-green-50 border border-green-300 text-green-800 text-xs font-bold p-3 rounded-lg">✓ {authSuccess}</div>}

            {authMode === 'SIGNIN' && (
              <form noValidate autoComplete="off" onSubmit={handleSignInSubmit} className="space-y-3">
                <h2 className="text-xl font-black">Sign in to KTM Pitshop</h2>
                <p className="text-xs text-gray-500">Enter Your Registered Email and Password to Continue.</p>
                <div>
                  <label className="text-xs font-bold block mb-1">Email Address <span className="text-red-600 font-black">*</span></label>
                  <input type="email" autoComplete="off" value={loginForm.email} onBlur={() => checkFieldOnBlur('email', loginForm.email, setAuthError, null)} onChange={e => { setAuthError(''); setLoginForm({ ...loginForm, email: e.target.value }); }} placeholder="Enter Your Email Address" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold">Password <span className="text-red-600 font-black">*</span></label>
                    <button type="button" onClick={() => { setAuthMode('FORGOT'); setAuthError(''); setAuthSuccess(''); setForgotForm({ email: '', mobile: '', newPassword: '' }); }} className="cursor-pointer text-xs font-bold text-orange-600 hover:underline">Forgot Password?</button>
                  </div>
                  <input type="password" autoComplete="new-password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="Enter Your Password" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <button type="submit" className="cursor-pointer w-full bg-yellow-400 hover:bg-yellow-500 py-2.5 rounded-lg font-bold text-sm mt-2">Sign in &amp; Continue</button>
              </form>
            )}

            {authMode === 'FORGOT' && (
              <form noValidate autoComplete="off" onSubmit={handleForgotPasswordSubmit} className="space-y-3">
                <h2 className="text-xl font-black">Reset Your Password</h2>
                <p className="text-xs text-gray-500">Verify Your Registered Email and Mobile Number to Set a New Password.</p>
                <div>
                  <label className="text-xs font-bold block mb-1">Registered Email Address <span className="text-red-600 font-black">*</span></label>
                  <input type="email" autoComplete="off" value={forgotForm.email} onBlur={() => checkFieldOnBlur('email', forgotForm.email, setAuthError, null)} onChange={e => { setAuthError(''); setForgotForm({ ...forgotForm, email: e.target.value }); }} placeholder="Enter Your Registered Email" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Registered Mobile Number <span className="text-red-600 font-black">*</span></label>
                  <input inputMode="numeric" maxLength={10} autoComplete="off" value={forgotForm.mobile} onBlur={() => checkFieldOnBlur('mobile', forgotForm.mobile, setAuthError, null)} onChange={e => { setAuthError(''); setForgotForm({ ...forgotForm, mobile: onlyDigits(e.target.value, 10) }); }} placeholder="Enter 10-Digit Mobile Number" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">New Password <span className="text-red-600 font-black">*</span></label>
                  <input type="password" autoComplete="new-password" value={forgotForm.newPassword} onChange={e => setForgotForm({ ...forgotForm, newPassword: e.target.value })} placeholder="Enter Your New Password" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <button type="submit" className="cursor-pointer w-full bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-lg font-bold text-sm mt-2">Verify &amp; Change Password</button>
                <button type="button" onClick={() => { setAuthMode('SIGNIN'); setAuthError(''); }} className="cursor-pointer w-full text-center text-xs font-bold text-gray-600 hover:underline pt-1">← Back to Sign in</button>
              </form>
            )}

            {authMode === 'REGISTER' && (
              <form noValidate autoComplete="off" onSubmit={handleRegisterSubmit} className="space-y-3">
                <h2 className="text-xl font-black">Create Your KTM Account</h2>
                <p className="text-xs text-gray-500">Create Your Account First, Then Sign in to Complete Your Order.</p>
                <div>
                  <label className="text-xs font-bold block mb-1">Full Name <span className="text-red-600 font-black">*</span></label>
                  <input autoComplete="off" value={loginForm.name} onChange={e => setLoginForm({ ...loginForm, name: onlyAlphabets(e.target.value) })} placeholder="Enter Your Full Name" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Mobile Number <span className="text-red-600 font-black">*</span></label>
                  <input inputMode="numeric" maxLength={10} autoComplete="off" value={loginForm.mobile} onBlur={() => checkFieldOnBlur('mobile', loginForm.mobile, setAuthError, null)} onChange={e => { setAuthError(''); setLoginForm({ ...loginForm, mobile: onlyDigits(e.target.value, 10) }); }} placeholder="Enter 10-Digit Mobile Number" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Email Address <span className="text-red-600 font-black">*</span></label>
                  <input type="email" autoComplete="off" value={loginForm.email} onBlur={() => checkFieldOnBlur('email', loginForm.email, setAuthError, null)} onChange={e => { setAuthError(''); setLoginForm({ ...loginForm, email: e.target.value }); }} placeholder="Enter Your Email Address" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Password <span className="text-red-600 font-black">*</span></label>
                  <input type="password" autoComplete="new-password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="Create a Password" className="w-full border p-2.5 rounded-lg text-sm" />
                </div>
                <button type="submit" className="cursor-pointer w-full bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-lg font-bold text-sm mt-2">Create Account</button>
                <p className="text-center text-xs text-gray-500 pt-2">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setAuthMode('SIGNIN'); setAuthError(''); setLoginForm({ name: '', email: '', mobile: '', password: '' }); }}
                    className="cursor-pointer text-orange-600 font-bold hover:underline"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}
          </div>
        </main>
      )}

            {view === 'ADDRESS' && (
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white p-6 md:p-8 border rounded-xl shadow-md space-y-4">
            <h2 className="text-xl font-black text-orange-600">Step 1 of 2: Enter Delivery Address</h2>
            {formError && <div className="bg-red-50 border border-red-300 text-red-700 text-xs font-bold p-3 rounded-lg">✗ {formError}</div>}
            <form noValidate autoComplete="off" onSubmit={handleAddressSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold block mb-1">Recipient Full Name <span className="text-red-600 font-black">*</span></label>
                <input value={addressForm.fullName} onChange={e => setAddressForm({ ...addressForm, fullName: onlyAlphabets(e.target.value) })} placeholder="Enter Recipient Full Name" className="w-full border p-2.5 rounded text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Contact Mobile Number <span className="text-red-600 font-black">*</span></label>
                <input inputMode="numeric" maxLength={10} value={addressForm.mobile} onBlur={() => checkFieldOnBlur('mobile', addressForm.mobile, setFormError, showToast)} onChange={e => { setFormError(''); setAddressForm({ ...addressForm, mobile: onlyDigits(e.target.value, 10) }); }} placeholder="Enter 10-Digit Mobile Number" className="w-full border p-2.5 rounded text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Flat, House No., Building, Street, Area <span className="text-red-600 font-black">*</span></label>
                <input value={addressForm.street} onChange={e => setAddressForm({ ...addressForm, street: onlyAlphanumericAddr(e.target.value) })} placeholder="Enter House No., Street Address, and Landmark" className="w-full border p-2.5 rounded text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <label className="text-xs font-bold block mb-1">City / Town <span className="text-red-600 font-black">*</span></label>
                  <input
                    value={addressForm.city}
                    onFocus={() => setShowCitySuggestions(true)}
                    onBlur={() => setTimeout(() => setShowCitySuggestions(false), 180)}
                    onChange={e => { setAddressForm({ ...addressForm, city: onlyAlphabets(e.target.value) }); setShowCitySuggestions(true); }}
                    placeholder="Type or Select City"
                    className="w-full border p-2.5 rounded text-sm"
                  />
                  {showCitySuggestions && addressForm.city.trim().length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-300 rounded-lg shadow-xl z-40 max-h-44 overflow-y-auto">
                      {INDIAN_CITIES.filter(c => c.city.toLowerCase().startsWith(addressForm.city.trim().toLowerCase())).map(item => (
                        <button
                          key={item.city}
                          type="button"
                          onMouseDown={() => {
                            setAddressForm(prev => ({ ...prev, city: item.city, state: item.state, pincode: item.pincode }));
                            setShowCitySuggestions(false);
                          }}
                          className="cursor-pointer w-full text-left px-3 py-2 text-xs hover:bg-orange-50 flex justify-between items-center border-b last:border-b-0"
                        >
                          <span className="font-bold text-gray-900">{item.city}</span>
                          <span className="text-[11px] text-gray-500">{item.state} • {item.pincode}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">State &amp; Pincode <span className="text-red-600 font-black">*</span></label>
                  <div className="flex gap-2">
                    <input value={addressForm.state} onChange={e => setAddressForm({ ...addressForm, state: onlyAlphabets(e.target.value) })} placeholder="Enter State" className="w-1/2 border p-2.5 rounded text-sm" />
                    <input inputMode="numeric" maxLength={6} value={addressForm.pincode} onBlur={() => checkFieldOnBlur('pincode', addressForm.pincode, setFormError, showToast)} onChange={e => { setFormError(''); setAddressForm({ ...addressForm, pincode: onlyDigits(e.target.value, 6) }); }} placeholder="6-Digit PIN" className="w-1/2 border p-2.5 rounded text-sm" />
                  </div>
                </div>
              </div>
              <button type="submit" className="cursor-pointer w-full bg-yellow-400 hover:bg-yellow-500 py-2.5 rounded-lg font-bold text-sm mt-2">Deliver to This Address &amp; Proceed to Payment →</button>
            </form>
          </div>
        </main>
      )}

      {view === 'PAYMENT' && (
        <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <form noValidate onSubmit={handlePlaceOrder} className="md:col-span-2 bg-white p-6 rounded-xl border space-y-4">
            <h2 className="text-xl font-black text-orange-600">Step 2 of 2: Choose Payment Method</h2>
            {formError && <div className="bg-red-50 border border-red-300 text-red-700 text-xs font-bold p-3 rounded-lg">✗ {formError}</div>}

            <div className={`p-4 border rounded-xl ${paymentMethod === 'CARD' ? 'bg-orange-50/60 border-orange-500' : ''}`}>
              <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                <input type="radio" checked={paymentMethod === 'CARD'} onChange={() => setPaymentMethod('CARD')} />
                <span>Credit / Debit Card (Visa / Mastercard / RuPay)</span>
              </label>
              {paymentMethod === 'CARD' && (
                <div className="mt-4 space-y-3">

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input inputMode="numeric" value={cardDetails.number} onBlur={() => checkFieldOnBlur('card', cardDetails.number, setFormError, showToast)} onChange={e => { setFormError(''); setCardDetails({ ...cardDetails, number: onlyDigits(e.target.value, 16) }); }} placeholder="Enter 16-Digit Card Number" maxLength={16} className="border p-2 rounded text-sm bg-white" />
                    <input value={cardDetails.name} onChange={e => setCardDetails({ ...cardDetails, name: onlyAlphabets(e.target.value) })} placeholder="Enter Name on Card" className="border p-2 rounded text-sm bg-white" />
                    <input value={cardDetails.expiry} onChange={e => setCardDetails({ ...cardDetails, expiry: e.target.value })} placeholder="Expiry (MM/YY)" maxLength={5} className="border p-2 rounded text-sm bg-white" />
                    <input type="password" inputMode="numeric" value={cardDetails.cvv} onBlur={() => checkFieldOnBlur('cvv', cardDetails.cvv, setFormError, showToast)} onChange={e => { setFormError(''); setCardDetails({ ...cardDetails, cvv: onlyDigits(e.target.value, 3) }); }} placeholder="Enter 3-Digit CVV" maxLength={3} className="border p-2 rounded text-sm bg-white" />
                  </div>
                </div>
              )}
            </div>

            <div className={`p-4 border rounded-xl ${paymentMethod === 'UPI' ? 'bg-orange-50/60 border-orange-500' : ''}`}>
              <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                <input type="radio" checked={paymentMethod === 'UPI'} onChange={() => setPaymentMethod('UPI')} />
                <span>UPI Apps (GPay / PhonePe / Paytm QR)</span>
              </label>
              {paymentMethod === 'UPI' && (
                <div className="mt-4 flex flex-col sm:flex-row items-center gap-4">
                  <div className="bg-white p-3 border-2 border-zinc-900 rounded-xl text-center">
                    <div className="w-28 h-28 mx-auto grid grid-cols-5 gap-1 p-1.5 bg-white">
                      {Array.from({ length: 25 }).map((_, idx) => (
                        <div key={idx} className={`rounded-[1px] ${[0,1,2,4,5,6,10,12,14,18,20,22,23,24].includes(idx) ? 'bg-zinc-950' : 'bg-gray-200'}`} />
                      ))}
                    </div>
                    <p className="text-[10px] font-bold text-zinc-700 mt-1">UPI ID: ktmpitshop@icici</p>
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <p className="text-xs font-bold">Scan QR or Enter Your UPI ID:</p>
                    <input value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="Enter Your UPI ID (E.g. Name@bank)" className="w-full border p-2 rounded text-sm bg-white" />
                  </div>
                </div>
              )}
            </div>

            <div className={`p-4 border rounded-xl ${paymentMethod === 'COD' ? 'bg-orange-50/60 border-orange-500' : ''}`}>
              <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                <input type="radio" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                <span>Cash on Delivery (COD)</span>
              </label>
            </div>

            <button type="submit" disabled={processing || checkoutItems.length === 0} className="cursor-pointer w-full bg-yellow-400 hover:bg-yellow-500 py-3 rounded-lg font-black text-sm disabled:opacity-50">
              {processing ? 'Authorizing Bank Payment Gateway...' : `Pay ₹${checkoutSubtotal.toLocaleString()} & Place Order`}
            </button>
          </form>

          <div className="bg-white p-6 rounded-xl border h-fit space-y-3">
            <h3 className="font-black text-base border-b pb-2">Order Summary</h3>
            <p className="text-xs text-gray-600"><strong>Deliver To:</strong> {addressForm.fullName}, {addressForm.city} - {addressForm.pincode}</p>
            {checkoutItems.map(i => (
              <div key={i.id} className="flex justify-between text-xs py-1">
                <span className="truncate pr-2">{i.name} x{i.qty}</span>
                <span className="font-bold">₹{(i.price * i.qty).toLocaleString()}</span>
              </div>
            ))}
            <div className="border-t pt-3 flex justify-between font-black text-lg text-red-700">
              <span>Total:</span>
              <span>₹{checkoutSubtotal.toLocaleString()}</span>
            </div>
          </div>
        </main>
      )}

            {activePolicy && (
        <div onClick={() => setActivePolicy(null)} className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div onClick={e => e.stopPropagation()} className="bg-white max-w-lg w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-black text-orange-600">{activePolicy.title}</h3>
              <button onClick={() => setActivePolicy(null)} className="cursor-pointer text-gray-500 hover:text-black font-bold">✕</button>
            </div>
            <p className="text-xs md:text-sm text-gray-700 leading-relaxed">{activePolicy.body}</p>
            <button onClick={() => setActivePolicy(null)} className="cursor-pointer w-full bg-zinc-950 text-white py-2.5 rounded-lg text-xs font-bold">Close</button>
          </div>
        </div>
      )}

      <section className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 grid grid-cols-4 gap-3 sm:gap-4 text-xs">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border">
            <span className="text-xl font-black text-orange-600">✓</span>
            <div>
              <p className="font-black text-gray-900">100% Genuine OEM Parts</p>
              <p className="text-gray-500 text-[11px]">Verified KTM PowerParts Fitment</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border">
            <span className="text-xl font-black text-orange-600">⚡</span>
            <div>
              <p className="font-black text-gray-900">Express Pan-India Dispatch</p>
              <p className="text-gray-500 text-[11px]">24-Hour Warehouse Fulfillment</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border">
            <span className="text-xl font-black text-orange-600">🛡</span>
            <div>
              <p className="font-black text-gray-900">2-Year Manufacturer Warranty</p>
              <p className="text-gray-500 text-[11px]">Full Track &amp; Street Coverage</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border">
            <span className="text-xl font-black text-orange-600">🔒</span>
            <div>
              <p className="font-black text-gray-900">256-Bit Encrypted Checkout</p>
              <p className="text-gray-500 text-[11px]">Cards, Instant UPI QR &amp; COD</p>
            </div>
          </div>
        </div>
      </section>
      <footer className="bg-zinc-950 text-gray-300 border-t border-zinc-800">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="cursor-pointer w-full bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold py-3 border-b border-zinc-800 transition">↑ Back to Top</button>

        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 grid grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div onClick={goHomeAndReset} className="cursor-pointer flex items-center gap-2.5">
              <img src="/ktm-logo.svg" alt="KTM Pitshop" className="w-8 h-8" />
              <span className="font-black text-lg text-white">KTM PITSHOP<span className="text-orange-500 text-xs"></span></span>
            </div>
            <p className="text-gray-400 leading-relaxed">India&apos;s Dedicated Performance &amp; OEM PowerParts Destination for KTM Duke, RC, and Adventure Riders.</p>
            
            <p className="text-gray-400"><strong className="text-white">Support:</strong> support@ktmpitshop.in</p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-white font-black uppercase tracking-wider text-xs">Shop by Bike</h4>
            <ul className="space-y-2 text-gray-400">
              {['Duke 390', 'Duke 250', 'Duke 200', 'RC 390', 'RC 200', '390 Adventure', '890 Duke R'].map(b => (
                <li key={b}><button onClick={() => { setSelectedBike(b); navigateTo('CATALOG'); }} className="cursor-pointer hover:text-orange-500 transition">KTM {b} PowerParts</button></li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-white font-black uppercase tracking-wider text-xs">Customer Care &amp; Policies</h4>
            <ul className="space-y-2 text-gray-400">
              <li><button onClick={() => setActivePolicy({ title: 'Pan-India Express Shipping Policy', body: 'All in-stock KTM PowerParts are dispatched within 24 hours from our Bengaluru fulfillment hub via insured air courier (2–4 business days).' })} className="cursor-pointer hover:text-orange-500 transition">Shipping &amp; Delivery Policy</button></li>
              <li><button onClick={() => setActivePolicy({ title: '7-Day Easy Replacement & Return Policy', body: 'Unused parts in original sealed KTM PowerParts packaging are eligible for a hassle-free 7-day replacement or full refund.' })} className="cursor-pointer hover:text-orange-500 transition">7-Day Returns &amp; Replacements</button></li>
              <li><button onClick={() => setActivePolicy({ title: '100% Direct Bolt-On Fitment Guarantee', body: 'Every SKU on KTM Pitshop is verified against official KTM chassis specifications.' })} className="cursor-pointer hover:text-orange-500 transition">OEM Fitment Guarantee</button></li>
              <li><button onClick={() => setActivePolicy({ title: 'Privacy & Data Security Policy', body: 'Your account credentials, mobile number, and shipping details are encrypted and used strictly for order fulfillment.' })} className="cursor-pointer hover:text-orange-500 transition">Privacy Policy</button></li>
              <li><button onClick={() => setActivePolicy({ title: 'Terms & Conditions of Use', body: 'All prices displayed on KTM Pitshop are inclusive of applicable Indian GST.' })} className="cursor-pointer hover:text-orange-500 transition">Terms &amp; Conditions</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-white font-black uppercase tracking-wider text-xs">Pitstop Track Alerts</h4>
            <p className="text-gray-400 leading-relaxed">Subscribe for Akrapovic &amp; WP APEX Stock Drops and Service Kit Offers.</p>
            <form noValidate onSubmit={e => { e.preventDefault(); if (!isValidEmail(newsletterEmail)) return showToast('✗ Please Enter a Valid Email Address.'); setNewsletterEmail(''); showToast('✓ Subscribed to KTM Pitshop Track Alerts!'); }} className="flex gap-1.5">
              <input type="email" value={newsletterEmail} onBlur={() => checkFieldOnBlur('email', newsletterEmail, null, showToast)} onChange={e => setNewsletterEmail(e.target.value)} placeholder="Enter Your Email Address" className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-orange-500" />
              <button type="submit" className="cursor-pointer bg-orange-600 hover:bg-orange-700 text-white font-bold px-3.5 py-2 rounded-lg text-xs">Join</button>
            </form>
            <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-gray-400">
              <span className="bg-zinc-900 border border-zinc-700 px-2.5 py-1 rounded">CARDS</span>
              <span className="bg-zinc-900 border border-zinc-700 px-2.5 py-1 rounded">UPI QR</span>
              <span className="bg-zinc-900 border border-zinc-700 px-2.5 py-1 rounded">COD</span>
            </div>
          </div>
        </div>

        <div className="bg-black py-4 px-4 md:px-6 border-t border-zinc-900 text-[11px] text-gray-500">
          <div className="max-w-7xl mx-auto text-center space-y-1">
            <p>© {new Date().getFullYear()} <strong className="text-gray-300">KTM Pitshop</strong>. All Rights Reserved. • <span className="text-orange-500 font-black tracking-wider">READY TO RACE</span></p>
          </div>
        </div>
      </footer>

      <div ref={chatBoxRef} className="fixed bottom-4 right-4 z-50">
        {aiOpen ? (
          <div className="w-80 sm:w-96 bg-white border border-gray-300 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-orange-600 text-white px-4 py-3 flex justify-between items-center font-bold text-sm">
              <span className="inline-flex items-center gap-2"><img src="/chatbot-logo.svg" alt="ChatBot" className="w-6 h-6 rounded-full shadow-sm" />KTM ChatBot</span>
              <button onClick={() => setAiOpen(false)} className="cursor-pointer hover:text-black">✕</button>
            </div>
            <div className="p-3 text-xs bg-gray-50 h-60 overflow-y-auto flex flex-col gap-2">
              {aiMessages.map((m, idx) => (
                <div key={idx} className={`p-2.5 rounded-xl whitespace-pre-line max-w-[85%] ${m.sender === 'user' ? 'bg-orange-600 text-white self-end' : 'bg-white border text-gray-800 self-start'}`}>
                  {m.text}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form noValidate onSubmit={handleAiSend} className="p-2 border-t flex gap-1.5 bg-white">
              <input
                inputMode={aiStep === 'ASK_MOBILE' ? 'numeric' : 'text'}
                maxLength={aiStep === 'ASK_MOBILE' ? 10 : 120}
                value={aiInput}
                onChange={e => {
                  const v = e.target.value;
                  if (aiStep === 'ASK_NAME') setAiInput(onlyAlphabets(v));
                  else if (aiStep === 'ASK_MOBILE') setAiInput(onlyDigits(v, 10));
                  else setAiInput(v);
                }}
                placeholder={
                  aiStep === 'ASK_NAME'
                    ? 'Enter your name...'
                    : aiStep === 'ASK_MOBILE'
                    ? 'Enter 10-digit mobile number...'
                    : 'Ask about any KTM part...'
                }
                className="flex-1 border rounded-lg px-3 py-1.5 text-xs outline-none focus:border-orange-500"
              />
              <button type="submit" className="cursor-pointer bg-orange-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold">Send</button>
            </form>
          </div>
        ) : (
          <button onClick={() => setAiOpen(true)} className="cursor-pointer bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-3 rounded-full shadow-lg text-xs md:text-sm inline-flex items-center gap-2">
            <img src="/chatbot-logo.svg" alt="ChatBot" className="w-6 h-6 rounded-full shadow-sm" />
            <span>KTM ChatBot</span>
          </button>
        )}
      </div>
    </div>
  );
}
