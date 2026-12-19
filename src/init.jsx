import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";

import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { BrowserRouter } from "react-router";

import App from "./App.jsx";
import { initI18n } from "./i18n.js";
import { showToast } from "./notifications.js";

const init = async (socket) => {
  const i18n = await initI18n();
  const queryCache = new QueryCache({
    onError: (_error, query) => {
      if (query.queryKey[0] === "chat" && navigator.onLine) {
        showToast(i18n.t, "notifications.loadFailed", { id: "chat-load-failed" });
      }
    },
  });
  const queryClient = new QueryClient({ queryCache });

  return (
    <I18nextProvider i18n={i18n}>
      <MantineProvider>
        <Notifications position="top-right" limit={3} />
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <App socket={socket} />
          </BrowserRouter>
        </QueryClientProvider>
      </MantineProvider>
    </I18nextProvider>
  );
};

export default init;
