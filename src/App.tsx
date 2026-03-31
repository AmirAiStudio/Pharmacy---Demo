import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Settings, 
  Sun, 
  Moon, 
  Languages,
  CheckCircle2,
  XCircle,
  UserPlus,
  Users,
  FileText,
  Search,
  Calendar,
  LogOut,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  LayoutDashboard,
  ShoppingCart,
  Package,
  Truck,
  CreditCard,
  BarChart3,
  Bell,
  Plus,
  Minus,
  Trash2,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Clock,
  Filter,
  Download,
  Printer,
  Maximize2,
  Minimize2,
  ShieldCheck,
  History,
  Stethoscope
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { cn } from './lib/utils';
import { translations } from './constants';
import { Language, UserData, Product, SaleItem, Sale } from './types';

// --- Mock Data ---
const INITIAL_USERS: UserData[] = [
  { id: '1001', name: 'Ahmed Amir', password: '1234', role: 'admin', status: 'active', avatar: 'AA' }
];

const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'Panadol Advance', barcode: '6221001', price: 25.5, stock: 150, expiryDate: '2026-12-01', category: 'Painkillers' },
  { id: '2', name: 'Augmentin 1g', barcode: '6221002', price: 89.0, stock: 45, expiryDate: '2025-08-15', category: 'Antibiotics' },
  { id: '3', name: 'Cataflam 50mg', barcode: '6221003', price: 33.0, stock: 12, expiryDate: '2026-05-20', category: 'Anti-inflammatory' },
  { id: '4', name: 'Brufen 400mg', barcode: '6221004', price: 19.5, stock: 8, expiryDate: '2024-04-10', category: 'Painkillers' },
  { id: '5', name: 'Zyrtec Syrup', barcode: '6221005', price: 45.0, stock: 60, expiryDate: '2025-01-05', category: 'Allergy' },
];

const SALES_DATA = [
  { name: 'Sat', sales: 4000 },
  { name: 'Sun', sales: 3000 },
  { name: 'Mon', sales: 2000 },
  { name: 'Tue', sales: 2780 },
  { name: 'Wed', sales: 1890 },
  { name: 'Thu', sales: 2390 },
  { name: 'Fri', sales: 3490 },
];

const MOCK_REPORTS = [
  { id: 1, user: 'Ahmed Amir', date: '2026-03-30', activity: 'Login', details: 'System Access' },
  { id: 2, user: 'Ahmed Amir', date: '2026-03-30', activity: 'Sale', details: 'Invoice #8821' },
  { id: 3, user: 'Ahmed Amir', date: '2026-03-30', activity: 'Inventory', details: 'Added Panadol' },
];

// --- Components ---

const SidebarItem = ({ 
  item, 
  active, 
  onClick, 
  collapsed, 
  lang 
}: { 
  item: any, 
  active: boolean, 
  onClick: () => void, 
  collapsed: boolean,
  lang: Language,
  key?: string | number
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group relative",
        active 
          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
          : "text-slate-400 hover:bg-blue-500/10 hover:text-blue-500"
      )}
    >
      <item.icon size={22} className={cn("shrink-0 transition-transform duration-300", active && "scale-110")} />
      {!collapsed && (
        <span className={cn("font-bold text-sm whitespace-nowrap overflow-hidden transition-all duration-300", lang === 'ar' ? 'text-right' : 'text-left')}>
          {item.label}
        </span>
      )}
      {collapsed && (
        <div className={cn(
          "absolute invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-300 z-[100] px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold shadow-xl whitespace-nowrap",
          lang === 'ar' ? 'right-full mr-4' : 'left-full ml-4'
        )}>
          {item.label}
        </div>
      )}
    </button>
  );
};

