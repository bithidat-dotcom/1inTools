import React, { useState } from 'react';
import { Link2, Copy, Check, Loader2, ArrowRight } from 'lucide-react';
import { getDb } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useAppStore } from '../store';

export default function LinkGenerator() {
  const [url, setUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [shortLink, setShortLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  
  const { incrementStat, addNotification } = useAppStore();

  const generateShortCode = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    if (!agreedToPolicy) {
      addNotification('Please agree to our policies first.', 'error');
      return;
    }

    let finalUrl = url;
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }

    setIsGenerating(true);
    setShortLink(null);

    try {
      const code = generateShortCode();
      const firestore = getDb();
      const newDocRef = doc(firestore, 'shortlinks', code);
      
      await setDoc(newDocRef, {
        originalUrl: finalUrl,
        createdAt: new Date().toISOString()
      });

      const fullShortUrl = `${window.location.origin}/s/${code}`;
      setShortLink(fullShortUrl);
      
      incrementStat('linksGenerated');
      addNotification('Short link generated successfully!', 'success');
      setUrl('');
    } catch (err) {
      console.error(err);
      addNotification('Failed to generate short link. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (shortLink) {
      navigator.clipboard.writeText(shortLink);
      setCopied(true);
      addNotification('Short link copied to clipboard!', 'info');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <Link2 className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">Link Shortener</h2>
      <p className="text-gray-500 mb-8 text-center">Transform long, ugly URLs into clean, manageable short links.</p>

      <form onSubmit={handleGenerate} className="w-full space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input 
            type="text" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste your long URL here..."
            className="flex-1 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#77F81E] focus:border-transparent text-[#272B25] shadow-sm"
            required
          />
          <button 
            type="submit"
            disabled={isGenerating || !url}
            className="bg-[#272B25] text-white px-8 py-4 rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
            Shorten
          </button>
        </div>

        <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
          <input 
            type="checkbox" 
            id="short-policy" 
            checked={agreedToPolicy}
            onChange={(e) => setAgreedToPolicy(e.target.checked)}
            className="mt-1 w-4 h-4 text-[#77F81E] border-gray-300 rounded focus:ring-[#77F81E]"
          />
          <label htmlFor="short-policy" className="text-xs text-gray-500 leading-relaxed cursor-pointer select-none">
            I agree to use this shortener in accordance with the <span className="text-[#272B25] font-semibold underline">Terms of Service</span>. No spamming or illegal links.
          </label>
        </div>
      </form>

      {shortLink && (
        <div className="w-full mt-4 p-6 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center">
          <p className="text-sm font-semibold text-gray-700 mb-4">Your short link is ready!</p>
          <div className="flex w-full items-center gap-2 max-w-md">
            <input 
              type="text" 
              readOnly 
              value={shortLink} 
              className="flex-1 p-3 border border-gray-300 rounded-md bg-white text-[#272B25] font-medium focus:outline-none"
            />
            <button 
              onClick={copyToClipboard}
              className="bg-[#77F81E] text-[#272B25] p-3 rounded-md hover:bg-[#68e019] transition-colors flex items-center justify-center"
              title="Copy to clipboard"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
