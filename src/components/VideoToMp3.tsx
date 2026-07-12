import React, { useState } from 'react';
import { FileAudio, Upload, Download, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../store';

export default function VideoToMp3() {
  const [file, setFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  
  const { incrementStat, addNotification } = useAppStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const convertVideo = async () => {
    if (!file) return;

    setIsExtracting(true);

    const formData = new FormData();
    formData.append('video', file);

    try {
      const response = await axios.post('/api/video-to-mp3', formData, {
        responseType: 'blob', // Important for downloading files
      });

      // Create download link for the received MP3 blob
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${file.name.split('.')[0] || 'extracted'}.mp3`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      incrementStat('audioExtractions');
      addNotification('Audio extracted successfully!', 'success');
    } catch (err) {
      console.error(err);
      addNotification('Failed to extract audio from video. The file might be unsupported or too large.', 'error');
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <FileAudio className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">Video to MP3</h2>
      <p className="text-gray-500 mb-8 text-center">Extract high-quality audio from your video files instantly.</p>
      
      <div className="w-full border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 mb-6 relative">
        <input 
          type="file" 
          accept="video/*" 
          onChange={handleFileChange} 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
        />
        <Upload className="w-10 h-10 text-gray-400 mb-3" />
        <span className="text-[#272B25] font-medium bg-[#77F81E] px-6 py-2 rounded-lg pointer-events-none text-center max-w-[200px] sm:max-w-xs truncate">
          {file ? file.name : 'Select Video File'}
        </span>
      </div>

      {file && (
        <button 
          onClick={convertVideo}
          disabled={isExtracting}
          className="bg-[#272B25] text-white flex items-center gap-2 px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-70 w-full sm:w-auto justify-center"
        >
          {isExtracting ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Extracting Audio...</>
          ) : (
            <><Download className="w-5 h-5" /> Convert & Download MP3</>
          )}
        </button>
      )}
    </div>
  );
}
