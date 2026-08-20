import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  IndianRupee, 
  ShoppingCart, 
  Download, 
  Plus, 
  CheckCircle2, 
  Eye,
  Inbox
} from 'lucide-react';
import { getOrders, getEnquiries } from '../services/api';

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const [ordersData, enquiriesData] = await Promise.all([
          getOrders().catch(() => []),
          getEnquiries().catch(() => []),
        ]);

        const customerMap = new Map();

        // Extract from real orders
        if (Array.isArray(ordersData)) {
          ordersData.forEach(o => {
            const key = o.customerPhone || o.customerEmail || o.customerName;
            if (!key) return;
            if (customerMap.has(key)) {
              const existing = customerMap.get(key);
              existing.ordersCount += 1;
              existing.totalSpent += parseFloat(o.totalAmount || 0);
            } else {
              customerMap.set(key, {
                id: `ORD-${o.id}`,
                name: o.customerName,
                companyName: o.companyName || 'Direct Buyer',
                phone: o.customerPhone,
                email: o.customerEmail,
                city: o.city,
                state: o.state,
                gstNumber: o.gstin || 'Unregistered',
                ordersCount: 1,
                totalSpent: parseFloat(o.totalAmount || 0),
                lastOrderDate: o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : 'Recent',
                status: 'Active Client'
              });
            }
          });
        }

        // Extract from real enquiries
        if (Array.isArray(enquiriesData)) {
          enquiriesData.forEach(e => {
            const key = e.phone || e.email || e.name;
            if (!key || customerMap.has(key)) return;
            customerMap.set(key, {
              id: `ENQ-${e.id}`,
              name: e.name,
              companyName: e.companyName || 'Prospect Buyer',
              phone: e.phone,
              email: e.email,
              city: e.city,
              state: e.state,
              gstNumber: 'Inquiry Stage',
              ordersCount: 0,
              totalSpent: 0,
              lastOrderDate: e.createdAt ? new Date(e.createdAt).toLocaleDateString('en-IN') : 'Recent',
              status: 'Lead / Inquirer'
            });
          });
        }

        setCustomers(Array.from(customerMap.values()));
      } catch (err) {
        console.warn('Failed to load customers:', err);
        setCustomers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  const filteredCustomers = customers.filter(c => 
    (c.name && c.name.toLowerCase().includes(search.toLowerCase())) ||
    (c.companyName && c.companyName.toLowerCase().includes(search.toLowerCase())) ||
    (c.city && c.city.toLowerCase().includes(search.toLowerCase())) ||
    (c.phone && c.phone.includes(search))
  );

  return (
    <div className="space-y-6">
      {/* 1. TOP STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Verified Clients</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{customers.length} Accounts</strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Commercial Directory
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Registered Enterprises</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {customers.filter(c => c.companyName && c.companyName !== 'Direct Buyer').length} Companies
            </strong>
            <span className="text-[10px] text-blue-600 font-medium block mt-0.5">
              B2B Accounts
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-accent-orange flex items-center justify-center shrink-0">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Repeat Purchasers</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {customers.filter(c => c.ordersCount > 1).length} Clients
            </strong>
            <span className="text-[10px] text-amber-600 font-medium block mt-0.5">
              Multiple Machines
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Lifetime Value</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {formatPrice(customers.reduce((sum, c) => sum + c.totalSpent, 0))}
            </strong>
            <span className="text-[10px] text-trust-green font-medium block mt-0.5">
              Gross Client Turnover
            </span>
          </div>
        </div>
      </div>

      {/* 2. SEARCH BAR */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by customer name, company, GST, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-1 focus:ring-accent-orange focus:border-accent-orange transition"
          />
        </div>
      </div>

      {/* 3. CUSTOMER ACCOUNTS TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4 pl-6">Client / Firm Name</th>
                <th className="p-4">Contact Info</th>
                <th className="p-4">City / State</th>
                <th className="p-4">GST Number</th>
                <th className="p-4">Total Orders</th>
                <th className="p-4">Total Spend</th>
                <th className="p-4 pr-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-16 text-center text-slate-400">
                    <Inbox className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <strong className="text-slate-700 block text-sm">No customer accounts found</strong>
                    <p className="text-xs text-slate-400 mt-1">Clients who place orders or submit enquiries will appear here automatically.</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 pl-6">
                      <strong className="text-slate-900 font-bold block">{cust.name}</strong>
                      <span className="text-[11px] text-slate-500 flex items-center font-medium">
                        <Building2 className="w-3 h-3 mr-1 text-slate-400" />
                        {cust.companyName}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className="font-mono text-slate-800 block">{cust.phone}</span>
                      <span className="text-[10px] text-slate-400 block">{cust.email}</span>
                    </td>

                    <td className="p-4">
                      <span className="text-slate-700 font-medium">{cust.city || 'N/A'}, {cust.state || 'India'}</span>
                    </td>

                    <td className="p-4">
                      <span className="font-mono text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        {cust.gstNumber}
                      </span>
                    </td>

                    <td className="p-4 font-mono font-bold text-slate-900">{cust.ordersCount} Orders</td>

                    <td className="p-4">
                      <strong className="text-slate-900 font-mono font-bold">{formatPrice(cust.totalSpent)}</strong>
                    </td>

                    <td className="p-4 pr-6 text-right">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-trust-green border border-emerald-200">
                        {cust.status}
                      </span>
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
