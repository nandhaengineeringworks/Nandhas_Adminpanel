import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.nandhas.in/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nandhas_admin_token') || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem('nandhas_admin_token');
      localStorage.removeItem('nandhas_admin_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Dashboard
export const getDashboardStats = async () => {
  const res = await api.get('/admin/dashboard/stats');
  return res.data.data;
};

// Categories
export const getAdminCategories = async (type = null) => {
  const params = type ? { type } : {};
  const res = await api.get('/admin/categories', { params });
  return res.data.data;
};
export const getCategories = getAdminCategories;

export const createCategory = async (categoryData) => {
  const res = await api.post('/admin/categories', categoryData);
  return res.data.data;
};

export const updateCategory = async (id, categoryData) => {
  const res = await api.put(`/admin/categories/${id}`, categoryData);
  return res.data.data;
};

export const deleteCategory = async (id) => {
  const res = await api.delete(`/admin/categories/${id}`);
  return res.data;
};

// Products
export const getAdminProducts = async (params = {}) => {
  const res = await api.get('/admin/products', { params });
  return res.data.data;
};
export const getProducts = getAdminProducts;

export const getAdminProductById = async (id) => {
  const res = await api.get(`/admin/products/${id}`);
  return res.data.data;
};

export const createProduct = async (productData) => {
  const res = await api.post('/admin/products', productData);
  return res.data.data;
};

export const updateProduct = async (id, productData) => {
  const res = await api.put(`/admin/products/${id}`, productData);
  return res.data.data;
};

export const deleteProduct = async (id) => {
  const res = await api.delete(`/admin/products/${id}`);
  return res.data;
};

// Media
export const uploadMediaFile = async (file, subDir = 'products') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('subDir', subDir);
  const res = await api.post('/admin/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
};
export const uploadMedia = uploadMediaFile;

// Enquiries & Leads CRM
export const getAdminEnquiries = async (params = {}) => {
  const res = await api.get('/admin/enquiries', { params });
  return res.data.data;
};
export const getEnquiries = getAdminEnquiries;

export const updateEnquiryStatus = async (id, statusData) => {
  const res = await api.patch(`/admin/enquiries/${id}/status`, typeof statusData === 'string' ? { status: statusData } : statusData);
  return res.data.data;
};

export const exportEnquiriesCsvUrl = () => `${API_BASE_URL}/admin/enquiries/export/csv`;

export const exportEnquiriesCsv = async () => {
  const res = await api.get('/admin/enquiries/export/csv', {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);
};

// Banners
export const getAdminBanners = async () => {
  const res = await api.get('/admin/banners');
  return res.data.data;
};
export const getBanners = getAdminBanners;

export const createBanner = async (bannerData) => {
  const res = await api.post('/admin/banners', bannerData);
  return res.data.data;
};

export const updateBanner = async (id, bannerData) => {
  const res = await api.put(`/admin/banners/${id}`, bannerData);
  return res.data.data;
};

export const deleteBanner = async (id) => {
  const res = await api.delete(`/admin/banners/${id}`);
  return res.data;
};

// Orders
export const getAdminOrders = async (params = {}) => {
  const res = await api.get('/admin/orders', { params });
  return res.data.data;
};
export const getOrders = getAdminOrders;

export const updateOrderStatus = async (id, status, paymentStatus) => {
  const params = {};
  if (status) params.status = status;
  if (paymentStatus) params.paymentStatus = paymentStatus;
  const res = await api.patch(`/admin/orders/${id}/status`, null, { params });
  return res.data.data;
};

// Staff Users
export const getAdminUsers = async () => {
  const res = await api.get('/admin/users');
  return res.data.data;
};
export const getStaffList = getAdminUsers;

export const createAdminUser = async (userData) => {
  const res = await api.post('/admin/users', userData);
  return res.data.data;
};
export const createStaffUser = createAdminUser;

export const updateAdminUser = async (id, params = {}) => {
  const res = await api.patch(`/admin/users/${id}`, null, { params });
  return res.data.data;
};
export const deleteStaffUser = async (id) => {
  const res = await api.patch(`/admin/users/${id}`, null, { params: { isActive: false } });
  return res.data.data;
};

// Global Storefront Settings (Price Visibility & B2B Mode)
export const getPublicSettings = async () => {
  const res = await api.get('/settings/public');
  return res.data.data;
};

export const getAdminSettings = async () => {
  const res = await api.get('/admin/settings');
  return res.data.data;
};

export const updateSiteSettings = async (updates) => {
  const res = await api.put('/admin/settings', updates);
  return res.data.data;
};

export default api;
