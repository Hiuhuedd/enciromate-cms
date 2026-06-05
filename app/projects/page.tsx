'use client';

import { useCms } from '@/lib/useCms';
import { useState } from 'react';
import { Project } from '@/lib/content';
import { Plus, Trash2, Pencil, X, Check } from 'lucide-react';
import { SaveBar } from '@/components/SaveBar';
import ImageUploader from '@/components/ImageUploader';

const CATEGORIES = ['building', 'civil', 'road', 'water', 'renovation'] as const;
const CATEGORY_COLORS: Record<string, string> = {
  building: 'bg-blue-100 text-blue-700', civil: 'bg-purple-100 text-purple-700',
  road: 'bg-orange-100 text-orange-700', water: 'bg-cyan-100 text-cyan-700', renovation: 'bg-yellow-100 text-yellow-700',
};

const emptyProject = (): Project => ({
  id: Date.now().toString(), title: '', category: 'building',
  location: '', year: new Date().getFullYear().toString(), description: '', client: '', image: '',
});

function ProjectModal({ project, onSave, onClose }: { project: Project; onSave: (p: Project) => void; onClose: () => void }) {
  const [form, setForm] = useState<Project>({ ...project });
  const set = (key: keyof Project) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="font-bold text-gray-900">{project.title ? 'Edit Project' : 'Add New Project'}</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-5">
          <ImageUploader
            label="Project Image"
            value={form.image ?? ''}
            onChange={url => setForm(prev => ({ ...prev, image: url }))}
            aspectRatio="aspect-video"
          />
          <div>
            <label className="cms-label">Title</label>
            <input className="cms-input" value={form.title} onChange={set('title')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cms-label">Category</label>
              <select className="cms-input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="cms-label">Year</label>
              <input className="cms-input" value={form.year} onChange={set('year')} />
            </div>
          </div>
          <div>
            <label className="cms-label">Location</label>
            <input className="cms-input" value={form.location} onChange={set('location')} />
          </div>
          <div>
            <label className="cms-label">Client</label>
            <input className="cms-input" value={form.client ?? ''} onChange={set('client')} />
          </div>
          <div>
            <label className="cms-label">Description</label>
            <textarea className="cms-input" rows={4} value={form.description} onChange={set('description')} />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={() => { onSave(form); onClose(); }} className="btn-primary flex items-center gap-2">
            <Check size={16} /> Save Project
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsAdmin() {
  const { content, loading, saving, saveContent, setContent, saveStatus, isOffline } = useCms();
  const [modal, setModal] = useState<Project | null>(null);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#5dae3e] border-t-transparent rounded-full animate-spin" /></div>;

  const projects = content.projects.projects;

  const upsert = (updated: Project) => {
    const list = projects.find(p => p.id === updated.id)
      ? projects.map(p => p.id === updated.id ? updated : p)
      : [...projects, updated];
    setContent({ ...content, projects: { ...content.projects, projects: list } });
  };

  const remove = (id: string) => {
    if (!confirm('Delete this project?')) return;
    setContent({ ...content, projects: { ...content.projects, projects: projects.filter(p => p.id !== id) } });
  };

  return (
    <div>
      {modal && <ProjectModal project={modal} onSave={upsert} onClose={() => setModal(null)} />}
      <SaveBar saveStatus={saveStatus} isOffline={isOffline} />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects Portfolio</h1>
          <p className="text-gray-500 mt-1 text-sm">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setModal(emptyProject())} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add Project</button>
          <button onClick={() => saveContent(content)} disabled={saving} className="btn-secondary">{saving ? 'Saving…' : 'Save Changes'}</button>
        </div>
      </div>

      <div className="cms-card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Project</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Category</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Year</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {projects.map(project => (
              <tr key={project.id} className="hover:bg-gray-50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    {project.image
                      ? <img src={project.image} alt="" className="w-12 h-9 rounded object-cover border border-gray-100 flex-shrink-0" />
                      : <div className="w-12 h-9 rounded bg-gray-100 flex-shrink-0" />}
                    <div>
                      <p className="text-sm font-medium text-gray-900">{project.title}</p>
                      {project.client && <p className="text-xs text-gray-400">{project.client}</p>}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 hidden md:table-cell">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[project.category]}`}>{project.category}</span>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600 hidden lg:table-cell">{project.year}</td>
                <td className="py-3 px-4 text-right space-x-1">
                  <button onClick={() => setModal(project)} className="btn-edit inline-flex items-center gap-1"><Pencil size={12} /> Edit</button>
                  <button onClick={() => remove(project.id)} className="btn-danger inline-flex items-center gap-1"><Trash2 size={12} /> Delete</button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr><td colSpan={4} className="py-12 text-center text-gray-400 text-sm">No projects yet. Click "Add Project".</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
