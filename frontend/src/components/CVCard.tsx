import React from 'react';
import { User, Mail, Phone, GraduationCap, Calendar, FileText, Download, Pencil, Trash2, Briefcase, Award } from 'lucide-react';
import { Button } from './ui/Button';
import { cvApi } from '../services/api';
import type { CV } from '../types/cv';

interface CVCardProps {
  cv: CV;
  onEdit: (cv: CV) => void;
  onDelete: (id: number) => void;
  onView: (cv: CV) => void;
}

export const CVCard: React.FC<CVCardProps> = ({ cv, onEdit, onDelete, onView }) => {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const handleDownload = () => {
    window.open(cvApi.getDownloadUrl(cv.id), '_blank');
  };

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
      role="article"
      aria-label={`CV của ${cv.full_name}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => onView(cv)}
          onKeyDown={(e) => e.key === 'Enter' && onView(cv)}
          tabIndex={0}
          role="button"
          aria-label={`Xem chi tiết CV của ${cv.full_name}`}
        >
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
              {cv.full_name}
            </h3>
            <p className="text-sm text-gray-500">
              Cập nhật: {formatDate(cv.updated_at)}
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1">
          {cv.position && (
            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
              {cv.position}
            </span>
          )}
          {cv.role && (
            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
              {cv.role}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        {cv.email && (
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-gray-400" />
            <span>{cv.email}</span>
          </div>
        )}
        {cv.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-gray-400" />
            <span>{cv.phone}</span>
          </div>
        )}
        {cv.school && (
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-gray-400" />
            <span>{cv.school}</span>
          </div>
        )}
      </div>
      
      {cv.cv_file_path && (
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
          <FileText className="w-4 h-4 text-green-500" />
          <span className="text-green-600 font-medium">{cv.cv_file_type?.toUpperCase()}</span>
        </div>
      )}

      {cv.experience && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {cv.experience}
        </p>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(cv);
            }}
            aria-label={`Chỉnh sửa CV của ${cv.full_name}`}
          >
            <Pencil className="w-4 h-4 mr-1" />
            Sửa
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(cv.id);
            }}
            className="text-red-600 hover:bg-red-50"
            aria-label={`Xóa CV của ${cv.full_name}`}
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Xóa
          </Button>
        </div>
        
        {cv.cv_file_path && (
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleDownload();
            }}
            aria-label={`Tải xuống CV của ${cv.full_name}`}
          >
            <Download className="w-4 h-4 mr-1" />
            Tải CV
          </Button>
        )}
      </div>
    </div>
  );
};
