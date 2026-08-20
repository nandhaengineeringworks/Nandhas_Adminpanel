import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Phone, 
  Mail, 
  Building2, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  X, 
  Send, 
  Download, 
  ChevronRight, 
  Layers, 
  Kanban, 
  List, 
  FileText,
  User,
  Calendar,
  AlertCircle,
  Inbox
} from 'lucide-react';
import { getEnquiries, updateEnquiryStatus } from '../services/api';

export default function EnquiryCRMPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('KANBAN'); // 'KANBAN' or 'TABLE'
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  const loadEnquiries = async () => {
    setLoading(true);
    try {
      const data = await getEnquiries();
      setEnquiries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('API error loading enquiries:', err);
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleStatusChange = async (enquiryId, newStatus) => {
    try {
      await updateEnquiryStatus(enquiryId, newStatus);
    } catch (err) {
      console.warn('Status update API error:', err);
    }
    setEnquiries(prev => prev.map(e => e.id === enquiryId ? { ...e, status: newStatus } : e));
    if (selectedEnquiry && selectedEnquiry.id === enquiryId) {
      setSelectedEnquiry(prev => ({ ...prev, status: newStatus }));
    }
  };

  const stages = [
    { key: 'NEW', label: 'New Leads', color: 'border-blue-500 bg-blue-50/50 text-blue-700' },
    { key: 'CONTACTED', label: 'Contacted / Engaged', color: 'border-amber-500 bg-amber-50/50 text-amber-700' },
    { key: 'QUOTED', label: 'Formal RFQ Quoted', color: 'border-purple-500 bg-purple-50/50 text-purple-700' },
    { key: 'WON', label: 'Won / Closed Deal', color: 'border-emerald-500 bg-emerald-50/50 text-trust-green' },
  ];

  const filteredEnquiries = enquiries.filter(e => {
    const q = search.toLowerCase();
    return (
      (e.name && e.name.toLowerCase().includes(q)) ||
      (e.companyName && e.companyName.toLowerCase().includes(q)) ||
      (e.productName && e.productName.toLowerCase().includes(q)) ||
      (e.city && e.city.toLowerCase().includes(q)) ||
      (e.phone && e.phone.includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* 1. TOP STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-accent-orange flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Pipeline Leads</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{enquiries.length} Enquiries</strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Live Buyer RFQs
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">New Untouched Leads</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {enquiries.filter(e => e.status === 'NEW').length} RFQs
            </strong>
            <span className="text-[10px] text-amber-600 font-medium block mt-0.5">
              Pending First Callback
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Active Proposals Quoted</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {enquiries.filter(e => e.status === 'QUOTED').length} Proposals
            </strong>
            <span className="text-[10px] text-purple-600 font-medium block mt-0.5">
              Awaiting Approval
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Deals Won</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {enquiries.filter(e => e.status === 'WON').length} Closed
            </strong>
            <span className="text-[10px] text-trust-green font-medium block mt-0.5">
              Converted to Sale
            </span>
          </div>
        </div>
      </div>

      {/* 2. SEARCH & VIEW MODE TOGGLE */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search leads by customer, machine, city, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-1 focus:ring-accent-orange focus:border-accent-orange transition"
          />
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center space-x-1">
            <button
              onClick={() => setViewMode('KANBAN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center ${
                viewMode === 'KANBAN' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-3.5 h-3.5 mr-1" />
              Kanban Pipeline
            </button>
            <button
              onClick={() => setViewMode('TABLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center ${
                viewMode === 'TABLE' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5 mr-1" />
              Table View
            </button>
          </div>
        </div>
      </div>

      {/* 3. KANBAN PIPELINE VIEW */}
      {viewMode === 'KANBAN' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {stages.map((stage) => {
            const stageLeads = filteredEnquiries.filter(e => e.status === stage.key);
            return (
              <div key={stage.key} className="bg-slate-50/70 rounded-3xl p-4 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                    <strong className="text-xs font-bold text-slate-800 uppercase tracking-wider">{stage.label}</strong>
                  </div>
                  <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 shadow-xs">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {stageLeads.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                      No leads in this stage
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        onClick={() => setSelectedEnquiry(lead)}
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer space-y-3 group"
                      >
                        <div>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                          </span>
                          <strong className="text-xs font-bold text-slate-900 block group-hover:text-blue-600">
                            {lead.name}
                          </strong>
                          {lead.companyName && (
                            <span className="text-[11px] text-slate-500 block truncate font-medium">
                              {lead.companyName}
                            </span>
                          )}
                        </div>

                        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-700">
                          <strong className="text-slate-900 block text-xs truncate">{lead.productName}</strong>
                          <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                            Qty: {lead.estimatedQuantity || 1} • {lead.city}, {lead.state}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-1 text-[11px]">
                          <span className="font-mono text-slate-500">{lead.phone}</span>
                          <a
                            href={`https://wa.me/${lead.phone?.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 text-trust-green hover:bg-emerald-50 rounded-lg"
                            title="Chat on WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4 pl-6">Client &amp; Company</th>
                <th className="p-4">Requested Equipment</th>
                <th className="p-4">Contact Phone</th>
                <th className="p-4">Location</th>
                <th className="p-4">Stage Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-slate-400">
                    <Inbox className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <strong className="text-slate-700 block text-sm">No incoming buyer leads recorded</strong>
                    <p className="text-xs text-slate-400 mt-1">Live customer quote requests from the storefront RFQ form will appear here.</p>
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 pl-6">
                      <strong className="text-slate-900 font-bold block">{lead.name}</strong>
                      <span className="text-[11px] text-slate-500">{lead.companyName || 'Individual Buyer'}</span>
                    </td>
                    <td className="p-4 max-w-xs">
                      <strong className="text-slate-800 block truncate">{lead.productName}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">Qty: {lead.estimatedQuantity || 1}</span>
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-800">{lead.phone}</td>
                    <td className="p-4">{lead.city}, {lead.state}</td>
                    <td className="p-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className="text-[11px] font-bold px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 outline-none"
                      >
                        <option value="NEW">New Lead</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="QUOTED">Quoted</option>
                        <option value="WON">Won Deal</option>
                      </select>
                    </td>
                    <td className="p-4 pr-6 text-right space-x-2">
                      <button
                        onClick={() => setSelectedEnquiry(lead)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition"
                      >
                        Triage Lead
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
