import { create } from "zustand";

export const useChatStore = create((set) => ({
  activeChannelId: null,
  selectChannel: (activeChannelId) => set({ activeChannelId }),
}));
