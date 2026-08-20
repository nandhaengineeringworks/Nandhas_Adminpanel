import React, { useState, useEffect, useRef } from 'react';
import { 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  X, 
  Eye, 
  ExternalLink,
  Monitor,
  Smartphone,
  Tablet,
  Sparkles,
  Layers,
  ArrowRight,
  Upload,
  Info,
  Check,
  Inbox,
  Move,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Sliders,
  Type,
  Link as LinkIcon,
  Palette,
  Layout,
  Save,
  RotateCcw,
  Copy,
  EyeOff,
  FolderOpen,
  Loader2,
  CheckCircle,
  FileImage
} from 'lucide-react';
import { getBanners, createBanner, updateBanner, deleteBanner, uploadMedia } from '../services/api';

export default function BannerManagerPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('content'); // 'content', 'images', 'desktop', 'mobile', 'dragpos', 'buttons', 'overlay'
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop', 'tablet', 'mobile'
  const [selectedBannerId, setSelectedBannerId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showGridOverlay, setShowGridOverlay] = useState(false);

  // Uploading States
  const [uploadingDesktop, setUploadingDesktop] = useState(false);
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [uploadingTablet, setUploadingTablet] = useState(false);
  const [desktopImageMode, setDesktopImageMode] = useState('upload'); // 'upload' or 'url'
  const [mobileImageMode, setMobileImageMode] = useState('upload');
  const [tabletImageMode, setTabletImageMode] = useState('upload');

  const desktopFileInputRef = useRef(null);
  const mobileFileInputRef = useRef(null);
  const tabletFileInputRef = useRef(null);

  // Dragging state inside preview canvas
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef(null);

  // Default Banner Configuration Schema
  const defaultBannerConfig = {
    title: 'Precision Commercial Machinery & Architectural Panels',
    subtitle: 'High-throughput Milk Pasteurizers, Ice Cream Dispensers & Luxury 3D Fluted Wall Panels engineered for Indian enterprises.',
    smallTag: '★ ISO 9001:2015 CERTIFIED MACHINERY',
    desktopImageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1920&q=80',
    mobileImageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    tabletImageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
    features: ['SS304 / SS316L Food Grade', '24/7 Pan-India Service Hotline', 'Turn-key CAD Plant Commissioning'],
    alignment: 'LEFT', // 'LEFT', 'CENTER', 'RIGHT'
    verticalPosition: 'CENTER', // 'TOP', 'CENTER', 'BOTTOM'
    contentWidth: '620px',
    desktopFontSize: 42, // px
    overlayOpacity: 60, // %
    overlayColor: '#000000',
    primaryButtonText: 'Request Turnkey Quote',
    primaryButtonLink: '/quote',
    primaryButtonEnabled: true,
    secondaryButtonText: 'Explore Machinery',
    secondaryButtonLink: '/machinery',
    secondaryButtonEnabled: true,
    useCustomCoordinates: false,
    xPosition: '8%',
    yPosition: '25%',
    type: 'MACHINERY', // 'MACHINERY' or 'INTERIOR'
    sortOrder: 1,
    isActive: true,
    // Dedicated Mobile Settings
    mobile: {
      alignment: 'CENTER',
      verticalPosition: 'CENTER',
      headingSize: 28, // px (20 - 40px)
      descriptionSize: 14,
      contentWidth: '92%',
      buttonLayout: 'VERTICAL', // 'VERTICAL' or 'HORIZONTAL'
      imageFocus: 'CENTER', // 'LEFT', 'CENTER', 'RIGHT'
      overlayOpacity: 65,
      xPosition: '5%',
      yPosition: '20%',
    }
  };

  const [currentConfig, setCurrentConfig] = useState(defaultBannerConfig);
  const [featureInput, setFeatureInput] = useState('');

  const loadBanners = async () => {
    setLoading(true);
    try {
      const data = await getBanners();
      const list = Array.isArray(data) ? data : [];
      setBanners(list);
      if (list.length > 0) {
        loadBannerIntoEditor(list[0]);
      }
    } catch (err) {
      console.warn('Error loading banners:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBannerIntoEditor = (banner) => {
    setSelectedBannerId(banner.id);
    let parsedMobile = defaultBannerConfig.mobile;
    let parsedFeatures = defaultBannerConfig.features;

    if (banner.mobileSettingsJson) {
      try {
        parsedMobile = { ...defaultBannerConfig.mobile, ...JSON.parse(banner.mobileSettingsJson) };
      } catch (e) {
        console.warn('Failed to parse mobileSettingsJson', e);
      }
    }

    if (banner.featuresJson) {
      try {
        const parsed = JSON.parse(banner.featuresJson);
        if (Array.isArray(parsed)) parsedFeatures = parsed;
      } catch (e) {
        console.warn('Failed to parse featuresJson', e);
      }
    }

    setCurrentConfig({
      ...defaultBannerConfig,
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      smallTag: banner.smallTag || defaultBannerConfig.smallTag,
      desktopImageUrl: banner.desktopImageUrl || banner.imageUrl || defaultBannerConfig.desktopImageUrl,
      mobileImageUrl: banner.mobileImageUrl || banner.imageUrl || defaultBannerConfig.mobileImageUrl,
      tabletImageUrl: banner.tabletImageUrl || banner.imageUrl || defaultBannerConfig.tabletImageUrl,
      features: parsedFeatures,
      alignment: banner.alignment || 'LEFT',
      verticalPosition: banner.verticalPosition || 'CENTER',
      contentWidth: banner.contentWidth || '620px',
      desktopFontSize: banner.desktopFontSize || 42,
      overlayOpacity: banner.overlayOpacity !== undefined ? banner.overlayOpacity : 60,
      overlayColor: banner.overlayColor || '#000000',
      primaryButtonText: banner.primaryButtonText || banner.ctaText || 'Request Turnkey Quote',
      primaryButtonLink: banner.primaryButtonLink || banner.targetUrl || '/quote',
      primaryButtonEnabled: banner.primaryButtonEnabled ?? true,
      secondaryButtonText: banner.secondaryButtonText || 'Explore Machinery',
      secondaryButtonLink: banner.secondaryButtonLink || '/machinery',
      secondaryButtonEnabled: banner.secondaryButtonEnabled ?? true,
      useCustomCoordinates: !!(banner.xPosition && banner.yPosition),
      xPosition: banner.xPosition || '8%',
      yPosition: banner.yPosition || '25%',
      type: banner.type || 'MACHINERY',
      sortOrder: banner.sortOrder || 1,
      isActive: banner.isActive ?? true,
      mobile: parsedMobile,
    });
  };

  const handleCreateNew = () => {
    setSelectedBannerId(null);
    setCurrentConfig({
      ...defaultBannerConfig,
      title: 'New Commercial Campaign Banner',
    });
  };

  // Direct File Upload Handlers for Desktop, Mobile, Tablet
  const handleFileUpload = async (e, deviceType) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }

    // Local instant preview
    const localUrl = URL.createObjectURL(file);
    if (deviceType === 'desktop') {
      setCurrentConfig(prev => ({ ...prev, desktopImageUrl: localUrl }));
      setUploadingDesktop(true);
    } else if (deviceType === 'mobile') {
      setCurrentConfig(prev => ({ ...prev, mobileImageUrl: localUrl }));
      setUploadingMobile(true);
    } else if (deviceType === 'tablet') {
      setCurrentConfig(prev => ({ ...prev, tabletImageUrl: localUrl }));
      setUploadingTablet(true);
    }

    try {
      const uploadedAsset = await uploadMedia(file, 'banners');
      const serverUrl = uploadedAsset?.fileUrl || uploadedAsset?.url || localUrl;

      if (deviceType === 'desktop') {
        setCurrentConfig(prev => ({ ...prev, desktopImageUrl: serverUrl }));
      } else if (deviceType === 'mobile') {
        setCurrentConfig(prev => ({ ...prev, mobileImageUrl: serverUrl }));
      } else if (deviceType === 'tablet') {
        setCurrentConfig(prev => ({ ...prev, tabletImageUrl: serverUrl }));
      }
    } catch (err) {
      console.warn('Backend storage fallback to local preview', err);
    } finally {
      if (deviceType === 'desktop') setUploadingDesktop(false);
      if (deviceType === 'mobile') setUploadingMobile(false);
      if (deviceType === 'tablet') setUploadingTablet(false);
    }
  };

  const handleAddFeature = () => {
    if (!featureInput.trim()) return;
    setCurrentConfig(prev => ({
      ...prev,
      features: [...prev.features, featureInput.trim()]
    }));
    setFeatureInput('');
  };

  const handleRemoveFeature = (index) => {
    setCurrentConfig(prev => ({
      ...prev,
      features: prev.features.filter((_, idx) => idx !== index)
    }));
  };

  const handleSaveBanner = async () => {
    setIsSaving(true);
    try {
      const payload = {
        desktopImageUrl: currentConfig.desktopImageUrl,
        tabletImageUrl: currentConfig.tabletImageUrl,
        mobileImageUrl: currentConfig.mobileImageUrl,
        targetUrl: currentConfig.targetUrl || currentConfig.primaryButtonLink || '/',
        isActive: currentConfig.isActive,
      };

      if (selectedBannerId) {
        const updated = await updateBanner(selectedBannerId, payload);
        setBanners(prev => prev.map(b => b.id === selectedBannerId ? { ...b, ...payload } : b));
        alert('✓ Banner configuration and uploaded images saved successfully!');
      } else {
        const created = await createBanner(payload);
        const newBanner = { ...payload, id: created?.id || Date.now() };
        setBanners(prev => [newBanner, ...prev]);
        setSelectedBannerId(newBanner.id);
        alert('✓ New responsive banner published to storefront live!');
      }
    } catch (err) {
      alert('Failed to save banner: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      await deleteBanner(id);
      const remaining = banners.filter(b => b.id !== id);
      setBanners(remaining);
      if (selectedBannerId === id) {
        if (remaining.length > 0) loadBannerIntoEditor(remaining[0]);
        else handleCreateNew();
      }
    } catch (err) {
      alert('Error deleting banner: ' + (err.response?.data?.message || err.message));
    }
  };

  // Interactive Drag & Drop Position inside Canvas
  const handleCanvasMouseDown = (e) => {
    if (!currentConfig.useCustomCoordinates) return;
    setIsDragging(true);
    updateCoordinatesFromEvent(e);
  };

  const handleCanvasMouseMove = (e) => {
    if (!isDragging || !currentConfig.useCustomCoordinates) return;
    updateCoordinatesFromEvent(e);
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
  };

  const updateCoordinatesFromEvent = (e) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

    if (previewDevice === 'mobile') {
      setCurrentConfig(prev => ({
        ...prev,
        mobile: { ...prev.mobile, xPosition: `${x}%`, yPosition: `${y}%` }
      }));
    } else {
      setCurrentConfig(prev => ({
        ...prev,
        xPosition: `${x}%`,
        yPosition: `${y}%`
      }));
    }
  };

  // Compute live positioning style
  const getComputedContentStyle = () => {
    const isMobile = previewDevice === 'mobile';
    const isTablet = previewDevice === 'tablet';

    if (currentConfig.useCustomCoordinates) {
      const x = isMobile ? (currentConfig.mobile.xPosition || '5%') : currentConfig.xPosition;
      const y = isMobile ? (currentConfig.mobile.yPosition || '15%') : currentConfig.yPosition;
      return {
        position: 'absolute',
        left: x,
        top: y,
        maxWidth: isMobile ? currentConfig.mobile.contentWidth : currentConfig.contentWidth,
        textAlign: isMobile ? currentConfig.mobile.alignment.toLowerCase() : currentConfig.alignment.toLowerCase(),
      };
    }

    // Standard Grid Alignment
    const align = isMobile ? currentConfig.mobile.alignment : currentConfig.alignment;
    const vert = isMobile ? currentConfig.mobile.verticalPosition : currentConfig.verticalPosition;

    let justifyClass = 'justify-start';
    let alignClass = 'items-center';

    if (align === 'CENTER') justifyClass = 'justify-center';
    if (align === 'RIGHT') justifyClass = 'justify-end';

    if (vert === 'TOP') alignClass = 'items-start';
    if (vert === 'BOTTOM') alignClass = 'items-end';

    return {
      alignClass,
      justifyClass,
      textAlign: align.toLowerCase(),
      maxWidth: isMobile ? currentConfig.mobile.contentWidth : isTablet ? '550px' : currentConfig.contentWidth,
    };
  };

  const computedStyle = getComputedContentStyle();
  const currentImage = previewDevice === 'mobile' 
    ? (currentConfig.mobileImageUrl || currentConfig.desktopImageUrl) 
    : (currentConfig.desktopImageUrl);

  const currentOverlayOpacity = previewDevice === 'mobile' 
    ? (currentConfig.mobile.overlayOpacity / 100) 
    : (currentConfig.overlayOpacity / 100);

  return (
    <div className="space-y-6" onMouseUp={handleCanvasMouseUp}>
      {/* 1. TOP TOOLBAR: CAMPAIGN CONTROLLER & ACTION BUTTONS */}
      <div className="dashboard-card p-5 bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-accent-orange to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Layout className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <strong className="text-base font-bold text-slate-900 font-display">
                Enterprise Banner Studio
              </strong>
              <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                Direct File Upload Active
              </span>
            </div>
            <span className="text-xs text-slate-500 font-medium block">
              Direct upload for Desktop (1920x600), Tablet (1024x500), and Mobile (750x900) banners.
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={handleCreateNew}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Banner
          </button>

          <button
            onClick={handleSaveBanner}
            disabled={isSaving || uploadingDesktop || uploadingMobile}
            className="px-5 py-2 bg-gradient-to-r from-accent-orange to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-1.5" />
            {isSaving ? 'Saving...' : 'Save & Publish Live'}
          </button>
        </div>
      </div>

      {/* 2. MAIN 2-COLUMN CMS STUDIO (Left: Controls Panel | Right: Live Canvas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: SETTINGS & CONTROLS (Col-span 5) */}
        <div className="lg:col-span-5 dashboard-card bg-white overflow-hidden flex flex-col">
          {/* Navigation Control Tabs */}
          <div className="p-2 bg-slate-50 border-b border-slate-200/80 flex items-center space-x-1 overflow-x-auto custom-scrollbar">
            <button
              onClick={() => setActiveTab('content')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center shrink-0 cursor-pointer ${
                activeTab === 'content' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Type className="w-3.5 h-3.5 mr-1.5 text-accent-orange" />
              Content
            </button>

            <button
              onClick={() => setActiveTab('images')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center shrink-0 cursor-pointer ${
                activeTab === 'images' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Upload className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
              Upload Images 📁
            </button>

            <button
              onClick={() => { setActiveTab('desktop'); setPreviewDevice('desktop'); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center shrink-0 cursor-pointer ${
                activeTab === 'desktop' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              Desktop
            </button>

            <button
              onClick={() => { setActiveTab('mobile'); setPreviewDevice('mobile'); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center shrink-0 cursor-pointer ${
                activeTab === 'mobile' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              Mobile 📱
            </button>

            <button
              onClick={() => setActiveTab('dragpos')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center shrink-0 cursor-pointer ${
                activeTab === 'dragpos' ? 'bg-white text-purple-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Move className="w-3.5 h-3.5 mr-1.5 text-purple-600" />
              Drag Pos
            </button>

            <button
              onClick={() => setActiveTab('buttons')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center shrink-0 cursor-pointer ${
                activeTab === 'buttons' ? 'bg-white text-amber-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
              Buttons
            </button>

            <button
              onClick={() => setActiveTab('overlay')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center shrink-0 cursor-pointer ${
                activeTab === 'overlay' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5 mr-1.5 text-slate-700" />
              Overlay
            </button>
          </div>

          {/* Tab Form Contents */}
          <div className="p-6 space-y-5 text-xs max-h-[680px] overflow-y-auto custom-scrollbar">
            {/* TAB 1: CONTENT & COPY */}
            {activeTab === 'content' && (
              <div className="space-y-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Small Badge Tag (Top Kicker)</label>
                  <input
                    type="text"
                    value={currentConfig.smallTag}
                    onChange={(e) => setCurrentConfig({ ...currentConfig, smallTag: e.target.value })}
                    placeholder="e.g. ★ ISO 9001:2015 CERTIFIED MACHINERY"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Main Heading Headline *</label>
                  <textarea
                    rows={2}
                    required
                    value={currentConfig.title}
                    onChange={(e) => setCurrentConfig({ ...currentConfig, title: e.target.value })}
                    placeholder="e.g. Precision Commercial Dairy & Beverage Machinery"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Supporting Subtitle / Paragraph</label>
                  <textarea
                    rows={3}
                    value={currentConfig.subtitle}
                    onChange={(e) => setCurrentConfig({ ...currentConfig, subtitle: e.target.value })}
                    placeholder="e.g. Turnkey milk pasteurization plants, ice cream batch freezers and acoustic interior panels."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-accent-orange leading-relaxed"
                  />
                </div>

                {/* Bullet Feature Tags List */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-800 text-xs">Feature Bullet Points</label>
                    <span className="text-[10px] text-slate-400 font-medium">Rendered as micro pills</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={featureInput}
                      onChange={(e) => setFeatureInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
                      placeholder="Add feature e.g. '24/7 Pan-India Service'"
                      className="flex-1 p-2 bg-white border border-slate-200 rounded-xl outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddFeature}
                      className="px-3 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {currentConfig.features.map((feat, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-medium shadow-xs"
                      >
                        <CheckCircle2 className="w-3 h-3 text-trust-green mr-1.5 shrink-0" />
                        {feat}
                        <button
                          type="button"
                          onClick={() => handleRemoveFeature(idx)}
                          className="ml-2 text-slate-400 hover:text-red-500 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
                  <span className="text-indigo-900 font-semibold text-xs flex items-center">
                    <FileImage className="w-4 h-4 mr-1.5 text-indigo-600" />
                    Ready to upload your banner images?
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('images')}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-lg shadow-xs"
                  >
                    Go to Upload Tab &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: MULTI-DEVICE IMAGE UPLOAD STUDIO (DIRECT FILE UPLOAD) */}
            {activeTab === 'images' && (
              <div className="space-y-6">
                {/* 1. Desktop Image Upload Box */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-bold text-slate-900 flex items-center">
                      <Monitor className="w-4 h-4 mr-1.5 text-blue-600" />
                      1. Desktop Image (1920 × 600 px)
                    </strong>
                    <div className="flex items-center space-x-1 text-[10px] font-semibold bg-white p-0.5 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setDesktopImageMode('upload')}
                        className={`px-2 py-0.5 rounded ${desktopImageMode === 'upload' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
                      >
                        File Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => setDesktopImageMode('url')}
                        className={`px-2 py-0.5 rounded ${desktopImageMode === 'url' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
                      >
                        URL
                      </button>
                    </div>
                  </div>

                  {desktopImageMode === 'upload' ? (
                    <div>
                      <input
                        type="file"
                        ref={desktopFileInputRef}
                        onChange={(e) => handleFileUpload(e, 'desktop')}
                        accept="image/*"
                        className="hidden"
                      />
                      <div
                        onClick={() => desktopFileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-white hover:bg-blue-50/40 p-4 rounded-xl text-center cursor-pointer transition space-y-2 group"
                      >
                        {uploadingDesktop ? (
                          <div className="py-3 flex flex-col items-center justify-center space-y-2">
                            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                            <span className="text-[11px] font-bold text-blue-600">Uploading Desktop Banner...</span>
                          </div>
                        ) : currentConfig.desktopImageUrl ? (
                          <div className="space-y-2">
                            <div className="aspect-[16/6] bg-slate-100 rounded-lg overflow-hidden relative">
                              <img src={currentConfig.desktopImageUrl} alt="Desktop Preview" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white font-bold text-xs">
                                Click to Change Desktop Image
                              </div>
                            </div>
                            <span className="text-[10px] text-trust-green font-bold flex items-center justify-center">
                              <CheckCircle className="w-3 h-3 mr-1" /> Desktop Banner Image Active
                            </span>
                          </div>
                        ) : (
                          <div className="py-4 space-y-1.5">
                            <Upload className="w-7 h-7 mx-auto text-slate-400 group-hover:text-blue-600 transition" />
                            <strong className="text-xs font-bold text-slate-700 block">Click to browse or drop Desktop Banner</strong>
                            <span className="text-[10px] text-slate-400 block">PNG, JPG, WebP • 1920 × 600 px (16:5 ratio)</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <input
                      type="url"
                      value={currentConfig.desktopImageUrl}
                      onChange={(e) => setCurrentConfig({ ...currentConfig, desktopImageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                    />
                  )}
                </div>

                {/* 2. Mobile Image Upload Box */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-bold text-slate-900 flex items-center">
                      <Smartphone className="w-4 h-4 mr-1.5 text-emerald-600" />
                      2. Mobile Portrait Image (750 × 900 px)
                    </strong>
                    <div className="flex items-center space-x-1 text-[10px] font-semibold bg-white p-0.5 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setMobileImageMode('upload')}
                        className={`px-2 py-0.5 rounded ${mobileImageMode === 'upload' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
                      >
                        File Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => setMobileImageMode('url')}
                        className={`px-2 py-0.5 rounded ${mobileImageMode === 'url' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
                      >
                        URL
                      </button>
                    </div>
                  </div>

                  {mobileImageMode === 'upload' ? (
                    <div>
                      <input
                        type="file"
                        ref={mobileFileInputRef}
                        onChange={(e) => handleFileUpload(e, 'mobile')}
                        accept="image/*"
                        className="hidden"
                      />
                      <div
                        onClick={() => mobileFileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white hover:bg-emerald-50/40 p-4 rounded-xl text-center cursor-pointer transition space-y-2 group"
                      >
                        {uploadingMobile ? (
                          <div className="py-3 flex flex-col items-center justify-center space-y-2">
                            <Loader2 className="w-6 h-6 text-emerald-600 animate-spin" />
                            <span className="text-[11px] font-bold text-emerald-600">Uploading Mobile Banner...</span>
                          </div>
                        ) : currentConfig.mobileImageUrl ? (
                          <div className="flex items-center space-x-4">
                            <div className="w-16 h-20 bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                              <img src={currentConfig.mobileImageUrl} alt="Mobile Preview" className="w-full h-full object-cover" />
                            </div>
                            <div className="text-left flex-1 space-y-1">
                              <span className="text-[11px] font-bold text-slate-800 block">Mobile Portrait Banner Loaded</span>
                              <span className="text-[10px] text-trust-green font-bold flex items-center">
                                <CheckCircle className="w-3 h-3 mr-1" /> Ready for smartphones
                              </span>
                              <span className="text-[10px] text-slate-400 block group-hover:text-emerald-600 transition">
                                Click to replace image
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="py-4 space-y-1.5">
                            <Upload className="w-7 h-7 mx-auto text-slate-400 group-hover:text-emerald-600 transition" />
                            <strong className="text-xs font-bold text-slate-700 block">Click to upload Mobile Portrait Banner</strong>
                            <span className="text-[10px] text-slate-400 block">PNG, JPG, WebP • 750 × 900 px (9:16 vertical crop)</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <input
                      type="url"
                      value={currentConfig.mobileImageUrl}
                      onChange={(e) => setCurrentConfig({ ...currentConfig, mobileImageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/photo-... (Vertical Phone Aspect)"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                    />
                  )}
                </div>

                {/* 3. Tablet Image Upload Box */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-bold text-slate-900 flex items-center">
                      <Tablet className="w-4 h-4 mr-1.5 text-indigo-600" />
                      3. Tablet Image (1024 × 500 px)
                    </strong>
                    <div className="flex items-center space-x-1 text-[10px] font-semibold bg-white p-0.5 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setTabletImageMode('upload')}
                        className={`px-2 py-0.5 rounded ${tabletImageMode === 'upload' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                      >
                        File Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => setTabletImageMode('url')}
                        className={`px-2 py-0.5 rounded ${tabletImageMode === 'url' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                      >
                        URL
                      </button>
                    </div>
                  </div>

                  {tabletImageMode === 'upload' ? (
                    <div>
                      <input
                        type="file"
                        ref={tabletFileInputRef}
                        onChange={(e) => handleFileUpload(e, 'tablet')}
                        accept="image/*"
                        className="hidden"
                      />
                      <div
                        onClick={() => tabletFileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-white hover:bg-indigo-50/40 p-3.5 rounded-xl text-center cursor-pointer transition space-y-1.5 group"
                      >
                        {uploadingTablet ? (
                          <div className="py-2 flex items-center justify-center space-x-2 text-indigo-600">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-[11px] font-bold">Uploading Tablet Banner...</span>
                          </div>
                        ) : currentConfig.tabletImageUrl ? (
                          <div className="flex items-center space-x-3">
                            <div className="w-20 h-12 bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                              <img src={currentConfig.tabletImageUrl} alt="Tablet Preview" className="w-full h-full object-cover" />
                            </div>
                            <div className="text-left flex-1">
                              <span className="text-[11px] font-bold text-slate-800 block">Tablet Banner Active</span>
                              <span className="text-[10px] text-slate-400 group-hover:text-indigo-600">Click to change</span>
                            </div>
                          </div>
                        ) : (
                          <div className="py-2 text-slate-500">
                            <span className="text-xs font-bold text-slate-700 block">+ Upload Tablet Resolution (Optional)</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <input
                      type="url"
                      value={currentConfig.tabletImageUrl}
                      onChange={(e) => setCurrentConfig({ ...currentConfig, tabletImageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl outline-none font-mono text-[11px]"
                    />
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: DESKTOP LAYOUT & ALIGNMENT */}
            {activeTab === 'desktop' && (
              <div className="space-y-5">
                <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-2xl text-blue-900 text-xs flex items-center space-x-2">
                  <Monitor className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Configuring layout for wide desktop displays &amp; laptops.</span>
                </div>

                {/* Horizontal Alignment */}
                <div>
                  <label className="font-bold text-slate-800 block mb-2">Desktop Horizontal Alignment</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['LEFT', 'CENTER', 'RIGHT'].map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => setCurrentConfig({ ...currentConfig, alignment: align })}
                        className={`p-2.5 rounded-xl border text-center font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                          currentConfig.alignment === align
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {align === 'LEFT' && <AlignLeft className="w-4 h-4" />}
                        {align === 'CENTER' && <AlignCenter className="w-4 h-4" />}
                        {align === 'RIGHT' && <AlignRight className="w-4 h-4" />}
                        <span>{align}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vertical Placement */}
                <div>
                  <label className="font-bold text-slate-800 block mb-2">Desktop Vertical Position</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['TOP', 'CENTER', 'BOTTOM'].map((vert) => (
                      <button
                        key={vert}
                        type="button"
                        onClick={() => setCurrentConfig({ ...currentConfig, verticalPosition: vert })}
                        className={`p-2.5 rounded-xl border text-center font-bold transition cursor-pointer ${
                          currentConfig.verticalPosition === vert
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {vert}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Content Max Width */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Desktop Content Max Width</label>
                    <span className="font-mono text-blue-600 font-bold">{currentConfig.contentWidth}</span>
                  </div>
                  <input
                    type="range"
                    min="450"
                    max="900"
                    step="20"
                    value={parseInt(currentConfig.contentWidth, 10) || 620}
                    onChange={(e) => setCurrentConfig({ ...currentConfig, contentWidth: `${e.target.value}px` })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>450px (Compact)</span>
                    <span>620px (Standard)</span>
                    <span>900px (Wide)</span>
                  </div>
                </div>

                {/* Desktop Heading Font Size */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Desktop Heading Font Size</label>
                    <span className="font-mono text-blue-600 font-bold">{currentConfig.desktopFontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="28"
                    max="60"
                    step="2"
                    value={currentConfig.desktopFontSize}
                    onChange={(e) => setCurrentConfig({ ...currentConfig, desktopFontSize: parseInt(e.target.value, 10) })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* TAB 4: DEDICATED MOBILE CUSTOMIZER (Apple / Siemens Level) */}
            {activeTab === 'mobile' && (
              <div className="space-y-5">
                <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-emerald-900 text-xs flex items-center space-x-2">
                  <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Independent mobile settings applied automatically on smartphones.</span>
                </div>

                {/* Mobile Text Alignment */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Step 3: Mobile Text Alignment</label>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Recommended: CENTER
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['LEFT', 'CENTER', 'RIGHT'].map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => setCurrentConfig({
                          ...currentConfig,
                          mobile: { ...currentConfig.mobile, alignment: align }
                        })}
                        className={`p-2.5 rounded-xl border text-center font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                          currentConfig.mobile.alignment === align
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {align === 'LEFT' && <AlignLeft className="w-4 h-4" />}
                        {align === 'CENTER' && <AlignCenter className="w-4 h-4" />}
                        {align === 'RIGHT' && <AlignRight className="w-4 h-4" />}
                        <span>{align}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Vertical Position */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Step 4: Mobile Vertical Position</label>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Recommended: CENTER
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['TOP', 'CENTER', 'BOTTOM'].map((vert) => (
                      <button
                        key={vert}
                        type="button"
                        onClick={() => setCurrentConfig({
                          ...currentConfig,
                          mobile: { ...currentConfig.mobile, verticalPosition: vert }
                        })}
                        className={`p-2.5 rounded-xl border text-center font-bold transition cursor-pointer ${
                          currentConfig.mobile.verticalPosition === vert
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {vert}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Font Size Control */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Step 5: Mobile Heading Size (20px - 40px)</label>
                    <span className="font-mono text-emerald-600 font-bold">{currentConfig.mobile.headingSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="40"
                    step="1"
                    value={currentConfig.mobile.headingSize}
                    onChange={(e) => setCurrentConfig({
                      ...currentConfig,
                      mobile: { ...currentConfig.mobile, headingSize: parseInt(e.target.value, 10) }
                    })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>20px (Subtle)</span>
                    <span>28px (Default)</span>
                    <span>40px (Bold)</span>
                  </div>
                </div>

                {/* Mobile Content Width */}
                <div>
                  <label className="font-bold text-slate-800 block mb-1.5">Step 6: Mobile Content Width</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['80%', '90%', '100%'].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setCurrentConfig({
                          ...currentConfig,
                          mobile: { ...currentConfig.mobile, contentWidth: w }
                        })}
                        className={`p-2.5 rounded-xl border text-center font-bold transition cursor-pointer ${
                          currentConfig.mobile.contentWidth === w
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {w} Width
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Button Layout (Horizontal vs Vertical) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Step 7: Mobile Button Layout</label>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Recommended: Vertical
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentConfig({
                        ...currentConfig,
                        mobile: { ...currentConfig.mobile, buttonLayout: 'VERTICAL' }
                      })}
                      className={`p-3 rounded-xl border text-center font-bold transition cursor-pointer ${
                        currentConfig.mobile.buttonLayout === 'VERTICAL'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <strong className="block text-xs">Stacked Vertical</strong>
                      <span className="text-[10px] opacity-80 block mt-0.5">Top-to-Bottom full width</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCurrentConfig({
                        ...currentConfig,
                        mobile: { ...currentConfig.mobile, buttonLayout: 'HORIZONTAL' }
                      })}
                      className={`p-3 rounded-xl border text-center font-bold transition cursor-pointer ${
                        currentConfig.mobile.buttonLayout === 'HORIZONTAL'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <strong className="block text-xs">Side-by-Side</strong>
                      <span className="text-[10px] opacity-80 block mt-0.5">Horizontal 2-columns</span>
                    </button>
                  </div>
                </div>

                {/* Mobile Image Focus */}
                <div>
                  <label className="font-bold text-slate-800 block mb-1.5">Step 8: Mobile Image Focus / Crop</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['LEFT', 'CENTER', 'RIGHT'].map((foc) => (
                      <button
                        key={foc}
                        type="button"
                        onClick={() => setCurrentConfig({
                          ...currentConfig,
                          mobile: { ...currentConfig.mobile, imageFocus: foc }
                        })}
                        className={`p-2.5 rounded-xl border text-center font-bold transition cursor-pointer ${
                          currentConfig.mobile.imageFocus === foc
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {foc}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Overlay Opacity */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Step 9: Mobile Dark Overlay</label>
                    <span className="font-mono text-emerald-600 font-bold">{currentConfig.mobile.overlayOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="90"
                    step="5"
                    value={currentConfig.mobile.overlayOpacity}
                    onChange={(e) => setCurrentConfig({
                      ...currentConfig,
                      mobile: { ...currentConfig.mobile, overlayOpacity: parseInt(e.target.value, 10) }
                    })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Higher opacity increases text legibility over busy machine photos.
                  </span>
                </div>
              </div>
            )}

            {/* TAB 5: ADVANCED DRAG & DROP POSITIONING */}
            {activeTab === 'dragpos' && (
              <div className="space-y-5">
                <div className="p-4 bg-purple-50/80 border border-purple-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-bold text-purple-900 flex items-center">
                      <Move className="w-4 h-4 mr-1.5 text-purple-600" />
                      Freeform Coordinates Mode
                    </strong>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentConfig.useCustomCoordinates}
                        onChange={(e) => setCurrentConfig({ ...currentConfig, useCustomCoordinates: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                  <p className="text-[11px] text-purple-700 leading-relaxed">
                    When enabled, you can <strong>click &amp; drag the text block</strong> directly inside the right preview canvas or adjust coordinates using the percentage sliders below!
                  </p>
                </div>

                {currentConfig.useCustomCoordinates && (
                  <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-800">X Position (Horizontal %)</label>
                        <span className="font-mono text-purple-600 font-bold">
                          {previewDevice === 'mobile' ? currentConfig.mobile.xPosition : currentConfig.xPosition}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="70"
                        step="1"
                        value={parseInt(previewDevice === 'mobile' ? currentConfig.mobile.xPosition : currentConfig.xPosition, 10) || 10}
                        onChange={(e) => {
                          const val = `${e.target.value}%`;
                          if (previewDevice === 'mobile') {
                            setCurrentConfig(prev => ({ ...prev, mobile: { ...prev.mobile, xPosition: val } }));
                          } else {
                            setCurrentConfig(prev => ({ ...prev, xPosition: val }));
                          }
                        }}
                        className="w-full accent-purple-600 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-800">Y Position (Vertical %)</label>
                        <span className="font-mono text-purple-600 font-bold">
                          {previewDevice === 'mobile' ? currentConfig.mobile.yPosition : currentConfig.yPosition}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="70"
                        step="1"
                        value={parseInt(previewDevice === 'mobile' ? currentConfig.mobile.yPosition : currentConfig.yPosition, 10) || 25}
                        onChange={(e) => {
                          const val = `${e.target.value}%`;
                          if (previewDevice === 'mobile') {
                            setCurrentConfig(prev => ({ ...prev, mobile: { ...prev.mobile, yPosition: val } }));
                          } else {
                            setCurrentConfig(prev => ({ ...prev, yPosition: val }));
                          }
                        }}
                        className="w-full accent-purple-600 cursor-pointer"
                      />
                    </div>

                    <div className="pt-2 text-[11px] text-slate-500 flex items-center space-x-1.5">
                      <Info className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                      <span>Currently editing coordinates for: <strong>{previewDevice.toUpperCase()}</strong> view.</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: BUTTONS & CTAS */}
            {activeTab === 'buttons' && (
              <div className="space-y-5">
                {/* Primary Button */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-bold text-slate-800">Primary CTA Button</strong>
                    <label className="flex items-center space-x-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentConfig.primaryButtonEnabled}
                        onChange={(e) => setCurrentConfig({ ...currentConfig, primaryButtonEnabled: e.target.checked })}
                        className="rounded text-accent-orange"
                      />
                      <span>Enable Button</span>
                    </label>
                  </div>

                  {currentConfig.primaryButtonEnabled && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Button Text</label>
                        <input
                          type="text"
                          value={currentConfig.primaryButtonText}
                          onChange={(e) => setCurrentConfig({ ...currentConfig, primaryButtonText: e.target.value })}
                          placeholder="e.g. Request Turnkey Quote"
                          className="w-full p-2 bg-white border border-slate-200 rounded-xl outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Destination URL</label>
                        <input
                          type="text"
                          value={currentConfig.primaryButtonLink}
                          onChange={(e) => setCurrentConfig({ ...currentConfig, primaryButtonLink: e.target.value })}
                          placeholder="e.g. /quote"
                          className="w-full p-2 bg-white border border-slate-200 rounded-xl outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Secondary Button */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-bold text-slate-800">Secondary CTA Button</strong>
                    <label className="flex items-center space-x-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentConfig.secondaryButtonEnabled}
                        onChange={(e) => setCurrentConfig({ ...currentConfig, secondaryButtonEnabled: e.target.checked })}
                        className="rounded text-accent-orange"
                      />
                      <span>Enable Button</span>
                    </label>
                  </div>

                  {currentConfig.secondaryButtonEnabled && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Button Text</label>
                        <input
                          type="text"
                          value={currentConfig.secondaryButtonText}
                          onChange={(e) => setCurrentConfig({ ...currentConfig, secondaryButtonText: e.target.value })}
                          placeholder="e.g. Explore Machinery"
                          className="w-full p-2 bg-white border border-slate-200 rounded-xl outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Destination URL</label>
                        <input
                          type="text"
                          value={currentConfig.secondaryButtonLink}
                          onChange={(e) => setCurrentConfig({ ...currentConfig, secondaryButtonLink: e.target.value })}
                          placeholder="e.g. /machinery"
                          className="w-full p-2 bg-white border border-slate-200 rounded-xl outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 7: OVERLAY & BACKDROP */}
            {activeTab === 'overlay' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800">Desktop Darkness Overlay</label>
                    <span className="font-mono text-slate-900 font-bold">{currentConfig.overlayOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    step="5"
                    value={currentConfig.overlayOpacity}
                    onChange={(e) => setCurrentConfig({ ...currentConfig, overlayOpacity: parseInt(e.target.value, 10) })}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-2">Backdrop Overlay Tone</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Deep Black', color: '#000000' },
                      { label: 'Industrial Navy', color: '#0B132B' },
                      { label: 'Dark Slate', color: '#0F172A' },
                    ].map((item) => (
                      <button
                        key={item.color}
                        type="button"
                        onClick={() => setCurrentConfig({ ...currentConfig, overlayColor: item.color })}
                        className={`p-2.5 rounded-xl border text-center font-bold flex items-center space-x-2 transition cursor-pointer ${
                          currentConfig.overlayColor === item.color
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-white" style={{ backgroundColor: item.color }}></span>
                        <span className="text-[11px]">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <label className="font-bold text-slate-800 block mb-1">Division Tag</label>
                  <select
                    value={currentConfig.type}
                    onChange={(e) => setCurrentConfig({ ...currentConfig, type: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    <option value="MACHINERY">Industrial Machinery</option>
                    <option value="INTERIOR">Architectural Interiors</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE REAL-TIME INTERACTIVE CANVAS (Col-span 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="dashboard-card p-5 bg-white space-y-4">
            {/* Live Canvas Top Bar: Device Switcher & Grid Guide */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <strong className="text-xs font-bold text-slate-900 font-display">
                  Live Banner Simulator
                </strong>
                <span className="text-[10px] text-slate-400 font-mono">
                  {previewDevice === 'desktop' ? '1920 × 600 px' : previewDevice === 'tablet' ? '1024 × 500 px' : '750 × 900 px Mobile'}
                </span>
              </div>

              {/* Device Selector Buttons */}
              <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition cursor-pointer ${
                    previewDevice === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewDevice('tablet')}
                  className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition cursor-pointer ${
                    previewDevice === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>Tablet</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition cursor-pointer ${
                    previewDevice === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGridOverlay(!showGridOverlay)}
                  className={`p-1.5 rounded-lg transition ml-1 cursor-pointer ${
                    showGridOverlay ? 'bg-purple-100 text-purple-700' : 'text-slate-400 hover:text-slate-700'
                  }`}
                  title="Toggle Grid Guidelines"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Visual Canvas Simulator Frame */}
            <div className="bg-slate-900 p-4 sm:p-6 rounded-2xl flex items-center justify-center overflow-hidden min-h-[440px]">
              <div
                ref={canvasRef}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                style={{
                  width: previewDevice === 'desktop' ? '100%' : previewDevice === 'tablet' ? '680px' : '360px',
                  transition: isDragging ? 'none' : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: currentConfig.useCustomCoordinates ? (isDragging ? 'grabbing' : 'crosshair') : 'default'
                }}
                className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative select-none"
              >
                {/* Simulated Browser Bar */}
                <div className="bg-slate-900/90 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-[10px] text-slate-400 backdrop-blur-sm">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  </div>
                  <span className="font-mono truncate max-w-[200px]">nandhas.in • {previewDevice.toUpperCase()}</span>
                  <span className="text-[9px] font-bold text-accent-orange">LIVE PREVIEW</span>
                </div>

                {/* Banner Graphic Canvas */}
                <div 
                  className={`relative ${
                    previewDevice === 'mobile' ? 'h-[460px]' : previewDevice === 'tablet' ? 'h-[360px]' : 'h-[380px]'
                  } overflow-hidden`}
                >
                  {/* Background Image with Dynamic Focus Position */}
                  <img
                    src={currentImage}
                    alt={currentConfig.title}
                    style={{
                      objectPosition: previewDevice === 'mobile' ? currentConfig.mobile.imageFocus.toLowerCase() : 'center'
                    }}
                    className="w-full h-full object-cover"
                  />

                  {/* Dark Backdrop Overlay */}
                  <div 
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{
                      backgroundColor: currentConfig.overlayColor,
                      opacity: currentOverlayOpacity
                    }}
                  ></div>

                  {/* Optional Grid Guidelines Overlay */}
                  {showGridOverlay && (
                    <div className="absolute inset-0 pointer-events-none grid grid-cols-12 grid-rows-6 opacity-20 border border-white/40">
                      {Array.from({ length: 72 }).map((_, i) => (
                        <div key={i} className="border-r border-b border-white/30"></div>
                      ))}
                    </div>
                  )}

                  {/* Dynamic Banner Content Container */}
                  <div 
                    className={`absolute inset-0 p-6 sm:p-8 flex ${
                      currentConfig.useCustomCoordinates ? '' : `${computedStyle.alignClass} ${computedStyle.justifyClass}`
                    }`}
                  >
                    <div
                      style={
                        currentConfig.useCustomCoordinates 
                          ? computedStyle 
                          : {
                              maxWidth: computedStyle.maxWidth,
                              textAlign: computedStyle.textAlign,
                            }
                      }
                      className={`space-y-3 z-10 text-white ${
                        currentConfig.useCustomCoordinates ? 'p-3 rounded-2xl bg-black/20 border border-white/20 backdrop-blur-xs' : ''
                      }`}
                    >
                      {/* Small Kicker Badge */}
                      {currentConfig.smallTag && (
                        <div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-500/25 text-orange-300 text-[10px] font-black tracking-wider uppercase border border-orange-400/30 backdrop-blur-sm">
                            <Sparkles className="w-3 h-3 mr-1 text-accent-orange shrink-0" />
                            {currentConfig.smallTag}
                          </span>
                        </div>
                      )}

                      {/* Headline Title */}
                      <h2
                        style={{
                          fontSize: previewDevice === 'mobile' 
                            ? `${currentConfig.mobile.headingSize}px` 
                            : `${currentConfig.desktopFontSize}px`,
                          lineHeight: '1.15'
                        }}
                        className="font-black font-display tracking-tight text-white drop-shadow-md"
                      >
                        {currentConfig.title}
                      </h2>

                      {/* Subtitle */}
                      {currentConfig.subtitle && (
                        <p
                          style={{
                            fontSize: previewDevice === 'mobile' ? `${currentConfig.mobile.descriptionSize}px` : '13px',
                          }}
                          className="text-slate-200/90 leading-relaxed drop-shadow-xs line-clamp-3 font-medium"
                        >
                          {currentConfig.subtitle}
                        </p>
                      )}

                      {/* Feature Bullet Pills (Desktop/Tablet) */}
                      {previewDevice !== 'mobile' && currentConfig.features.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {currentConfig.features.map((feat, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 text-white text-[10px] font-medium border border-white/15 backdrop-blur-xs"
                            >
                              <Check className="w-3 h-3 text-trust-green mr-1" />
                              {feat}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* CTA Buttons */}
                      <div
                        className={`pt-2 flex ${
                          previewDevice === 'mobile' && currentConfig.mobile.buttonLayout === 'VERTICAL'
                            ? 'flex-col space-y-2 w-full'
                            : 'flex-row items-center space-x-3'
                        }`}
                      >
                        {currentConfig.primaryButtonEnabled && (
                          <span className="px-4 py-2 bg-gradient-to-r from-accent-orange to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg inline-flex items-center justify-center">
                            {currentConfig.primaryButtonText}
                            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                          </span>
                        )}

                        {currentConfig.secondaryButtonEnabled && (
                          <span className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl border border-white/20 backdrop-blur-xs inline-flex items-center justify-center">
                            {currentConfig.secondaryButtonText}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SAVED BANNERS REPOSITORY DIRECTORY */}
      <div className="dashboard-card p-6 bg-white space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <strong className="text-sm font-bold text-slate-900 font-display block">
              Published Hero Slider Banners ({banners.length})
            </strong>
            <span className="text-xs text-slate-500">Click any banner card to edit in studio above.</span>
          </div>

          <button
            onClick={handleCreateNew}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Another
          </button>
        </div>

        {banners.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Inbox className="w-10 h-10 mx-auto text-slate-300" />
            <strong className="text-slate-700 block text-sm">No banners stored in database</strong>
            <p className="text-xs text-slate-400">Click 'Save &amp; Publish Live' above to create your first responsive hero banner.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {banners.map((b) => (
              <div
                key={b.id}
                onClick={() => loadBannerIntoEditor(b)}
                className={`dashboard-card bg-white overflow-hidden flex flex-col justify-between cursor-pointer transition border ${
                  selectedBannerId === b.id ? 'ring-2 ring-accent-orange border-accent-orange shadow-md' : 'hover:border-slate-300'
                }`}
              >
                <div className="aspect-[16/9] bg-slate-100 relative overflow-hidden">
                  <img
                    src={b.desktopImageUrl || b.imageUrl || defaultBannerConfig.desktopImageUrl}
                    alt={b.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-slate-900/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {b.type || 'MACHINERY'}
                  </div>
                  <div className="absolute top-2.5 right-2.5 bg-accent-orange text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-md shadow-xs">
                    Order #{b.sortOrder || 1}
                  </div>
                </div>

                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <strong className="text-xs font-bold text-slate-900 block font-display line-clamp-1">{b.title}</strong>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{b.subtitle}</p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-trust-green border border-emerald-200">
                      ✓ Active Live
                    </span>

                    <div className="flex items-center space-x-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => loadBannerIntoEditor(b)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                        title="Edit in Studio"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(b.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition cursor-pointer"
                        title="Delete Banner"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
