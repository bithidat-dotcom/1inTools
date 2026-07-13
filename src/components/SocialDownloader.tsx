import React, { useState } from 'react';
import { Download, Link as LinkIcon, Loader2, ShieldCheck, AlertCircle, Copy } from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../store';

export default function SocialDownloader() {
  const [url, setUrl] = useState('');
  const [format, setFormat] = useState<'mp4' | 'mp3'>('mp4');
  const [isFetching, setIsFetching] = useState(false);
  const [result, setResult] = useState<{ url: string, status: string, text?: string, filename?: string } | null>(null);
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [isShortening, setIsShortening] = useState(false);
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
    setShortUrl(null);

    try {
      const response = await axios.post('/api/social-download', { url, format });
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

  const handleShorten = async () => {
    if (!result?.url) return;
    setIsShortening(true);
    try {
      const response = await axios.post('/api/shorten', { originalUrl: result.url });
      setShortUrl(response.data.shortUrl);
      addNotification('Short link generated!', 'success');
    } catch (err) {
      addNotification('Failed to generate short link.', 'error');
    } finally {
      setIsShortening(false);
    }
  };

  const getProxyUrl = () => {
    if (!result?.url) return '';
    return `/api/proxy-download?url=${encodeURIComponent(result.url)}&filename=${encodeURIComponent(result.filename || `download.${format}`)}`;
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
          <div className="flex gap-2">
            <select 
              value={format}
              onChange={(e) => setFormat(e.target.value as 'mp4' | 'mp3')}
              className="p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#77F81E] text-[#272B25] bg-white shadow-sm font-medium"
            >
              <option value="mp4">MP4</option>
              <option value="mp3">MP3</option>
            </select>
            <button 
              type="submit"
              disabled={isFetching}
              className="bg-[#272B25] text-white px-8 py-4 rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm min-w-[160px]"
            >
              {isFetching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
              Get Link
            </button>
          </div>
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
          <p className="text-base font-bold text-[#272B25] mb-6 text-center">Your link is ready!</p>
          
          {result.url && (result.url.includes('.mp4') || result.url.includes('.webm')) && format === 'mp4' && (
            <div className="w-full mb-6 rounded-lg overflow-hidden bg-black aspect-video flex items-center justify-center">
              <video 
                src={result.url} 
                controls 
                className="max-h-full max-w-full"
                poster="/img/mainForm/search-panel-img.png"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            <a 
              href={getProxyUrl()} 
              target="_blank" 
              rel="noreferrer"
              download={result.filename || `download.${format}`}
              className="bg-[#77F81E] text-[#272B25] flex items-center gap-3 px-8 py-4 rounded-xl font-bold hover:bg-[#68e019] transition-all transform hover:scale-105 active:scale-95 justify-center shadow-lg shadow-[#77F81E]/20"
              onClick={() => addNotification('Download starting...', 'info')}
            >
              <Download className="w-6 h-6" /> Download {format.toUpperCase()}
            </a>

            {!shortUrl ? (
              <button 
                onClick={handleShorten}
                disabled={isShortening}
                className="bg-[#272B25] text-white flex items-center gap-3 px-8 py-4 rounded-xl font-bold hover:bg-gray-800 transition-all transform hover:scale-105 active:scale-95 justify-center disabled:opacity-70"
              >
                {isShortening ? <Loader2 className="w-6 h-6 animate-spin" /> : <LinkIcon className="w-6 h-6" />}
                Get Short Link
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-white border border-gray-200 p-2 rounded-xl">
                <input 
                  type="text" 
                  readOnly 
                  value={shortUrl} 
                  className="bg-transparent text-sm font-mono px-3 py-2 focus:outline-none min-w-[200px]"
                />
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(shortUrl);
                    addNotification('Copied!', 'success');
                  }}
                  className="bg-gray-100 p-2 rounded-lg hover:bg-gray-200"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          
          <div className="mt-6 flex items-start gap-2 max-w-sm">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-400 text-center">
              Your link is valid for 24 hours. For direct downloads, please use the <strong>Download</strong> button.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
