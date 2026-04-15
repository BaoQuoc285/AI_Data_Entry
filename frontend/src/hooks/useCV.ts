import { useState, useCallback } from 'react';
import { cvApi } from '../services/api';
import type { CV, CVFormData } from '../types/cv';

export const useCV = () => {
  const [cvs, setCvs] = useState<CV[]>([]);
  const [currentCV, setCurrentCV] = useState<CV | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchCVs = useCallback(async (
    page = 1,
    pageSize = 10,
    search?: string,
    role?: string,
    position?: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await cvApi.getAll(page, pageSize, search, role, position);
      setCvs(response.items);
      setPagination({
        page: response.page,
        pageSize: response.page_size,
        total: response.total,
        totalPages: response.total_pages,
      });
    } catch (err) {
      setError('Không thể tải danh sách CV');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCVById = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const cv = await cvApi.getById(id);
      setCurrentCV(cv);
      return cv;
    } catch (err) {
      setError('Không thể tải thông tin CV');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCV = useCallback(async (data: CVFormData, file?: File) => {
    setLoading(true);
    setError(null);
    try {
      const newCV = await cvApi.create(data, file);
      return newCV;
    } catch (err) {
      setError('Không thể tạo CV');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCV = useCallback(async (id: number, data: Partial<CVFormData>, file?: File, removeFile?: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const updatedCV = await cvApi.update(id, data, file, removeFile);
      return updatedCV;
    } catch (err) {
      setError('Không thể cập nhật CV');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteCV = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await cvApi.delete(id);
      setCvs((prev) => prev.filter((cv) => cv.id !== id));
      return true;
    } catch (err) {
      setError('Không thể xóa CV');
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    cvs,
    currentCV,
    loading,
    error,
    pagination,
    fetchCVs,
    fetchCVById,
    createCV,
    updateCV,
    deleteCV,
  };
};
