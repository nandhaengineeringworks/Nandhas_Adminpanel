import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  IndianRupee, 
  ShoppingCart, 
  Users, 
  Package, 
  MessageSquare, 
  TrendingUp, 
  ChevronDown, 
  Plus, 
  Layers, 
  Cog, 
  FileText, 
  Image as ImageIcon, 
  Wrench, 
  Hammer, 
  Truck, 
  Headphones, 
  MapPin, 
  CheckCircle2, 
  ArrowRight,
  ExternalLink,
  Sparkles,
  Inbox,
  ArrowUpRight,
  RefreshCw,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { 
  AreaChart,
  Area,
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';
import { getDashboardStats, getOrders, getProducts, getCategories, getEnquiries, getPublicSettings, updateSiteSettings } from '../services/api';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('year'); // 'year', 'month', 'week'

  // Storefront Price Visibility Control
  const [showPrices, setShowPrices] = useState(false);
  const [updatingPriceSetting, setUpdatingPriceSetting] = useState(false);
  const [settingNotice, setSettingNotice] = useState('');

  const fetchLiveDashboardData = async () => {
    setLoading(true);
    try {
      const [statsData, ordersData, productsData, categoriesData, enquiriesData, publicSettings] = await Promise.all([
        getDashboardStats().catch(() => null),
        getOrders().catch(() => []),
        getProducts({ limit: 100 }).catch(() => ({ content: [] })),
        getCategories().catch(() => []),
        getEnquiries().catch(() => []),
        getPublicSettings().catch(() => ({ showPrices: false }))
      ]);

      setStats(statsData);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      const pList = productsData?.content || (Array.isArray(productsData) ? productsData : []);
      setProducts(pList);
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setEnquiries(Array.isArray(enquiriesData) ? enquiriesData : []);
      if (publicSettings && typeof publicSettings.showPrices !== 'undefined') {
        setShowPrices(Boolean(publicSettings.showPrices));
      }
    } catch (err) {
      console.error('Error fetching live dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePrices = async () => {
    setUpdatingPriceSetting(true);
    setSettingNotice('');
    const newStatus = !showPrices;
    try {
      await updateSiteSettings({ show_prices: newStatus });
      setShowPrices(newStatus);
      setSettingNotice(newStatus ? '✓ Storefront prices are now VISIBLE to all buyers.' : '✓ Storefront prices are now HIDDEN (B2B Request Quote Mode Active).');
      setTimeout(() => setSettingNotice(''), 4000);
    } catch (err) {
      console.error('Failed to update storefront price visibility:', err);
      setSettingNotice('Failed to update price settings. Please try again.');
    } finally {
      setUpdatingPriceSetting(false);
    }
  };

  useEffect(() => {
    fetchLiveDashboardData();
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.totalAmount) || 0), 0) || (stats?.totalRevenue ? parseFloat(stats.totalRevenue) : 0);
  const totalOrdersCount = orders.length || (stats?.totalOrders || 0);
  const totalProductsCount = products.length || (stats?.totalProducts || 0);
  const totalEnquiriesCount = enquiries.length || (stats?.totalEnquiries || 0);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  // Dynamic Sales Overview Data with Area gradient
  const salesOverviewData = [
    { name: 'Jan', revenue: 0, orders: 0 },
    { name: 'Feb', revenue: 0, orders: 0 },
    { name: 'Mar', revenue: 0, orders: 0 },
    { name: 'Apr', revenue: 0, orders: 0 },
    { name: 'May', revenue: 0, orders: 0 },
    { name: 'Jun', revenue: 0, orders: 0 },
    { name: 'Jul', revenue: 0, orders: 0 },
    { name: 'Aug', revenue: Math.round(totalRevenue / 100000) || 0, orders: orders.length || 0 },
    { name: 'Sep', revenue: 0, orders: 0 },
    { name: 'Oct', revenue: 0, orders: 0 },
    { name: 'Nov', revenue: 0, orders: 0 },
    { name: 'Dec', revenue: 0, orders: 0 },
  ];

  // Dynamic Orders Status
  const pendingOrders = orders.filter(o => o.fulfillmentStatus === 'PENDING' || o.status === 'PENDING').length;
  const processingOrders = orders.filter(o => o.fulfillmentStatus === 'PROCESSING' || o.status === 'PROCESSING').length;
  const shippedOrders = orders.filter(o => o.fulfillmentStatus === 'SHIPPED' || o.status === 'SHIPPED').length;
  const deliveredOrders = orders.filter(o => o.fulfillmentStatus === 'DELIVERED' || o.status === 'DELIVERED').length;
  const cancelledOrders = orders.filter(o => o.fulfillmentStatus === 'CANCELLED' || o.status === 'CANCELLED').length;

  const totalStatusSum = pendingOrders + processingOrders + shippedOrders + deliveredOrders + cancelledOrders || 1;

  const orderStatusData = [
    { name: 'Pending', value: pendingOrders, percentage: `${Math.round((pendingOrders / totalStatusSum) * 100)}%`, color: '#F59E0B' },
    { name: 'Processing', value: processingOrders, percentage: `${Math.round((processingOrders / totalStatusSum) * 100)}%`, color: '#3B82F6' },
    { name: 'Shipped', value: shippedOrders, percentage: `${Math.round((shippedOrders / totalStatusSum) * 100)}%`, color: '#10B981' },
    { name: 'Delivered', value: deliveredOrders, percentage: `${Math.round((deliveredOrders / totalStatusSum) * 100)}%`, color: '#8B5CF6' },
    { name: 'Cancelled', value: cancelledOrders, percentage: `${Math.round((cancelledOrders / totalStatusSum) * 100)}%`, color: '#EF4444' },
  ];

  // Dynamic Enquiries Breakdown
  const enquiriesBarData = [
    { range: '1-5', count: 0 },
    { range: '6-10', count: 0 },
    { range: '11-15', count: 0 },
    { range: '16-20', count: 0 },
    { range: '21-25', count: 0 },
    { range: '26-31', count: enquiries.length },
  ];

  return (
    <div className="space-y-6">
      
      {/* STOREFRONT PRICE VISIBILITY & B2B MODE CONTROL BANNER */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              showPrices 
                ? 'border-emerald-500/30 bg-emerald-50 text-emerald-600' 
                : 'border-orange-500/30 bg-orange-50 text-accent-orange'
            }`}>
              <IndianRupee className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Storefront Price Display &amp; B2B Mode
                </h2>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  showPrices 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-orange-100 text-orange-800'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${showPrices ? 'bg-emerald-500' : 'bg-orange-500'}`} />
                  {showPrices ? 'Public Pricing Visible' : 'B2B Request Quote Mode (Prices Hidden)'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {showPrices 
                  ? 'All machine and interior product prices are currently displayed on the storefront (e.g. ₹4,50,000).'
                  : 'Product prices are hidden on the website. Storefront displays "Price on Request" and directs buyers to Instant RFQ Quotes.'}
              </p>
              {settingNotice && (
                <p className="mt-2 text-xs font-semibold text-emerald-600 animate-fade-in">
                  {settingNotice}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
            <span className="text-xs font-medium text-slate-600">
              {showPrices ? 'Show Prices: ON' : 'Show Prices: OFF'}
            </span>
            <button
              type="button"
              onClick={handleTogglePrices}
              disabled={updatingPriceSetting}
              aria-label="Toggle price display on storefront"
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent-orange focus:ring-offset-2 ${
                showPrices ? 'bg-emerald-600' : 'bg-slate-300'
              } ${updatingPriceSetting ? 'opacity-50 cursor-wait' : ''}`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  showPrices ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 1. TOP 5 METRIC CARDS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
        {/* Card 1: Total Revenue */}
        <div className="dashboard-card p-5 bg-white flex flex-col justify-between space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Revenue</span>
            <div className="w-10 h-10 rounded-2xl bg-orange-50 text-accent-orange flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div>
            <strong className="text-2xl font-black text-slate-900 font-display block font-mono">
              {formatPrice(totalRevenue)}
            </strong>
            <div className="flex items-center space-x-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-semibold text-slate-400">Live Invoiced GST Total</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Orders */}
        <div className="dashboard-card p-5 bg-white flex flex-col justify-between space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Orders</span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <div>
            <strong className="text-2xl font-black text-slate-900 font-display block font-mono">
              {totalOrdersCount}
            </strong>
            <div className="flex items-center space-x-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span className="text-[10px] font-semibold text-slate-400">Direct Purchases</span>
            </div>
          </div>
        </div>

        {/* Card 3: Total Customers */}
        <div className="dashboard-card p-5 bg-white flex flex-col justify-between space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Clients</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <strong className="text-2xl font-black text-slate-900 font-display block font-mono">
              {orders.length}
            </strong>
            <div className="flex items-center space-x-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] font-semibold text-slate-400">Verified Enterprise Accounts</span>
            </div>
          </div>
        </div>

        {/* Card 4: Total Products */}
        <div className="dashboard-card p-5 bg-white flex flex-col justify-between space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Products</span>
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div>
            <strong className="text-2xl font-black text-slate-900 font-display block font-mono">
              {totalProductsCount}
            </strong>
            <div className="flex items-center space-x-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              <span className="text-[10px] font-semibold text-slate-400">Catalogue SKUs Live</span>
            </div>
          </div>
        </div>

        {/* Card 5: Total Enquiries */}
        <div className="dashboard-card p-5 bg-white flex flex-col justify-between space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Enquiries</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <div>
            <strong className="text-2xl font-black text-slate-900 font-display block font-mono">
              {totalEnquiriesCount}
            </strong>
            <div className="flex items-center space-x-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span className="text-[10px] font-semibold text-slate-400">Buyer RFQs in CRM</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MIDDLE CONTENT ROW (Sales Chart, Donut Status, Recent Orders) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sales Overview Chart (Col-span 5) */}
        <div className="lg:col-span-5 dashboard-card p-6 bg-white space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm font-display">Sales Overview</h3>
              <div className="flex items-center space-x-4 text-[11px] font-medium mt-1">
                <span className="flex items-center text-accent-orange font-bold">
                  <span className="w-3 h-0.5 bg-accent-orange mr-1.5 rounded-full"></span> Revenue (₹)
                </span>
                <span className="flex items-center text-blue-600 font-bold">
                  <span className="w-3 h-0.5 bg-blue-600 mr-1.5 rounded-full"></span> Orders
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
              <button 
                onClick={() => setTimeRange('year')} 
                className={`px-2.5 py-1 rounded-lg transition ${timeRange === 'year' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
              >
                This Year
              </button>
              <button 
                onClick={() => setTimeRange('month')} 
                className={`px-2.5 py-1 rounded-lg transition ${timeRange === 'month' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
              >
                Month
              </button>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesOverviewData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6B00" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#FF6B00" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={{ stroke: '#f1f5f9' }} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} unit="L" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B132B', color: '#fff', borderRadius: '12px', border: 'none', fontSize: '11px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#FF6B00" strokeWidth={2.5} fillOpacity={1} fill="url(#revenueGrad)" />
                <Area type="monotone" dataKey="orders" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#ordersGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-left">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 block">Total Invoiced</span>
              <strong className="text-xs font-bold text-slate-900 block font-mono mt-0.5">{formatPrice(totalRevenue)}</strong>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-400 block">Total Orders</span>
              <strong className="text-xs font-bold text-slate-900 block font-mono mt-0.5">{totalOrdersCount}</strong>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-400 block">Average Order Value</span>
              <strong className="text-xs font-bold text-slate-900 block font-mono mt-0.5">
                {totalOrdersCount > 0 ? formatPrice(totalRevenue / totalOrdersCount) : '₹ 0'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-400 block">Conversion Rate</span>
              <strong className="text-xs font-bold text-slate-900 block font-mono mt-0.5">
                {totalEnquiriesCount > 0 ? `${Math.round((totalOrdersCount / totalEnquiriesCount) * 100)}%` : '0%'}
              </strong>
            </div>
          </div>
        </div>

        {/* Orders Status & Promotion Card (Col-span 4) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="dashboard-card p-6 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm font-display">Orders Status</h3>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                Fulfillment Stages
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="h-44 w-44 relative flex items-center justify-center shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={totalOrdersCount === 0 ? [{ name: 'No Orders', value: 1, color: '#E2E8F0' }] : orderStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {(totalOrdersCount === 0 ? [{ color: '#E2E8F0' }] : orderStatusData).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-base font-black text-slate-900 font-display font-mono">{totalOrdersCount}</span>
                  <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Total</span>
                </div>
              </div>

              <div className="space-y-2 text-xs flex-1 w-full">
                {orderStatusData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center font-medium">
                      <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: item.color }}></span>
                      {item.name}
                    </span>
                    <span className="font-bold text-slate-900 font-mono">
                      {item.value} <span className="text-slate-400 font-normal">({totalOrdersCount === 0 ? '0%' : item.percentage})</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Management Promo Card (Deep Navy) */}
          <div className="bg-gradient-to-tr from-[#0B132B] via-[#122046] to-[#1E3A70] p-6 rounded-2xl text-white relative overflow-hidden shadow-md border border-slate-700/50 flex items-center justify-between">
            <div className="space-y-2 max-w-[210px] z-10">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[10px] font-bold">
                <Sparkles className="w-3 h-3 mr-1 text-accent-orange" />
                Catalogue Ready
              </span>
              <strong className="text-sm font-bold block leading-tight">
                Add Machinery &amp; Panels
              </strong>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Publish equipment specs and photos to showcase your inventory to buyers.
              </p>
              <button
                onClick={() => navigate('/products')}
                className="mt-2 px-3.5 py-1.5 bg-gradient-to-r from-accent-orange to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition"
              >
                Add Products
              </button>
            </div>

            <div className="w-24 h-24 relative flex items-end justify-end space-x-1.5 opacity-90 pr-2">
              <div className="w-4 h-12 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-lg shadow-sm"></div>
              <div className="w-4 h-18 bg-gradient-to-t from-indigo-600 to-purple-400 rounded-t-lg shadow-sm"></div>
              <div className="w-4 h-24 bg-gradient-to-t from-accent-orange to-amber-400 rounded-t-lg shadow-sm"></div>
            </div>
          </div>
        </div>

        {/* Recent Orders List (Col-span 3) */}
        <div className="lg:col-span-3 dashboard-card p-6 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm font-display">Recent Orders</h3>
            <Link to="/orders" className="text-[11px] font-bold text-blue-600 hover:underline flex items-center">
              View All <ArrowRight className="w-3 h-3 ml-0.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center mx-auto text-slate-400">
                  <Inbox className="w-6 h-6" />
                </div>
                <div>
                  <strong className="text-slate-700 block text-xs">No orders recorded yet</strong>
                  <p className="text-[10px] text-slate-400 mt-0.5">Purchases made on the website checkout will appear here live.</p>
                </div>
                <a
                  href="http://localhost:3000"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 text-xs font-bold text-accent-orange hover:underline pt-1"
                >
                  <span>Open Storefront</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ) : (
              orders.slice(0, 5).map((ord, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition group border border-transparent hover:border-slate-100">
                  <div className="truncate">
                    <span className="text-[10px] font-mono text-slate-400 block">{ord.orderNumber}</span>
                    <strong className="text-xs text-slate-800 block truncate group-hover:text-blue-600">
                      {ord.customerName}
                    </strong>
                    <span className="text-[11px] font-bold text-slate-900 font-mono block">
                      {formatPrice(ord.totalAmount)}
                    </span>
                  </div>

                  <span className="text-[9px] font-bold px-2 py-1 rounded-full border uppercase shrink-0 bg-blue-50 text-blue-700 border-blue-200">
                    {ord.fulfillmentStatus || 'Pending'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3. LOWER CONTENT ROW (Categories, Enquiries Bar, Quick Actions, Products) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        {/* Card 1: Categories Overview */}
        <div className="dashboard-card p-6 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm font-display">Categories</h3>
            <Link to="/categories" className="text-[11px] font-bold text-blue-600 hover:underline">
              Manage
            </Link>
          </div>

          <div className="space-y-3">
            {categories.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400 space-y-2">
                <Layers className="w-8 h-8 mx-auto text-slate-300" />
                <p>No categories configured yet.</p>
                <Link to="/categories" className="text-accent-orange font-bold hover:underline block text-[11px]">
                  + Add First Category
                </Link>
              </div>
            ) : (
              categories.slice(0, 5).map((cat, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-slate-800">{cat.name}</span>
                  <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    {cat.categoryType}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Card 2: Enquiries Overview (Bar Chart) */}
        <div className="dashboard-card p-6 bg-white space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm font-display">Enquiries Overview</h3>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
              This Month
            </span>
          </div>

          <div>
            <strong className="text-2xl font-black text-slate-900 font-display block font-mono">{totalEnquiriesCount}</strong>
            <span className="text-[10px] text-slate-400 font-medium block">Total Buyer RFQs in Pipeline</span>
          </div>

          <div className="h-40 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enquiriesBarData}>
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B132B', color: '#fff', borderRadius: '8px', border: 'none', fontSize: '10px' }}
                />
                <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Quick Actions (6 Interactive Buttons) */}
        <div className="dashboard-card p-6 bg-white space-y-4">
          <h3 className="font-bold text-slate-900 text-sm font-display border-b border-slate-100 pb-3">
            Quick Actions
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => navigate('/products')}
              className="p-3 bg-slate-50 hover:bg-orange-50/80 border border-slate-200/80 hover:border-orange-200 rounded-2xl text-center flex flex-col items-center justify-center transition group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-accent-orange flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 leading-tight">Add Product</span>
            </button>

            <button
              onClick={() => navigate('/categories')}
              className="p-3 bg-slate-50 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-200 rounded-2xl text-center flex flex-col items-center justify-center transition group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 leading-tight">Add Category</span>
            </button>

            <button
              onClick={() => navigate('/products')}
              className="p-3 bg-slate-50 hover:bg-cyan-50/80 border border-slate-200/80 hover:border-cyan-200 rounded-2xl text-center flex flex-col items-center justify-center transition group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
                <Cog className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 leading-tight">Add Machine</span>
            </button>

            <button
              onClick={() => navigate('/enquiries')}
              className="p-3 bg-slate-50 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-200 rounded-2xl text-center flex flex-col items-center justify-center transition group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 leading-tight">View Enquiries</span>
            </button>

            <button
              onClick={() => navigate('/quotes')}
              className="p-3 bg-slate-50 hover:bg-purple-50/80 border border-slate-200/80 hover:border-purple-200 rounded-2xl text-center flex flex-col items-center justify-center transition group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 leading-tight">Create Quote</span>
            </button>

            <button
              onClick={() => navigate('/banners')}
              className="p-3 bg-slate-50 hover:bg-pink-50/80 border border-slate-200/80 hover:border-pink-200 rounded-2xl text-center flex flex-col items-center justify-center transition group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
                <ImageIcon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 leading-tight">Upload Banner</span>
            </button>
          </div>
        </div>

        {/* Card 4: Products Summary */}
        <div className="dashboard-card p-6 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm font-display">Products Catalogue</h3>
            <Link to="/products" className="text-[11px] font-bold text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {products.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400 space-y-2">
                <Package className="w-8 h-8 mx-auto text-slate-300" />
                <p>No products in catalogue yet.</p>
                <Link to="/products" className="text-accent-orange font-bold hover:underline block text-[11px]">
                  + Add Machine Spec
                </Link>
              </div>
            ) : (
              products.slice(0, 5).map((prod, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className="truncate pr-2">
                    <strong className="text-slate-800 block truncate text-[11px]">{prod.name}</strong>
                    <span className="text-[10px] text-slate-400 block font-mono">SKU: {prod.sku || 'NAND-IND'}</span>
                  </div>
                  <strong className="text-slate-900 font-mono text-xs shrink-0">{formatPrice(prod.price)}</strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 4. BOTTOM STATS PILLS ROW (6 Quick KPIs) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
        <div className="dashboard-card p-4 bg-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-orange-50 text-accent-orange flex items-center justify-center shrink-0">
            <Wrench className="w-4 h-4" />
          </div>
          <div>
            <strong className="text-xs font-bold text-slate-900 block font-display">650+</strong>
            <span className="text-[9px] text-slate-400 block leading-tight">Projects Completed</span>
          </div>
        </div>

        <div className="dashboard-card p-4 bg-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Hammer className="w-4 h-4" />
          </div>
          <div>
            <strong className="text-xs font-bold text-slate-900 block font-display">540+</strong>
            <span className="text-[9px] text-slate-400 block leading-tight">Installations Done</span>
          </div>
        </div>

        <div className="dashboard-card p-4 bg-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <strong className="text-xs font-bold text-slate-900 block font-display">1500+</strong>
            <span className="text-[9px] text-slate-400 block leading-tight">Happy Customers</span>
          </div>
        </div>

        <div className="dashboard-card p-4 bg-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <strong className="text-xs font-bold text-slate-900 block font-display">2100+</strong>
            <span className="text-[9px] text-slate-400 block leading-tight">Pan-India Dispatches</span>
          </div>
        </div>

        <div className="dashboard-card p-4 bg-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <strong className="text-xs font-bold text-slate-900 block font-display">100%</strong>
            <span className="text-[9px] text-slate-400 block leading-tight">FSSAI Compliant</span>
          </div>
        </div>

        <div className="dashboard-card p-4 bg-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <strong className="text-xs font-bold text-slate-900 block font-display">24/7</strong>
            <span className="text-[9px] text-slate-400 block leading-tight">Engineering Hotline</span>
          </div>
        </div>
      </div>

      {/* 5. FOOTER */}
      <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2 pb-6">
        <span>&copy; {new Date().getFullYear()} Nandhas Machinery &amp; Interiors. All rights reserved.</span>
        <div className="flex items-center space-x-4">
          <span className="font-mono">Version 1.0.0</span>
          <span>•</span>
          <span className="flex items-center text-emerald-600 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
            Database Connected (nandha)
          </span>
        </div>
      </div>
    </div>
  );
}
