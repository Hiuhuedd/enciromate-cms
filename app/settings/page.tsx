'use client';

import { useCms } from '@/lib/useCms';
import { useState, useEffect } from 'react';

export default function SettingsAdmin() {
  const { content, loading, saving, saveContent } = useCms();
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    showStats: true,
    showProjects: true,
  });

  useEffect(() => {
    if (content) {
      setFormData({
        email: content.contact.email,
        phone: content.contact.phone,
        showStats: content.visibility.showStats,
        showProjects: content.visibility.showProjects,
      });
    }
  }, [content]);

  if (loading) return <div>Loading CMS...</div>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;
    saveContent({
      ...content,
      contact: {
        ...content.contact,
        email: formData.email,
        phone: formData.phone,
      },
      visibility: {
        ...content.visibility,
        showStats: formData.showStats,
        showProjects: formData.showProjects,
      }
    });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Settings</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Contact Info */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Contact Information</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Public Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5dae3e]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Public Phone</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5dae3e]"
            />
          </div>
        </div>

        {/* Visibility Toggles */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Section Visibility</h2>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="showStats"
              checked={formData.showStats}
              onChange={(e) => setFormData({ ...formData, showStats: e.target.checked })}
              className="w-4 h-4 text-[#5dae3e] border-gray-300 rounded focus:ring-[#5dae3e]"
            />
            <label htmlFor="showStats" className="text-sm font-medium text-gray-700">Show Stats Section</label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="showProjects"
              checked={formData.showProjects}
              onChange={(e) => setFormData({ ...formData, showProjects: e.target.checked })}
              className="w-4 h-4 text-[#5dae3e] border-gray-300 rounded focus:ring-[#5dae3e]"
            />
            <label htmlFor="showProjects" className="text-sm font-medium text-gray-700">Show Projects Section</label>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={saving}
          className="px-6 py-2 bg-[#5dae3e] text-white font-medium rounded-lg hover:bg-[#4d9432] disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
