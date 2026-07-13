import React from 'react';
import { useAppStore } from '../store';
import { LayoutDashboard, Users, Briefcase, Package, TrendingUp, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function BusinessDashboard() {
  const { stats, projects, team, isAdmin } = useAppStore();

  const cards = [
    { label: 'Active Projects', value: stats.projectsActive, icon: Briefcase, color: 'bg-blue-50 text-blue-600' },
    { label: 'Team Members', value: stats.teamMembers, icon: Users, color: 'bg-green-50 text-green-600' },
    { label: 'Tasks Finished', value: stats.tasksCompleted, icon: CheckCircle2, color: 'bg-purple-50 text-purple-600' },
    { label: 'Inventory Items', value: stats.inventoryItems, icon: Package, color: 'bg-orange-50 text-orange-600' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-[#272B25]">Company Overview</h1>
        <p className="text-gray-500">Welcome back to Wavefi. Here is what's happening today.</p>
      </header>

      {/* Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${card.color}`}>
                <card.icon className="w-6 h-6" />
              </div>
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-sm font-medium text-gray-500">{card.label}</p>
            <h3 className="text-2xl font-bold text-[#272B25]">{card.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Projects */}
        <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#272B25] flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#77F81E]" />
              Active Projects
            </h2>
            <button className="text-sm text-gray-500 hover:text-[#272B25] font-medium">View All</button>
          </div>
          <div className="space-y-4">
            {projects.map((project) => (
              <div key={project.id} className="group p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-[#272B25]">{project.name}</span>
                  <span className="text-xs font-bold px-2 py-1 bg-white rounded-md text-gray-500 shadow-sm uppercase">
                    {project.status}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    className="bg-[#77F81E] h-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Team Activity */}
        <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#272B25] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#77F81E]" />
              Team Status
            </h2>
            <button className="text-sm text-gray-500 hover:text-[#272B25] font-medium">Manage</button>
          </div>
          <div className="divide-y divide-gray-100">
            {team.map((member) => (
              <div key={member.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-500">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[#272B25]">{member.name}</p>
                    <p className="text-xs text-gray-500">{member.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${member.status === 'online' ? 'bg-green-500' : 'bg-gray-300'}`} />
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{member.status}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Alerts */}
      <section className="bg-[#272B25] p-6 rounded-2xl text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="w-5 h-5 text-[#77F81E]" />
            <h2 className="text-lg font-bold">Important Notice</h2>
          </div>
          <p className="text-gray-400 text-sm mb-4">Stock level for 'Primary Widget' is below 10%. Please re-order soon.</p>
          <button className="bg-[#77F81E] text-[#272B25] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#68e019] transition-colors">
            Resolve Alert
          </button>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#77F81E]/10 rounded-full -mr-16 -mt-16 blur-3xl" />
      </section>
    </div>
  );
}
