'use client';

import { Activity, MousePointerClick, Users, Eye } from 'lucide-react';

export default function AdminDashboard() {
  const stats = [
    { label: 'Total Visits', value: '12,405', change: '+12%', icon: Users },
    { label: 'Form Submissions', value: '48', change: '+5%', icon: MousePointerClick },
    { label: 'Active Projects', value: '6', change: '0%', icon: Activity },
    { label: 'Page Views', value: '45,200', change: '+18%', icon: Eye },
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
          const isPositive = stat.change.startsWith('+');
          return (
            <div key={stat.label} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-[#f5faf2] rounded-lg">
                  <Icon size={20} className="text-[#5dae3e]" />
                </div>
                <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-gray-500'}`}>
                  {stat.change}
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

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
          <p className="text-gray-500 text-sm mb-6">Manage your website content directly from these shortcuts.</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors border border-gray-200">
              Update Hero Text
            </button>
            <button className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors border border-gray-200">
              Add New Project
            </button>
            <button className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors border border-gray-200">
              Upload Media
            </button>
            <button className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#5dae3e] hover:bg-[#4d9432] text-white rounded-lg font-medium transition-colors shadow-sm">
              Review Submissions
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">System Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Firebase Auth</span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Online
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Firestore DB</span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Synced
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Cloudinary API</span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Ready
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
