import { create } from 'zustand';

interface Session {
  id: string;
  date: string;
  steps: number;
  distance: number;
  duration: number;
  calories: number;
}

interface AppState {
  steps: number;
  dailyGoal: number;
  setSteps: (steps: number) => void;
  sessions: Session[];
  addSession: (session: Session) => void;
  deleteSession: (id: string) => void;
  profilePhoto: string | null;
  setProfilePhoto: (uri: string) => void;
}

export const useStore = create<AppState>((set) => ({
  steps: 0,
  dailyGoal: 10000,
  setSteps: (steps) => set({ steps }),

  sessions: [],
  addSession: (session) =>
    set((state) => ({ sessions: [session, ...state.sessions] })),
  deleteSession: (id) =>
    set((state) => ({
      sessions: state.sessions.filter((s) => s.id !== id),
    })),

  profilePhoto: null,
  setProfilePhoto: (uri) => set({ profilePhoto: uri }),
}));