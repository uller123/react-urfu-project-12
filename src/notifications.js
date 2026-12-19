import { hideNotification, showNotification } from "@mantine/notifications";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { useAppStores } from "./appStores.js";

export const showToast = (store, t, key, { color = "red", ...options } = {}) => {
  const isError = color === "red";

  return showNotification({
    ...options,
    color,
    message: t(key),
    role: isError ? "alert" : "status",
    title: isError ? t("notifications.connectionError") : undefined,
    closeButtonProps: { "aria-label": t("actions.closeNotification") },
  }, store);
};

const networkToastId = "network-unavailable";

export const useNetworkToast = (socket, isAuthenticated) => {
  const { t } = useTranslation();
  const { notificationsStore } = useAppStores();

  useEffect(() => {
    const hideToast = () => hideNotification(networkToastId, notificationsStore);
    const showNetworkToast = (key) => showToast(notificationsStore, t, key, {
      id: networkToastId,
      autoClose: false,
    });
    const onOffline = () => {
      hideToast();
      showNetworkToast("notifications.offline");
    };
    const onSocketFailure = () => {
      if (navigator.onLine) showNetworkToast("notifications.connectionLost");
    };
    const onSocketConnect = () => {
      if (navigator.onLine) hideToast();
    };
    const onOnline = () => {
      hideToast();
      if (isAuthenticated && !socket.connected) onSocketFailure();
    };

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    if (!navigator.onLine) onOffline();

    if (isAuthenticated) {
      socket.on("disconnect", onSocketFailure);
      socket.on("connect_error", onSocketFailure);
      socket.on("connect", onSocketConnect);
    }

    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      if (isAuthenticated) {
        socket.off("disconnect", onSocketFailure);
        socket.off("connect_error", onSocketFailure);
        socket.off("connect", onSocketConnect);
      }
      hideToast();
    };
  }, [socket, isAuthenticated, notificationsStore, t]);
};
