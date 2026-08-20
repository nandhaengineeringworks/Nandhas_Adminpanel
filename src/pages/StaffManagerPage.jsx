import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ShieldCheck, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  X, 
  Mail, 
  Phone, 
  Key,
  Lock,
  UserCheck,
  ShieldAlert,
  Inbox
} from 'lucide-react';
import { getStaffList, createStaffUser, deleteStaffUser } from '../services/api';

export default function StaffManagerPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    role: 'ROLE_SALES',
  });

  const loadStaff = async () => {
    setLoading(true);
    try {
      const data = await getStaffList();
      setStaff(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('API error loading staff:', err);
      setStaff([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this user account?')) return;
    try {
      await deleteStaffUser(id);
      setStaff(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      alert('Failed to delete staff user: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await createStaffUser(formData);
      setStaff(prev => [...prev, created]);
      setIsModalOpen(false);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        role: 'ROLE_SALES',
      });
    } catch (err) {
      alert('Error creating staff account: ' + (err.response?.data?.message || err.message));
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ROLE_SUPER_ADMIN':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">👑 Super Admin</span>;
      case 'ROLE_PRODUCT_MANAGER':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">📦 Catalogue Head</span>;
      case 'ROLE_SALES':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-trust-green border border-emerald-200">💼 Sales Specialist</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">{role}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="dashboard-card p-5 bg-white flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Staff Accounts</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">{staff.length} Active</strong>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Authorized Personnel
            </span>
          </div>
        </div>

        <div className="dashboard-card p-5 bg-white flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Super Administrators</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {staff.filter(s => s.role === 'ROLE_SUPER_ADMIN').length} Super Admins
            </strong>
            <span className="text-[10px] text-blue-600 font-medium block mt-0.5">
              Full System Access
            </span>
          </div>
        </div>

        <div className="dashboard-card p-5 bg-white flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Sales Specialists</span>
            <strong className="text-xl font-bold text-slate-900 font-display block font-mono">
              {staff.filter(s => s.role === 'ROLE_SALES').length} Leads
            </strong>
            <span className="text-[10px] text-trust-green font-medium block mt-0.5">
              RFQ Pipeline Access
            </span>
          </div>
        </div>

        <div className="dashboard-card p-5 bg-white flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Access Management</span>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-1 px-4 py-2.5 bg-gradient-to-r from-accent-orange to-amber-500 hover:opacity-90 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Staff Member
            </button>
          </div>
        </div>
      </div>

      {/* 2. STAFF ACCOUNTS TABLE */}
      <div className="dashboard-card bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-display">System Personnel &amp; Roles</h3>
            <span className="text-xs text-slate-500">Manage security credentials and role-based permissions.</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4 pl-6">Personnel Name</th>
                <th className="p-4">Contact Email</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Role Assignment</th>
                <th className="p-4">Account Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-slate-400">
                    <Inbox className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <strong className="text-slate-700 block text-sm">No staff accounts found</strong>
                  </td>
                </tr>
              ) : (
                staff.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 pl-6">
                      <strong className="text-slate-900 font-bold block">{member.fullName}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">ID: #{member.id}</span>
                    </td>

                    <td className="p-4 font-mono font-medium text-slate-800">
                      {member.email}
                    </td>

                    <td className="p-4 font-mono text-slate-600">
                      {member.phone || 'N/A'}
                    </td>

                    <td className="p-4">
                      {getRoleBadge(member.role)}
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-trust-green border border-emerald-200 inline-flex items-center">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Active
                      </span>
                    </td>

                    <td className="p-4 pr-6 text-right">
                      {member.role !== 'ROLE_SUPER_ADMIN' && (
                        <button
                          onClick={() => handleDelete(member.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. ADD STAFF MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <strong className="text-sm font-bold text-slate-900">Add New Staff Member</strong>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Suresh Kannan"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Work Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="suresh@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="+91 98450 12345"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Account Role *</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange"
                >
                  <option value="ROLE_SALES">Sales Specialist (Leads &amp; RFQs)</option>
                  <option value="ROLE_PRODUCT_MANAGER">Product Manager (Catalogue &amp; Specs)</option>
                  <option value="ROLE_SUPER_ADMIN">Super Administrator (Full Access)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Enter initial password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-accent-orange to-amber-500 text-white font-bold rounded-xl shadow-xs hover:opacity-90 transition"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
