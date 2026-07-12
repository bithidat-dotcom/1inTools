/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import ImageConverter from './components/ImageConverter';
import ImageToLink from './components/ImageToLink';
import LinkGenerator from './components/LinkGenerator';
import FileToZip from './components/FileToZip';
import VideoToMp3 from './components/VideoToMp3';
import UnitConverter from './components/UnitConverter';
import SocialDownloader from './components/SocialDownloader';
import Notifications from './components/Notifications';
import { ImageIcon, Link as LinkIcon, Link2, FileArchive, FileAudio, ArrowRightLeft, DownloadCloud, Menu, X, Home, Grid, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

type ToolId = 'home' | 'imageconv' | 'img2link' | 'linkgen' | 'file2zip' | 'vid2mp3' | 'unitconv' | 'socialdl';

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tools = [
    { id: 'imageconv', name: 'Image Converter', icon: ImageIcon },
    { id: 'img2link', name: 'Image to Link', icon: LinkIcon },
    { id: 'linkgen', name: 'Link Shortener', icon: Link2 },
    { id: 'file2zip', name: 'File to ZIP', icon: FileArchive },
    { id: 'vid2mp3', name: 'Video to MP3', icon: FileAudio },
    { id: 'unitconv', name: 'Unit Converter', icon: ArrowRightLeft },
    { id: 'socialdl', name: 'Social Downloader', icon: DownloadCloud },
  ] as const;

  const renderTool = () => {
    switch (activeTool) {
      case 'home': return <Dashboard />;
      case 'imageconv': return <ImageConverter />;
      case 'img2link': return <ImageToLink />;
      case 'linkgen': return <LinkGenerator />;
      case 'file2zip': return <FileToZip />;
      case 'vid2mp3': return <VideoToMp3 />;
      case 'unitconv': return <UnitConverter />;
      case 'socialdl': return <SocialDownloader />;
      default: return <Dashboard />;
    }
  };

  const Logo = () => (
    <div className="flex items-center gap-3">
      <img src="https://i.postimg.cc/JzRz9G2X/add-under-text-1in-Tool-2K-202607122302.jpg" alt="1InTools Logo" className="w-10 h-10 rounded-xl object-cover shadow-sm" />
      <h1 className="text-2xl font-bold text-[#272B25] tracking-tight">1InTools</h1>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAF8] bg-dot-pattern flex flex-col md:flex-row font-sans pb-20 md:pb-0">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white/80 backdrop-blur-md border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-20">
        <Logo />
        <button className="p-2 text-[#272B25] bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
          <Search className="w-5 h-5" />
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 hidden md:flex items-center mb-4">
          <Logo />
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-100px)]">
          <button
            onClick={() => { setActiveTool('home'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTool === 'home' ? 'bg-[#77F81E] text-[#272B25]' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Home className={`w-5 h-5 ${activeTool === 'home' ? 'text-[#272B25]' : 'text-gray-400'}`} />
            Dashboard
          </button>
          
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-6">All Tools</p>
          {tools.map(tool => {
            const Icon = tool.icon;
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => { setActiveTool(tool.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#77F81E] text-[#272B25]' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#272B25]' : 'text-gray-400'}`} />
                {tool.name}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* Top Bar for active tool context */}
          <div className="hidden md:flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
            <h2 className="text-xl font-medium text-[#272B25]">
              {activeTool === 'home' ? 'Dashboard' : tools.find(t => t.id === activeTool)?.name}
            </h2>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  placeholder="Search tools..." 
                  className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:border-[#77F81E] focus:ring-1 focus:ring-[#77F81E] transition-all w-64"
                />
              </div>
              <div className="bg-[#77F81E]/20 text-[#272B25] px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm">
                FREE
              </div>
            </div>
          </div>
          
          <div className="w-full relative min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTool}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderTool()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
      
      {/* Mobile Bottom Navigation (only visible on small screens) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-3 z-30 pb-safe">
        <button 
          onClick={() => setActiveTool('home')}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTool === 'home' ? 'text-[#77F81E]' : 'text-gray-400'}`}
        >
          <Home className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-semibold">Home</span>
        </button>
        <button 
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTool !== 'home' ? 'text-[#77F81E]' : 'text-gray-400'}`}
        >
          <Grid className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-semibold">Tools</span>
        </button>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      <Notifications />
    </div>
  );
}
