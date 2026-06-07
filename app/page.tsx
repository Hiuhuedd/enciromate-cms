'use client';

import { useCms } from '@/lib/useCms';
import Link from 'next/link';
import { Activity, Briefcase, Users, MessageSquare } from 'lucide-react';

export default function AdminDashboard() {
  const { content, loading } = useCms();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#5dae3e] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats = [
    {
      label: 'Active Projects',
      value: content.projects?.projects?.length ?? 0,
      icon: Briefcase,
    },
    {
      label: 'Services Offered',
      value: (content.construction?.services?.length ?? 0) + (content.consultancy?.services?.length ?? 0),
      icon: Activity,
    },
    {
      label: 'Team Members',
      value: content.team?.members?.length ?? 0,
      icon: Users,
    },
    {
      label: 'Client Testimonials',
      value: content.testimonials?.items?.length ?? 0,
      icon: MessageSquare,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Welcome to the Enviromate Content Management System.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-[#f5faf2] rounded-lg">
                  <Icon size={20} className="text-[#5dae3e]" />
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                  Live
                </span>
              </div>
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">{stat.label}</h3>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
        <p className="text-gray-500 text-sm mb-6">Manage your website content directly from these shortcuts.</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/hero"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors border border-gray-200 text-center"
          >
            Update Hero Text
          </Link>
          <Link
            href="/projects"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors border border-gray-200 text-center"
          >
            Add New Project
          </Link>
          <Link
            href="/media"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors border border-gray-200 text-center"
          >
            Upload Media
          </Link>
          <a
            href={`mailto:${content?.contact?.email || 'envirotechnologies@gmail.com'}`}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#5dae3e] hover:bg-[#4d9432] text-white rounded-lg font-medium transition-colors shadow-sm text-center"
          >
            Review Submissions
          </a>
        </div>
      </div>
    </div>
  );
}
