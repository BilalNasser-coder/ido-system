import axios from 'axios';

// Point to our Node.js Backend
const API_URL = "https://ido-backend.onrender.com";

export const mockApi = {
  // ==========================
  // AUTH METHODS
  // ==========================
  login: async (creds) => {
    return axios.post(`${API_URL}/login`, creds);
  },

  register: async (data) => {
    return axios.post(`${API_URL}/register`, data);
  },

  // ==========================
  // SETUP & CATEGORIES METHODS
  // ==========================
  getSetupData: async () => {
    return axios.get(`${API_URL}/setup`);
  },

  saveSetupData: async (data) => {
    return axios.post(`${API_URL}/setup`, data);
  },

  // ==========================
  // OCR & INVOICE METHODS
  // ==========================
  uploadInvoice: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    // Send file to backend for AI processing
    return axios.post(`${API_URL}/analyze`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  saveInvoice: async (invoiceData) => {
    return axios.post(`${API_URL}/save-invoice`, invoiceData);
  },

  getDashboardStats: async () => {
    // Placeholder - implement backend endpoint if needed
    return { data: { totalInvoices: 0 } };
  }
};