import { createStore } from "zustand";
import { persist } from "zustand/middleware";

const emptySession = { token: null, username: null };

export const createAuthStore = () => {
  const store = createStore(
    persist(
      (set) => ({
        ...emptySession,
        setSession: ({ token, username }) => set({ token, username }),
        clearSession: () => {
          set(emptySession);
          store.persist?.clearStorage();
        },
      }),
      {
        name: "hexlet-chat-auth",
        partialize: ({ token, username }) => ({ token, username }),
      },
    ),
  );

  return store;
};
