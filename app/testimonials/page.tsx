'use client';

import { useCms } from '@/lib/useCms';
import { useState } from 'react';
import { Testimonial } from '@/lib/content';
import { Plus, Trash2, Pencil, X, Check, Quote } from 'lucide-react';
import { SaveBar } from '@/components/SaveBar';
import ImageUploader from '@/components/ImageUploader';

const emptyTestimonial = (): Testimonial => ({
  id: Date.now().toString(), name: '', title: '', company: '', quote: '', avatar: '',
});

function TestimonialModal({ item, onSave, onClose }: { item: Testimonial; onSave: (t: Testimonial) => void; onClose: () => void }) {
  const [form, setForm] = useState<Testimonial>({ ...item });
  const set = (key: keyof Testimonial) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="font-bold text-gray-900">{item.name ? 'Edit Review' : 'Add Testimonial'}</h2>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <ImageUploader
            label="Avatar Photo (optional)"
            value={form.avatar ?? ''}
            onChange={url => setForm(prev => ({ ...prev, avatar: url }))}
            aspectRatio="aspect-square"
          />
          <div>
            <label className="cms-label">Client Name</label>
            <input className="cms-input" value={form.name} onChange={set('name')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cms-label">Job Title</label>
              <input className="cms-input" value={form.title} onChange={set('title')} />
            </div>
            <div>
              <label className="cms-label">Company</label>
              <input className="cms-input" value={form.company} onChange={set('company')} />
            </div>
          </div>
          <div>
            <label className="cms-label">Quote</label>
            <textarea className="cms-input" rows={5} value={form.quote} onChange={set('quote')} />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={() => { onSave(form); onClose(); }} className="btn-primary flex items-center gap-2">
            <Check size={16} /> Save Review
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsAdmin() {
  const { content, loading, saving, saveContent, setContent, saveStatus, isOffline } = useCms();
  const [modal, setModal] = useState<Testimonial | null>(null);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#5dae3e] border-t-transparent rounded-full animate-spin" /></div>;

  const items = content.testimonials.items;

  const upsert = (updated: Testimonial) => {
    const list = items.find(t => t.id === updated.id)
      ? items.map(t => t.id === updated.id ? updated : t)
      : [...items, updated];
    setContent({ ...content, testimonials: { ...content.testimonials, items: list } });
  };

  const remove = (id: string) => {
    if (!confirm('Remove this testimonial?')) return;
    setContent({ ...content, testimonials: { ...content.testimonials, items: items.filter(t => t.id !== id) } });
  };

  return (
    <div>
      {modal && <TestimonialModal item={modal} onSave={upsert} onClose={() => setModal(null)} />}
      <SaveBar saveStatus={saveStatus} isOffline={isOffline} />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Testimonials</h1>
          <p className="text-gray-500 mt-1 text-sm">{items.length} review{items.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setModal(emptyTestimonial())} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add Review</button>
          <button onClick={() => saveContent(content)} disabled={saving} className="btn-secondary">{saving ? 'Saving…' : 'Save Changes'}</button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map(item => (
          <div key={item.id} className="cms-card p-5">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-[#f5faf2] rounded-md flex-shrink-0">
                <Quote size={18} className="text-[#5dae3e]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 italic leading-relaxed line-clamp-2">"{item.quote}"</p>
                <div className="mt-2 flex items-center gap-2">
                  {item.avatar && <img src={item.avatar} alt={item.name} className="w-6 h-6 rounded-full object-cover" />}
                  <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                  <span className="text-gray-300">·</span>
                  <p className="text-xs text-gray-500">{item.title}, {item.company}</p>
                </div>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => setModal(item)} className="btn-edit"><Pencil size={13} /></button>
                <button onClick={() => remove(item.id)} className="btn-danger"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="cms-card p-12 text-center text-gray-400 text-sm">No testimonials yet.</div>
        )}
      </div>
    </div>
  );
}
