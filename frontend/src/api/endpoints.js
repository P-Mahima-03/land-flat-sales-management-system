import axiosClient, { API_BASE_URL } from './axiosClient';

export const getImageUrl = (url) => {
  if (!url) return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE_URL}${url}`;
};

// 1. Auth APIs
export const authApi = {
  login: (data) => axiosClient.post('/api/auth/login', data),
  register: (data) => axiosClient.post('/api/auth/register', data),
  getCurrentUser: () => axiosClient.get('/api/auth/me'),
};

// 2. Property APIs
export const propertyApi = {
  search: (params) => axiosClient.get('/api/properties', { params }),
  getById: (id) => axiosClient.get(`/api/properties/${id}`),
  create: (data) => axiosClient.post('/api/properties', data),
  update: (id, data) => axiosClient.put(`/api/properties/${id}`, data),
  delete: (id) => axiosClient.delete(`/api/properties/${id}`),
  getMyListings: (params) => axiosClient.get('/api/properties/my-listings', { params }),
  toggleFavourite: (id) => axiosClient.post(`/api/properties/${id}/favourite`),
  getMyFavourites: (params) => axiosClient.get('/api/properties/my-favourites', { params }),
  uploadImages: (id, formData) => axiosClient.post(`/api/properties/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  uploadDocument: (id, formData) => axiosClient.post(`/api/properties/${id}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// 3. Booking APIs
export const bookingApi = {
  create: (data) => axiosClient.post('/api/bookings', data),
  getMyBookings: (params) => axiosClient.get('/api/bookings/my-bookings', { params }),
  getOwnerBookings: (params) => axiosClient.get('/api/bookings/owner-bookings', { params }),
  getById: (id) => axiosClient.get(`/api/bookings/${id}`),
  updateStatus: (id, data) => axiosClient.put(`/api/bookings/${id}/status`, data),
};

// 4. Property Visit APIs
export const visitApi = {
  schedule: (data) => axiosClient.post('/api/visits', data),
  getMyVisits: (params) => axiosClient.get('/api/visits/my-visits', { params }),
  getOwnerVisits: (params) => axiosClient.get('/api/visits/owner-visits', { params }),
  getById: (id) => axiosClient.get(`/api/visits/${id}`),
  updateStatus: (id, data) => axiosClient.put(`/api/visits/${id}/status`, data),
};

// 5. Registration Tracking APIs
export const registrationApi = {
  getByBookingId: (bookingId) => axiosClient.get(`/api/registration/${bookingId}`),
  updateStage: (bookingId, data) => axiosClient.put(`/api/registration/${bookingId}/stage`, data),
};

// 6. Notification APIs
export const notificationApi = {
  getAll: (params) => axiosClient.get('/api/notifications', { params }),
  getUnreadCount: () => axiosClient.get('/api/notifications/unread-count'),
  markAsRead: (id) => axiosClient.put(`/api/notifications/${id}/read`),
  markAllAsRead: () => axiosClient.put('/api/notifications/read-all'),
};

// 7. User & Dashboard APIs
export const userApi = {
  getProfile: () => axiosClient.get('/api/user/profile'),
  updateProfile: (data) => axiosClient.put('/api/user/profile', data),
  getDashboardStats: () => axiosClient.get('/api/user/dashboard'),
};

// 8. Admin APIs
export const adminApi = {
  getDashboardStats: () => axiosClient.get('/api/admin/dashboard'),
  getUsers: (params) => axiosClient.get('/api/admin/users', { params }),
  updateUserStatus: (id, status) => axiosClient.put(`/api/admin/users/${id}/status`, { status }),
  getProperties: (params) => axiosClient.get('/api/admin/properties', { params }),
  getPendingProperties: (params) => axiosClient.get('/api/admin/properties/pending', { params }),
  approveProperty: (id) => axiosClient.put(`/api/admin/properties/${id}/approve`),
  rejectProperty: (id, reason) => axiosClient.put(`/api/admin/properties/${id}/reject`, { reason }),
  verifyDocument: (id, data) => axiosClient.put(`/api/admin/documents/${id}/verify`, data),
  getBookings: (params) => axiosClient.get('/api/admin/bookings', { params }),
  getVisits: (params) => axiosClient.get('/api/admin/visits', { params }),
  getActivities: () => axiosClient.get('/api/admin/activities'),
};

// 9. Location APIs (India-wide States & Districts)
export const locationApi = {
  getStates: () => axiosClient.get('/api/public/locations/states'),
  getCities: (state) => axiosClient.get('/api/public/locations/cities', { params: { state } }),
  getAllLocations: () => axiosClient.get('/api/public/locations/all'),
};
