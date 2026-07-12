import React, { useState } from 'react';
import { FileArchive, Upload, Download, File as FileIcon, X } from 'lucide-react';
import JSZip from 'jszip';
import { useAppStore } from '../store';

export default function FileToZip() {
  const [files, setFiles] = useState<File[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  
  const { incrementStat, addNotification } = useAppStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
      setZipUrl(null);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setZipUrl(null);
  };

  const createZip = async () => {
    if (files.length === 0) return;
    
    setIsZipping(true);
    try {
      const zip = new JSZip();
      
      files.forEach(file => {
        zip.file(file.name, file);
      });
      
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      setZipUrl(url);
      incrementStat('zipsCreated');
      addNotification('ZIP archive created successfully!', 'success');
    } catch (error) {
      console.error('Failed to create ZIP', error);
      addNotification('Failed to create ZIP file.', 'error');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <FileArchive className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">File to ZIP</h2>
      <p className="text-gray-500 mb-8 text-center">Compress multiple files into a single convenient ZIP archive.</p>
      
      <div className="w-full border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 mb-6 relative">
        <input 
          type="file" 
          multiple
          onChange={handleFileChange} 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
        />
        <Upload className="w-10 h-10 text-gray-400 mb-3" />
        <span className="text-[#272B25] font-medium bg-[#77F81E] px-6 py-2 rounded-lg pointer-events-none">
          Add Files to ZIP
        </span>
      </div>

      {files.length > 0 && (
        <div className="w-full mb-6">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wider">Selected Files ({files.length})</h3>
          <ul className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100 max-h-48 overflow-y-auto">
            {files.map((file, idx) => (
              <li key={idx} className="flex items-center justify-between p-3">
                <div className="flex items-center gap-3 overflow-hidden">
                  <FileIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  <span className="text-sm text-gray-700 truncate">{file.name}</span>
                </div>
                <button 
                  onClick={() => removeFile(idx)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {files.length > 0 && !zipUrl && (
        <button 
          onClick={createZip}
          disabled={isZipping}
          className="bg-[#272B25] text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-70 w-full sm:w-auto justify-center"
        >
          {isZipping ? 'Compressing...' : 'Create ZIP File'}
        </button>
      )}

      {zipUrl && (
        <a 
          href={zipUrl} 
          download="archive.zip"
          className="bg-[#77F81E] text-[#272B25] flex items-center gap-2 px-8 py-3 rounded-lg font-bold hover:bg-[#68e019] transition-colors mt-4 w-full sm:w-auto justify-center"
          onClick={() => addNotification('Download started', 'info')}
        >
          <Download className="w-5 h-5" /> Download ZIP
        </a>
      )}
    </div>
  );
}
