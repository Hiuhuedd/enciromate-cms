'use client';

import { useCms } from '@/lib/useCms';
import { useState } from 'react';
import { ServiceItem } from '@/lib/content';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { SaveBar } from '@/components/SaveBar';
import ImageUploader from '@/components/ImageUploader';

type ServiceSection = 'construction' | 'consultancy';

function ServiceEditor({ title, services, sectionImage, onUpdate, onImageUpdate }: {
  title: string;
  services: ServiceItem[];
  sectionImage?: string;
  onUpdate: (updated: ServiceItem[]) => void;
  onImageUpdate: (url: string) => void;
}) {
  const [expanded, setExpanded] = useState<number | null>(null);

  const update = (i: number, key: keyof ServiceItem, val: string) => {
    const next = [...services];
    next[i] = { ...next[i], [key]: val };
    onUpdate(next);
  };

  const add = () => { onUpdate([...services, { title: '', description: '', icon: '' }]); setExpanded(services.length); };
  const remove = (i: number) => { if (!confirm('Remove this service?')) return; onUpdate(services.filter((_, idx) => idx !== i)); };

  return (
    <div className="cms-card p-6">
      <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3 mb-5">{title}</h2>

      {/* Section image */}
      <div className="mb-6">
        <ImageUploader
          label="Division Banner Image"
          value={sectionImage ?? ''}
          onChange={onImageUpdate}
          aspectRatio="aspect-[16/5]"
        />
      </div>

      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-gray-700">Service Items</p>
        <button type="button" onClick={add} className="flex items-center gap-1 text-sm text-[#5dae3e] font-medium">
          <Plus size={14} /> Add Service
        </button>
      </div>

      <div className="space-y-2">
        {services.map((svc, i) => (
          <div key={i} className="border border-gray-100 rounded-md overflow-hidden">
            <button
              type="button"
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50"
              onClick={() => setExpanded(expanded === i ? null : i)}
            >
              <span className="font-medium text-sm text-gray-800">{svc.title || `Service ${i + 1}`}</span>
              <div className="flex items-center gap-2">
                <Trash2 size={13} className="text-red-400 hover:text-red-600" onClick={e => { e.stopPropagation(); remove(i); }} />
                {expanded === i ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
              </div>
            </button>
            {expanded === i && (
              <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
                <div><label className="cms-label">Title</label><input className="cms-input" value={svc.title} onChange={e => update(i, 'title', e.target.value)} /></div>
                <div><label className="cms-label">Description</label><textarea className="cms-input" rows={3} value={svc.description} onChange={e => update(i, 'description', e.target.value)} /></div>
                <div><label className="cms-label">Lucide Icon Name</label><input className="cms-input" value={svc.icon} onChange={e => update(i, 'icon', e.target.value)} placeholder="e.g. ShieldCheck" /></div>
              </div>
            )}
          </div>
        ))}
        {services.length === 0 && <p className="text-sm text-gray-400 py-4 text-center">No services yet.</p>}
      </div>
    </div>
  );
}

export default function ServicesAdmin() {
  const { content, loading, saving, saveContent, setContent, saveStatus, isOffline } = useCms();

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#5dae3e] border-t-transparent rounded-full animate-spin" /></div>;

  const handleSave = async (e: React.FormEvent) => { e.preventDefault(); await saveContent(content); };

  const updateServices = (section: ServiceSection, services: ServiceItem[]) =>
    setContent({ ...content, [section]: { ...content[section], services } });

  const updateImage = (section: ServiceSection, image: string) =>
    setContent({ ...content, [section]: { ...content[section], image } });

  return (
    <div>
      <SaveBar saveStatus={saveStatus} isOffline={isOffline} />
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Services</h1>
        <p className="text-gray-500 mt-1 text-sm">Manage Construction and Consultancy service listings and banner images.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <ServiceEditor
          title="Construction Division"
          services={content.construction.services}
          sectionImage={content.construction.image}
          onUpdate={s => updateServices('construction', s)}
          onImageUpdate={url => updateImage('construction', url)}
        />
        <ServiceEditor
          title="Consultancy Division"
          services={content.consultancy.services}
          sectionImage={content.consultancy.image}
          onUpdate={s => updateServices('consultancy', s)}
          onImageUpdate={url => updateImage('consultancy', url)}
        />
        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save All Services'}</button>
      </form>
    </div>
  );
}
