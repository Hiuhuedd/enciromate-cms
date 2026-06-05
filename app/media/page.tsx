'use client';

import { Upload, ImageIcon, Trash2, Link, CheckCircle, ChevronDown, Loader2 } from 'lucide-react';
import { useState, useRef } from 'react';
import { useCms } from '@/lib/useCms';
import { SaveBar } from '@/components/SaveBar';

type UploadedFile = { name: string; url: string; size: string; section?: string };

// Where on the website can an image be assigned
const SECTION_TARGETS = [
  { label: 'None (Unassigned)', value: '' },
  { label: 'Hero — Background Image', value: 'hero.backgroundImage' },
  { label: 'About — Feature Image', value: 'about.image' },
  { label: 'Construction — Section Image', value: 'construction.image' },
  { label: 'Consultancy — Section Image', value: 'consultancy.image' },
];

function setNestedValue(obj: any, path: string, value: string) {
  const parts = path.split('.');
  const clone = JSON.parse(JSON.stringify(obj));
  let current = clone;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]]) current[parts[i]] = {};
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
  return clone;
}

export default function MediaAdmin() {
  const { content, saveContent, saving, saveStatus, isOffline } = useCms();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    const results: UploadedFile[] = [];

    for (const file of Array.from(fileList)) {
      if (file.size > 10 * 1024 * 1024) {
        alert(`Failed to upload ${file.name}: File size too large. Maximum size is 10MB.`);
        continue;
      }
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'enviromate_unsigned'); // Create this in Cloudinary dashboard

      try {
        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          { method: 'POST', body: formData }
        );
        if (!res.ok) {
          const errorData = await res.json().catch(() => null);
          throw new Error(errorData?.error?.message || `Upload failed: ${res.statusText}`);
        }
        const data = await res.json();
        results.push({
          name: file.name,
          url: data.secure_url,
          size: (file.size / 1024).toFixed(0) + ' KB',
          section: '',
        });
      } catch (err: any) {
        alert(`Failed to upload ${file.name}: ${err.message}`);
      }
    }

    setFiles(prev => [...results, ...prev]);
    setUploading(false);
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  };

  const remove = (url: string) => setFiles(prev => prev.filter(f => f.url !== url));

  const assignToSection = async (file: UploadedFile, target: string) => {
    if (!content || !target) return;

    // Update local file state
    setFiles(prev => prev.map(f => f.url === file.url ? { ...f, section: target } : f));

    // Write the URL into the correct field in content and save to Firestore
    const updated = setNestedValue(content, target, file.url);
    const ok = await saveContent(updated);
    if (!ok) {
      // Rollback visual state on failure
      setFiles(prev => prev.map(f => f.url === file.url ? { ...f, section: '' } : f));
    }
  };

  return (
    <div>
      <SaveBar saveStatus={saveStatus} isOffline={isOffline} />

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Upload images to Cloudinary, then assign them directly to a section of the website. The URL is saved to Firestore immediately.
        </p>
      </div>

      {/* Cloudinary Upload Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files); }}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`rounded-xl p-12 text-center cursor-pointer transition-all mb-8 border-2
          ${dragging ? 'border-[#5dae3e] bg-[#f5faf2]' : 'border-dashed border-gray-200 hover:border-[#5dae3e] hover:bg-[#f5faf2]'}
          ${uploading ? 'opacity-60 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={e => upload(e.target.files)}
        />
        <div className="flex flex-col items-center gap-3">
          <div className={`p-4 rounded-full ${uploading ? 'bg-blue-50 text-blue-500' : dragging ? 'bg-[#5dae3e] text-white' : 'bg-[#f0f9eb] text-[#5dae3e]'}`}>
            {uploading ? <Loader2 size={28} className="animate-spin" /> : <Upload size={28} />}
          </div>
          <div>
            <p className="font-semibold text-gray-700 text-base">
              {uploading ? 'Uploading to Cloudinary…' : dragging ? 'Drop to upload' : 'Drag & drop images here'}
            </p>
            <p className="text-sm text-gray-400 mt-1">or click to browse — PNG, JPG, WebP accepted</p>
          </div>
        </div>
      </div>

      {/* Uploaded Files Grid */}
      {files.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800">Uploaded Files ({files.length})</h2>
            <p className="text-xs text-gray-400">Use the dropdown to assign an image to a website section</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {files.map(file => (
              <div key={file.url} className="cms-card overflow-hidden">
                {/* Image preview */}
                <div className="relative h-44 bg-gray-100 group">
                  <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => copyUrl(file.url)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-white text-xs font-medium text-gray-800 rounded-lg hover:bg-gray-50"
                    >
                      {copied === file.url ? <CheckCircle size={13} className="text-green-500" /> : <Link size={13} />}
                      {copied === file.url ? 'Copied!' : 'Copy URL'}
                    </button>
                    <button
                      onClick={() => remove(file.url)}
                      className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* File info + section assignment */}
                <div className="p-4">
                  <p className="text-xs font-semibold text-gray-800 truncate mb-0.5">{file.name}</p>
                  <p className="text-xs text-gray-400 mb-3">{file.size}</p>

                  {/* Section assignment dropdown */}
                  <div className="relative">
                    <label className="text-xs font-medium text-gray-500 block mb-1">Assign to section</label>
                    <div className="relative">
                      <select
                        value={file.section ?? ''}
                        onChange={e => assignToSection(file, e.target.value)}
                        disabled={saving}
                        className="w-full appearance-none px-3 py-2 pr-8 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5dae3e] cursor-pointer"
                      >
                        {SECTION_TARGETS.map(t => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                    {file.section && (
                      <p className="text-xs text-green-600 font-medium mt-1.5 flex items-center gap-1">
                        <CheckCircle size={11} /> Saved to Firestore
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {files.length === 0 && !uploading && (
        <div className="cms-card p-12 text-center">
          <ImageIcon size={36} className="text-gray-200 mx-auto mb-3" />
          <p className="font-medium text-gray-500">No images uploaded yet</p>
          <p className="text-xs text-gray-400 mt-1">Upload images above to use them across the site</p>
        </div>
      )}

      {/* Usage Guide */}
      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-5">
        <p className="text-sm font-semibold text-blue-800 mb-2">How Media Assignment Works</p>
        <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
          <li>Upload your image using the drop zone above — it goes directly to Cloudinary.</li>
          <li>Use the <strong>"Assign to section"</strong> dropdown to pick where it appears on the website.</li>
          <li>Selecting a section immediately saves that URL to Firestore. The live website will pick it up on its next data refresh.</li>
          <li>For Team Member or Project images, edit those directly from the Team or Projects pages.</li>
        </ol>
      </div>
    </div>
  );
}
