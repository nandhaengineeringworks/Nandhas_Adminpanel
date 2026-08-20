import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Layers, 
  ShoppingCart, 
  Users, 
  MessageSquare, 
  FileText, 
  Wrench, 
  Cog, 
  Hammer, 
  Settings, 
  Image as ImageIcon, 
  MessageCircle, 
  FileCheck2, 
  BarChart3, 
  TrendingUp, 
  ShieldCheck, 
  Search, 
  Sun, 
  Moon,
  Bell, 
  Mail, 
  Headphones, 
  LogOut, 
  Menu, 
  X, 
  ExternalLink,
  ChevronRight,
  Boxes,
  ChevronLeft,
  Sparkles,
  PlusCircle,
  HelpCircle,
  Check,
  User,
  Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('nandhas_sidebar_collapsed') === 'true');
  const [globalSearch, setGlobalSearch] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const userMenuTimeoutRef = useRef(null);
  const notifTimeoutRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((collapsed) => {
      const next = !collapsed;
      localStorage.setItem('nandhas_sidebar_collapsed', String(next));
      return next;
    });
  };

  // Keyboard shortcut Ctrl + / or Ctrl + K for quick search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key === 'k')) {
        e.preventDefault();
        setShowSearchModal(prev => !prev);
      }
      if (e.key === 'Escape') {
        setShowSearchModal(false);
        setShowNotifications(false);
        setShowUserMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleUserMenuEnter = () => {
    if (userMenuTimeoutRef.current) clearTimeout(userMenuTimeoutRef.current);
    setShowUserMenu(true);
  };

  const handleUserMenuLeave = () => {
    userMenuTimeoutRef.current = setTimeout(() => {
      setShowUserMenu(false);
    }, 150);
  };

  const handleNotifEnter = () => {
    if (notifTimeoutRef.current) clearTimeout(notifTimeoutRef.current);
    setShowNotifications(true);
  };

  const handleNotifLeave = () => {
    notifTimeoutRef.current = setTimeout(() => {
      setShowNotifications(false);
    }, 150);
  };

  const getPageMeta = () => {
    const path = location.pathname;
    if (path === '/') return { title: 'Dashboard', subtitle: `Welcome back, ${user?.fullName?.split(' ')[0] || 'Rajesh'}! 👋`, category: 'Overview' };
    if (path.startsWith('/orders')) return { title: 'Customer Orders & Invoicing', subtitle: 'Manage commercial purchases, shipping fulfillment, and 18% GST tax invoices.', category: 'Management' };
    if (path.startsWith('/products')) return { title: 'Products & Equipment Inventory', subtitle: 'Manage machinery specifications, interior surface panels, prices, and variants.', category: 'Management' };
    if (path.startsWith('/categories')) return { title: 'Categories & Taxonomy Tree', subtitle: 'Manage hierarchy for Industrial Machinery and Architectural Interior Panels.', category: 'Management' };
    if (path.startsWith('/enquiries')) return { title: 'Leads & Quotations CRM', subtitle: 'Track incoming buyer RFQs, dispatch formal quotes, and log sales follow-ups.', category: 'Management' };
    if (path.startsWith('/quotes')) return { title: 'Formal B2B Quotations', subtitle: 'Generate PDF commercial quotations with customized equipment configurations.', category: 'Management' };
    if (path.startsWith('/customers')) return { title: 'Commercial Clients & Accounts', subtitle: 'Directory of enterprise dairy, ice cream, and beverage plant clients across India.', category: 'Management' };
    if (path.startsWith('/banners')) return { title: 'Marketing Banners & Media', subtitle: 'Manage homepage hero banners, promotional offers, and video assets.', category: 'Marketing' };
    if (path.startsWith('/staff')) return { title: 'Staff, Roles & Permissions', subtitle: 'Manage Super Admin, Product Managers, and Sales Specialists access.', category: 'Settings' };
    return { title: 'Admin Console', subtitle: 'Nandhas Machinery & Interiors Management System', category: 'General' };
  };

  const meta = getPageMeta();

  // Navigation Groups with real routes
  const navGroups = [
    {
      groupTitle: null,
      items: [
        { label: 'Dashboard', path: '/', icon: LayoutDashboard }
      ]
    },
    {
      groupTitle: 'MANAGEMENT',
      items: [
        { label: 'Products', path: '/products', icon: Package },
        { label: 'Categories', path: '/categories', icon: Layers },
        { label: 'Orders', path: '/orders', icon: ShoppingCart },
        { label: 'Customers', path: '/customers', icon: Users },
        { label: 'Enquiries', path: '/enquiries', icon: MessageSquare },
        { label: 'Quotes', path: '/quotes', icon: FileText },
      ]
    },
    {
      groupTitle: 'MACHINERY',
      items: [
        { label: 'Machines', path: '/products?type=MACHINERY', icon: Cog },
        { label: 'Services', path: '/enquiries?tab=services', icon: Wrench },
        { label: 'Installations', path: '/orders?tab=installations', icon: Hammer },
        { label: 'Spare Parts', path: '/products?tab=spares', icon: Boxes },
      ]
    },
    {
      groupTitle: 'MARKETING',
      items: [
        { label: 'Banners', path: '/banners', icon: ImageIcon },
        { label: 'Testimonials', path: '/banners?tab=testimonials', icon: MessageCircle },
        { label: 'Blog Posts', path: '/banners?tab=blogs', icon: FileText },
        { label: 'Media Gallery', path: '/banners?tab=gallery', icon: ImageIcon },
      ]
    },
    {
      groupTitle: 'REPORTS',
      items: [
        { label: 'Sales Report', path: '/orders?tab=report', icon: BarChart3 },
        { label: 'Enquiry Report', path: '/enquiries?tab=report', icon: FileCheck2 },
        { label: 'Performance', path: '/?tab=performance', icon: TrendingUp },
      ]
    },
    {
      groupTitle: 'SETTINGS',
      items: [
        { label: 'Users', path: '/staff', icon: Users },
        { label: 'Roles & Permissions', path: '/staff?tab=roles', icon: ShieldCheck },
        { label: 'Settings', path: '/staff?tab=settings', icon: Settings },
      ]
    },
  ];

  const isItemActive = (itemPath) => {
    if (itemPath === '/' && location.pathname === '/' && !location.search) return true;
    if (itemPath !== '/' && location.pathname + location.search === itemPath) return true;
    if (itemPath !== '/' && !itemPath.includes('?') && location.pathname === itemPath && !location.search) return true;
    return false;
  };

  return (
    <div className={`admin-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''} min-h-screen md:h-screen md:overflow-hidden bg-[#F4F7FC] text-slate-800 flex flex-col md:flex-row antialiased font-sans`}>
      {/* Mobile Topbar */}
      <div className="md:hidden bg-[#0B132B] text-white p-4 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-accent-orange to-amber-500 flex items-center justify-center text-white font-black text-sm shadow-md shadow-orange-500/20">
            N
          </div>
          <div>
            <span className="font-black text-sm tracking-wider font-display block leading-none">NANDHAS</span>
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest block mt-0.5">
              MACHINERY &amp; INTERIORS
            </span>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* 1. SIDEBAR NAVIGATION (Deep Navy #0B132B) */}
      <aside 
        style={sidebarCollapsed ? { width: '80px', flexBasis: '80px' } : undefined} 
        className={`sidebar-dark-blue fixed inset-y-0 left-0 z-50 w-64 text-slate-300 flex flex-col justify-between transition-all duration-300 md:static md:translate-x-0 md:w-[16%] md:flex-[0_0_16%] md:h-screen md:overflow-hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto sidebar-scrollbar pb-6">
          {/* Logo Brand Header */}
          <div className="sidebar-brand-header relative border-b border-slate-800/80">
            <Link to="/" className="p-4 flex items-center space-x-3 block group">
              <img
                src="/images/nandhas-logo.png"
                alt="Nandhas"
                className="w-10 h-10 object-contain rounded-lg shrink-0 shadow-md group-hover:scale-105 transition"
              />
              <div className="brand-lockup-text">
                <span className="font-black text-base text-white tracking-wider block font-display leading-none">NANDHAS</span>
                <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block mt-1">MACHINERY &amp; INTERIORS</span>
              </div>
            </Link>
            <button 
              type="button" 
              onClick={toggleSidebar} 
              className="sidebar-collapse-button" 
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} 
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronLeft className={`w-4 h-4 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Navigation Groups */}
          <nav className="p-3.5 space-y-4">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                {group.groupTitle && (
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-3 block mb-1.5 opacity-80">
                    {group.groupTitle}
                  </span>
                )}
                {group.items.map((item, iIdx) => {
                  const Icon = item.icon;
                  const active = isItemActive(item.path);
                  return (
                    <Link
                      key={iIdx}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                        active
                          ? 'bg-gradient-to-r from-accent-orange to-amber-500 text-white shadow-md shadow-orange-500/25 font-bold'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Help Card & Live Storefront Link */}
        <div className="p-3.5 border-t border-slate-800/80 space-y-3">
          <div className="sidebar-help-card bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800 relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <strong className="text-xs font-bold text-white block">Need Help?</strong>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Our technical support desk is available 24/7.
                </p>
                <a
                  href="tel:+919876543210"
                  className="mt-2 text-[10px] font-bold text-accent-orange hover:underline block"
                >
                  Call +91 98765 43210
                </a>
              </div>
              <div className="w-8 h-8 rounded-xl bg-navy-950 text-orange-400 flex items-center justify-center shrink-0 border border-slate-700">
                <Headphones className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* User Signout & Live Storefront */}
          <div className="flex items-center justify-between px-2 text-xs">
            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noreferrer"
              className="sidebar-storefront-label text-[11px] font-semibold text-slate-400 hover:text-white flex items-center transition"
            >
              <ExternalLink className="w-3.5 h-3.5 mr-1 text-trust-green" />
              Live Storefront
            </a>

            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN HEADER & CONTENT VIEWPORT */}
      <div 
        style={sidebarCollapsed ? { width: 'calc(100% - 80px)', flexBasis: 'calc(100% - 80px)' } : undefined} 
        className="w-full md:w-[84%] md:flex-[0_0_84%] md:h-screen min-h-0 flex flex-col overflow-hidden"
      >
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200/80 px-5 sm:px-8 py-3.5 flex items-center gap-5 sticky top-0 z-30 shadow-xs min-h-[74px]">
          {/* Dynamic Left Title with Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                <span>{meta.category}</span>
                <ChevronRight className="w-3 h-3 text-slate-300" />
                <span className="text-navy-500 font-bold">{meta.title}</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 font-display leading-tight tracking-tight">
                {meta.title}
              </h1>
            </div>
          </div>

          {/* Center Search Input with Quick Search Trigger */}
          <div 
            onClick={() => setShowSearchModal(true)}
            className="hidden lg:flex items-center flex-1 max-w-[430px] h-11 mx-auto relative cursor-pointer group"
          >
            <Search className="w-[18px] h-[18px] text-slate-400 absolute left-4 top-3 group-hover:text-navy-600 transition" />
            <input
              type="text"
              readOnly
              placeholder="Search orders, machines, clients... (Ctrl + /)"
              aria-label="Open global search"
              className="w-full h-full pl-11 pr-20 bg-white hover:bg-slate-50 border border-slate-200 hover:border-navy-300 rounded-2xl text-xs text-slate-800 placeholder-slate-400 outline-none cursor-pointer shadow-sm transition"
            />
            <span className="absolute right-3 top-2.5 text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-200 group-hover:border-navy-300 group-hover:text-navy-700 transition">
              Ctrl /
            </span>
          </div>

          {/* Right Action Icons & User Profile */}
          <div className="ml-auto flex items-center space-x-3 sm:space-x-4 shrink-0">
            {/* Quick Add Button */}
            <button
              onClick={() => navigate('/products')}
              className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-accent-orange to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Machine</span>
            </button>

            {/* Notification Bell with Hover-Only Dropdown */}
            <div 
              className="relative"
              onMouseEnter={handleNotifEnter}
              onMouseLeave={handleNotifLeave}
            >
              <button 
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition relative cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-orange animate-pulse"></span>
              </button>

              {showNotifications && (
                <div 
                  className="absolute right-0 top-full pt-2 w-80 z-50"
                  onMouseEnter={handleNotifEnter}
                  onMouseLeave={handleNotifLeave}
                >
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-4 space-y-3 animate-in fade-in zoom-in-95 duration-100">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-xs font-bold text-slate-900 flex items-center">
                        <Activity className="w-3.5 h-3.5 text-accent-orange mr-1.5" />
                        System Status
                      </strong>
                      <span className="text-[10px] font-bold text-trust-green bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 bg-slate-50 rounded-xl space-y-1">
                        <strong className="text-slate-800 block text-[11px]">Database Connected</strong>
                        <p className="text-[10px] text-slate-500">MySQL schema nandha operational on port 3306.</p>
                      </div>
                      <div className="p-2.5 bg-slate-50 rounded-xl space-y-1">
                        <strong className="text-slate-800 block text-[11px]">Storefront Live</strong>
                        <p className="text-[10px] text-slate-500">Next.js e-commerce portal accessible on localhost:3000.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Avatar with Hover-Only Dropdown */}
            <div 
              className="relative"
              onMouseEnter={handleUserMenuEnter}
              onMouseLeave={handleUserMenuLeave}
            >
              <div 
                className="flex items-center space-x-2.5 pl-2 border-l border-slate-200 cursor-pointer transition py-1"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent-orange to-amber-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-orange-500/20 shrink-0">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'R'}
                </div>
                <div className="hidden sm:block text-left">
                  <strong className="text-xs font-bold text-slate-900 block leading-tight">
                    {user?.fullName || 'Rajesh Sharma'}
                  </strong>
                  <span className="text-[9px] text-slate-400 block font-semibold uppercase tracking-wider">
                    {user?.role?.replace('ROLE_', '').replace('_', ' ') || 'SUPER ADMIN'}
                  </span>
                </div>
              </div>

              {showUserMenu && (
                <div 
                  className="absolute right-0 top-full pt-2 w-56 z-50"
                  onMouseEnter={handleUserMenuEnter}
                  onMouseLeave={handleUserMenuLeave}
                >
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-2 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                    <div className="p-3 border-b border-slate-100 bg-slate-50/50 rounded-xl mb-1">
                      <strong className="text-xs font-bold text-slate-900 block leading-snug">
                        {user?.fullName || 'Rajesh Sharma'}
                      </strong>
                      <span className="text-[10px] text-slate-500 block font-mono mt-0.5">
                        {user?.email || 'admin@company.com'}
                      </span>
                      <span className="inline-block text-[9px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 mt-1.5">
                        {user?.role?.replace('ROLE_', '').replace('_', ' ') || 'SUPER ADMIN'}
                      </span>
                    </div>

                    <Link 
                      to="/staff"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl transition"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-400" />
                      <span>Account Settings</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-xl transition text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Global Quick Search Modal (Triggered by Ctrl + / or clicking search bar) */}
        {showSearchModal && (
          <div 
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-24 px-4"
            onClick={() => setShowSearchModal(false)}
          >
            <div 
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-slate-100 flex items-center space-x-3">
                <Search className="w-5 h-5 text-accent-orange" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Type to search modules, products, orders, categories..."
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  className="w-full text-sm font-medium text-slate-800 placeholder-slate-400 outline-none"
                />
                <button 
                  onClick={() => setShowSearchModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quick Navigation</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { navigate('/products'); setShowSearchModal(false); }}
                    className="p-3 text-left rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 transition group"
                  >
                    <Package className="w-4 h-4 text-slate-500 group-hover:text-accent-orange mb-1" />
                    <strong className="text-xs text-slate-800 block">Products &amp; Machinery</strong>
                    <span className="text-[10px] text-slate-400">Manage equipment &amp; specs</span>
                  </button>

                  <button
                    onClick={() => { navigate('/orders'); setShowSearchModal(false); }}
                    className="p-3 text-left rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-200 transition group"
                  >
                    <ShoppingCart className="w-4 h-4 text-slate-500 group-hover:text-blue-600 mb-1" />
                    <strong className="text-xs text-slate-800 block">Customer Orders</strong>
                    <span className="text-[10px] text-slate-400">Invoices &amp; shipments</span>
                  </button>

                  <button
                    onClick={() => { navigate('/enquiries'); setShowSearchModal(false); }}
                    className="p-3 text-left rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-100 hover:border-amber-200 transition group"
                  >
                    <MessageSquare className="w-4 h-4 text-slate-500 group-hover:text-amber-600 mb-1" />
                    <strong className="text-xs text-slate-800 block">Leads &amp; Enquiries CRM</strong>
                    <span className="text-[10px] text-slate-400">Buyer quote pipeline</span>
                  </button>

                  <button
                    onClick={() => { navigate('/categories'); setShowSearchModal(false); }}
                    className="p-3 text-left rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 transition group"
                  >
                    <Layers className="w-4 h-4 text-slate-500 group-hover:text-emerald-600 mb-1" />
                    <strong className="text-xs text-slate-800 block">Taxonomy &amp; Categories</strong>
                    <span className="text-[10px] text-slate-400">Machinery &amp; Interior trees</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content Viewport */}
        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 custom-scrollbar">
          <div className="max-w-[1600px] mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
