import { createStore } from "zustand";

export const createChatStore = () => createStore((set) => ({
  activeChannelId: null,
  dialog: null,
  resetChat: () => set({ activeChannelId: null, dialog: null }),
  selectChannel: (activeChannelId) => set({ activeChannelId }),
  openDialog: (type, channelId = null) => set({ dialog: { type, channelId } }),
  closeDialog: (dialog) => set((state) => state.dialog === dialog ? { dialog: null } : state),
  syncChannels: (channels) => {
    const ids = new Set(channels.map(({ id }) => id));

    set((state) => {
      const activeChannelId = ids.has(state.activeChannelId) ? state.activeChannelId : null;
      const dialogChannelId = state.dialog?.channelId;
      const dialog = dialogChannelId != null && !ids.has(dialogChannelId) ? null : state.dialog;
      return activeChannelId === state.activeChannelId && dialog === state.dialog
        ? state
        : { activeChannelId, dialog };
    });
  },
}));
