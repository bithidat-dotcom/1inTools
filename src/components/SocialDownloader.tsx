import React, { useState } from 'react';
import { Download, Link as LinkIcon, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../store';

export default function SocialDownloader() {
  const [url, setUrl] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [result, setResult] = useState<{ url: string, status: string, text?: string } | null>(null);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  
  const { incrementStat, addNotification } = useAppStore();

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    if (!agreedToPolicy) {
      addNotification('Please agree to our policies first.', 'error');
      return;
    }

    setIsFetching(true);
    setResult(null);

    try {
      const response = await axios.post('/api/social-download', { url });
      setResult(response.data);
      
      if (response.data.status === 'stream' || response.data.status === 'redirect') {
        incrementStat('socialDownloads');
        addNotification('Video link fetched successfully!', 'success');
      } else if (response.data.status === 'error') {
        addNotification(response.data.text || 'Failed to parse video link.', 'error');
      }
    } catch (err: any) {
      console.error(err);
      addNotification(err.response?.data?.error || 'Failed to fetch video. Please check the URL.', 'error');
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <Download className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">Social Video Downloader</h2>
      <p className="text-gray-500 mb-8 text-center">Download videos from YouTube, TikTok, Instagram, and more in high quality.</p>

      <form onSubmit={handleDownload} className="w-full space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <LinkIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input 
              type="url" 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste video URL here..."
              className="w-full pl-11 pr-4 py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#77F81E] focus:border-transparent text-[#272B25] bg-white shadow-sm"
              required
            />
          </div>
          <button 
            type="submit"
            disabled={isFetching}
            className="bg-[#272B25] text-white px-8 py-4 rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm min-w-[160px]"
          >
            {isFetching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Get Video
          </button>
        </div>

        <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
          <input 
            type="checkbox" 
            id="policy" 
            checked={agreedToPolicy}
            onChange={(e) => setAgreedToPolicy(e.target.checked)}
            className="mt-1 w-4 h-4 text-[#77F81E] border-gray-300 rounded focus:ring-[#77F81E]"
          />
          <label htmlFor="policy" className="text-xs text-gray-500 leading-relaxed cursor-pointer select-none">
            By using this tool, I agree to the <span className="text-[#272B25] font-semibold underline">Service Policies</span>. I confirm that I am downloading content for personal use only and have the right to access this media.
          </label>
        </div>
      </form>

      {result && (result.status === 'stream' || result.status === 'redirect') && (
        <div className="mt-8 w-full bg-[#F8FAF8] p-8 rounded-2xl border-2 border-[#77F81E]/20 flex flex-col items-center animate-in zoom-in-95 duration-300">
          <div className="w-12 h-12 bg-[#77F81E] rounded-full flex items-center justify-center mb-4 shadow-lg shadow-[#77F81E]/20">
            <ShieldCheck className="w-6 h-6 text-[#272B25]" />
          </div>
          <p className="text-base font-bold text-[#272B25] mb-6 text-center">Video link processed successfully!</p>
          
          <a 
            href={result.url} 
            target="_blank" 
            rel="noreferrer"
            className="bg-[#77F81E] text-[#272B25] flex items-center gap-3 px-10 py-4 rounded-xl font-bold hover:bg-[#68e019] transition-all transform hover:scale-105 active:scale-95 w-full sm:w-auto justify-center shadow-lg shadow-[#77F81E]/20"
            onClick={() => addNotification('Download started', 'info')}
          >
            <Download className="w-6 h-6" /> Download Now
          </a>
          
          <div className="mt-6 flex items-start gap-2 max-w-sm">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-400 text-center">
              If the download doesn't start automatically, right-click the button and select <strong>"Save link as..."</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
