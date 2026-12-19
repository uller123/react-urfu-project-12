import { notifications } from "@mantine/notifications";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export const showToast = (t, key, { color = "red", ...options } = {}) =>
  notifications.show({
    ...options,
    color,
    message: t(key),
    role: color === "red" ? "alert" : "status",
    closeButtonProps: { "aria-label": t("actions.closeNotification") },
  });

const networkToastId = "network-unavailable";

export const useNetworkToast = (socket, isAuthenticated) => {
  const { t } = useTranslation();

  useEffect(() => {
    const hideToast = () => notifications.hide(networkToastId);
    const showNetworkToast = (key) => showToast(t, key, { id: networkToastId, autoClose: false });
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
  }, [socket, isAuthenticated, t]);
};
