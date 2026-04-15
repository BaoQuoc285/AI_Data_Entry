import React, { useState } from 'react';
import { User, Mail, Phone, GraduationCap, Calendar, FileText, Download, Clock, Eye, X, Briefcase, Award } from 'lucide-react';
import { Button } from './ui/Button';
import { cvApi } from '../services/api';
import type { CV } from '../types/cv';

interface CVDetailProps {
  cv: CV;
  onClose: () => void;
  onEdit: () => void;
}

export const CVDetail: React.FC<CVDetailProps> = ({ cv, onClose, onEdit }) => {
  const [showPreview, setShowPreview] = useState(false);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const handleDownload = () => {
    window.open(cvApi.getDownloadUrl(cv.id), '_blank');
  };

  const handlePreview = () => {
    setShowPreview(true);
  };

  const isPreviewable = cv.cv_file_type && ['pdf', 'png', 'jpg', 'jpeg'].includes(cv.cv_file_type.toLowerCase());

  const renderFilePreview = () => {
    if (!cv.cv_file_path || !cv.cv_file_type) return null;

    const previewUrl = cvApi.getPreviewUrl(cv.id);
    const fileType = cv.cv_file_type.toLowerCase();

    if (fileType === 'pdf') {
      return (
        <iframe
          src={previewUrl}
          className="w-full h-full border-0"
          title={`CV của ${cv.full_name}`}
        />
      );
    }

    if (['png', 'jpg', 'jpeg'].includes(fileType)) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-100 overflow-auto p-4">
          <img
            src={previewUrl}
            alt={`CV của ${cv.full_name}`}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      );
    }

    return (
      <div className="w-full h-full flex items-center justify-center">
        <p className="text-gray-500">Không thể xem trước định dạng này</p>
      </div>
    );
  };

  if (showPreview && cv.cv_file_path) {
    return (
      <div className="flex flex-col h-[80vh]">
        <div className="flex items-center justify-between pb-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">
            Xem CV: {cv.full_name}
          </h2>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-1" />
              Tải xuống
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowPreview(false)}>
              <X className="w-4 h-4 mr-1" />
              Đóng xem trước
            </Button>
          </div>
        </div>
        <div className="flex-1 mt-4 rounded-lg overflow-hidden border border-gray-200">
          {renderFilePreview()}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pb-6 border-b">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
          <User className="w-10 h-10 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{cv.full_name}</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            {cv.position && (
              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                {cv.position}
              </span>
            )}
            {cv.role && (
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                {cv.role}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
            <Clock className="w-4 h-4" />
            <span>Cập nhật lần cuối: {formatDateTime(cv.updated_at)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Thông tin liên hệ</h3>
          
          <div className="space-y-3">
            {cv.email && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Mail className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium">{cv.email}</p>
                </div>
              </div>
            )}
            
            {cv.phone && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Phone className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-xs text-gray-500">Số điện thoại</p>
                  <p className="text-sm font-medium">{cv.phone}</p>
                </div>
              </div>
            )}
            
            {cv.birth_date && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-xs text-gray-500">Ngày sinh</p>
                  <p className="text-sm font-medium">{formatDate(cv.birth_date)}</p>
                </div>
              </div>
            )}
            
            {cv.school && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <GraduationCap className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="text-xs text-gray-500">Trường học</p>
                  <p className="text-sm font-medium">{cv.school}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">File CV</h3>
          
          {cv.cv_file_path ? (
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-10 h-10 text-blue-500" />
                <div>
                  <p className="font-medium text-gray-900">
                    {cv.full_name}_cv.{cv.cv_file_type}
                  </p>
                  <p className="text-sm text-gray-500">
                    Loại file: {cv.cv_file_type?.toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {isPreviewable && (
                  <Button onClick={handlePreview} className="flex-1">
                    <Eye className="w-4 h-4 mr-2" />
                    Xem CV
                  </Button>
                )}
                <Button variant="secondary" onClick={handleDownload} className={isPreviewable ? '' : 'flex-1'}>
                  <Download className="w-4 h-4 mr-2" />
                  Tải xuống
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <FileText className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">Chưa có file CV đính kèm</p>
            </div>
          )}
        </div>
      </div>

      {cv.experience && (
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">Kinh nghiệm làm việc</h3>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{cv.experience}</p>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="secondary" onClick={onClose}>
          Đóng
        </Button>
        <Button onClick={onEdit}>
          Chỉnh sửa
        </Button>
      </div>
    </div>
  );
};
