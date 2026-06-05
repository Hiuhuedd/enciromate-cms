'use client';

import { useRef, useState, useCallback } from 'react';
import { Upload, Link, X, CheckCircle, Loader2, ImageIcon } from 'lucide-react';

interface Props {
  value: string;       // current URL (from Firestore)
  onChange: (url: string) => void;
  label?: string;
  aspectRatio?: string;   // e.g. 'aspect-video' | 'aspect-square' | 'aspect-[4/3]'
  cloudName?: string;
  uploadPreset?: string;
}

type Mode = 'upload' | 'url';

export default function ImageUploader({
  value,
  onChange,
  label = 'Image',
  aspectRatio = 'aspect-video',
  cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '',
  uploadPreset = 'enviromate_unsigned',
}: Props) {
  const [mode, setMode] = useState<Mode>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadToCloudinary = useCallback(async (file: File) => {
    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error?.message || `Upload failed: ${res.statusText}`);
      }
      const data = await res.json();
      onChange(data.secure_url);
    } catch (err: any) {
      setError(err.message || 'Upload failed. Check your Cloudinary preset.');
    } finally {
      setUploading(false);
    }
  }, [cloudName, uploadPreset, onChange]);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please select an image file.'); return; }
    if (file.size > 10 * 1024 * 1024) { setError('File size too large. Maximum size is 10MB.'); return; }
    uploadToCloudinary(file);
  };

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    // Paste image file from clipboard
    const file = Array.from(e.clipboardData.files).find(f => f.type.startsWith('image/'));
    if (file) { uploadToCloudinary(file); return; }
    // Paste URL as text
    const text = e.clipboardData.getData('text');
    if (text.startsWith('http')) { onChange(text.trim()); setUrlInput(text.trim()); }
  }, [uploadToCloudinary, onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  }, []);

  const applyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) { setError('Please enter a valid URL.'); return; }
    onChange(trimmed);
    setError('');
  };

  const clearImage = () => { onChange(''); setUrlInput(''); setError(''); };

  return (
    <div onPaste={handlePaste}>
      {label && <label className="cms-label">{label}</label>}

      {/* Current image preview */}
      {value ? (
        <div className={`relative w-full ${aspectRatio} rounded-xl overflow-hidden border border-gray-200 mb-3 group`}>
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
          
          {/* Uploading overlay */}
          {uploading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
              <Loader2 size={28} className="text-[#5dae3e] animate-spin mb-2" />
              <p className="text-xs font-semibold text-gray-800">Uploading to Cloudinary…</p>
            </div>
          )}

          <div className={`absolute inset-0 bg-black/50 transition-opacity flex items-center justify-center gap-3 ${uploading ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover:opacity-100 z-10'}`}>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3 py-2 bg-white text-xs font-semibold text-gray-800 rounded-lg hover:bg-gray-100 flex items-center gap-1.5"
            >
              <Upload size={13} /> Replace
            </button>
            <button
              type="button"
              onClick={clearImage}
              className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        /* Drop zone */
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && mode === 'upload' && inputRef.current?.click()}
          className={`w-full ${aspectRatio} rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-3 cursor-pointer mb-3
            ${dragging ? 'border-[#5dae3e] bg-[#f0f9eb]' : 'border-dashed border-gray-200 hover:border-[#5dae3e] hover:bg-[#f5faf2]'}
            ${uploading ? 'opacity-60 cursor-not-allowed' : ''}
          `}
        >
          {uploading ? (
            <><Loader2 size={24} className="text-[#5dae3e] animate-spin" /><p className="text-xs text-gray-500">Uploading…</p></>
          ) : (
            <>
              <div className="p-3 bg-[#f0f9eb] rounded-full">
                <ImageIcon size={22} className="text-[#5dae3e]" />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-gray-700">Drop image, paste, or click to browse</p>
                <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, WebP · uploads to Cloudinary</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      {/* Tab: Upload | URL */}
      <div className="flex rounded-lg border border-gray-200 overflow-hidden mb-2 w-fit text-xs">
        <button
          type="button"
          onClick={() => setMode('upload')}
          className={`px-3 py-1.5 font-medium transition-colors ${mode === 'upload' ? 'bg-[#5dae3e] text-white' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <Upload size={11} className="inline mr-1" /> Upload
        </button>
        <button
          type="button"
          onClick={() => setMode('url')}
          className={`px-3 py-1.5 font-medium transition-colors ${mode === 'url' ? 'bg-[#5dae3e] text-white' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <Link size={11} className="inline mr-1" /> Paste URL
        </button>
      </div>

      {mode === 'url' && (
        <div className="flex gap-2">
          <input
            className="cms-input flex-1 text-xs"
            placeholder="https://..."
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && applyUrl()}
          />
          <button type="button" onClick={applyUrl} className="btn-primary text-xs px-4 flex items-center gap-1">
            <CheckCircle size={13} /> Apply
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
      {value && <p className="text-xs text-gray-400 mt-1 truncate">Current: {value}</p>}
    </div>
  );
}
