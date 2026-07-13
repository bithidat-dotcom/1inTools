import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  stats: {
    totalActions: number;
    tasksCompleted: number;
    projectsActive: number;
    teamMembers: number;
    inventoryItems: number;
    imageConversions: number;
    linksGenerated: number;
    zipsCreated: number;
    audioExtractions: number;
    unitConversions: number;
    socialDownloads: number;
  };
  incrementStat: (key: keyof AppState['stats']) => void;
  
  // Business State
  projects: Array<{ id: string; name: string; status: 'active' | 'completed' | 'on-hold'; progress: number }>;
  team: Array<{ id: string; name: string; role: string; status: 'online' | 'offline' }>;
  
  addProject: (project: Omit<AppState['projects'][0], 'id'>) => void;
  addTeamMember: (member: Omit<AppState['team'][0], 'id'>) => void;
  setProjects: (projects: AppState['projects']) => void;
  setTeam: (team: AppState['team']) => void;
  
  isAdmin: boolean;
  setAdmin: (isAdmin: boolean) => void;
  
  notifications: Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>;
  addNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      stats: {
        totalActions: 0,
        tasksCompleted: 0,
        projectsActive: 0,
        teamMembers: 0,
        inventoryItems: 0,
        imageConversions: 0,
        linksGenerated: 0,
        zipsCreated: 0,
        audioExtractions: 0,
        unitConversions: 0,
        socialDownloads: 0,
      },
      projects: [],
      team: [],
      incrementStat: (key) => 
        set((state) => ({
          stats: {
            ...state.stats,
            [key]: (state.stats[key] || 0) + 1,
            totalActions: state.stats.totalActions + 1,
          }
        })),
      addProject: (project) => set((state) => ({
        projects: [...state.projects, { ...project, id: Math.random().toString(36).substring(7) }]
      })),
      addTeamMember: (member) => set((state) => ({
        team: [...state.team, { ...member, id: Math.random().toString(36).substring(7) }]
      })),
      setProjects: (projects) => set({ projects }),
      setTeam: (team) => set({ team }),
      
      isAdmin: false,
      setAdmin: (isAdmin) => set({ isAdmin }),
      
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
