import { createContext, useContext } from "react";
import { useStore } from "zustand";

export const AppStoresContext = createContext(null);

export const useAppStores = () => useContext(AppStoresContext);

export const useAuthStore = (selector) => useStore(useAppStores().authStore, selector);
export const useChatStore = (selector) => useStore(useAppStores().chatStore, selector);
