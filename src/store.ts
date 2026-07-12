import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  stats: {
    totalActions: number;
    imageConversions: number;
    linksGenerated: number;
    zipsCreated: number;
    audioExtractions: number;
    unitConversions: number;
    socialDownloads: number;
  };
  incrementStat: (key: keyof AppState['stats']) => void;
  
  notifications: Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>;
  addNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      stats: {
        totalActions: 0,
        imageConversions: 0,
        linksGenerated: 0,
        zipsCreated: 0,
        audioExtractions: 0,
        unitConversions: 0,
        socialDownloads: 0,
      },
      incrementStat: (key) => 
        set((state) => ({
          stats: {
            ...state.stats,
            [key]: (state.stats[key] || 0) + 1,
            totalActions: state.stats.totalActions + 1,
          }
        })),
      
      notifications: [],
      addNotification: (message, type = 'success') => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({
          notifications: [...state.notifications, { id, message, type }]
        }));
        setTimeout(() => {
          set((state) => ({
            notifications: state.notifications.filter(n => n.id !== id)
          }));
        }, 3000);
      },
      removeNotification: (id) => 
        set((state) => ({
          notifications: state.notifications.filter(n => n.id !== id)
        })),
    }),
    {
      name: '1intools-storage',
      partialize: (state) => ({ stats: state.stats }), // Only persist stats
    }
  )
);
