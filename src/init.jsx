import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";

import { MantineProvider } from "@mantine/core";
import { createNotificationsStore, Notifications } from "@mantine/notifications";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { BrowserRouter } from "react-router";

import App from "./App.jsx";
import { AppStoresContext } from "./appStores.js";
import { createAuthStore } from "./authStore.js";
import { createChatStore } from "./chatStore.js";
import { initI18n } from "./i18n.js";
import { showToast } from "./notifications.js";

const init = async (socket) => {
  const i18n = await initI18n();
  const stores = {
    authStore: createAuthStore(),
    chatStore: createChatStore(),
    notificationsStore: createNotificationsStore(),
  };
  const queryCache = new QueryCache({
    onError: (_error, query) => {
      if (query.queryKey[0] === "chat" && navigator.onLine) {
        showToast(stores.notificationsStore, i18n.t, "notifications.loadFailed", {
          id: "chat-load-failed",
        });
      }
    },
  });
  const queryClient = new QueryClient({ queryCache });

  return (
    <AppStoresContext value={stores}>
      <I18nextProvider i18n={i18n}>
        <MantineProvider>
          <Notifications store={stores.notificationsStore} position="top-right" limit={3} />
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <App socket={socket} />
            </BrowserRouter>
          </QueryClientProvider>
        </MantineProvider>
      </I18nextProvider>
    </AppStoresContext>
  );
};

export default init;
