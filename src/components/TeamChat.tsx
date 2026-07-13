import React, { useState, useEffect, useRef } from 'react';
import { useFirebase } from './FirebaseProvider';
import { sendMessageToFirestore, subscribeToMessages } from '../lib/firestore';
import { useAppStore } from '../store';
import { Send, User, Clock, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  text: string;
  senderName: string;
  senderId: string;
  timestamp: Date;
}

export default function TeamChat() {
  const { user } = useFirebase();
  const { isAdmin, addNotification } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeToMessages((msgs) => {
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    setLoading(true);
    try {
      await sendMessageToFirestore(newMessage.trim());
      setNewMessage('');
    } catch (error) {
      addNotification('Failed to send message', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <header className="p-6 border-b border-gray-100 flex items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10">
        <div>
          <h2 className="text-xl font-bold text-[#272B25]">Team Discussion</h2>
          <p className="text-xs text-gray-500 font-medium">Any team member can participate in this talk.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-black text-green-600 uppercase tracking-wider">Live Talk</span>
        </div>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isMe = msg.senderId === user?.uid;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                      {msg.senderName} {msg.senderId === 'admin' ? '(System)' : ''}
                    </span>
                    <span className="text-[10px] text-gray-300 font-medium flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    isMe 
                      ? 'bg-[#272B25] text-white rounded-tr-none' 
                      : 'bg-gray-100 text-[#272B25] rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSend} className="p-6 border-t border-gray-100 bg-white">
        <div className="relative flex items-center gap-3">
          <div className="flex-1 relative">
            <input 
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message here..."
              className="w-full pl-6 pr-12 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-[#77F81E] focus:bg-white outline-none transition-all"
              disabled={loading}
            />
            {isAdmin && (
              <ShieldCheck className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#77F81E]" />
            )}
          </div>
          <button 
            type="submit"
            disabled={loading || !newMessage.trim()}
            className={`p-4 rounded-2xl bg-[#77F81E] text-[#272B25] shadow-lg shadow-[#77F81E]/20 transition-all ${
              loading || !newMessage.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#68e019] active:scale-95'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
