import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  ChevronRight, 
  FolderPlus, 
  Tag, 
  CheckCircle2, 
  X, 
  Cog, 
  Building2, 
  Sparkles, 
  Milk, 
  Boxes 
} from 'lucide-react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/api';

export default function CategoryManagerPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const initialForm = {
    name: '',
    slug: '',
    categoryType: 'MACHINERY',
    parentId: null,
    description: '',
    iconName: 'Milk',
    displayOrder: 0,
  };

  const [formData, setFormData] = useState(initialForm);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await getCategories();
      setCategories(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleOpenAdd = (parent = null) => {
    setEditingCategory(null);
    setFormData({
      ...initialForm,
      parentId: parent ? parent.id : null,
      categoryType: parent ? parent.categoryType : 'MACHINERY',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name || '',
      slug: cat.slug || '',
      categoryType: cat.categoryType || 'MACHINERY',
      parentId: cat.parentId || null,
      description: cat.description || '',
      iconName: cat.iconName || 'Milk',
      displayOrder: cat.displayOrder || 0,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete category? Any nested subcategories will be detached.')) return;
    try {
      await deleteCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      alert('Failed to delete category: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        const updated = await updateCategory(editingCategory.id, formData);
        setCategories(prev => prev.map(c => c.id === editingCategory.id ? updated : c));
      } else {
        const created = await createCategory(formData);
        setCategories(prev => [...prev, created]);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Error saving category: ' + (err.response?.data?.message || err.message));
    }
  };

  const parentCategories = categories.filter(c => !c.parentId);
  const getSubcategories = (parentId) => categories.filter(c => c.parentId === parentId);

  const filteredParents = parentCategories.filter(c => {
    const matchesSearch = c.name?.toLowerCase().includes(search.toLowerCase());
    const matchesDomain = domainFilter === 'ALL' || c.categoryType === domainFilter;
    return matchesSearch && matchesDomain;
  });

  return (
    <div className="space-y-6">
      {/* 1. TOP STATS BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Category Nodes</span>
            <strong className="text-xl font-bold text-slate-900 font-display block">{categories.length} Categories</strong>
            <span className="text-[10px] text-trust-green font-bold flex items-center mt-0.5">
              Across 2 Core Domains
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Cog className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Machinery Categories</span>
            <strong className="text-xl font-bold text-slate-900 font-display block">
              {categories.filter(c => c.categoryType === 'MACHINERY').length} Nodes
            </strong>
            <span className="text-[10px] text-blue-600 font-bold block mt-0.5">
              Dairy, Ice Cream, Beverages
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Interior Categories</span>
            <strong className="text-xl font-bold text-slate-900 font-display block">
              {categories.filter(c => c.categoryType === 'INTERIOR').length} Nodes
            </strong>
          </div>
          <button
            onClick={() => handleOpenAdd()}
            className="px-4 py-2.5 bg-gradient-to-r from-accent-orange to-amber-500 hover:opacity-90 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Category
          </button>
        </div>
      </div>

      {/* 2. SEARCH & DOMAIN FILTER BAR */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search category hierarchy..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-1 focus:ring-accent-orange focus:border-accent-orange transition"
          />
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setDomainFilter('ALL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              domainFilter === 'ALL' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            All ({categories.length})
          </button>
          <button
            onClick={() => setDomainFilter('MACHINERY')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              domainFilter === 'MACHINERY' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Industrial Machinery
          </button>
          <button
            onClick={() => setDomainFilter('INTERIOR')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              domainFilter === 'INTERIOR' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Interior Panels
          </button>
        </div>
      </div>

      {/* 3. CATEGORY HIERARCHY TREE LIST */}
      <div className="space-y-4">
        {filteredParents.map((parent) => {
          const subs = getSubcategories(parent.id);
          return (
            <div
              key={parent.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4"
            >
              {/* Parent Row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                    parent.categoryType === 'MACHINERY' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {parent.categoryType === 'MACHINERY' ? <Cog className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm font-display">{parent.name}</h3>
                    <span className="text-[11px] text-slate-500 font-mono">Slug: /{parent.slug}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenAdd(parent)}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition flex items-center"
                  >
                    <FolderPlus className="w-3.5 h-3.5 mr-1" />
                    Add Subcategory
                  </button>

                  <button
                    onClick={() => handleOpenEdit(parent)}
                    className="p-2 text-slate-400 hover:text-blue-600 rounded-xl hover:bg-slate-50 transition"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(parent.id)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-slate-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Subcategories Strip */}
              {subs.length > 0 && (
                <div className="pl-6 border-l-2 border-slate-100 space-y-2 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {subs.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between hover:bg-slate-100/80 transition"
                      >
                        <div className="truncate pr-2">
                          <strong className="text-xs text-slate-800 block truncate">{sub.name}</strong>
                          <span className="text-[10px] text-slate-400 font-mono truncate block">/{sub.slug}</span>
                        </div>
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => handleOpenEdit(sub)}
                            className="p-1 text-slate-400 hover:text-blue-600 rounded-lg"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(sub.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded-lg"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 4. MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900 font-display">
                {editingCategory ? 'Edit Category' : 'Create Category Node'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category Title *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. HTST Milk Pasteurizers"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-1 focus:ring-accent-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Domain Division</label>
                <select
                  value={formData.categoryType}
                  onChange={(e) => setFormData({ ...formData, categoryType: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-1 focus:ring-accent-orange"
                >
                  <option value="MACHINERY">Industrial Machinery</option>
                  <option value="INTERIOR">Architectural Interior Panels</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Sanitary processing units..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-1 focus:ring-accent-orange"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-navy-800 hover:bg-navy-900 text-white text-xs font-bold rounded-xl shadow"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
