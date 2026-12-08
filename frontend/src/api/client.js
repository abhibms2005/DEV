import axios from 'axios';

// In production on Vercel (or via vercel dev), requests route via same-origin /api.
// During standalone local Vite dev on port 5173, fallback to local FastAPI backend on port 8000.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
  (typeof window !== 'undefined' && window.location.port === '5173'
    ? 'http://127.0.0.1:8000/api'
    : '/api');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
});

export const api = {
  // Upload & Inspect
  inspectSheets: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const resp = await apiClient.post('/upload/inspect', formData);
    return resp.data;
  },
  
  uploadDataset: async (file, sheetName = null) => {
    const formData = new FormData();
    formData.append('file', file);
    if (sheetName) {
      formData.append('sheet_name', sheetName);
    }
    const resp = await apiClient.post('/upload', formData);
    return resp.data;
  },

  // Preview
  getPreview: async (sessionId, page = 1, pageSize = 15, search = '', sortBy = '', sortDir = 'asc') => {
    const params = { page, page_size: pageSize };
    if (search) params.search = search;
    if (sortBy) {
      params.sort_by = sortBy;
      params.sort_dir = sortDir;
    }
    const resp = await apiClient.get(`/dataset/${sessionId}/preview`, { params });
    return resp.data;
  },

  // Quality Audit
  getQuality: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/quality`);
    return resp.data;
  },

  // Cleaning
  autoClean: async (sessionId) => {
    const resp = await apiClient.post(`/dataset/${sessionId}/clean/auto`);
    return resp.data;
  },

  granularClean: async (sessionId, cleaningParams) => {
    const resp = await apiClient.post(`/dataset/${sessionId}/clean/granular`, cleaningParams);
    return resp.data;
  },

  resetDataset: async (sessionId) => {
    const resp = await apiClient.post(`/dataset/${sessionId}/reset`);
    return resp.data;
  },

  // EDA
  getEDA: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/eda`);
    return resp.data;
  },

  // Charts
  getAutomatedCharts: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/charts/automated`);
    return resp.data;
  },

  getCustomChart: async (sessionId, chartConfig) => {
    const resp = await apiClient.post(`/dataset/${sessionId}/charts/custom`, chartConfig);
    return resp.data;
  },

  // Patterns
  getPatterns: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/patterns`);
    return resp.data;
  },

  // Summary
  getSummary: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/summary`);
    return resp.data;
  },

  // Export URLs & Blob downloaders
  getExportCsvUrl: (sessionId) => `${API_BASE_URL}/dataset/${sessionId}/export/csv`,
  getExportExcelUrl: (sessionId) => `${API_BASE_URL}/dataset/${sessionId}/export/excel`,
  getExportReportUrl: (sessionId) => `${API_BASE_URL}/dataset/${sessionId}/export/report`,

  downloadExportCsv: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/export/csv`, { responseType: 'blob' });
    return resp.data;
  },

  downloadExportExcel: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/export/excel`, { responseType: 'blob' });
    return resp.data;
  },

  getExportReportHtml: async (sessionId) => {
    const resp = await apiClient.get(`/dataset/${sessionId}/export/report`, { responseType: 'text' });
    return resp.data;
  },
};

export default apiClient;
