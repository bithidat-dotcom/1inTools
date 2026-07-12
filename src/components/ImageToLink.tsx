import React, { useState, useRef } from 'react';
import { Link, Upload, Copy, Check, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../store';

export default function ImageToLink() {
  const [uploading, setUploading] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [isShortening, setIsShortening] = useState(false);
  const [copied, setCopied] = useState(false);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { incrementStat, addNotification } = useAppStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      if (!agreedToPolicy) {
        addNotification('Please agree to our policies before uploading.', 'error');
        return;
      }
      uploadImage(e.target.files[0]);
    }
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    setLink(null);
    setShortUrl(null);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await axios.post('/api/image-to-link', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setLink(response.data.url);
      incrementStat('linksGenerated');
      addNotification('Image successfully hosted!', 'success');
    } catch (err) {
      console.error(err);
      addNotification('Failed to upload image. Please try again.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleShorten = async () => {
    if (!link) return;
    setIsShortening(true);
    try {
      const response = await axios.post('/api/shorten', { originalUrl: link });
      setShortUrl(response.data.shortUrl);
      addNotification('Short link generated!', 'success');
    } catch (err) {
      addNotification('Failed to shorten link.', 'error');
    } finally {
      setIsShortening(false);
    }
  };

  const copyToClipboard = () => {
    if (link) {
      navigator.clipboard.writeText(link);
      setCopied(true);
      addNotification('Link copied to clipboard!', 'info');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <Link className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">Image to Link Host</h2>
      <p className="text-gray-500 mb-8 text-center">Upload your image and get a shareable URL instantly.</p>
      
      {!link && (
        <>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`w-full border-2 border-dashed border-gray-200 rounded-xl p-12 flex flex-col items-center justify-center bg-gray-50 mb-4 relative cursor-pointer hover:border-[#77F81E] transition-all ${uploading ? 'pointer-events-none opacity-50' : ''}`}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              accept="image/*" 
              onChange={handleFileChange} 
              className="hidden" 
            />
            {uploading ? (
              <Loader2 className="w-12 h-12 text-[#77F81E] animate-spin mb-4" />
            ) : (
              <Upload className="w-12 h-12 text-gray-400 mb-4" />
            )}
            <span className="text-[#272B25] font-medium px-6 py-2 rounded-lg">
              {uploading ? 'Uploading...' : 'Click to Select Image'}
            </span>
            <p className="text-xs text-gray-400 mt-2">PNG, JPG or WebP (max 10MB)</p>
          </div>

          <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 w-full">
            <input 
              type="checkbox" 
              id="img-policy" 
              checked={agreedToPolicy}
              onChange={(e) => setAgreedToPolicy(e.target.checked)}
              className="mt-1 w-4 h-4 text-[#77F81E] border-gray-300 rounded focus:ring-[#77F81E]"
            />
            <label htmlFor="img-policy" className="text-xs text-gray-500 leading-relaxed cursor-pointer select-none">
              I agree to the <span className="text-[#272B25] font-semibold underline">Service Policies</span>. I will not upload illegal or offensive content. All images are hosted for public sharing.
            </label>
          </div>
        </>
      )}

      {link && (
        <div className="w-full mt-4 p-6 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center animate-in fade-in slide-in-from-bottom-4">
          <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-4">
            <Check className="w-6 h-6 text-green-500" />
          </div>
          <p className="text-sm font-semibold text-gray-700 mb-4">Your direct link is ready!</p>
          
          <div className="flex w-full items-center gap-2 mb-4">
            <input 
              type="text" 
              readOnly 
              value={link} 
              className="flex-1 p-3 border border-gray-300 rounded-md bg-white text-sm font-medium focus:outline-none"
            />
            <button 
              onClick={copyToClipboard}
              className="bg-[#272B25] text-white p-3 rounded-md hover:bg-gray-800 transition-colors flex items-center justify-center"
              title="Copy to clipboard"
            >
              {copied ? <Check className="w-5 h-5 text-[#77F81E]" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full mb-6">
            {!shortUrl ? (
              <button 
                onClick={handleShorten}
                disabled={isShortening}
                className="flex-1 bg-[#77F81E] text-[#272B25] font-bold py-3 rounded-lg hover:bg-[#68e019] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isShortening ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link className="w-4 h-4" />}
                Shorten Share Link
              </button>
            ) : (
              <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 p-2 rounded-lg">
                <input 
                  type="text" 
                  readOnly 
                  value={shortUrl} 
                  className="flex-1 text-xs font-mono px-2 focus:outline-none"
                />
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(shortUrl);
                    addNotification('Short link copied!', 'success');
                  }}
                  className="p-2 hover:bg-gray-100 rounded"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-2 border border-gray-200 p-2 bg-white rounded-lg shadow-inner max-w-full overflow-hidden">
            <img src={link} alt="Uploaded" className="max-h-48 w-auto rounded" />
          </div>
          <button 
            onClick={() => {
              setLink(null);
              setShortUrl(null);
            }}
            className="mt-6 text-sm text-gray-500 hover:text-[#272B25] underline font-medium"
          >
            Upload another image
          </button>
        </div>
      )}
    </div>
  );
}
