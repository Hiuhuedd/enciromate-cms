'use client';

import { useCms } from '@/lib/useCms';
import { useState } from 'react';

export default function ProjectsAdmin() {
  const { content, loading, saving, saveContent } = useCms();

  if (loading) return <div>Loading Projects...</div>;

  const projects = content?.projects.projects || [];

  const handleDelete = (id: string) => {
    if (!content || !confirm('Delete this project?')) return;
    saveContent({
      ...content,
      projects: {
        ...content.projects,
        projects: projects.filter(p => p.id !== id)
      }
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Projects Portfolio</h1>
        <button 
          onClick={() => alert("Detailed form editor coming soon! You can build this in the next iteration.")}
          className="px-4 py-2 bg-[#5dae3e] hover:bg-[#4d9432] text-white font-medium rounded-lg transition-colors"
        >
          + Add Project
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Title</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Category</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Year</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {projects.map(project => (
              <tr key={project.id} className="hover:bg-gray-50">
                <td className="py-3 px-4 text-sm font-medium text-gray-900">{project.title}</td>
                <td className="py-3 px-4 text-sm text-gray-600 capitalize">{project.category}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{project.year}</td>
                <td className="py-3 px-4 text-sm text-right space-x-3">
                  <button className="text-[#5dae3e] hover:underline font-medium">Edit</button>
                  <button onClick={() => handleDelete(project.id)} className="text-red-500 hover:underline font-medium">Delete</button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-gray-500 text-sm">No projects found. Add one to get started.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
