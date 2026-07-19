import api from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    if (data.token) localStorage.setItem('wbp_token', data.token);
    return data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    if (data.token) localStorage.setItem('wbp_token', data.token);
    return data;
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('wbp_token');
    }
  },
  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.user;
  },
  async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },
  async updateProfile(name) {
    const { data } = await api.put('/users/profile', { name });
    return data.user;
  },
  async updateAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    const { data } = await api.put('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.user;
  },
  async getRecentRooms() {
    const { data } = await api.get('/users/recent-rooms');
    return data.rooms;
  },
};

export const roomService = {
  async createRoom(payload) {
    const { data } = await api.post('/rooms', payload);
    return data.room;
  },
  async joinRoom(payload) {
    const { data } = await api.post('/rooms/join', payload);
    return data.room;
  },
  async getRoom(code) {
    const { data } = await api.get(`/rooms/${code}`);
    return data;
  },
  async getMessages(code) {
    const { data } = await api.get(`/rooms/${code}/messages`);
    return data.messages;
  },
  async getComments(code) {
    const { data } = await api.get(`/rooms/${code}/comments`);
    return data.comments;
  },
  async getActivity(code) {
    const { data } = await api.get(`/rooms/${code}/activity`);
    return data.logs;
  },
  async deleteRoom(code) {
    const { data } = await api.delete(`/rooms/${code}`);
    return data;
  },
};

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data.stats;
  },
  async listUsers() {
    const { data } = await api.get('/admin/users');
    return data.users;
  },
  async listRooms() {
    const { data } = await api.get('/admin/rooms');
    return data.rooms;
  },
  async deleteRoom(id) {
    return api.delete(`/admin/rooms/${id}`);
  },
  async deleteUser(id) {
    return api.delete(`/admin/users/${id}`);
  },
};
