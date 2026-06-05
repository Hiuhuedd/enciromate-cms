'use client';

import { useCms } from '@/lib/useCms';
import { useState, useEffect } from 'react';

export default function HeroAdmin() {
  const { content, loading, saving, saveContent } = useCms();
  const [formData, setFormData] = useState({
    headline: '',
    subheadline: '',
    tagline: '',
  });

  useEffect(() => {
    if (content?.hero) {
      setFormData({
        headline: content.hero.headline,
        subheadline: content.hero.subheadline,
        tagline: content.hero.tagline,
      });
    }
  }, [content]);

  if (loading) return <div>Loading CMS...</div>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;
    saveContent({
      ...content,
      hero: {
        ...content.hero,
        ...formData
      }
    });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Hero Content Management</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tagline (Eyebrow)</label>
          <input
            type="text"
            value={formData.tagline}
            onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5dae3e]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Headline</label>
          <textarea
            value={formData.headline}
            onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5dae3e]"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subheadline</label>
          <textarea
            value={formData.subheadline}
            onChange={(e) => setFormData({ ...formData, subheadline: e.target.value })}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5dae3e]"
            rows={3}
          />
        </div>

        <button 
          type="submit" 
          disabled={saving}
          className="mt-4 px-6 py-2 bg-[#5dae3e] text-white font-medium rounded-lg hover:bg-[#4d9432] disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>

      </form>
    </div>
  );
}
