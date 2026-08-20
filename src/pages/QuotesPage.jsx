import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Download, 
  Plus, 
  Building2, 
  MapPin, 
  Printer, 
  Eye, 
  CheckCircle2, 
  Clock, 
  IndianRupee,
  Send,
  X,
  Inbox
} from 'lucide-react';
import { getEnquiries } from '../services/api';

export default function QuotesPage() {
  const [search, setSearch] = useState('');
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState(null);

  useEffect(() => {
    const fetchQuotes = async () => {
      setLoading(true);
      try {
        const enquiries = await getEnquiries().catch(() => []);
        if (Array.isArray(enquiries)) {
          const quotedEnquiries = enquiries
            .filter(e => e.status === 'QUOTED' || e.status === 'WON')
            .map((e, idx) => ({
              id: `QT-2024-${String(100 + e.id).padStart(3, '0')}`,
              clientName: e.name,
              companyName: e.companyName || 'Enterprise Buyer',
              city: `${e.city || 'Chennai'}, ${e.state || 'Tamil Nadu'}`,
              phone: e.phone,
              date: e.createdAt ? new Date(e.createdAt).toISOString().split('T')[0] : '2024-08-19',
              validUntil: '2024-09-19',
              machine: e.productName || 'Industrial Machinery Package',
              basePrice: '₹ 6,50,000',
              gstAmount: '₹ 1,17,000',
              totalAmount: '₹ 7,67,000',
              status: e.status === 'WON' ? 'APPROVED' : 'AWAITING_APPROVAL',
              scope: e.message || 'Turn-key supply, trial batch testing, and 1-year OEM warranty with spare parts support.'
            }));
          setQuotes(quotedEnquiries);
        } else {
          setQuotes([]);
        }
      } catch (err) {
        console.warn('Failed to load quotes:', err);
        setQuotes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotes();
  }, []);

  const filteredQuotes = quotes.filter(q => 
    q.clientName.toLowerCase().includes(search.toLowerCase()) ||
    q.companyName.toLowerCase().includes(search.toLowerCase()) ||
    q.id.toLowerCase().includes(search.toLowerCase()) ||
    q.machine.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* 1. TOP STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total B2B Proposals</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{quotes.length} Quotes</strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Live Commercial Estimates
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Awaiting Decision</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {quotes.filter(q => q.status === 'AWAITING_APPROVAL').length} Quotes
            </strong>
            <span className="text-[10px] text-amber-600 font-medium block mt-0.5">
              In Review
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Approved &amp; Converted</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {quotes.filter(q => q.status === 'APPROVED').length} Quotes
            </strong>
            <span className="text-[10px] text-trust-green font-medium block mt-0.5">
              Ready for Billing
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Pipeline Value</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {quotes.length > 0 ? '₹ 7,67,000' : '₹ 0'}
            </strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Total Quotation Value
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
            placeholder="Search by quote #, client, company, machine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-1 focus:ring-accent-orange focus:border-accent-orange transition"
          />
        </div>
      </div>

      {/* 3. PROPOSALS TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4 pl-6">Quote ID &amp; Date</th>
                <th className="p-4">Client / Enterprise</th>
                <th className="p-4">Machine &amp; Plant Scope</th>
                <th className="p-4">Base + 18% GST</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-16 text-center text-slate-400">
                    <Inbox className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <strong className="text-slate-700 block text-sm">No formal quotations created yet</strong>
                    <p className="text-xs text-slate-400 mt-1">Generated B2B proposals and estimates will appear here.</p>
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 pl-6">
                      <strong className="font-mono text-slate-900 font-bold block">{q.id}</strong>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Date: {q.date}</span>
                    </td>

                    <td className="p-4">
                      <strong className="text-slate-900 font-bold block">{q.clientName}</strong>
                      <span className="text-[11px] text-slate-500 flex items-center font-medium">
                        <Building2 className="w-3 h-3 mr-1 text-slate-400" />
                        {q.companyName}
                      </span>
                    </td>

                    <td className="p-4 max-w-xs">
                      <strong className="text-slate-800 block truncate">{q.machine}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">Valid till: {q.validUntil}</span>
                    </td>

                    <td className="p-4 font-mono text-[11px] text-slate-600">
                      {q.basePrice} + {q.gstAmount}
                    </td>

                    <td className="p-4">
                      <strong className="text-slate-900 font-mono font-bold text-sm block">
                        {q.totalAmount}
                      </strong>
                    </td>

                    <td className="p-4">
                      {q.status === 'APPROVED' ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-trust-green border border-emerald-200">
                          Approved
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          Awaiting Approval
                        </span>
                      )}
                    </td>

                    <td className="p-4 pr-6 text-right space-x-2">
                      <button
                        onClick={() => setSelectedQuote(q)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition inline-flex items-center"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        View PDF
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
