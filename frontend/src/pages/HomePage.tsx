import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, FileText, Filter, X } from 'lucide-react';
import { CVList } from '../components/CVList';
import { CVForm } from '../components/CVForm';
import { CVDetail } from '../components/CVDetail';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useCV } from '../hooks/useCV';
import { cvApi } from '../services/api';
import type { CV, CVFormData } from '../types/cv';

const ROLES = ['Intern', 'Fresher', 'Junior', 'Middle', 'Senior', 'Lead', 'Manager'];
const POSITIONS = [
  'Frontend Developer', 'Backend Developer', 'Fullstack Developer', 'Mobile Developer',
  'DevOps Engineer', 'Data Engineer', 'Data Scientist', 'AI/ML Engineer',
  'QA Engineer', 'UI/UX Designer', 'Product Manager', 'Project Manager', 'Business Analyst', 'Other'
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cvs,
    loading,
    error,
    pagination,
    fetchCVs,
    createCV,
    updateCV,
    deleteCV,
  } = useCV();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [positionFilter, setPositionFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState<CV | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCVs = useCallback((page = 1) => {
    fetchCVs(
      page,
      pagination.pageSize,
      searchTerm || undefined,
      roleFilter || undefined,
      positionFilter || undefined
    );
  }, [fetchCVs, pagination.pageSize, searchTerm, roleFilter, positionFilter]);

  useEffect(() => {
    loadCVs(1);
  }, []);

  const handleSearch = () => {
    loadCVs(1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handlePageChange = (page: number) => {
    loadCVs(page);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setRoleFilter('');
    setPositionFilter('');
    fetchCVs(1, pagination.pageSize);
  };

  const handleCreateClick = () => {
    setSelectedCV(null);
    setIsFormModalOpen(true);
  };

  const handleEditClick = (cv: CV) => {
    setSelectedCV(cv);
    setIsDetailModalOpen(false);
    setIsFormModalOpen(true);
  };

  const handleViewClick = (cv: CV) => {
    setSelectedCV(cv);
    setIsDetailModalOpen(true);
  };

  const handleDeleteClick = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa CV này?')) {
      const success = await deleteCV(id);
      if (success) {
        loadCVs(pagination.page);
      }
    }
  };

  const handleFormSubmit = async (data: CVFormData, file?: File, removeFile?: boolean) => {
    setIsSubmitting(true);
    try {
      if (selectedCV) {
        await updateCV(selectedCV.id, data, file, removeFile);
      } else {
        await createCV(data, file);
      }
      setIsFormModalOpen(false);
      setSelectedCV(null);
      loadCVs(pagination.page);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormCancel = () => {
    setIsFormModalOpen(false);
    setSelectedCV(null);
  };

  const handleDetailClose = () => {
    setIsDetailModalOpen(false);
    setSelectedCV(null);
  };

  const hasActiveFilters = searchTerm || roleFilter || positionFilter;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">CV Storage</h1>
            </div>
            <nav className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                Dashboard
              </button>
              <span className="text-blue-600 font-medium">Quản lý CV</span>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Quản lý CV</h2>
              <p className="text-gray-600 mt-1">
                {pagination.total} CV trong hệ thống
              </p>
            </div>
            
            <Button onClick={handleCreateClick}>
              <Plus className="w-4 h-4 mr-2" />
              Thêm CV mới
            </Button>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[200px] max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Tìm kiếm theo tên, email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button
                variant={showFilters ? 'primary' : 'secondary'}
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Bộ lọc
              </Button>
              <Button variant="secondary" onClick={handleSearch}>
                Tìm kiếm
              </Button>
              {hasActiveFilters && (
                <Button variant="ghost" onClick={handleClearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Xóa bộ lọc
                </Button>
              )}
            </div>

            {showFilters && (
              <div className="bg-white p-4 rounded-lg border border-gray-200 flex flex-wrap gap-4">
                <div className="min-w-[180px]">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vai trò
                  </label>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Tất cả vai trò</option>
                    {ROLES.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
                <div className="min-w-[200px]">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vị trí ứng tuyển
                  </label>
                  <select
                    value={positionFilter}
                    onChange={(e) => setPositionFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Tất cả vị trí</option>
                    {POSITIONS.map((position) => (
                      <option key={position} value={position}>{position}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <CVList
          cvs={cvs}
          loading={loading}
          pagination={pagination}
          onPageChange={handlePageChange}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          onView={handleViewClick}
        />
      </main>

      <Modal
        isOpen={isFormModalOpen}
        onClose={handleFormCancel}
        title={selectedCV ? 'Chỉnh sửa CV' : 'Thêm CV mới'}
        size="lg"
      >
        <CVForm
          initialData={selectedCV}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          loading={isSubmitting}
        />
      </Modal>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={handleDetailClose}
        title="Chi tiết CV"
        size="full"
      >
        {selectedCV && (
          <CVDetail
            cv={selectedCV}
            onClose={handleDetailClose}
            onEdit={() => handleEditClick(selectedCV)}
          />
        )}
      </Modal>
    </div>
  );
};
