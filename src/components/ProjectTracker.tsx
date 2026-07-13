import React, { useState } from 'react';
import { useAppStore } from '../store';
import { addProjectToFirestore } from '../lib/firestore';
import { Briefcase, Plus, Calendar, Clock, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { motion } from 'motion/react';

export default function ProjectTracker() {
  const { projects, addNotification } = useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    
    try {
      await addProjectToFirestore({
        name: newName,
        status: 'active',
        progress: 0
      });
      addNotification(`Created new project: ${newName}`, 'success');
    } catch (error) {
      addNotification('Failed to create project', 'error');
    }
    
    setShowAddModal(false);
    setNewName('');
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#272B25]">Project Tracking</h1>
          <p className="text-gray-500 text-sm">Monitor development and milestones across your company.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 bg-[#77F81E] text-[#272B25] px-6 py-3 rounded-xl font-bold hover:bg-[#68e019] transition-all shadow-lg shadow-[#77F81E]/20 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          New Project
        </button>
      </header>

      {/* Project Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">In Progress</p>
            <h3 className="text-xl font-bold text-[#272B25]">{projects.filter(p => p.status === 'active').length}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Completed</p>
            <h3 className="text-xl font-bold text-[#272B25]">{projects.filter(p => p.status === 'completed').length}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center">
            <Circle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">On Hold</p>
            <h3 className="text-xl font-bold text-[#272B25]">{projects.filter(p => p.status === 'on-hold').length}</h3>
          </div>
        </div>
      </div>

      {/* Project List */}
      <div className="grid grid-cols-1 gap-4">
        {projects.map((project, i) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-[#77F81E]/10 transition-colors">
                <Briefcase className="w-6 h-6 text-gray-400 group-hover:text-[#272B25]" />
              </div>
              <div>
                <h3 className="font-bold text-[#272B25] text-lg">{project.name}</h3>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    Due in 12 days
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    Updated 2h ago
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full md:w-64">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-500">{project.progress}% Complete</span>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                  project.status === 'active' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'
                }`}>
                  {project.status}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  className={`h-full ${project.status === 'active' ? 'bg-[#77F81E]' : 'bg-orange-400'}`}
                />
              </div>
            </div>

            <button className="p-2 bg-gray-50 rounded-lg hover:bg-[#272B25] hover:text-white transition-all">
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl p-8"
          >
            <h3 className="text-xl font-bold text-[#272B25] mb-6">Launch New Project</h3>
            <form onSubmit={handleAdd} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Project Name</label>
                <input 
                  type="text" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#77F81E] font-medium"
                  placeholder="e.g. Mobile App Development"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 border border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-[#272B25] text-white rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-lg"
                >
                  Create Project
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
