import React from 'react';
import { useAppStore } from '../store';
import { Activity, Image as ImageIcon, Link as LinkIcon, FileArchive, FileAudio, ArrowRightLeft, DownloadCloud } from 'lucide-react';

export default function Dashboard() {
  const stats = useAppStore((state) => state.stats);

  const statCards = [
    { label: 'Image Conversions', value: stats.imageConversions, icon: ImageIcon, color: 'text-blue-500', bg: 'bg-blue-100' },
    { label: 'Links Generated', value: stats.linksGenerated, icon: LinkIcon, color: 'text-purple-500', bg: 'bg-purple-100' },
    { label: 'ZIPs Created', value: stats.zipsCreated, icon: FileArchive, color: 'text-amber-500', bg: 'bg-amber-100' },
    { label: 'Audio Extractions', value: stats.audioExtractions, icon: FileAudio, color: 'text-red-500', bg: 'bg-red-100' },
    { label: 'Unit Conversions', value: stats.unitConversions, icon: ArrowRightLeft, color: 'text-emerald-500', bg: 'bg-emerald-100' },
    { label: 'Social Downloads', value: stats.socialDownloads, icon: DownloadCloud, color: 'text-indigo-500', bg: 'bg-indigo-100' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-[#272B25] mb-2">Welcome to 1InTools</h2>
          <p className="text-gray-500">Your all-in-one web utility workspace. Everything is processed fast and secure.</p>
        </div>
        <div className="bg-[#77F81E]/10 p-6 rounded-xl flex items-center gap-4 min-w-[200px] justify-center">
          <Activity className="w-10 h-10 text-[#77F81E]" />
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Actions</p>
            <p className="text-3xl font-bold text-[#272B25]">{stats.totalActions}</p>
          </div>
        </div>
      </div>

      <h3 className="text-lg font-bold text-[#272B25] pt-4 px-1">Your Activity Breakdown</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bg}`}>
                <Icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#272B25]">{stat.value}</p>
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
