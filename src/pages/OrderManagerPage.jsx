import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle2, 
  Clock, 
  Truck, 
  AlertCircle, 
  FileText, 
  Download, 
  Printer, 
  IndianRupee, 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  X, 
  Send,
  MessageSquare,
  Package,
  Calendar,
  Check,
  ChevronDown,
  Inbox
} from 'lucide-react';
import { getOrders, updateOrderStatus } from '../services/api';

export default function OrderManagerPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await getOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('API error loading orders:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch (err) {
      console.warn('Status update API error:', err);
    }
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, fulfillmentStatus: newStatus } : o));
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(prev => ({ ...prev, fulfillmentStatus: newStatus }));
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center"><Clock className="w-3 h-3 mr-1" /> Pending</span>;
      case 'PROCESSING':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center"><Package className="w-3 h-3 mr-1" /> Processing</span>;
      case 'SHIPPED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center"><Truck className="w-3 h-3 mr-1" /> Shipped</span>;
      case 'DELIVERED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 flex items-center"><CheckCircle2 className="w-3 h-3 mr-1" /> Delivered</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 flex items-center"><X className="w-3 h-3 mr-1" /> Cancelled</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">{status || 'Pending'}</span>;
    }
  };

  const pendingCount = orders.filter(o => o.fulfillmentStatus === 'PENDING' || o.status === 'PENDING').length;
  const shippedCount = orders.filter(o => o.fulfillmentStatus === 'SHIPPED' || o.status === 'SHIPPED').length;
  const totalRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.totalAmount) || 0), 0);

  const filteredOrders = orders.filter(ord => {
    const matchesSearch = 
      (ord.orderNumber && ord.orderNumber.toLowerCase().includes(search.toLowerCase())) ||
      (ord.customerName && ord.customerName.toLowerCase().includes(search.toLowerCase())) ||
      (ord.companyName && ord.companyName.toLowerCase().includes(search.toLowerCase())) ||
      (ord.city && ord.city.toLowerCase().includes(search.toLowerCase())) ||
      (ord.customerPhone && ord.customerPhone.includes(search));

    const matchesStatus = statusFilter === 'ALL' || ord.fulfillmentStatus === statusFilter || ord.status === statusFilter;
    const matchesPayment = paymentFilter === 'ALL' || ord.paymentStatus === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  return (
    <div className="space-y-6">
      {/* 1. TOP 4 ORDER KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Orders</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{orders.length}</strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Live Purchases
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Pending Fulfillment</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{pendingCount} Orders</strong>
            <span className="text-[10px] text-amber-600 font-medium block mt-0.5">
              Requires Dispatch
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Shipped / In Transit</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{shippedCount} Machines</strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Active Logistics
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-accent-orange flex items-center justify-center shrink-0">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Gross Invoiced (Inc GST)</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{formatPrice(totalRevenue)}</strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              18% GST Invoiced
            </span>
          </div>
        </div>
      </div>

      {/* 2. SEARCH & FILTER BAR */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Order #, Customer, Company, City, Phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-1 focus:ring-accent-orange focus:border-accent-orange transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-1 focus:ring-accent-orange"
          >
            <option value="ALL">All Fulfillment Statuses</option>
            <option value="PENDING">Pending ({pendingCount})</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped ({shippedCount})</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-1 focus:ring-accent-orange"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending Settlement</option>
          </select>
        </div>
      </div>

      {/* 3. ORDERS DATA TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4 pl-6">Order Reference</th>
                <th className="p-4">Customer &amp; Location</th>
                <th className="p-4">Equipment Items</th>
                <th className="p-4">Total Amount (Inc. GST)</th>
                <th className="p-4">Fulfillment Status</th>
                <th className="p-4">Payment</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-16 text-center text-slate-400">
                    <Inbox className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <strong className="text-slate-700 block text-sm">No customer orders found</strong>
                    <p className="text-xs text-slate-400 mt-1">Live customer purchases from the website checkout will appear here automatically.</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 pl-6">
                      <strong className="font-mono font-bold text-slate-900 block">{ord.orderNumber || `ORD-${ord.id}`}</strong>
                      <span className="text-[10px] text-slate-400 flex items-center mt-0.5">
                        <Calendar className="w-3 h-3 mr-1" />
                        {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                      </span>
                    </td>

                    <td className="p-4">
                      <strong className="text-slate-900 font-bold block">{ord.customerName}</strong>
                      {ord.companyName && (
                        <span className="text-[11px] text-slate-600 flex items-center font-medium">
                          <Building2 className="w-3 h-3 mr-1 text-slate-400" />
                          {ord.companyName}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-500 flex items-center mt-0.5 font-mono">
                        <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                        {ord.city}, {ord.state}
                      </span>
                    </td>

                    <td className="p-4 max-w-xs">
                      {ord.items && ord.items.map((item, idx) => (
                        <div key={idx} className="flex items-center space-x-2">
                          <div className="truncate">
                            <span className="font-semibold text-slate-800 truncate block text-[11px]">
                              {item.productName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Qty: {item.quantity} • {item.variantName || 'Standard'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </td>

                    <td className="p-4">
                      <strong className="text-sm font-bold text-slate-900 font-mono block">
                        {formatPrice(ord.totalAmount)}
                      </strong>
                      <span className="text-[10px] text-slate-400 font-mono block">
                        Base: {formatPrice(ord.subtotal)} + 18% GST
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(ord.fulfillmentStatus || ord.status)}
                        <select
                          value={ord.fulfillmentStatus || ord.status || 'PENDING'}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg px-1.5 py-0.5 text-slate-700 outline-none cursor-pointer"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="PROCESSING">Processing</option>
                          <option value="SHIPPED">Shipped</option>
                          <option value="DELIVERED">Delivered</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-trust-green border border-emerald-200 inline-block font-mono">
                        ✓ {ord.paymentStatus || 'PAID'}
                      </span>
                    </td>

                    <td className="p-4 pr-6 text-right space-x-2">
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition inline-flex items-center"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
