import React, { useState, useRef } from 'react';
import { Upload, Download, Image as ImageIcon, FileType2 } from 'lucide-react';
import { useAppStore } from '../store';
import { jsPDF } from 'jspdf';

type TargetFormat = 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';

export default function ImageConverter() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/jpeg');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { incrementStat, addNotification } = useAppStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageSrc(event.target?.result as string);
        setResultUrl(null);
      };
      reader.readAsDataURL(file);
    } else {
      addNotification('Please select a valid image file.', 'error');
    }
  };

  const convertImage = () => {
    if (!imageSrc) return;

    if (targetFormat === 'application/pdf') {
      const img = new Image();
      img.onload = () => {
        try {
          const pdf = new jsPDF({
            orientation: img.width > img.height ? 'l' : 'p',
            unit: 'px',
            format: [img.width, img.height]
          });
          pdf.addImage(img, 'JPEG', 0, 0, img.width, img.height);
          const url = URL.createObjectURL(pdf.output('blob'));
          setResultUrl(url);
          incrementStat('imageConversions');
          addNotification('Successfully converted to PDF!', 'success');
        } catch (e) {
          addNotification('Failed to generate PDF.', 'error');
        }
      };
      img.src = imageSrc;
      return;
    }

    // Standard Image Conversion
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current!;
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (targetFormat === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL(targetFormat, 0.9);
        setResultUrl(dataUrl);
        incrementStat('imageConversions');
        addNotification(`Successfully converted to ${targetFormat.split('/')[1].toUpperCase()}!`, 'success');
      }
    };
    img.src = imageSrc;
  };

  const getExt = () => {
    if (targetFormat === 'application/pdf') return 'pdf';
    if (targetFormat === 'image/jpeg') return 'jpg';
    if (targetFormat === 'image/webp') return 'webp';
    return 'png';
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <ImageIcon className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">Universal Image Converter</h2>
      <p className="text-gray-500 mb-8 text-center">Convert images between JPG, PNG, WEBP, and PDF instantly.</p>
      
      <div className="w-full flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 relative">
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          />
          <Upload className="w-10 h-10 text-gray-400 mb-3" />
          <span className="text-[#272B25] font-medium bg-[#77F81E] px-6 py-2 rounded-lg pointer-events-none">
            {imageSrc ? 'Change Image' : 'Select Image'}
          </span>
        </div>

        <div className="flex flex-col justify-center bg-gray-50 p-4 rounded-xl border border-gray-200 min-w-[200px]">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Convert To</label>
          <div className="space-y-2">
            {[
              { val: 'image/jpeg', label: 'JPG Image' },
              { val: 'image/png', label: 'PNG Image' },
              { val: 'image/webp', label: 'WEBP Image' },
              { val: 'application/pdf', label: 'PDF Document' },
            ].map(fmt => (
              <label key={fmt.val} className="flex items-center gap-2 p-2 rounded-lg border border-gray-200 cursor-pointer hover:bg-white bg-transparent transition-colors">
                <input 
                  type="radio" 
                  name="format" 
                  checked={targetFormat === fmt.val}
                  onChange={() => { setTargetFormat(fmt.val as TargetFormat); setResultUrl(null); }}
                  className="text-[#77F81E] focus:ring-[#77F81E]"
                />
                <span className="text-sm font-medium text-[#272B25]">{fmt.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {imageSrc && (
        <div className="w-full flex flex-col items-center mt-4">
          <div className="relative mb-6 w-full max-w-sm rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex justify-center items-center p-2">
            <img src={imageSrc} alt="Preview" className="max-w-full h-auto max-h-64 object-contain rounded" />
          </div>
          
          {!resultUrl ? (
            <button 
              onClick={convertImage}
              className="bg-[#272B25] text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <FileType2 className="w-5 h-5" />
              Convert to {getExt().toUpperCase()}
            </button>
          ) : (
            <a 
              href={resultUrl} 
              download={`converted.${getExt()}`}
              className="bg-[#77F81E] text-[#272B25] flex items-center gap-2 px-8 py-3 rounded-lg font-bold hover:bg-[#68e019] transition-colors w-full sm:w-auto justify-center"
              onClick={() => addNotification('Download started', 'info')}
            >
              <Download className="w-5 h-5" /> Download {getExt().toUpperCase()}
            </a>
          )}
        </div>
      )}

      {/* Hidden canvas for conversion */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
