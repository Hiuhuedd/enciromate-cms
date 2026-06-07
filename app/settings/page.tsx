'use client';

import { useCms } from '@/lib/useCms';
import { useState, useEffect } from 'react';

export default function SettingsAdmin() {
  const { content, loading, saving, saveContent } = useCms();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    email: '',
    phone: '',
    whatsapp: '',
    facebook: '',
    instagram: '',
    tiktok: '',
    nairobi: { address: '', floor: '' },
    nanyuki: { address: '', floor: '' },
    narok: { address: '', floor: '' },
    showStats: true,
    showTeam: true,
    showTestimonials: true,
    showProjects: true,
    showConstruction: true,
    showConsultancy: true,
    showCertifications: true,
  });

  useEffect(() => {
    if (!content) return;
    const [nairobi, nanyuki, narok] = content.contact.offices;
    setForm({
      email: content.contact.email,
      phone: content.contact.phone,
      whatsapp: content.contact.whatsapp ?? '',
      facebook: content.contact.facebook ?? '',
      instagram: content.contact.instagram ?? '',
      tiktok: content.contact.tiktok ?? '',
      nairobi: { address: nairobi?.address ?? '', floor: nairobi?.floor ?? '' },
      nanyuki: { address: nanyuki?.address ?? '', floor: nanyuki?.floor ?? '' },
      narok: { address: narok?.address ?? '', floor: narok?.floor ?? '' },
      ...content.visibility,
    });
  }, [content]);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Loading…</div>;
  if (!content) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveContent({
      ...content,
      contact: {
        ...content.contact,
        email: form.email,
        phone: form.phone,
        whatsapp: form.whatsapp,
        facebook: form.facebook,
        instagram: form.instagram,
        tiktok: form.tiktok,
        offices: [
          { city: 'Nairobi (HQ)', ...form.nairobi },
          { city: 'Nanyuki', ...form.nanyuki },
          { city: 'Narok', ...form.narok },
        ],
      },
      visibility: {
        showStats: form.showStats,
        showTeam: form.showTeam,
        showTestimonials: form.showTestimonials,
        showProjects: form.showProjects,
        showConstruction: form.showConstruction,
        showConsultancy: form.showConsultancy,
        showCertifications: form.showCertifications,
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const Toggle = ({ id, label, field }: { id: string; label: string; field: keyof typeof form }) => (
    <label htmlFor={id} className="flex items-center justify-between py-3 border-b border-gray-50 cursor-pointer group">
      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{label}</span>
      <div className={`relative w-10 h-6 rounded-full transition-colors ${form[field] ? 'bg-[#5dae3e]' : 'bg-gray-200'}`}>
        <input type="checkbox" id={id} checked={!!form[field]} onChange={e => setForm(prev => ({ ...prev, [field]: e.target.checked }))} className="sr-only" />
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[field] ? 'translate-x-5' : 'translate-x-1'}`} />
      </div>
    </label>
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Platform Settings</h1>
        <p className="text-gray-500 mt-1 text-sm">Manage contact details, office locations, and site section visibility.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        {/* Contact Info */}
        <div className="cms-card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Contact Information</h2>
          <div>
            <label className="cms-label">Public Email</label>
            <input type="email" className="cms-input" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div>
            <label className="cms-label">Public Phone</label>
            <input className="cms-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
          </div>
          <div>
            <label className="cms-label">WhatsApp Number</label>
            <input className="cms-input" value={form.whatsapp} onChange={e => setForm(p => ({ ...p, whatsapp: e.target.value }))} placeholder="e.g. +254 720 312 257" />
          </div>
          <div>
            <label className="cms-label">Facebook URL</label>
            <input className="cms-input" value={form.facebook} onChange={e => setForm(p => ({ ...p, facebook: e.target.value }))} placeholder="e.g. https://facebook.com/..." />
          </div>
          <div>
            <label className="cms-label">Instagram URL</label>
            <input className="cms-input" value={form.instagram} onChange={e => setForm(p => ({ ...p, instagram: e.target.value }))} placeholder="e.g. https://instagram.com/..." />
          </div>
          <div>
            <label className="cms-label">TikTok URL</label>
            <input className="cms-input" value={form.tiktok} onChange={e => setForm(p => ({ ...p, tiktok: e.target.value }))} placeholder="e.g. https://tiktok.com/@..." />
          </div>
        </div>

        {/* Office Locations */}
        <div className="cms-card p-6 space-y-5">
          <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Office Locations</h2>
          {(['nairobi', 'nanyuki', 'narok'] as const).map(city => (
            <div key={city}>
              <p className="text-sm font-semibold text-gray-700 mb-2 capitalize">{city === 'nairobi' ? 'Nairobi (HQ)' : city.charAt(0).toUpperCase() + city.slice(1)}</p>
              <div className="grid grid-cols-2 gap-3">
                <input className="cms-input" value={form[city].address} onChange={e => setForm(p => ({ ...p, [city]: { ...p[city], address: e.target.value } }))} placeholder="Address / Building" />
                <input className="cms-input" value={form[city].floor} onChange={e => setForm(p => ({ ...p, [city]: { ...p[city], floor: e.target.value } }))} placeholder="Floor / Room" />
              </div>
            </div>
          ))}
        </div>

        {/* Visibility */}
        <div className="cms-card p-6">
          <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3 mb-2">Section Visibility</h2>
          <Toggle id="showStats" label="Stats Section" field="showStats" />
          <Toggle id="showTeam" label="Team Section" field="showTeam" />
          <Toggle id="showTestimonials" label="Testimonials Section" field="showTestimonials" />
          <Toggle id="showProjects" label="Projects Section" field="showProjects" />
          <Toggle id="showConstruction" label="Construction Division" field="showConstruction" />
          <Toggle id="showConsultancy" label="Consultancy Division" field="showConsultancy" />
          <Toggle id="showCertifications" label="Certifications Section" field="showCertifications" />
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
          {saved && <span className="text-sm text-green-600 font-medium">✓ Saved successfully</span>}
        </div>
      </form>
    </div>
  );
}
