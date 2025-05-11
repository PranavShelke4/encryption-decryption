"use client";
import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function FileUpload({ onUpload, disabled }) {
  const onDrop = useCallback(acceptedFiles => {
    if (!disabled) onUpload(acceptedFiles);
  }, [onUpload, disabled]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, disabled });

  return (
    <div
      {...getRootProps()}
      className={`p-8 border-2 border-dashed rounded-lg text-center transition-colors duration-200 ${
        isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
    >
      <input {...getInputProps()} className="focus:outline-none" disabled={disabled} />
      <p className="text-gray-600">
        {isDragActive ? 'Drop files here' : 'Drag files or click to upload'}
      </p>
    </div>
  );
}