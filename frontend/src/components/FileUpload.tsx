import React, { useCallback, useState, useEffect } from 'react';
import { Upload, X, FileText, Image } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  onRemoveCurrentFile?: () => void;
  currentFile?: string | null;
  accept?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  onRemoveCurrentFile,
  currentFile,
  accept = '.pdf,.doc,.docx,.png,.jpg,.jpeg',
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isCurrentFileRemoved, setIsCurrentFileRemoved] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    setSelectedFile(null);
    setIsCurrentFileRemoved(false);
  }, [currentFile]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setIsCurrentFileRemoved(false);
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setIsCurrentFileRemoved(false);
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const handleRemove = useCallback(() => {
    if (selectedFile) {
      setSelectedFile(null);
      onFileSelect(null);
    } else if (currentFile && onRemoveCurrentFile) {
      setIsCurrentFileRemoved(true);
      onRemoveCurrentFile();
    }
  }, [selectedFile, currentFile, onFileSelect, onRemoveCurrentFile]);

  const showFile = selectedFile || (currentFile && !isCurrentFileRemoved);

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (['png', 'jpg', 'jpeg'].includes(ext || '')) {
      return <Image className="w-8 h-8 text-green-500" />;
    }
    return <FileText className="w-8 h-8 text-blue-500" />;
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        File CV
      </label>
      
      {showFile ? (
        <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg bg-gray-50">
          <div className="flex items-center gap-3">
            {getFileIcon(selectedFile?.name || currentFile || '')}
            <div>
              <p className="text-sm font-medium text-gray-900">
                {selectedFile?.name || currentFile}
              </p>
              {selectedFile && (
                <p className="text-xs text-gray-500">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              )}
              {!selectedFile && currentFile && (
                <p className="text-xs text-gray-500">File hiện tại</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="p-1 hover:bg-gray-200 rounded-full transition-colors"
            aria-label="Xóa file"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      ) : (
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            aria-label="Chọn file CV"
          />
          <Upload className="w-10 h-10 mx-auto text-gray-400 mb-3" />
          <p className="text-sm text-gray-600">
            <span className="font-medium text-blue-600">Click để chọn file</span>
            {' '}hoặc kéo thả vào đây
          </p>
          <p className="text-xs text-gray-500 mt-1">
            PDF, DOC, DOCX, PNG, JPG (tối đa 10MB)
          </p>
        </div>
      )}
    </div>
  );
};
