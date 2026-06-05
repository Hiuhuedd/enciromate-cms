'use client';

import { useCms } from '@/lib/useCms';
import { useState, useEffect } from 'react';
import { HeroContent } from '@/lib/content';
import { SaveBar } from '@/components/SaveBar';
import ImageUploader from '@/components/ImageUploader';
import { Plus, Trash2 } from 'lucide-react';

export default function HeroAdmin() {
  const { content, loading, saving, saveContent, saveStatus, isOffline } = useCms();
  const [formData, setFormData] = useState<Partial<HeroContent>>({
    headline: '', subheadline: '', tagline: '', ctaConstruction: '',
    ctaConsultancy: '', backgroundImage: '', badges: [],
  });

  useEffect(() => {
    if (content?.hero) setFormData({ ...content.hero });
  }, [content]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveContent({ ...content, hero: { ...content.hero, ...formData } });
  };

  const set = (key: keyof HeroContent) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFormData(prev => ({ ...prev, [key]: e.target.value }));

  const setBadge = (i: number, val: string) => {
    const badges = [...(formData.badges ?? [])];
    badges[i] = val;
    setFormData(prev => ({ ...prev, badges }));
  };
  const addBadge = () => setFormData(prev => ({ ...prev, badges: [...(prev.badges ?? []), ''] }));
  const removeBadge = (i: number) => setFormData(prev => ({
    ...prev, badges: (prev.badges ?? []).filter((_, idx) => idx !== i)
  }));

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#5dae3e] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <SaveBar saveStatus={saveStatus} isOffline={isOffline} />
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Hero Section</h1>
        <p className="text-gray-500 mt-1 text-sm">Edit the homepage banner — all changes sync live to the website.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        {/* Background Image */}
        <div className="cms-card p-6">
          <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3 mb-5">Background Image</h2>
          <ImageUploader
            label="Hero Background"
            value={formData.backgroundImage ?? ''}
            onChange={url => setFormData(prev => ({ ...prev, backgroundImage: url }))}
            aspectRatio="aspect-video"
          />
        </div>

        {/* Banner Text */}
        <div className="cms-card p-6 space-y-5">
          <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Banner Text</h2>
          <div>
            <label className="cms-label">Eyebrow / Tagline</label>
            <input className="cms-input" value={formData.tagline ?? ''} onChange={set('tagline')} />
          </div>
          <div>
            <label className="cms-label">Headline</label>
            <textarea className="cms-input" rows={3} value={formData.headline ?? ''} onChange={set('headline')} />
            <p className="text-xs text-gray-400 mt-1">Use \n to split onto a new line.</p>
          </div>
          <div>
            <label className="cms-label">Subheadline</label>
            <textarea className="cms-input" rows={4} value={formData.subheadline ?? ''} onChange={set('subheadline')} />
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="cms-card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">CTA Buttons</h2>
          <div>
            <label className="cms-label">Construction Button Label</label>
            <input className="cms-input" value={formData.ctaConstruction ?? ''} onChange={set('ctaConstruction')} />
          </div>
          <div>
            <label className="cms-label">Consultancy Button Label</label>
            <input className="cms-input" value={formData.ctaConsultancy ?? ''} onChange={set('ctaConsultancy')} />
          </div>
        </div>

        {/* Trust Badges */}
        <div className="cms-card p-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <h2 className="font-semibold text-gray-800">Trust Badges</h2>
            <button type="button" onClick={addBadge} className="flex items-center gap-1 text-xs text-[#5dae3e] font-medium">
              <Plus size={13} /> Add Badge
            </button>
          </div>
          <div className="space-y-2">
            {(formData.badges ?? []).map((badge, i) => (
              <div key={i} className="flex gap-2">
                <input className="cms-input flex-1" value={badge} onChange={e => setBadge(i, e.target.value)} placeholder="e.g. NCA Registered" />
                <button type="button" onClick={() => removeBadge(i)} className="p-2 text-red-400 hover:text-red-600"><Trash2 size={15} /></button>
              </div>
            ))}
            {!(formData.badges ?? []).length && <p className="text-xs text-gray-400">No badges. Click "Add Badge" to create one.</p>}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Save Hero Content'}
        </button>
      </form>
    </div>
  );
}
