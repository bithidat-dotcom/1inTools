/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FirebaseProvider, useFirebase } from './components/FirebaseProvider';
import FirestoreSync from './components/FirestoreSync';
import AdminLogin from './components/AdminLogin';
import BusinessDashboard from './components/BusinessDashboard';
import { useAppStore } from './store';
import TeamManager from './components/TeamManager';
import ProjectTracker from './components/ProjectTracker';
import TeamChat from './components/TeamChat';
import InventoryManager from './components/InventoryManager';
import ImageConverter from './components/ImageConverter';
import LinkGenerator from './components/LinkGenerator';
import Notifications from './components/Notifications';
import { LayoutDashboard, Users, Briefcase, Package, Settings, Search, Bell, Menu, X, ChevronRight, Box, LogOut, LogIn, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

type ModuleId = 'dashboard' | 'team' | 'projects' | 'inventory' | 'tools' | 'settings';

function AppContent() {
  const { user, loading, signIn, logout } = useFirebase();
  const { isAdmin, setAdmin } = useAppStore();
  const [loginMode, setLoginMode] = useState<'standard' | 'admin'>('standard');
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const modules = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'team', name: 'Team', icon: Users },
    { id: 'projects', name: 'Projects', icon: Briefcase },
    { id: 'inventory', name: 'Inventory', icon: Package },
    { id: 'chat', name: 'Team Chat', icon: Bell },
    { id: 'tools', name: 'Company Tools', icon: Box },
    { id: 'settings', name: 'Settings', icon: Settings },
  ] as const;

  const renderModule = () => {
    if (activeModule === 'tools' && activeTool) {
      switch (activeTool) {
        case 'imageconv': return (
          <div className="space-y-6">
            <button onClick={() => setActiveTool(null)} className="text-sm font-bold text-gray-500 hover:text-[#272B25] flex items-center gap-2">
              <ChevronRight className="w-4 h-4 rotate-180" /> Back to Tools
            </button>
            <ImageConverter />
          </div>
        );
        case 'linkgen': return (
          <div className="space-y-6">
            <button onClick={() => setActiveTool(null)} className="text-sm font-bold text-gray-500 hover:text-[#272B25] flex items-center gap-2">
              <ChevronRight className="w-4 h-4 rotate-180" /> Back to Tools
            </button>
            <LinkGenerator />
          </div>
        );
      }
    }

    switch (activeModule) {
      case 'dashboard': return <BusinessDashboard />;
      case 'team': return <TeamManager />;
      case 'projects': return <ProjectTracker />;
      case 'inventory': return <InventoryManager />;
      case 'chat': return <TeamChat />;
      case 'tools': return <ToolsGallery onSelect={(id) => setActiveTool(id)} />;
      case 'settings': return <div className="p-12 text-center text-gray-500 font-bold bg-white rounded-2xl border border-dashed border-gray-200">Company Settings Module Coming Soon</div>;
      default: return <BusinessDashboard />;
    }
  };

  const Logo = () => (
    <div className="flex items-center gap-3">
      <img src="https://lh3.googleusercontent.com/aida/AP1WRLvdecmRc2yRQTIlyqQ9_qUVYrWMFEtOqtbvMXhSDnMexR-5Mr_s-gNUP7_USm87mEG3bNjNC56Bn4cMcUA7ZPDIenRrB09csRH-11pvH-Vi5wd9lSV5NzSKAn_F2NdrxcTn7BcugFIm72f3-3jAkjxMAmXtmnpNxK7dXaijixxmuj51mz5xwenROjANoJ9Jnku-usVz5mqbSUlLj8P01l3IlZYlMdoyWj3ZBER7Ie2NK1-1nqI5AYB6U1nHC_Lz5Fn-Xjf1OHZCN6k=s1600" alt="Wavefi Logo" className="w-10 h-10 rounded-xl object-cover shadow-sm" />
      <h1 className="text-2xl font-black text-[#272B25] tracking-tighter">Wavefi</h1>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#77F81E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user && !isAdmin) {
    if (loginMode === 'admin') {
      return (
        <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center p-6">
          <AdminLogin onBack={() => setLoginMode('standard')} onSuccess={() => setActiveModule('dashboard')} />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-3xl shadow-2xl shadow-black/5 border border-gray-100 max-w-md w-full text-center"
        >
          <div className="flex justify-center mb-8">
            <Logo />
          </div>
          <h2 className="text-2xl font-bold text-[#272B25] mb-2">Welcome to Wavefi</h2>
          <p className="text-gray-500 mb-8">Sign in with your company account to manage projects, team, and inventory.</p>
          <div className="space-y-4">
            <button 
              onClick={() => setLoginMode('admin')}
              className="w-full py-4 bg-[#272B25] text-white rounded-2xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-3 shadow-lg"
            >
              <ShieldCheck className="w-5 h-5 text-[#77F81E]" />
              Manager Login
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAF8] flex flex-col md:flex-row font-sans">
      <FirestoreSync />
      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-[#fdfdfd]/80 backdrop-blur-xl border-r border-gray-100 text-[#272B25] transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-8 bg-white border-b border-gray-100">
          <Logo />
        </div>

        <nav className="px-4 py-6 space-y-2 flex-1 overflow-y-auto bg-white">
          {modules.map(module => {
            const Icon = module.icon;
            const isActive = activeModule === module.id;
            return (
              <button
                key={module.id}
                onClick={() => { 
                  setActiveModule(module.id); 
                  setActiveTool(null);
                  setMobileMenuOpen(false); 
                }}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-bold transition-all group ${
                  isActive 
                    ? 'bg-[#77F81E] text-[#272B25] shadow-lg shadow-[#77F81E]/10' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-[#272B25]' : 'text-gray-500 group-hover:text-[#77F81E]'}`} />
                  {module.name}
                </div>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-8 left-4 right-4 space-y-4">
          <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-xl shadow-black/10">
            <p className="text-[10px] font-black text-[#272B25] uppercase tracking-widest mb-1">Professional Plan</p>
            <p className="text-xs text-gray-500 mb-3 font-medium">Manage up to 50 members</p>
            <button className="w-full py-2.5 bg-[#77F81E] hover:bg-[#6be01b] text-[#272B25] rounded-xl text-xs font-black transition-all shadow-md shadow-[#77F81E]/20">
              Upgrade Now
            </button>
          </div>
          <button 
            onClick={() => {
              if (isAdmin) setAdmin(false);
              else logout();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all text-sm font-bold"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-gray-100 px-6 md:px-10 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 text-gray-500 hover:bg-gray-50 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="hidden md:block text-sm font-bold text-gray-400 uppercase tracking-widest">
              Organization / <span className="text-[#272B25]">{modules.find(m => m.id === activeModule)?.name}</span>
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 w-72">
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="bg-transparent text-sm w-full focus:outline-none"
              />
            </div>
            <button className="relative p-2.5 bg-gray-50 text-gray-500 rounded-xl hover:bg-gray-100 transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-6xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                {renderModule()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
      <Notifications />
    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <AppContent />
    </FirebaseProvider>
  );
}

function ToolsGallery({ onSelect }: { onSelect: (id: string) => void }) {
  const tools = [
    { id: 'imageconv', name: 'Image Optimizer', desc: 'Convert and compress company assets.', icon: LayoutDashboard },
    { id: 'linkgen', name: 'Smart Links', desc: 'Manage trackable business URLs.', icon: LinkGeneratorIcon },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#272B25]">Internal Tools</h1>
        <p className="text-gray-500 text-sm">Utility tools for everyday business operations.</p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map(tool => (
          <div key={tool.id} onClick={() => onSelect(tool.id)} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer border-b-4 border-b-transparent hover:border-b-[#77F81E]">
            <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#77F81E] transition-colors">
              <tool.icon className="w-6 h-6 text-gray-400 group-hover:text-[#272B25]" />
            </div>
            <h3 className="text-xl font-bold text-[#272B25] mb-2">{tool.name}</h3>
            <p className="text-gray-500 text-sm mb-6">{tool.desc}</p>
            <div className="flex items-center gap-2 text-sm font-bold text-[#272B25] group-hover:gap-4 transition-all">
              Launch Tool <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const LinkGeneratorIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

