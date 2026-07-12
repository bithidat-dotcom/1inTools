import React, { useState } from 'react';
import { Download, Link as LinkIcon, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../store';

export default function SocialDownloader() {
  const [url, setUrl] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [result, setResult] = useState<{ url: string, status: string, text?: string } | null>(null);
  
  const { incrementStat, addNotification } = useAppStore();

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setIsFetching(true);
    setResult(null);

    try {
      const response = await axios.post('/api/social-download', { url });
      setResult(response.data);
      
      if (response.data.status === 'stream' || response.data.status === 'redirect') {
        incrementStat('socialDownloads');
        addNotification('Download link ready!', 'success');
      } else if (response.data.status === 'error') {
        addNotification(response.data.text || 'Failed to parse video link.', 'error');
      }
    } catch (err: any) {
      console.error(err);
      addNotification(err.response?.data?.error || 'Failed to fetch video.', 'error');
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <Download className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">Social Downloader</h2>
      <p className="text-gray-500 mb-8 text-center">Download videos from your favorite social media platforms quickly and easily.</p>

      <form onSubmit={handleDownload} className="w-full flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <LinkIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input 
            type="url" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste video URL here..."
            className="w-full pl-11 pr-4 py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#77F81E] focus:border-transparent text-[#272B25]"
            required
          />
        </div>
        <button 
          type="submit"
          disabled={isFetching}
          className="bg-[#272B25] text-white px-8 py-4 rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {isFetching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
          Get Video
        </button>
      </form>

      {result && (result.status === 'stream' || result.status === 'redirect') && (
        <div className="mt-8 w-full bg-gray-50 p-6 rounded-xl border border-gray-200 flex flex-col items-center">
          <p className="text-sm font-semibold text-gray-700 mb-4 text-center">Your video is ready to download!</p>
          <a 
            href={result.url} 
            target="_blank" 
            rel="noreferrer"
            className="bg-[#77F81E] text-[#272B25] flex items-center gap-2 px-8 py-3 rounded-lg font-bold hover:bg-[#68e019] transition-colors w-full sm:w-auto justify-center"
            onClick={() => addNotification('Download started', 'info')}
          >
            <Download className="w-5 h-5" /> Download Now
          </a>
          <p className="text-xs text-gray-400 mt-4 text-center max-w-sm">
            If the download doesn't start automatically, right-click the button and select "Save Link As...".
          </p>
        </div>
      )}
    </div>
  );
}
