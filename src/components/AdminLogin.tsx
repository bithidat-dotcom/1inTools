import React, { useState } from 'react';
import { useAppStore } from '../store';
import { ShieldCheck, Lock, Hash, AlertCircle, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface AdminLoginProps {
  onBack: () => void;
  onSuccess: () => void;
}

export default function AdminLogin({ onBack, onSuccess }: AdminLoginProps) {
  const { setAdmin, addNotification } = useAppStore();
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate small delay for feel
    setTimeout(() => {
      if (password === 'Admin2026!' && pin === '4565') {
        setAdmin(true);
        addNotification('Admin access granted', 'success');
        onSuccess();
      } else {
        setError('Invalid credentials. Please check your Password and PIN.');
        addNotification('Admin login failed', 'error');
      }
      setLoading(false);
    }, 800);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-10 rounded-3xl shadow-2xl shadow-black/5 border border-gray-100 max-w-md w-full"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-[#272B25] mb-8 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Sign In
      </button>

      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 bg-[#77F81E]/10 rounded-2xl flex items-center justify-center">
          <ShieldCheck className="w-8 h-8 text-[#272B25]" />
        </div>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#272B25]">Manager Login</h2>
        <p className="text-gray-500 mt-2">Enter credentials to unlock admin features</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-black text-[#272B25] uppercase tracking-wider mb-2">Manager Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-[#77F81E] focus:bg-white outline-none transition-all"
              placeholder="Type password here"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-[#272B25] uppercase tracking-wider mb-2">Security PIN</label>
          <div className="relative">
            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-[#77F81E] focus:bg-white outline-none transition-all"
              placeholder="Type PIN here"
              required
            />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 rounded-xl flex items-start gap-3 border border-red-100">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <p className="text-xs text-red-600 leading-tight">{error}</p>
          </div>
        )}

        <button 
          type="submit"
          disabled={loading}
          className={`w-full py-4 bg-[#272B25] text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-3 shadow-lg ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800'}`}
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <ShieldCheck className="w-5 h-5 text-[#77F81E]" />
              Verify Admin Access
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}
