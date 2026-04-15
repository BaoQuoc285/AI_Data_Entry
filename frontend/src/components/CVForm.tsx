import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Button } from './ui/Button';
import { FileUpload } from './FileUpload';
import type { CV, CVFormData } from '../types/cv';

const ROLES = [
  'Intern',
  'Fresher',
  'Junior',
  'Middle',
  'Senior',
  'Lead',
  'Manager',
];

const POSITIONS = [
  'Frontend Developer',
  'Backend Developer',
  'Fullstack Developer',
  'Mobile Developer',
  'DevOps Engineer',
  'Data Engineer',
  'Data Scientist',
  'AI/ML Engineer',
  'QA Engineer',
  'UI/UX Designer',
  'Product Manager',
  'Project Manager',
  'Business Analyst',
  'Other',
];

interface CVFormProps {
  initialData?: CV | null;
  onSubmit: (data: CVFormData, file?: File, removeFile?: boolean) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export const CVForm: React.FC<CVFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeCurrentFile, setRemoveCurrentFile] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CVFormData>({
    defaultValues: {
      full_name: initialData?.full_name || '',
      phone: initialData?.phone || '',
      email: initialData?.email || '',
      role: initialData?.role || '',
      position: initialData?.position || '',
      experience: initialData?.experience || '',
      school: initialData?.school || '',
      birth_date: initialData?.birth_date || '',
    },
  });

  useEffect(() => {
    setSelectedFile(null);
    setRemoveCurrentFile(false);
    if (initialData) {
      reset({
        full_name: initialData.full_name,
        phone: initialData.phone || '',
        email: initialData.email || '',
        role: initialData.role || '',
        position: initialData.position || '',
        experience: initialData.experience || '',
        school: initialData.school || '',
        birth_date: initialData.birth_date || '',
      });
    } else {
      reset({
        full_name: '',
        phone: '',
        email: '',
        role: '',
        position: '',
        experience: '',
        school: '',
        birth_date: '',
      });
    }
  }, [initialData, reset]);

  const handleFormSubmit = async (data: CVFormData) => {
    await onSubmit(data, selectedFile || undefined, removeCurrentFile);
  };

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    if (file) {
      setRemoveCurrentFile(false);
    }
  };

  const handleRemoveCurrentFile = () => {
    setRemoveCurrentFile(true);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <Input
        label="Họ và tên *"
        placeholder="Nhập họ và tên"
        error={errors.full_name?.message}
        {...register('full_name', { required: 'Vui lòng nhập họ và tên' })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Số điện thoại"
          placeholder="Nhập số điện thoại"
          type="tel"
          {...register('phone')}
        />
        <Input
          label="Email"
          placeholder="Nhập email"
          type="email"
          error={errors.email?.message}
          {...register('email', {
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Email không hợp lệ',
            },
          })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Vai trò
          </label>
          <select
            {...register('role')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            <option value="">Chọn vai trò</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Vị trí ứng tuyển
          </label>
          <select
            {...register('position')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            <option value="">Chọn vị trí</option>
            {POSITIONS.map((position) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Trường học"
          placeholder="Nhập tên trường"
          {...register('school')}
        />
        <Input
          label="Ngày sinh"
          type="date"
          {...register('birth_date')}
        />
      </div>

      <Textarea
        label="Kinh nghiệm làm việc"
        placeholder="Mô tả kinh nghiệm làm việc của bạn..."
        rows={4}
        {...register('experience')}
      />

      <FileUpload
        onFileSelect={handleFileSelect}
        onRemoveCurrentFile={handleRemoveCurrentFile}
        currentFile={removeCurrentFile ? null : initialData?.cv_file_path}
      />

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Đang xử lý...' : initialData ? 'Cập nhật' : 'Tạo mới'}
        </Button>
      </div>
    </form>
  );
};
