import React from 'react';
import { useAppStore } from '../store';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Notifications() {
  const { notifications, removeNotification } = useAppStore();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      <AnimatePresence>
        {notifications.map((note) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            className={`flex items-start gap-3 p-4 rounded-lg shadow-lg border bg-white ${
              note.type === 'success' ? 'border-[#77F81E]' : 
              note.type === 'error' ? 'border-red-500' : 'border-blue-500'
            }`}
          >
            {note.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#77F81E] flex-shrink-0 mt-0.5" />}
            {note.type === 'error' && <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
            {note.type === 'info' && <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />}
            
            <p className="text-sm font-medium text-[#272B25] flex-1">{note.message}</p>
            
            <button onClick={() => removeNotification(note.id)} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
