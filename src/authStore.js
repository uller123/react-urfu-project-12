import { create } from "zustand";
import { persist } from "zustand/middleware";

const emptySession = { token: null, username: null };

export const useAuthStore = create(
  persist(
    (set) => ({
      ...emptySession,
      setSession: ({ token, username }) => set({ token, username }),
      clearSession: () => {
        set(emptySession);
        useAuthStore.persist?.clearStorage();
      },
    }),
    {
      name: "hexlet-chat-auth",
      partialize: ({ token, username }) => ({ token, username }),
    },
  ),
);
