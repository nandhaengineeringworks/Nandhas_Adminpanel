import React, { useState, useEffect, useRef } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  Eye, 
  CheckCircle2, 
  AlertCircle, 
  Upload, 
  X, 
  FileText, 
  Layers, 
  IndianRupee,
  Cog,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Wrench,
  Hammer,
  Image as ImageIcon,
  Check,
  Tag,
  Building,
  DollarSign,
  Boxes,
  Sliders,
  Compass,
  Truck,
  ShieldCheck,
  Globe,
  Send,
  Save,
  Loader2,
  ListPlus,
  RefreshCw,
  FolderOpen,
  FileSpreadsheet,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct, uploadMedia } from '../services/api';

export default function ProductManagerPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [activeStep, setActiveStep] = useState(1); // 1 to 13 (12 field groups + 13 Preview)
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const fileInputRef = useRef(null);

  // 12-Section Comprehensive Enterprise Product Schema
  const initialForm = {
    // 1. Basic Information
    name: '',
    sku: '',
    modelNumber: '',
    shortDesc: '',
    description: '',
    productType: 'Machinery', // Machinery, Equipment, Material, Spare Part, Accessory, Service
    status: 'PUBLISHED', // PUBLISHED, DRAFT

    // 2. Category & Classification
    categoryId: '',
    categoryType: 'MACHINERY',
    isFeatured: false,
    sortOrder: 0,

    // 3. Brand & Manufacturer
    brand: 'Nandhas',
    manufacturer: 'Nandhas Engineering Works',
    countryOfOrigin: 'India',

    // 4. Images & Media
    primaryImageUrl: '',
    galleryImages: [],
    technicalDrawingUrl: '',
    videoUrl: '',
    view360Url: '',

    // 5. Pricing
    priceMode: 'QUOTE_ONLY', // FIXED, QUOTE_ONLY, STARTING_FROM
    price: '',
    compareAtPrice: '',
    startingFromPrice: '',
    isQuoteOnly: true,
    gstPercentage: 18.00,

    // 6. Dynamic Variants
    variants: [],

    // 7. Dynamic Technical Specifications (Key-Value)
    specs: [
      { specKey: 'Capacity', specValue: '1000 LPH', specGroup: 'Performance' },
      { specKey: 'Material Grade', specValue: 'SS304 / SS316L Food Grade', specGroup: 'Metallurgy' },
      { specKey: 'Automation', specValue: 'Automatic PLC Controlled', specGroup: 'Electrical' },
      { specKey: 'Power Requirement', specValue: '7.5 HP / 3-Phase 415V', specGroup: 'Electrical' },
      { specKey: 'Heating Method', specValue: 'Steam / Hot Water Circulation', specGroup: 'Thermodynamics' }
    ],

    // 8. Applications
    applications: ['Dairy Plants', 'Milk Processing', 'Beverage Plants'],

    // 9. Inventory & Availability
    availability: 'MADE_TO_ORDER', // IN_STOCK, MADE_TO_ORDER, PRE_ORDER, OUT_OF_STOCK, CUSTOM
    stockQuantity: 10,
    minOrderQuantity: 1,
    productionLeadTime: '4–6 Weeks',

    // 10. Shipping & Installation
    productWeight: '850 KG',
    packageDimensions: '2200 × 1400 × 1850 mm',
    deliveryTime: '2–3 Weeks Pan-India',
    isInstallationAvailable: true,
    installationCharges: 'Free On-Site Commissioning',

    // 11. Warranty & Service
    warrantyPeriod: '1 Year Comprehensive Warranty',
    serviceLocations: 'Pan-India On-Site Support',
    isSparePartsAvailable: true,
    isAmcAvailable: true,

    // 12. Documents & SEO
    brochureUrl: '',
    technicalDatasheetUrl: '',
    slug: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
  };

  const [formData, setFormData] = useState(initialForm);
  const [newApplicationInput, setNewApplicationInput] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  // Spec presets based on Product Type
  const specPresets = {
    Machinery: [
      { specKey: 'Capacity', specValue: '500–2000 LPH', specGroup: 'Performance' },
      { specKey: 'Material Grade', specValue: 'SS304 / SS316L Contact Parts', specGroup: 'Metallurgy' },
      { specKey: 'Automation Grade', specValue: 'Fully Automatic PLC with HMI Touchscreen', specGroup: 'Controls' },
      { specKey: 'Power / Voltage', specValue: '12 kW / 415V 50Hz 3-Phase', specGroup: 'Electrical' },
      { specKey: 'Heating / Cooling', specValue: 'Plate Heat Exchanger (PHE)', specGroup: 'Process' },
      { specKey: 'Dimensions & Weight', specValue: '2100 × 1200 × 1700 mm | 850 KG', specGroup: 'Physical' }
    ],
    Material: [
      { specKey: 'Thickness', specValue: '3.0 mm (High Impact)', specGroup: 'Dimensions' },
      { specKey: 'Sheet Size (W × L)', specValue: '1220 × 2440 mm (4 × 8 ft)', specGroup: 'Dimensions' },
      { specKey: 'Surface Coating', specValue: 'Multi-layer UV Gloss Cured Layer', specGroup: 'Material & Finish' },
      { specKey: 'Fire Resistance', specValue: 'Class B1 Fire Retardant', specGroup: 'Safety' },
      { specKey: 'Water & Termite Proof', specValue: '100% Waterproof & Anti-Termite', specGroup: 'Durability' },
      { specKey: 'Application Areas', specValue: 'Living Room TV Units, Bathroom, Ceilings', specGroup: 'Usage' }
    ],
    Wood: [
      { specKey: 'Wood Species', specValue: 'Natural Burma Teak / Engineered HDMR', specGroup: 'Material' },
      { specKey: 'Louver Width & Depth', specValue: '150 mm Width × 12 mm Flute Depth', specGroup: 'Dimensions' },
      { specKey: 'Standard Length', specValue: '2900 mm (9.5 ft ceiling fit)', specGroup: 'Dimensions' },
      { specKey: 'Surface Texture', specValue: 'Brushed Natural Matte Wood Grain', specGroup: 'Finish' },
      { specKey: 'Acoustic Rating', specValue: 'NRC 0.85 Acoustic Sound Absorption', specGroup: 'Performance' }
    ],
    'Spare Part': [
      { specKey: 'Compatible Machine', specValue: 'Nandhas MP-500 / MP-1000 Homogenizers', specGroup: 'Compatibility' },
      { specKey: 'OEM Part Number', specValue: 'NAND-SP-4022', specGroup: 'Identification' },
      { specKey: 'Material Grade', specValue: 'Food Grade Viton / SS316L', specGroup: 'Material' },
      { specKey: 'Operating Pressure', specValue: 'Up to 250 Bar', specGroup: 'Performance' }
    ],
    Service: [
      { specKey: 'Service Scope', specValue: 'Complete Turnkey CIP Line & Pasteurizer Overhaul', specGroup: 'Scope' },
      { specKey: 'Service Territory', specValue: 'All States Across India', specGroup: 'Coverage' },
      { specKey: 'Response Time', specValue: 'Within 24–48 Hours', specGroup: 'SLA' },
      { specKey: 'Certified Engineers', specValue: 'Factory Trained Dairy Engineers', specGroup: 'Team' }
    ]
  };

  const loadData = async (filters = {}) => {
    setLoading(true);
    try {
      const [pData, cData] = await Promise.all([
        getProducts({ size: 100, search: filters.search || undefined, categoryId: filters.categoryId || undefined }),
        getCategories(),
      ]);
      setProducts(pData?.content || pData || []);
      setCategories(cData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Search against the complete catalogue on the server instead of only the
  // first page loaded in the browser. The short delay avoids one request per key.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadData({ search, categoryId: categoryFilter === 'ALL' ? undefined : categoryFilter });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search, categoryFilter]);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData(initialForm);
    if (categories.length > 0) {
      setFormData(prev => ({ ...prev, categoryId: categories[0].id, categoryType: categories[0].type }));
    }
    setActiveStep(1);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    let parsedApps = ['Dairy Plants', 'Commercial Kitchen'];
    if (p.applicationsJson) {
      try {
        const parsed = JSON.parse(p.applicationsJson);
        if (Array.isArray(parsed)) parsedApps = parsed;
      } catch (e) {}
    }

    setFormData({
      name: p.name || '',
      sku: p.sku || `NAND-${p.id}`,
      modelNumber: p.modelNumber || '',
      shortDesc: p.shortDesc || '',
      description: p.description || '',
      productType: p.productType || (p.categoryType === 'INTERIOR' ? 'Material' : 'Machinery'),
      status: p.status || 'PUBLISHED',

      categoryId: p.categoryId || (categories[0]?.id || ''),
      categoryType: p.categoryType || 'MACHINERY',
      isFeatured: p.isFeatured ?? false,
      sortOrder: p.sortOrder || 0,

      brand: p.brand || 'Nandhas',
      manufacturer: p.manufacturer || 'Nandhas Engineering Works',
      countryOfOrigin: p.countryOfOrigin || 'India',

      primaryImageUrl: p.primaryImageUrl || '',
      galleryImages: p.images ? p.images.map(img => img.imageUrl) : [],
      technicalDrawingUrl: p.technicalDrawingUrl || '',
      videoUrl: p.videoUrl || '',
      view360Url: p.view360Url || '',

      priceMode: p.priceMode || (p.isQuoteOnly ? 'QUOTE_ONLY' : 'FIXED'),
      price: p.price || '',
      compareAtPrice: p.compareAtPrice || '',
      startingFromPrice: p.startingFromPrice || '',
      isQuoteOnly: p.isQuoteOnly ?? true,
      gstPercentage: p.gstPercentage || 18.00,

      variants: p.variants || [],
      specs: p.specs && p.specs.length > 0 ? p.specs : specPresets.Machinery,

      applications: parsedApps,

      availability: p.availability || 'MADE_TO_ORDER',
      stockQuantity: p.stockQuantity || 10,
      minOrderQuantity: p.minOrderQuantity || 1,
      productionLeadTime: p.productionLeadTime || '4–6 Weeks',

      productWeight: p.productWeight || '850 KG',
      packageDimensions: p.packageDimensions || '2200 × 1400 × 1850 mm',
      deliveryTime: p.deliveryTime || '2–3 Weeks',
      isInstallationAvailable: p.isInstallationAvailable ?? true,
      installationCharges: p.installationCharges || 'Free On-Site Commissioning',

      warrantyPeriod: p.warrantyPeriod || '1 Year Comprehensive Warranty',
      serviceLocations: p.serviceLocations || 'Pan-India On-Site Support',
      isSparePartsAvailable: p.isSparePartsAvailable ?? true,
      isAmcAvailable: p.isAmcAvailable ?? true,

      brochureUrl: p.brochureUrl || '',
      technicalDatasheetUrl: p.technicalDatasheetUrl || '',
      slug: p.slug || '',
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      seoKeywords: p.seoKeywords || '',
    });
    setActiveStep(1);
    setIsModalOpen(true);
  };

  const handleProductTypeChange = (newType) => {
    setFormData(prev => ({
      ...prev,
      productType: newType,
      specs: specPresets[newType] || specPresets.Machinery
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const localUrl = URL.createObjectURL(file);
    setImagePreview(localUrl);

    try {
      const asset = await uploadMedia(file, 'products');
      const serverUrl = asset?.fileUrl || asset?.url;
      setFormData(prev => ({ ...prev, primaryImageUrl: serverUrl }));
    } catch (err) {
      console.warn('Fallback to local file URL', err);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddSpecRow = () => {
    setFormData(prev => ({
      ...prev,
      specs: [...prev.specs, { specKey: '', specValue: '', specGroup: 'General' }]
    }));
  };

  const handleRemoveSpecRow = (index) => {
    setFormData(prev => ({
      ...prev,
      specs: prev.specs.filter((_, idx) => idx !== index)
    }));
  };

  const handleSpecChange = (index, field, value) => {
    const updated = [...formData.specs];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, specs: updated }));
  };

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          variantName: '500 LPH Capacity',
          sku: `${formData.sku || 'NAND'}-500`,
          price: formData.price || 0,
          stockQty: 10,
          isDefault: prev.variants.length === 0
        }
      ]
    }));
  };

  const handleRemoveVariant = (index) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, idx) => idx !== index)
    }));
  };

  const handleAddApplication = () => {
    if (!newApplicationInput.trim()) return;
    setFormData(prev => ({
      ...prev,
      applications: [...prev.applications, newApplicationInput.trim()]
    }));
    setNewApplicationInput('');
  };

  const handleRemoveApplication = (index) => {
    setFormData(prev => ({
      ...prev,
      applications: prev.applications.filter((_, idx) => idx !== index)
    }));
  };

  const handleAddGalleryUrl = () => {
    if (!galleryUrlInput.trim()) return;
    setFormData(prev => ({
      ...prev,
      galleryImages: [...prev.galleryImages, galleryUrlInput.trim()]
    }));
    setGalleryUrlInput('');
  };

  const handleSaveProduct = async (e) => {
    if (e) e.preventDefault();
    if (!formData.name || !formData.categoryId) {
      alert('Please fill Product Name and select Category');
      setActiveStep(1);
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: formData.name,
        slug: formData.slug || undefined,
        sku: formData.sku,
        modelNumber: formData.modelNumber,
        shortDesc: formData.shortDesc,
        description: formData.description,
        productType: formData.productType,
        status: formData.status,

        categoryId: Number(formData.categoryId),
        brand: formData.brand,
        manufacturer: formData.manufacturer,
        countryOfOrigin: formData.countryOfOrigin,

        price: formData.price ? Number(formData.price) : null,
        compareAtPrice: formData.compareAtPrice ? Number(formData.compareAtPrice) : null,
        startingFromPrice: formData.startingFromPrice ? Number(formData.startingFromPrice) : null,
        priceMode: formData.priceMode,
        isQuoteOnly: formData.priceMode === 'QUOTE_ONLY',
        gstPercentage: formData.gstPercentage ? Number(formData.gstPercentage) : 18.0,

        primaryImageUrl: formData.primaryImageUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        brochureUrl: formData.brochureUrl,
        technicalDrawingUrl: formData.technicalDrawingUrl,
        videoUrl: formData.videoUrl,
        view360Url: formData.view360Url,

        applicationsJson: JSON.stringify(formData.applications),

        availability: formData.availability,
        stockQuantity: Number(formData.stockQuantity) || 10,
        minOrderQuantity: Number(formData.minOrderQuantity) || 1,
        productionLeadTime: formData.productionLeadTime,

        productWeight: formData.productWeight,
        packageDimensions: formData.packageDimensions,
        deliveryTime: formData.deliveryTime,
        isInstallationAvailable: formData.isInstallationAvailable,
        installationCharges: formData.installationCharges,

        warrantyPeriod: formData.warrantyPeriod,
        serviceLocations: formData.serviceLocations,
        isSparePartsAvailable: formData.isSparePartsAvailable,
        isAmcAvailable: formData.isAmcAvailable,

        seoTitle: formData.seoTitle,
        seoDescription: formData.seoDescription,
        seoKeywords: formData.seoKeywords,

        isFeatured: formData.isFeatured,
        sortOrder: formData.sortOrder,

        images: [
          ...(formData.primaryImageUrl ? [{ imageUrl: formData.primaryImageUrl, isPrimary: true, sortOrder: 0 }] : []),
          ...formData.galleryImages.map((url, i) => ({ imageUrl: url, isPrimary: false, sortOrder: i + 1 }))
        ],
        specs: formData.specs.filter(s => s.specKey.trim() !== ''),
        variants: formData.variants
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        alert('✓ Product updated successfully!');
      } else {
        await createProduct(payload);
        alert('✓ New Enterprise Product published live!');
      }

      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert('Failed to save product: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      alert('Product deleted successfully');
    } catch (err) {
      alert('Failed to delete: ' + (err.response?.data?.message || err.message));
    }
  };

  // Filter products for the list table
  const filteredProducts = products.filter(p => {
    const query = search.trim().toLowerCase();
    const matchSearch = !query ||
                        (p.name || '').toLowerCase().includes(query) ||
                        (p.sku || '').toLowerCase().includes(query) ||
                        (p.modelNumber || '').toLowerCase().includes(query);
    const matchDomain = domainFilter === 'ALL' || (p.categoryType || 'MACHINERY') === domainFilter;
    const matchCat = categoryFilter === 'ALL' || String(p.categoryId) === String(categoryFilter);
    return matchSearch && matchDomain && matchCat;
  });

  // Step names for the 12-section sidebar
  const stepsList = [
    { num: 1, title: 'Basic Info', icon: FileText, desc: 'Name, SKU, model, description' },
    { num: 2, title: 'Category', icon: Layers, desc: 'Division, catalog taxonomy' },
    { num: 3, title: 'Brand & Mfr', icon: Building, desc: 'Nandhas OEM, origin country' },
    { num: 4, title: 'Images & Media', icon: ImageIcon, desc: 'Primary, gallery, 360 & video' },
    { num: 5, title: 'Pricing & GST', icon: DollarSign, desc: 'Fixed, Quote Only, Starting From' },
    { num: 6, title: 'Variants', icon: Boxes, desc: 'Capacities, dimensions & SKUs' },
    { num: 7, title: 'Specifications', icon: Sliders, desc: 'Dynamic technical parameters' },
    { num: 8, title: 'Applications', icon: Compass, desc: 'Target industries & usage tags' },
    { num: 9, title: 'Inventory & Lead', icon: Package, desc: 'Made to order, lead times' },
    { num: 10, title: 'Shipping & Install', icon: Truck, desc: 'Weight, dimensions, installation' },
    { num: 11, title: 'Warranty & AMC', icon: ShieldCheck, desc: '1-Year warranty, Pan-India AMC' },
    { num: 12, title: 'Documents & SEO', icon: Globe, desc: 'Datasheet, brochure, meta tags' },
    { num: 13, title: 'Preview & Publish', icon: Send, desc: 'Verify specs and publish live' },
  ];

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER & SEARCH FILTERS */}
      <div className="dashboard-card p-6 bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 font-display">
              Enterprise Product Catalog
            </h1>
            <span className="text-[10px] font-bold text-accent-orange bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              12-Section Architecture Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic catalog management for Industrial Machinery, Ice Cream, Beverage Plants, PVC UV Marble Sheets &amp; Wood Louvers.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-gradient-to-r from-accent-orange to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create New Product
        </button>
      </div>

      {/* 2. SEARCH & CLASSIFICATION FILTER BAR */}
      <div className="dashboard-card p-4 bg-white flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Product Name, SKU, or Model Number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-1 focus:ring-accent-orange"
          />
        </div>

        {/* Division Filter */}
        <div className="flex items-center space-x-1.5 w-full sm:w-auto">
          <button
            onClick={() => setDomainFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              domainFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Divisions ({products.length})
          </button>
          <button
            onClick={() => setDomainFilter('MACHINERY')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              domainFilter === 'MACHINERY' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🏭 Machinery
          </button>
          <button
            onClick={() => setDomainFilter('INTERIOR')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              domainFilter === 'INTERIOR' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🏛️ Interior Panels
          </button>
        </div>
      </div>

      {/* 3. PRODUCTS DATA TABLE */}
      <div className="dashboard-card bg-white overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-accent-orange" />
            <span className="text-xs font-semibold">Loading Catalog Products...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <strong className="text-slate-700 block text-sm">No products found matching filters</strong>
            <p className="text-xs text-slate-400">Click 'Create New Product' above to add to your catalog.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3.5 px-4">Product Details</th>
                  <th className="py-3.5 px-4">SKU / Model</th>
                  <th className="py-3.5 px-4">Classification</th>
                  <th className="py-3.5 px-4">Price Mode</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-4">Specs &amp; Variants</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition group">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                          <img
                            src={p.primaryImageUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=200&q=80'}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <strong className="text-slate-900 block font-display line-clamp-1 group-hover:text-accent-orange transition">
                            {p.name}
                          </strong>
                          <span className="text-[11px] text-slate-400 block line-clamp-1">{p.shortDesc}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                        {p.sku || `NAND-${p.id}`}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.categoryType === 'INTERIOR'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {p.categoryName || p.productType || 'Machinery'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {p.isQuoteOnly ? (
                        <span className="text-orange-600 font-bold text-[11px] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                          Get Best Price (Quote)
                        </span>
                      ) : (
                        <span className="font-bold text-slate-900 font-mono">
                          ₹{Number(p.price || 0).toLocaleString('en-IN')}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-slate-600 text-[11px] flex items-center font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-trust-green mr-1" />
                        {p.availability || 'Made to Order'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-slate-500 text-[11px]">
                        {(p.specs?.length || Object.keys(p.keySpecs || {}).length || 0)} Specs • {(p.variants?.length || 0)} Variants
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                          title="Edit 12-Section Architecture"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. 12-SECTION ENTERPRISE PRODUCT CREATION / EDITING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200/80 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-accent-orange to-amber-500 text-white flex items-center justify-center shadow-md">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 font-display">
                    {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Create New Enterprise Product'}
                  </h2>
                  <span className="text-[11px] text-slate-500">
                    Step {activeStep} of 13: {stepsList[activeStep - 1]?.title}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleSaveProduct}
                  disabled={isSaving}
                  className="px-4 py-2 bg-gradient-to-r from-accent-orange to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4 mr-1.5" />
                  {isSaving ? 'Saving...' : 'Save & Publish Live'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200/60 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Left Wizard Sidebar + Right Active Form Content */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              {/* LEFT STEP WIZARD NAVIGATION (Col-span 3) */}
              <div className="md:col-span-3 bg-slate-50/70 border-r border-slate-200/80 p-3 space-y-1 overflow-y-auto custom-scrollbar text-xs">
                <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Product Architecture
                </div>
                {stepsList.map((step) => {
                  const Icon = step.icon;
                  const isActive = activeStep === step.num;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => setActiveStep(step.num)}
                      className={`w-full text-left p-2.5 rounded-xl font-bold transition flex items-start space-x-2.5 cursor-pointer ${
                        isActive
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-xs ${
                        isActive ? 'bg-accent-orange text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {step.num}
                      </div>
                      <div className="overflow-hidden">
                        <span className="block truncate text-xs">{step.title}</span>
                        <span className="text-[10px] text-slate-400 font-normal truncate block">{step.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* RIGHT FORM CONTENT CONTAINER (Col-span 9) */}
              <div className="md:col-span-9 p-6 overflow-y-auto custom-scrollbar text-xs space-y-6">
                {/* 1. BASIC INFORMATION */}
                {activeStep === 1 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">1. Basic Information</strong>
                      <span className="text-[10px] text-slate-400">Required fields marked with *</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">Product Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g. 500 LPH Continuous Milk Pasteurization Plant"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">SKU (Stock Keeping Unit) *</label>
                        <input
                          type="text"
                          required
                          value={formData.sku}
                          onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                          placeholder="e.g. NAND-MP-500"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-mono"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Model Number</label>
                        <input
                          type="text"
                          value={formData.modelNumber}
                          onChange={(e) => setFormData({ ...formData, modelNumber: e.target.value })}
                          placeholder="e.g. MP500-SS316"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Product Type (Archetype)</label>
                        <select
                          value={formData.productType}
                          onChange={(e) => handleProductTypeChange(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-accent-orange"
                        >
                          <option value="Machinery">Industrial Machinery</option>
                          <option value="Equipment">Commercial Equipment</option>
                          <option value="Material">Architectural Material (PVC / Sheets)</option>
                          <option value="Wood">Architectural Wood &amp; Louvers</option>
                          <option value="Spare Part">Spare Part / Consumable</option>
                          <option value="Service">Engineering / AMC Service</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Publishing Status</label>
                        <select
                          value={formData.status}
                          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        >
                          <option value="PUBLISHED">Published Live</option>
                          <option value="DRAFT">Draft</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">Short Description (Kicker Summary) *</label>
                        <textarea
                          rows={2}
                          value={formData.shortDesc}
                          onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
                          placeholder="Brief 1-2 sentence overview for product cards and search results."
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">Full Technical Description</label>
                        <textarea
                          rows={4}
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Comprehensive engineering specs, plant layout overview, and processing capabilities."
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. CATEGORY & CLASSIFICATION */}
                {activeStep === 2 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">2. Category &amp; Classification</strong>
                      <span className="text-[10px] text-slate-400">Controls catalogue routing</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Main Category Taxonomy *</label>
                        <select
                          required
                          value={formData.categoryId}
                          onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              [{c.type}] {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Sort Order / Priority</label>
                        <input
                          type="number"
                          value={formData.sortOrder}
                          onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value, 10) || 0 })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                        <div>
                          <strong className="text-xs font-bold text-slate-900 block">Featured on Homepage</strong>
                          <span className="text-[11px] text-slate-500">Showcase in the VIP Featured Machinery / Materials grid on the homepage.</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={formData.isFeatured}
                          onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                          className="w-4 h-4 rounded text-accent-orange"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. BRAND & MANUFACTURER */}
                {activeStep === 3 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">3. Brand &amp; Manufacturer</strong>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Brand Name</label>
                        <input
                          type="text"
                          value={formData.brand}
                          onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Manufacturer Entity</label>
                        <input
                          type="text"
                          value={formData.manufacturer}
                          onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                          placeholder="e.g. Nandhas Engineering Works"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Country of Origin</label>
                        <input
                          type="text"
                          value={formData.countryOfOrigin}
                          onChange={(e) => setFormData({ ...formData, countryOfOrigin: e.target.value })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. IMAGES & MEDIA */}
                {activeStep === 4 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">4. Images &amp; Media Assets</strong>
                      <span className="text-[10px] text-purple-600 font-bold bg-purple-50 px-2 py-0.5 rounded-full">Direct Upload Ready</span>
                    </div>

                    {/* Primary Image Upload Box */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs font-bold text-slate-900">Primary Product Image *</strong>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg transition text-[11px] flex items-center cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 mr-1" />
                          Browse File
                        </button>
                      </div>

                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept="image/*"
                        className="hidden"
                      />

                      <div className="flex items-center space-x-4">
                        <div className="w-24 h-24 bg-white rounded-2xl overflow-hidden border border-slate-200 shrink-0 flex items-center justify-center">
                          {uploadingImage ? (
                            <Loader2 className="w-6 h-6 text-accent-orange animate-spin" />
                          ) : imagePreview ? (
                            <img src={imagePreview} alt="Product" className="w-full h-full object-cover" />
                          ) : formData.primaryImageUrl ? (
                            <img src={formData.primaryImageUrl} alt="Product" className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-slate-300" />
                          )}
                        </div>

                        <div className="flex-1 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-600 block">Direct Image URL</label>
                          <input
                            type="url"
                            value={formData.primaryImageUrl}
                            onChange={(e) => setFormData({ ...formData, primaryImageUrl: e.target.value })}
                            placeholder="https://images.unsplash.com/photo-..."
                            className="w-full p-2 bg-white border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Secondary Media URLs */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Technical CAD Diagram URL</label>
                        <input
                          type="url"
                          value={formData.technicalDrawingUrl}
                          onChange={(e) => setFormData({ ...formData, technicalDrawingUrl: e.target.value })}
                          placeholder="https://.../diagram.png"
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Product Demonstration Video</label>
                        <input
                          type="url"
                          value={formData.videoUrl}
                          onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                          placeholder="https://youtube.com/watch?v=..."
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">360° Interactive View URL</label>
                        <input
                          type="url"
                          value={formData.view360Url}
                          onChange={(e) => setFormData({ ...formData, view360Url: e.target.value })}
                          placeholder="https://.../360-view"
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. PRICING & MODES */}
                {activeStep === 5 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">5. Commercial Pricing Structure</strong>
                    </div>

                    {/* Price Mode Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { mode: 'QUOTE_ONLY', label: 'Quote Only (Get Best Price)', desc: 'For heavy industrial machines where price depends on capacity' },
                        { mode: 'FIXED', label: 'Fixed Price', desc: 'Standard catalog retail or distributor rate' },
                        { mode: 'STARTING_FROM', label: 'Starting From', desc: 'Base capacity benchmark starting rate' },
                      ].map((item) => (
                        <div
                          key={item.mode}
                          onClick={() => setFormData({ ...formData, priceMode: item.mode })}
                          className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                            formData.priceMode === item.mode
                              ? 'bg-orange-50/60 border-accent-orange ring-1 ring-accent-orange'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <strong className="text-xs font-bold text-slate-900 block">{item.label}</strong>
                          <span className="text-[10px] text-slate-500 block mt-1 leading-relaxed">{item.desc}</span>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      {formData.priceMode === 'FIXED' && (
                        <>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">Selling Price (₹ INR)</label>
                            <input
                              type="number"
                              value={formData.price}
                              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                              placeholder="e.g. 450000"
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold"
                            />
                          </div>

                          <div>
                            <label className="font-bold text-slate-700 block mb-1">Compare-at Price / MRP (₹)</label>
                            <input
                              type="number"
                              value={formData.compareAtPrice}
                              onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                              placeholder="e.g. 520000"
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                            />
                          </div>
                        </>
                      )}

                      {formData.priceMode === 'STARTING_FROM' && (
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Starting From Price (₹)</label>
                          <input
                            type="number"
                            value={formData.startingFromPrice}
                            onChange={(e) => setFormData({ ...formData, startingFromPrice: e.target.value })}
                            placeholder="e.g. 180000"
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold"
                          />
                        </div>
                      )}

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Applicable GST Rate (%)</label>
                        <input
                          type="number"
                          value={formData.gstPercentage}
                          onChange={(e) => setFormData({ ...formData, gstPercentage: e.target.value })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. DYNAMIC VARIANTS */}
                {activeStep === 6 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <strong className="text-sm font-bold text-slate-900 font-display block">6. Product Variants</strong>
                        <span className="text-[11px] text-slate-500">e.g. 500 LPH, 1000 LPH / 8 ft, 10 ft / 6 mm, 12 mm</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddVariant}
                        className="px-3 py-1.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition cursor-pointer"
                      >
                        + Add Variant
                      </button>
                    </div>

                    {formData.variants.length === 0 ? (
                      <div className="py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-400 space-y-1">
                        <Boxes className="w-8 h-8 mx-auto text-slate-300" />
                        <span className="text-xs font-bold text-slate-600 block">No product variants configured</span>
                        <span className="text-[11px]">Optional: click '+ Add Variant' to define capacities or sizes.</span>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {formData.variants.map((v, idx) => (
                          <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 block">Variant Name</label>
                              <input
                                type="text"
                                value={v.variantName}
                                onChange={(e) => {
                                  const updated = [...formData.variants];
                                  updated[idx].variantName = e.target.value;
                                  setFormData({ ...formData, variants: updated });
                                }}
                                className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 block">Variant SKU</label>
                              <input
                                type="text"
                                value={v.sku}
                                onChange={(e) => {
                                  const updated = [...formData.variants];
                                  updated[idx].sku = e.target.value;
                                  setFormData({ ...formData, variants: updated });
                                }}
                                className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 block">Price (₹)</label>
                              <input
                                type="number"
                                value={v.price}
                                onChange={(e) => {
                                  const updated = [...formData.variants];
                                  updated[idx].price = e.target.value;
                                  setFormData({ ...formData, variants: updated });
                                }}
                                className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                              />
                            </div>
                            <div className="text-right pt-3">
                              <button
                                type="button"
                                onClick={() => handleRemoveVariant(idx)}
                                className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 7. DYNAMIC TECHNICAL SPECIFICATIONS */}
                {activeStep === 7 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <div>
                        <strong className="text-sm font-bold text-slate-900 font-display block">7. Technical Specifications Matrix</strong>
                        <span className="text-[11px] text-slate-500">Key-Value engineering parameters rendered in product datasheets</span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, specs: specPresets[formData.productType] || specPresets.Machinery })}
                          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] rounded-xl transition flex items-center cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3 mr-1" />
                          Load {formData.productType} Preset
                        </button>
                        <button
                          type="button"
                          onClick={handleAddSpecRow}
                          className="px-3 py-1.5 bg-slate-900 text-white font-bold text-[11px] rounded-xl hover:bg-slate-800 transition cursor-pointer"
                        >
                          + Add Spec Row
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {formData.specs.map((spec, idx) => (
                        <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-4">
                            <input
                              type="text"
                              value={spec.specKey}
                              onChange={(e) => handleSpecChange(idx, 'specKey', e.target.value)}
                              placeholder="Parameter (e.g. Capacity)"
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800"
                            />
                          </div>
                          <div className="col-span-5">
                            <input
                              type="text"
                              value={spec.specValue}
                              onChange={(e) => handleSpecChange(idx, 'specValue', e.target.value)}
                              placeholder="Value (e.g. 1000 LPH)"
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-700"
                            />
                          </div>
                          <div className="col-span-2">
                            <input
                              type="text"
                              value={spec.specGroup || 'General'}
                              onChange={(e) => handleSpecChange(idx, 'specGroup', e.target.value)}
                              placeholder="Group"
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-500"
                            />
                          </div>
                          <div className="col-span-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveSpecRow(idx)}
                              className="text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 8. APPLICATIONS & SECTORS */}
                {activeStep === 8 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <strong className="text-sm font-bold text-slate-900 font-display block">8. Applications &amp; Industries</strong>
                        <span className="text-[11px] text-slate-500">Where this product is deployed (e.g. Dairy Plants, Living Room TV Units)</span>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={newApplicationInput}
                          onChange={(e) => setNewApplicationInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddApplication())}
                          placeholder="e.g. 'Ice Cream Manufacturing' or 'Luxury Hotel Lounges'"
                          className="flex-1 p-2 bg-white border border-slate-200 rounded-xl outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddApplication}
                          className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition cursor-pointer"
                        >
                          + Add Tag
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        {formData.applications.map((app, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-bold shadow-xs text-xs"
                          >
                            <Compass className="w-3.5 h-3.5 text-accent-orange mr-1.5" />
                            {app}
                            <button
                              type="button"
                              onClick={() => handleRemoveApplication(idx)}
                              className="ml-2 text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 9. INVENTORY & AVAILABILITY */}
                {activeStep === 9 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">9. Inventory &amp; Production Lead Time</strong>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Availability Status</label>
                        <select
                          value={formData.availability}
                          onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold"
                        >
                          <option value="MADE_TO_ORDER">Made to Order (Fabricated on Booking)</option>
                          <option value="IN_STOCK">In Stock (Ready for Dispatch)</option>
                          <option value="PRE_ORDER">Pre Order (Next Batch)</option>
                          <option value="OUT_OF_STOCK">Out of Stock</option>
                          <option value="CUSTOM">Custom Turnkey Engineering</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Production / Fabrication Lead Time</label>
                        <input
                          type="text"
                          value={formData.productionLeadTime}
                          onChange={(e) => setFormData({ ...formData, productionLeadTime: e.target.value })}
                          placeholder="e.g. 4–6 Weeks"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Minimum Order Quantity (MOQ)</label>
                        <input
                          type="number"
                          value={formData.minOrderQuantity}
                          onChange={(e) => setFormData({ ...formData, minOrderQuantity: parseInt(e.target.value, 10) || 1 })}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. SHIPPING & INSTALLATION */}
                {activeStep === 10 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">10. Logistics, Dimensions &amp; Commissioning</strong>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Gross Weight (KG)</label>
                        <input
                          type="text"
                          value={formData.productWeight}
                          onChange={(e) => setFormData({ ...formData, productWeight: e.target.value })}
                          placeholder="e.g. 850 KG"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Package Dimensions</label>
                        <input
                          type="text"
                          value={formData.packageDimensions}
                          onChange={(e) => setFormData({ ...formData, packageDimensions: e.target.value })}
                          placeholder="e.g. 2100 × 1400 × 1800 mm"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Transit Delivery Time</label>
                        <input
                          type="text"
                          value={formData.deliveryTime}
                          onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                          placeholder="e.g. 2–3 Weeks Pan-India"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div className="sm:col-span-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                        <div>
                          <strong className="text-xs font-bold text-slate-900 block">On-Site Commissioning &amp; Installation</strong>
                          <span className="text-[11px] text-slate-500">Nandhas engineering technician deploys to client site for live setup and trials.</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={formData.isInstallationAvailable}
                          onChange={(e) => setFormData({ ...formData, isInstallationAvailable: e.target.checked })}
                          className="w-4 h-4 rounded text-accent-orange"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 11. WARRANTY & SERVICE */}
                {activeStep === 11 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">11. Warranty, AMC &amp; Genuine Spare Parts</strong>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Warranty Term</label>
                        <input
                          type="text"
                          value={formData.warrantyPeriod}
                          onChange={(e) => setFormData({ ...formData, warrantyPeriod: e.target.value })}
                          placeholder="e.g. 1 Year Comprehensive Warranty"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Service Coverage Territory</label>
                        <input
                          type="text"
                          value={formData.serviceLocations}
                          onChange={(e) => setFormData({ ...formData, serviceLocations: e.target.value })}
                          placeholder="e.g. Pan-India On-Site Support"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                        <div>
                          <strong className="text-xs font-bold text-slate-900 block">Spare Parts Availability</strong>
                          <span className="text-[11px] text-slate-500">Guaranteed 10-year OEM spare parts replacement.</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={formData.isSparePartsAvailable}
                          onChange={(e) => setFormData({ ...formData, isSparePartsAvailable: e.target.checked })}
                          className="w-4 h-4 rounded text-accent-orange"
                        />
                      </div>

                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                        <div>
                          <strong className="text-xs font-bold text-slate-900 block">Annual Maintenance Contract (AMC)</strong>
                          <span className="text-[11px] text-slate-500">Optional yearly preventive maintenance visits.</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={formData.isAmcAvailable}
                          onChange={(e) => setFormData({ ...formData, isAmcAvailable: e.target.checked })}
                          className="w-4 h-4 rounded text-accent-orange"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 12. DOCUMENTS & SEO */}
                {activeStep === 12 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-sm font-bold text-slate-900 font-display">12. PDF Documents &amp; SEO Meta Data</strong>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Downloadable PDF Brochure Link</label>
                        <input
                          type="url"
                          value={formData.brochureUrl}
                          onChange={(e) => setFormData({ ...formData, brochureUrl: e.target.value })}
                          placeholder="https://.../brochure.pdf"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">URL Slug</label>
                        <input
                          type="text"
                          value={formData.slug}
                          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                          placeholder="auto-generated from product name"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">SEO Title (Browser &amp; Google)</label>
                        <input
                          type="text"
                          value={formData.seoTitle}
                          onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                          placeholder="e.g. 500 LPH Milk Pasteurizer Machine | Nandhas Machinery India"
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">SEO Meta Description</label>
                        <textarea
                          rows={2}
                          value={formData.seoDescription}
                          onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                          placeholder="High-throughput commercial food grade milk pasteurization plant engineered for Indian dairy plants with turnkey installation."
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 13. PREVIEW & PUBLISH SUMMARY */}
                {activeStep === 13 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <strong className="text-sm font-bold text-slate-900 font-display block">13. Live Specification Sheet Preview</strong>
                        <span className="text-[11px] text-slate-500">Review all 12 modules before publishing to the live storefront</span>
                      </div>
                    </div>

                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 space-y-6">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center space-x-4">
                          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 overflow-hidden shrink-0">
                            <img src={formData.primaryImageUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=200&q=80'} alt="Product" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-accent-orange bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                              {formData.productType} • {formData.availability}
                            </span>
                            <h3 className="text-base font-bold text-slate-900 font-display mt-0.5">{formData.name || 'Untitled Product'}</h3>
                            <span className="text-xs text-slate-400 font-mono">SKU: {formData.sku || 'NAND-001'}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          {formData.priceMode === 'QUOTE_ONLY' ? (
                            <span className="text-sm font-bold text-accent-orange bg-orange-100/60 px-3 py-1 rounded-xl">
                              Get Best Price
                            </span>
                          ) : (
                            <strong className="text-base font-bold text-slate-900 font-mono">
                              ₹{Number(formData.price || 0).toLocaleString('en-IN')}
                            </strong>
                          )}
                        </div>
                      </div>

                      {/* Summary Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-700 text-xs">
                        <div className="p-3 bg-white rounded-xl border border-slate-200">
                          <span className="text-[10px] text-slate-400 block font-bold">Brand &amp; Mfr</span>
                          <strong className="block truncate">{formData.brand} ({formData.countryOfOrigin})</strong>
                        </div>

                        <div className="p-3 bg-white rounded-xl border border-slate-200">
                          <span className="text-[10px] text-slate-400 block font-bold">Weight &amp; Dimensions</span>
                          <strong className="block truncate">{formData.productWeight}</strong>
                        </div>

                        <div className="p-3 bg-white rounded-xl border border-slate-200">
                          <span className="text-[10px] text-slate-400 block font-bold">Lead Time</span>
                          <strong className="block truncate">{formData.productionLeadTime}</strong>
                        </div>

                        <div className="p-3 bg-white rounded-xl border border-slate-200">
                          <span className="text-[10px] text-slate-400 block font-bold">Warranty</span>
                          <strong className="block truncate">{formData.warrantyPeriod}</strong>
                        </div>
                      </div>

                      {/* Specs Table */}
                      <div>
                        <strong className="text-xs font-bold text-slate-900 block mb-2">Configured Technical Parameters ({formData.specs.length})</strong>
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                          {formData.specs.map((s, i) => (
                            <div key={i} className="py-2 px-4 flex justify-between text-xs">
                              <span className="text-slate-500 font-medium">{s.specKey}</span>
                              <span className="font-bold text-slate-900">{s.specValue}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveStep(1)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                      >
                        &larr; Back to Step 1
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveProduct}
                        disabled={isSaving}
                        className="px-6 py-3 bg-gradient-to-r from-accent-orange to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl shadow-lg transition flex items-center cursor-pointer"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {isSaving ? 'Publishing Product...' : 'Publish Live to Website'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Step Navigation */}
            <div className="p-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={activeStep === 1}
                onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition disabled:opacity-40 cursor-pointer"
              >
                &larr; Previous Step
              </button>

              <span className="text-slate-400 font-mono text-[11px]">
                {activeStep} / 13
              </span>

              {activeStep < 13 ? (
                <button
                  type="button"
                  onClick={() => setActiveStep(prev => Math.min(13, prev + 1))}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-sm transition cursor-pointer"
                >
                  Next: {stepsList[activeStep]?.title} &rarr;
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveProduct}
                  disabled={isSaving}
                  className="px-5 py-2 bg-gradient-to-r from-accent-orange to-amber-500 text-white font-bold rounded-xl shadow-md transition cursor-pointer"
                >
                  ✓ Publish Product
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
