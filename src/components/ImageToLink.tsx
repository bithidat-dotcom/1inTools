import React, { useState } from 'react';
import { Link, Upload, Copy, Check, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../store';

export default function ImageToLink() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const { incrementStat, addNotification } = useAppStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setLink(null);
    }
  };

  const uploadImage = async () => {
    if (!file) return;

    setUploading(true);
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
      
      <div className="w-full border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 mb-6 relative">
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
        />
        <Upload className="w-10 h-10 text-gray-400 mb-3" />
        <span className="text-[#272B25] font-medium bg-[#77F81E] px-6 py-2 rounded-lg pointer-events-none">
          {file ? file.name : 'Select Image File'}
        </span>
      </div>

      {file && !link && (
        <button 
          onClick={uploadImage}
          disabled={uploading}
          className="bg-[#272B25] text-white flex items-center gap-2 px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-70 w-full sm:w-auto justify-center"
        >
          {uploading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Uploading...</>
          ) : (
            'Generate Link'
          )}
        </button>
      )}

      {link && (
        <div className="w-full mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg flex flex-col items-center">
          <p className="text-sm font-semibold text-gray-700 mb-2">Your image is live at:</p>
          <div className="flex w-full items-center gap-2">
            <input 
              type="text" 
              readOnly 
              value={link} 
              className="flex-1 p-3 border border-gray-300 rounded-md bg-white text-sm focus:outline-none"
            />
            <button 
              onClick={copyToClipboard}
              className="bg-[#77F81E] text-[#272B25] p-3 rounded-md hover:bg-[#68e019] transition-colors flex items-center justify-center"
              title="Copy to clipboard"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
          <div className="mt-4 border border-gray-200 p-2 bg-white rounded-md max-w-xs">
            <img src={link} alt="Uploaded" className="max-w-full h-auto" />
          </div>
        </div>
      )}
    </div>
  );
}
