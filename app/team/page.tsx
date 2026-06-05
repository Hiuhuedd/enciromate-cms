'use client';

import { useCms } from '@/lib/useCms';
import { useState } from 'react';
import { TeamMember } from '@/lib/content';
import { Plus, Trash2, Pencil, X, Check, User } from 'lucide-react';
import { SaveBar } from '@/components/SaveBar';
import ImageUploader from '@/components/ImageUploader';

const emptyMember = (): TeamMember => ({
  id: Date.now().toString(), name: '', title: '', bio: '', photo: '',
});

function MemberModal({ member, onSave, onClose }: { member: TeamMember; onSave: (m: TeamMember) => void; onClose: () => void }) {
  const [form, setForm] = useState<TeamMember>({ ...member });
  const set = (key: keyof TeamMember) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="font-bold text-gray-900">{member.name ? 'Edit Member' : 'Add Team Member'}</h2>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <ImageUploader
            label="Profile Photo"
            value={form.photo ?? ''}
            onChange={url => setForm(prev => ({ ...prev, photo: url }))}
            aspectRatio="aspect-square"
          />
          <div>
            <label className="cms-label">Full Name</label>
            <input className="cms-input" value={form.name} onChange={set('name')} />
          </div>
          <div>
            <label className="cms-label">Job Title</label>
            <input className="cms-input" value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label className="cms-label">Bio</label>
            <textarea className="cms-input" rows={4} value={form.bio} onChange={set('bio')} />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={() => { onSave(form); onClose(); }} className="btn-primary flex items-center gap-2">
            <Check size={16} /> Save Member
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TeamAdmin() {
  const { content, loading, saving, saveContent, setContent, saveStatus, isOffline } = useCms();
  const [modal, setModal] = useState<TeamMember | null>(null);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#5dae3e] border-t-transparent rounded-full animate-spin" /></div>;

  const members = content.team.members;

  const upsert = (updated: TeamMember) => {
    const list = members.find(m => m.id === updated.id)
      ? members.map(m => m.id === updated.id ? updated : m)
      : [...members, updated];
    setContent({ ...content, team: { ...content.team, members: list } });
  };

  const remove = (id: string) => {
    if (!confirm('Remove this team member?')) return;
    setContent({ ...content, team: { ...content.team, members: members.filter(m => m.id !== id) } });
  };

  return (
    <div>
      {modal && <MemberModal member={modal} onSave={upsert} onClose={() => setModal(null)} />}
      <SaveBar saveStatus={saveStatus} isOffline={isOffline} />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
          <p className="text-gray-500 mt-1 text-sm">{members.length} member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setModal(emptyMember())} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add Member</button>
          <button onClick={() => saveContent(content)} disabled={saving} className="btn-secondary">{saving ? 'Saving…' : 'Save Changes'}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {members.map(member => (
          <div key={member.id} className="cms-card p-5 flex items-start gap-4">
            <div className="w-14 h-14 rounded-md overflow-hidden bg-[#f5faf2] flex items-center justify-center flex-shrink-0">
              {member.photo
                ? <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                : <User size={24} className="text-[#5dae3e]" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm">{member.name || '—'}</p>
              <p className="text-xs text-[#5dae3e] font-medium mt-0.5">{member.title}</p>
              <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{member.bio}</p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => setModal(member)} className="btn-edit"><Pencil size={13} /></button>
              <button onClick={() => remove(member.id)} className="btn-danger"><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
        {members.length === 0 && (
          <div className="col-span-2 cms-card p-12 text-center text-gray-400 text-sm">No team members yet.</div>
        )}
      </div>
    </div>
  );
}
