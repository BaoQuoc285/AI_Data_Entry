import axios from 'axios';
import type { CV, CVFormData, CVListResponse, StatsResponse } from '../types/cv';

const api = axios.create({
  baseURL: '/api',
});

export const cvApi = {
  getAll: async (
    page = 1,
    pageSize = 10,
    search?: string,
    role?: string,
    position?: string
  ): Promise<CVListResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    if (search) params.append('search', search);
    if (role) params.append('role', role);
    if (position) params.append('position', position);
    
    const response = await api.get<CVListResponse>(`/cvs?${params}`);
    return response.data;
  },

  getStats: async (): Promise<StatsResponse> => {
    const response = await api.get<StatsResponse>('/stats');
    return response.data;
  },

  getRoles: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/roles');
    return response.data;
  },

  getPositions: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/positions');
    return response.data;
  },

  getById: async (id: number): Promise<CV> => {
    const response = await api.get<CV>(`/cvs/${id}`);
    return response.data;
  },

  create: async (data: CVFormData, file?: File): Promise<CV> => {
    const formData = new FormData();
    formData.append('full_name', data.full_name);
    if (data.phone) formData.append('phone', data.phone);
    if (data.email) formData.append('email', data.email);
    if (data.role) formData.append('role', data.role);
    if (data.position) formData.append('position', data.position);
    if (data.experience) formData.append('experience', data.experience);
    if (data.school) formData.append('school', data.school);
    if (data.birth_date) formData.append('birth_date', data.birth_date);
    if (file) formData.append('file', file);

    const response = await api.post<CV>('/cvs', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: Partial<CVFormData>, file?: File, removeFile?: boolean): Promise<CV> => {
    const formData = new FormData();
    if (data.full_name) formData.append('full_name', data.full_name);
    if (data.phone !== undefined) formData.append('phone', data.phone || '');
    if (data.email !== undefined) formData.append('email', data.email || '');
    if (data.role !== undefined) formData.append('role', data.role || '');
    if (data.position !== undefined) formData.append('position', data.position || '');
    if (data.experience !== undefined) formData.append('experience', data.experience || '');
    if (data.school !== undefined) formData.append('school', data.school || '');
    if (data.birth_date !== undefined) formData.append('birth_date', data.birth_date || '');
    if (file) formData.append('file', file);
    if (removeFile) formData.append('remove_file', 'true');

    const response = await api.put<CV>(`/cvs/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/cvs/${id}`);
  },

  getDownloadUrl: (id: number): string => {
    return `/api/cvs/${id}/download`;
  },

  getPreviewUrl: (id: number): string => {
    return `/api/cvs/${id}/preview`;
  },
};
