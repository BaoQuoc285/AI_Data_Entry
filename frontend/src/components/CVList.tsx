import React from 'react';
import { CVCard } from './CVCard';
import { Button } from './ui/Button';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import type { CV } from '../types/cv';

interface CVListProps {
  cvs: CV[];
  loading: boolean;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  onPageChange: (page: number) => void;
  onEdit: (cv: CV) => void;
  onDelete: (id: number) => void;
  onView: (cv: CV) => void;
}

export const CVList: React.FC<CVListProps> = ({
  cvs,
  loading,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
  onView,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 animate-pulse"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-3 bg-gray-200 rounded w-24" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded w-full" />
              <div className="h-3 bg-gray-200 rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (cvs.length === 0) {
    return (
      <div className="text-center py-16">
        <Inbox className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Chưa có CV nào
        </h3>
        <p className="text-gray-500">
          Bắt đầu bằng cách tạo CV đầu tiên của bạn
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cvs.map((cv) => (
          <CVCard
            key={cv.id}
            cv={cv}
            onEdit={onEdit}
            onDelete={onDelete}
            onView={onView}
          />
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-8 pt-6 border-t">
          <p className="text-sm text-gray-600">
            Hiển thị {(pagination.page - 1) * pagination.pageSize + 1} -{' '}
            {Math.min(pagination.page * pagination.pageSize, pagination.total)} trong{' '}
            {pagination.total} CV
          </p>
          
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              aria-label="Trang trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <div className="flex items-center gap-1">
              {[...Array(pagination.totalPages)].map((_, i) => {
                const pageNum = i + 1;
                const isCurrentPage = pageNum === pagination.page;
                const isNearCurrent = Math.abs(pageNum - pagination.page) <= 1;
                const isFirstOrLast = pageNum === 1 || pageNum === pagination.totalPages;
                
                if (!isNearCurrent && !isFirstOrLast) {
                  if (pageNum === 2 || pageNum === pagination.totalPages - 1) {
                    return <span key={i} className="px-1 text-gray-400">...</span>;
                  }
                  return null;
                }
                
                return (
                  <button
                    key={i}
                    onClick={() => onPageChange(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      isCurrentPage
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    aria-label={`Trang ${pageNum}`}
                    aria-current={isCurrentPage ? 'page' : undefined}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              aria-label="Trang sau"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