const MetricCard = ({ card, isDark }: { card: any, isDark: boolean, key?: string | number }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className={cn(
      "p-6 rounded-[2rem] border shadow-sm transition-all duration-300",
      isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
    )}
  >
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-3 rounded-2xl", card.color)}>
        <card.icon size={24} className="text-white" />
      </div>
      {card.change && (
        <div className={cn(
          "flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black",
          card.isPositive ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
        )}>
          {card.isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {card.change}
        </div>
      )}
    </div>
    <p className="text-xs font-black uppercase tracking-widest opacity-50 mb-1">{card.title}</p>
    <h3 className="text-3xl font-black tracking-tight">{card.value}</h3>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [isDark, setIsDark] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  
  // Login States
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [loginMessage, setLoginMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // Admin States
  const [adminPassword, setAdminPassword] = useState('');
  const [users, setUsers] = useState<UserData[]>(INITIAL_USERS);
  const [reports, setReports] = useState(MOCK_REPORTS);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [reportSearch, setReportSearch] = useState('');

  // POS States
  const [posSearch, setPosSearch] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [posDiscount, setPosDiscount] = useState(0);

  const t = translations[lang];

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const handleLogin = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    const foundUser = users.find(u => u.id === userId && u.password === password);
    if (foundUser) {
      setLoginMessage({ text: lang === 'en' ? 'Login successful!' : 'تم تسجيل الدخول بنجاح!', type: 'success' });
      setTimeout(() => {
        setIsLoggedIn(true);
        setUser(foundUser);
        setLoginMessage(null);
      }, 1000);
    } else {
      setLoginMessage({ text: lang === 'en' ? 'Invalid credentials' : 'بيانات الدخول غير صحيحة', type: 'error' });
      setTimeout(() => setLoginMessage(null), 3000);
    }
  };

  const handleAdminSubmit = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (adminPassword === 'AFaf$#@120681') {
      setIsAdminMode(true);
      setAdminPassword('');
      setIsAdminLoginModalOpen(false);
    } else {
      setLoginMessage({ text: lang === 'en' ? 'Invalid Admin Password' : 'كلمة مرور الأدمن غير صحيحة', type: 'error' });
      setTimeout(() => setLoginMessage(null), 3000);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setIsAdminMode(false);
    setUser(null);
    setUserId('');
    setPassword('');
    setActiveView('dashboard');
  };

  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'pos', label: t.pos, icon: ShoppingCart },
    { id: 'inventory', label: t.inventory, icon: Package },
    { id: 'purchases', label: t.purchases, icon: Truck },
    { id: 'customers', label: t.customers, icon: Users },
    { id: 'accounts', label: t.accounts, icon: CreditCard },
    { id: 'reports', label: t.reports, icon: BarChart3 },
    { id: 'settings', label: t.settings, icon: Settings },
  ];

  const metrics = [
    { title: t.todaySales, value: 'EGP 12,450', change: '+12.5%', isPositive: true, icon: ShoppingCart, color: 'bg-blue-600' },
    { title: t.totalInvoices, value: '48', change: '+5', isPositive: true, icon: FileText, color: 'bg-emerald-600' },
    { title: t.netProfit, value: 'EGP 3,200', change: '+8.2%', isPositive: true, icon: BarChart3, color: 'bg-purple-600' },
    { title: t.itemsSold, value: '156', change: '-2.4%', isPositive: false, icon: Package, color: 'bg-orange-600' },
  ];

  const lowStockProducts = MOCK_PRODUCTS.filter(p => p.stock < 15);
  const expiringProducts = MOCK_PRODUCTS.filter(p => new Date(p.expiryDate) < new Date('2025-01-01'));

  // POS Logic
  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price } 
          : item
      ));
    } else {
      setCart([...cart, { 
        productId: product.id, 
        name: product.name, 
        quantity: 1, 
        price: product.price, 
        total: product.price 
      }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.productId !== id));
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.productId === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty, total: newQty * item.price };
      }
      return item;
    }));
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const cartNet = cartSubtotal - posDiscount;

  // --- Views ---

  const DashboardView = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => <MetricCard key={i} card={m} isDark={isDark} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={cn(
          "lg:col-span-2 p-8 rounded-[2.5rem] border shadow-sm",
          isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
        )}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black tracking-tight">{t.salesReport}</h3>
            <div className="flex gap-2">
              <button className={cn("px-4 py-2 rounded-xl text-xs font-bold transition-all", isDark ? "bg-white/5 hover:bg-white/10" : "bg-blue-50 hover:bg-blue-100")}>Weekly</button>
              <button className={cn("px-4 py-2 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-lg shadow-blue-600/20")}>Monthly</button>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SALES_DATA}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, opacity: 0.5 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, opacity: 0.5 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#0f172a' : '#fff', 
                    borderRadius: '16px', 
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Area type="monotone" dataKey="sales" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className={cn(
            "p-6 rounded-[2rem] border shadow-sm",
            isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
          )}>
            <h3 className="text-sm font-black uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
              <AlertTriangle size={16} className="text-orange-500" />
              {t.lowStock}
            </h3>
            <div className="space-y-4">
              {lowStockProducts.map(p => (
                <div key={p.id} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold">{p.name}</p>
                    <p className="text-[10px] opacity-50">{p.category}</p>
                  </div>
                  <span className="px-2 py-1 bg-orange-500/10 text-orange-500 rounded-lg text-[10px] font-black">{p.stock} left</span>
                </div>
              ))}
            </div>
          </div>

          <div className={cn(
            "p-6 rounded-[2rem] border shadow-sm",
            isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
          )}>
            <h3 className="text-sm font-black uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
              <Clock size={16} className="text-red-500" />
              {t.expiringSoon}
            </h3>
            <div className="space-y-4">
              {expiringProducts.map(p => (
                <div key={p.id} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold">{p.name}</p>
                    <p className="text-[10px] opacity-50">{p.expiryDate}</p>
                  </div>
                  <span className="px-2 py-1 bg-red-500/10 text-red-500 rounded-lg text-[10px] font-black">Expiring</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={cn(
        "p-8 rounded-[2.5rem] border shadow-sm",
        isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
      )}>
        <h3 className="text-xl font-black tracking-tight mb-8">{t.quickActions}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button onClick={() => setActiveView('pos')} className="p-6 rounded-3xl bg-blue-600 text-white flex flex-col items-center gap-3 shadow-lg shadow-blue-600/20 hover:scale-105 transition-all">
            <Plus size={32} />
            <span className="font-bold text-sm">{t.newSale}</span>
          </button>
          <button onClick={() => setActiveView('inventory')} className="p-6 rounded-3xl bg-emerald-600 text-white flex flex-col items-center gap-3 shadow-lg shadow-emerald-600/20 hover:scale-105 transition-all">
            <Package size={32} />
            <span className="font-bold text-sm">{t.addItem}</span>
          </button>
          <button onClick={() => setActiveView('purchases')} className="p-6 rounded-3xl bg-purple-600 text-white flex flex-col items-center gap-3 shadow-lg shadow-purple-600/20 hover:scale-105 transition-all">
            <Truck size={32} />
            <span className="font-bold text-sm">{t.newPurchase}</span>
          </button>
          <button onClick={() => setActiveView('reports')} className="p-6 rounded-3xl bg-orange-600 text-white flex flex-col items-center gap-3 shadow-lg shadow-orange-600/20 hover:scale-105 transition-all">
            <BarChart3 size={32} />
            <span className="font-bold text-sm">{t.reports}</span>
          </button>
        </div>
      </div>
    </div>
  );

  const POSView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className={cn(
          "p-4 rounded-3xl border shadow-sm flex items-center gap-4",
          isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
        )}>
          <Search className="opacity-30" size={24} />
          <input 
            type="text" 
            placeholder={t.barcode}
            value={posSearch}
            onChange={(e) => setPosSearch(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-lg font-bold"
          />
          <button className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/20">
            <Maximize2 size={20} />
          </button>
        </div>

        <div className={cn(
          "flex-1 rounded-[2.5rem] border shadow-sm overflow-hidden flex flex-col",
          isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
        )}>
          <div className="p-6 border-b border-white/5 flex justify-between items-center">
            <h3 className="font-black uppercase tracking-widest opacity-50 text-xs">{t.pos}</h3>
            <span className="text-xs font-bold opacity-50">{cart.length} items</span>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-20 gap-4">
                <ShoppingCart size={64} />
                <p className="font-black text-xl">Cart is empty</p>
              </div>
            ) : (
              cart.map(item => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={item.productId} 
                  className={cn(
                    "p-4 rounded-2xl border flex items-center justify-between",
                    isDark ? "bg-white/5 border-white/5" : "bg-blue-50/50 border-blue-100"
                  )}
                >
                  <div className="flex-1">
                    <p className="font-bold">{item.name}</p>
                    <p className="text-xs opacity-50">EGP {item.price} / unit</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1">
                      <button onClick={() => updateCartQty(item.productId, -1)} className="p-1.5 hover:bg-white/10 rounded-lg transition-all"><Minus size={14} /></button>
                      <span className="w-8 text-center font-black">{item.quantity}</span>
                      <button onClick={() => updateCartQty(item.productId, 1)} className="p-1.5 hover:bg-white/10 rounded-lg transition-all"><Plus size={14} /></button>
                    </div>
                    <p className="w-24 text-right font-black">EGP {item.total.toFixed(2)}</p>
                    <button onClick={() => removeFromCart(item.productId)} className="text-red-500 p-2 hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={18} /></button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className={cn(
          "p-8 rounded-[2.5rem] border shadow-sm flex flex-col gap-6",
          isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
        )}>
          <h3 className="text-xl font-black tracking-tight">{t.subtotal}</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center opacity-60">
              <span className="text-sm font-bold">{t.subtotal}</span>
              <span className="font-black">EGP {cartSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center opacity-60">
              <span className="text-sm font-bold">{t.discount}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs">EGP</span>
                <input 
                  type="number" 
                  value={posDiscount}
                  onChange={(e) => setPosDiscount(Number(e.target.value))}
                  className="w-20 bg-white/5 border-none outline-none text-right font-black p-1 rounded-lg"
                />
              </div>
            </div>
            <div className="h-px bg-white/5 my-4"></div>
            <div className="flex justify-between items-center">
              <span className="text-lg font-black uppercase tracking-widest opacity-50">{t.netAmount}</span>
              <span className="text-3xl font-black text-blue-500">EGP {cartNet.toFixed(2)}</span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4">
            <button className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-3">
              <CheckCircle2 size={24} />
              {t.completeSale}
            </button>
            <button onClick={() => setCart([])} className="w-full py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-2xl font-black transition-all flex items-center justify-center gap-3">
              <Trash2 size={20} />
              {t.cancel}
            </button>
          </div>
        </div>

        <div className={cn(
          "flex-1 p-6 rounded-[2.5rem] border shadow-sm overflow-hidden flex flex-col",
          isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
        )}>
          <h3 className="text-xs font-black uppercase tracking-widest opacity-50 mb-4">Quick Search</h3>
          <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
            {MOCK_PRODUCTS.filter(p => p.name.toLowerCase().includes(posSearch.toLowerCase())).map(p => (
              <button 
                key={p.id} 
                onClick={() => addToCart(p)}
                className={cn(
                  "w-full p-3 rounded-xl border flex justify-between items-center transition-all hover:scale-[1.02]",
                  isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-blue-50/50 border-blue-100 hover:bg-blue-100"
                )}
              >
                <div className="text-left">
                  <p className="text-sm font-bold">{p.name}</p>
                  <p className="text-[10px] opacity-50">Stock: {p.stock}</p>
                </div>
                <p className="font-black text-blue-500 text-sm">EGP {p.price}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const InventoryView = () => (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-3xl font-black tracking-tight">{t.inventory}</h2>
        <div className="flex gap-3 w-full md:w-auto">
          <div className={cn(
            "relative flex-1 md:w-80 p-3 rounded-2xl border flex items-center gap-3",
            isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
          )}>
            <Search size={18} className="opacity-30" />
            <input type="text" placeholder={t.search} className="bg-transparent border-none outline-none text-sm font-bold w-full" />
          </div>
          <button className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/20">
            <Filter size={20} />
          </button>
          <button className="px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20">
            <Plus size={20} />
            {t.addItem}
          </button>
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl w-fit">
        {['items', 'stock', 'expiry', 'audit'].map(tab => (
          <button 
            key={tab}
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
              tab === 'items' ? "bg-blue-600 text-white shadow-lg" : "opacity-50 hover:opacity-100"
            )}
          >
            {t[tab as keyof typeof t]}
          </button>
        ))}
      </div>

      <div className={cn(
        "rounded-[2.5rem] border shadow-sm overflow-hidden",
        isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100"
      )}>
        <table className="w-full text-left border-collapse" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <thead>
            <tr className={isDark ? "bg-white/5" : "bg-blue-50"}>
              <th className="p-6 text-xs font-black uppercase tracking-widest opacity-50">{t.productName}</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest opacity-50">Barcode</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest opacity-50">Category</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest opacity-50">{t.price}</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest opacity-50">{t.stock}</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest opacity-50">{t.expiry}</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest opacity-50">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {MOCK_PRODUCTS.map(p => (
              <tr key={p.id} className={cn("transition-all", isDark ? "hover:bg-white/5" : "hover:bg-blue-50/50")}>
                <td className="p-6">
                  <p className="font-bold">{p.name}</p>
                </td>
                <td className="p-6 text-sm opacity-60 font-mono">{p.barcode}</td>
                <td className="p-6">
                  <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest", isDark ? "bg-white/5 text-white/70" : "bg-blue-100 text-blue-700")}>
                    {p.category}
                  </span>
                </td>
                <td className="p-6 font-black">EGP {p.price}</td>
                <td className="p-6">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full rounded-full", p.stock < 20 ? "bg-red-500" : "bg-emerald-500")} 
                        style={{ width: `${Math.min(100, (p.stock / 200) * 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold">{p.stock}</span>
                  </div>
                </td>
                <td className="p-6 text-sm opacity-60">{p.expiryDate}</td>
                <td className="p-6">
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-all opacity-50 hover:opacity-100">
                    <MoreVertical size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const AdminPanelView = () => {
    const [adminTab, setAdminTab] = useState<'users' | 'reports'>('users');
    const [newUser, setNewUser] = useState<Partial<UserData>>({ role: 'user', status: 'active' });

    const handleSaveUser = () => {
      if (editingUser) {
        setUsers(users.map(u => u.id === editingUser.id ? { ...editingUser } : u));
        setEditingUser(null);
      } else if (newUser.id && newUser.name) {
        setUsers([...users, { ...newUser, avatar: newUser.name.substring(0, 2).toUpperCase() } as UserData]);
        setNewUser({ role: 'user', status: 'active' });
      }
    };

    const filteredReports = reports.filter(r => 
      r.user.toLowerCase().includes(reportSearch.toLowerCase()) || 
      r.date.includes(reportSearch)
    );

    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-black tracking-tight">{t.adminAccess}</h2>
          <div className="flex gap-2 p-1 bg-white/5 rounded-2xl">
            <button onClick={() => setAdminTab('users')} className={cn("px-6 py-2 rounded-xl text-sm font-bold transition-all", adminTab === 'users' ? "bg-blue-600 text-white shadow-lg" : "opacity-50")}>{t.userManagement}</button>
            <button onClick={() => setAdminTab('reports')} className={cn("px-6 py-2 rounded-xl text-sm font-bold transition-all", adminTab === 'reports' ? "bg-blue-600 text-white shadow-lg" : "opacity-50")}>{t.reports}</button>
          </div>
        </div>

        {adminTab === 'users' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className={cn("lg:col-span-2 p-8 rounded-[2.5rem] border shadow-sm", isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100")}>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="opacity-50 text-xs font-black uppercase tracking-widest">
                    <th className="p-4">{t.name}</th>
                    <th className="p-4">ID</th>
                    <th className="p-4">{t.role}</th>
                    <th className="p-4">{t.status}</th>
                    <th className="p-4">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-white/5 transition-all">
                      <td className="p-4 font-bold">{u.name}</td>
                      <td className="p-4 font-mono text-sm">{u.id}</td>
                      <td className="p-4">
                        <span className={cn("px-2 py-1 rounded-lg text-[10px] font-black uppercase", u.role === 'admin' ? "bg-purple-500/10 text-purple-500" : "bg-blue-500/10 text-blue-500")}>{u.role}</span>
                      </td>
                      <td className="p-4">
                        <span className={cn("px-2 py-1 rounded-lg text-[10px] font-black uppercase", u.status === 'active' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500")}>{u.status}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button onClick={() => setEditingUser(u)} className="p-2 hover:bg-blue-500/10 text-blue-500 rounded-lg transition-all"><Settings size={16} /></button>
                          <button onClick={() => setUsers(users.filter(user => user.id !== u.id))} className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-all"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={cn("p-8 rounded-[2.5rem] border shadow-sm h-fit", isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100")}>
              <h3 className="text-xl font-black tracking-tight mb-6">{editingUser ? t.edit : t.userPlus}</h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase opacity-50">{t.name}</label>
                  <input 
                    type="text" 
                    value={editingUser ? editingUser.name : newUser.name || ''} 
                    onChange={(e) => editingUser ? setEditingUser({...editingUser, name: e.target.value}) : setNewUser({...newUser, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500 font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase opacity-50">ID</label>
                  <input 
                    type="text" 
                    disabled={!!editingUser}
                    value={editingUser ? editingUser.id : newUser.id || ''} 
                    onChange={(e) => setNewUser({...newUser, id: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500 font-bold disabled:opacity-50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase opacity-50">{t.password}</label>
                  <input 
                    type="password" 
                    value={editingUser ? editingUser.password : newUser.password || ''} 
                    onChange={(e) => editingUser ? setEditingUser({...editingUser, password: e.target.value}) : setNewUser({...newUser, password: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500 font-bold password-asterisk"
                    autoComplete="new-password"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase opacity-50">{t.role}</label>
                    <select 
                      value={editingUser ? editingUser.role : newUser.role} 
                      onChange={(e) => editingUser ? setEditingUser({...editingUser, role: e.target.value as any}) : setNewUser({...newUser, role: e.target.value as any})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500 font-bold"
                    >
                      <option value="user">{t.user}</option>
                      <option value="admin">{t.admin}</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase opacity-50">{t.status}</label>
                    <select 
                      value={editingUser ? editingUser.status : newUser.status} 
                      onChange={(e) => editingUser ? setEditingUser({...editingUser, status: e.target.value as any}) : setNewUser({...newUser, status: e.target.value as any})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500 font-bold"
                    >
                      <option value="active">{t.active}</option>
                      <option value="inactive">{t.inactive}</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 pt-4">
                  <button onClick={handleSaveUser} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-black shadow-lg shadow-blue-600/20">{t.save}</button>
                  {editingUser && <button onClick={() => setEditingUser(null)} className="px-4 bg-white/5 rounded-xl font-black">{t.cancel}</button>}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={cn("p-8 rounded-[2.5rem] border shadow-sm", isDark ? "bg-slate-900 border-white/5" : "bg-white border-blue-100")}>
            <div className="flex items-center gap-4 mb-8">
              <div className="relative flex-1 max-w-md p-3 rounded-2xl border bg-white/5 border-white/10 flex items-center gap-3">
                <Search size={18} className="opacity-30" />
                <input 
                  type="text" 
                  placeholder={t.searchUser} 
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm font-bold w-full" 
                />
              </div>
              <button className="p-3 bg-white/5 rounded-xl border border-white/10"><Download size={20} /></button>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="opacity-50 text-xs font-black uppercase tracking-widest">
                  <th className="p-4">{t.user}</th>
                  <th className="p-4">{t.date}</th>
                  <th className="p-4">{t.activity}</th>
                  <th className="p-4">{t.details}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredReports.map(r => (
                  <tr key={r.id} className="hover:bg-white/5 transition-all">
                    <td className="p-4 font-bold">{r.user}</td>
                    <td className="p-4 opacity-60 text-sm">{r.date}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-blue-500/10 text-blue-500 rounded-lg text-[10px] font-black uppercase">{r.activity}</span>
                    </td>
                    <td className="p-4 opacity-60 text-sm">{r.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const PlaceholderView = ({ title }: { title: string }) => (
    <div className="h-full flex flex-col items-center justify-center text-center gap-4 opacity-20">
      <BarChart3 size={120} />
      <h2 className="text-4xl font-black tracking-tight">{title}</h2>
      <p className="max-w-md font-bold">This section is currently under development as part of the premium pharmacy management suite.</p>
    </div>
  );

  const renderActiveView = () => {
    if (isAdminMode) return <AdminPanelView />;
    switch (activeView) {
      case 'dashboard': return <DashboardView />;
      case 'pos': return <POSView />;
      case 'inventory': return <InventoryView />;
      case 'purchases': return <PlaceholderView title={t.purchases} />;
      case 'customers': return <PlaceholderView title={t.customers} />;
      case 'accounts': return <PlaceholderView title={t.accounts} />;
      case 'reports': return <PlaceholderView title={t.reports} />;
      case 'settings': return <PlaceholderView title={t.settings} />;
      default: return <DashboardView />;
    }
  };

  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);

  // --- Auth Screen ---

  const renderAdminLoginModal = () => (
    <AnimatePresence>
      {isAdminLoginModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={() => setIsAdminLoginModalOpen(false)}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className={cn(
              "w-full max-w-sm p-6 rounded-[2rem] border shadow-2xl z-10 relative",
              isDark ? "bg-slate-900 border-white/10 text-white" : "bg-white border-blue-100 text-blue-900"
            )}
          >
            <div className="mb-6">
              <h2 className="text-xl font-black">{t.adminAccess}</h2>
              <div className="h-1 w-8 bg-blue-500 rounded-full mt-2"></div>
            </div>
            <form onSubmit={handleAdminSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 flex items-center gap-2">
                  <Lock size={12} />
                  {t.password}
                </label>
                <div className="relative">
                  <input 
                    type={showAdminPassword ? 'text' : 'password'} 
                    autoFocus
                    value={adminPassword} 
                    onChange={(e) => setAdminPassword(e.target.value)} 
                    placeholder="" 
                    onKeyDown={(e) => e.key === 'Enter' && handleAdminSubmit(e)} 
                    className={cn(
                      "w-full px-5 py-4 rounded-2xl outline-none border font-bold password-asterisk", 
                      isDark ? "bg-white/5 border-white/10 focus:border-blue-500" : "bg-blue-50/50 border-blue-100 focus:border-blue-500"
                    )} 
                    autoComplete="off"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowAdminPassword(!showAdminPassword)} 
                    className={cn("absolute top-1/2 -translate-y-1/2 transition-colors", lang === 'ar' ? 'left-4' : 'right-4', isDark ? "text-white/30 hover:text-white" : "text-slate-400 hover:text-slate-900")}
                  >
                    {showAdminPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <button 
                  type="submit" 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={20} />
                  {t.login}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsAdminLoginModalOpen(false)}
                  className={cn("px-6 rounded-2xl border transition-all font-black", isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-blue-50/50 border-blue-100 hover:bg-blue-100")}
                >
                  {t.back}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (!isLoggedIn && !isAdminMode) {
    return (
      <div className={cn(
        "min-h-screen w-full flex flex-col items-center justify-center transition-colors duration-500 overflow-hidden relative",
        isDark ? "bg-slate-950 text-white" : "bg-blue-50 text-blue-900"
      )} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="absolute inset-0 ecg-pattern pointer-events-none"></div>
        
        {renderAdminLoginModal()}

        <div className="fixed top-6 right-6 z-[200] flex gap-3">
          <button 
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} 
            className={cn(
              "p-3 rounded-2xl border transition-all shadow-xl",
              isDark ? "bg-white/10 border-white/20 text-blue-400 hover:bg-white/20" : "bg-blue-900/10 border-blue-900/20 text-blue-600 hover:bg-blue-900/20"
            )}
          >
            <Languages size={20} />
          </button>
          <button 
            onClick={() => setIsDark(!isDark)} 
            className={cn(
              "p-3 rounded-2xl border transition-all shadow-xl",
              isDark ? "bg-white/10 border-white/20 text-blue-400 hover:bg-white/20" : "bg-blue-900/10 border-blue-900/20 text-blue-600 hover:bg-blue-900/20"
            )}
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <div className="fixed bottom-6 left-6 z-[200]">
          <button 
            onClick={() => {
              setAdminPassword('');
              setIsAdminLoginModalOpen(true);
            }} 
            className={cn(
              "p-4 rounded-2xl border transition-all shadow-xl opacity-40 hover:opacity-100",
              isDark ? "bg-white/10 border-white/20 text-blue-400 hover:bg-white/20" : "bg-blue-900/10 border-blue-900/20 text-blue-600 hover:bg-blue-900/20"
            )}
          >
            <Settings size={24} />
          </button>
        </div>

        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-12 z-10">
          <h1 className="text-7xl font-black tracking-tighter flex items-center justify-center" dir="ltr">
            <span className={cn("drop-shadow-lg", isDark ? "text-blue-400" : "text-blue-700")}>P</span>
            <span className={cn("drop-shadow-md", isDark ? "text-white" : "text-blue-900")}>HARMACY</span>
          </h1>
          <p className={cn("text-sm font-medium tracking-widest uppercase mt-2", isDark ? "text-blue-300/60" : "text-blue-700/60")}>{t.subtitle}</p>
        </motion.div>

        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn(
          "w-full max-w-sm p-6 rounded-[2rem] backdrop-blur-xl border z-10 shadow-2xl transition-colors duration-500 relative",
          isDark 
            ? "bg-white/90 border-white/20 text-slate-900" 
            : "bg-slate-900/95 border-blue-900/10 text-white"
        )}>
          <div className="mb-8">
            <h2 className="text-2xl font-black">{t.welcome}</h2>
            <div className="h-1.5 w-12 bg-blue-500 rounded-full mt-2"></div>
            {loginMessage && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={cn("mt-4 p-3 rounded-xl text-sm font-bold text-center", loginMessage.type === 'success' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500")}>
                {loginMessage.text}
              </motion.div>
            )}
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest opacity-50 flex items-center gap-2"><User size={14} />{t.userId}</label>
              <input type="text" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="" onKeyDown={(e) => e.key === 'Enter' && handleLogin(e)} className={cn("w-full px-5 py-4 rounded-2xl outline-none border font-bold", isDark ? "bg-slate-100 border-slate-200 focus:border-blue-500" : "bg-white/5 border-white/10 focus:border-blue-500")} autoComplete="username" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest opacity-50 flex items-center gap-2"><Lock size={14} />{t.password}</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="" onKeyDown={(e) => e.key === 'Enter' && handleLogin(e)} className={cn("w-full px-5 py-4 rounded-2xl outline-none border font-bold password-asterisk", isDark ? "bg-slate-100 border-slate-200 focus:border-blue-500" : "bg-white/5 border-white/10 focus:border-blue-500")} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className={cn("absolute top-1/2 -translate-y-1/2 transition-colors", lang === 'ar' ? 'left-4' : 'right-4', isDark ? "text-slate-400 hover:text-slate-900" : "text-white/30 hover:text-white")}>
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2">
                <CheckCircle2 size={22} />
                {t.login}
              </button>
            </div>
          </form>
        </motion.div>

        <div className="absolute bottom-8 flex flex-col items-center gap-2">
          <a href="https://wa.me/201144240400" target="_blank" rel="noopener noreferrer" className={cn("text-[11px] font-black tracking-widest flex items-center gap-2 opacity-40 hover:opacity-100 transition-all uppercase", isDark ? "text-white" : "text-blue-900")}>
            {t.poweredBy} <ExternalLink size={12} />
          </a>
          <p className={cn("text-[8px] font-black uppercase tracking-[0.3em] opacity-20", isDark ? "text-white" : "text-blue-900")}>{t.tagline}</p>
        </div>
      </div>
    );
  }

  // --- Internal Layout ---

  return (
    <div className={cn(
      "min-h-screen w-full flex transition-colors duration-500 relative",
      isDark ? "bg-slate-950 text-white" : "bg-blue-50 text-blue-900"
    )} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      
      {renderAdminLoginModal()}
      
      {/* Sidebar */}
      <aside className={cn(
        "h-screen sticky top-0 flex flex-col border-r transition-all duration-500 z-[100] backdrop-blur-xl",
        isDark ? "bg-slate-900/50 border-white/5" : "bg-white border-blue-100",
        sidebarCollapsed ? "w-20" : "w-72"
      )}>
        <div className="p-6 flex items-center justify-between mb-8">
          {!sidebarCollapsed && (
            <h1 className="text-2xl font-black tracking-tighter flex items-center" dir="ltr">
              <span className="text-blue-500">P</span>
              <span className={isDark ? "text-white" : "text-blue-900"}>HARMACY</span>
            </h1>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn("p-2 rounded-xl hover:bg-blue-500/10 transition-all", isDark ? "text-white/50" : "text-blue-900/50")}
          >
            {sidebarCollapsed ? (lang === 'ar' ? <ChevronLeft size={20} /> : <ChevronRight size={20} />) : (lang === 'ar' ? <ChevronRight size={20} /> : <ChevronLeft size={20} />)}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map(item => (
            <SidebarItem 
              key={item.id} 
              item={item} 
              active={!isAdminMode && activeView === item.id} 
              onClick={() => { setActiveView(item.id); setIsAdminMode(false); }} 
              collapsed={sidebarCollapsed}
              lang={lang}
            />
          ))}
          {user?.role === 'admin' && (
            <div className="mt-auto pt-4">
              <SidebarItem 
                item={{ id: 'admin', label: t.adminAccess, icon: Settings }}
                active={isAdminMode}
                onClick={() => setIsAdminMode(true)}
                collapsed={sidebarCollapsed}
                lang={lang}
              />
            </div>
          )}
        </nav>

        <div className="p-4 mt-auto border-t border-white/5">
          <button 
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all group relative",
              sidebarCollapsed && "justify-center"
            )}
          >
            <LogOut size={22} />
            {!sidebarCollapsed && <span className="font-bold text-sm">{t.logout}</span>}
            {sidebarCollapsed && (
              <div className={cn(
                "absolute invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-300 z-[100] px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs font-bold shadow-xl whitespace-nowrap",
                lang === 'ar' ? 'right-full mr-4' : 'left-full ml-4'
              )}>
                {t.logout}
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className={cn(
          "h-20 sticky top-0 flex items-center justify-between px-8 z-50 border-b backdrop-blur-md",
          isDark ? "bg-slate-950/80 border-white/5" : "bg-blue-50/80 border-blue-100"
        )}>
          <div className={cn(
            "relative w-full max-w-xl p-3 rounded-2xl border flex items-center gap-3 transition-all",
            isDark ? "bg-white/5 border-white/5 focus-within:border-blue-500" : "bg-white border-blue-100 focus-within:border-blue-500"
          )}>
            <Search size={20} className="opacity-30" />
            <input type="text" placeholder={t.search} className="bg-transparent border-none outline-none text-sm font-bold w-full" />
            <div className="flex items-center gap-1 opacity-20 text-[10px] font-black border border-white/20 px-1.5 py-0.5 rounded-md">
              <span>⌘</span>
              <span>K</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className={cn(
              "flex items-center gap-2 p-1 rounded-xl border transition-all",
              isDark ? "bg-white/5 border-white/5" : "bg-blue-900/5 border-blue-900/5"
            )}>
              <button 
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} 
                className={cn("p-2 rounded-lg transition-all", isDark ? "hover:bg-white/10" : "hover:bg-blue-900/10")}
              >
                <Languages size={18} />
              </button>
              <button 
                onClick={() => setIsDark(!isDark)} 
                className={cn("p-2 rounded-lg transition-all", isDark ? "hover:bg-white/10" : "hover:bg-blue-900/10")}
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
            
            <button 
              onClick={() => {
                if (user?.role === 'admin') {
                  setIsAdminMode(true);
                } else {
                  setAdminPassword('');
                  setIsAdminLoginModalOpen(true);
                }
              }}
              className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-blue-400"
              title={t.adminAccess}
            >
              <Settings size={20} />
            </button>

            <button className="relative p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-950"></span>
            </button>

            <div className="h-10 w-px bg-white/5 mx-2"></div>

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block leading-tight">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">{t.hello}</p>
                <p className="text-sm font-black tracking-tight">{user?.name}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black shadow-lg shadow-blue-600/20">
                <Stethoscope size={24} />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={isAdminMode ? 'admin' : activeView}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
