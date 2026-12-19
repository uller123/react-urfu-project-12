import { useTranslation } from "react-i18next";
import { Navigate, Route, Routes } from "react-router";

import AppHeader from "./AppHeader.jsx";
import { useAuthStore } from "./authStore.js";
import ChatPage from "./ChatPage.jsx";
import LoginPage from "./LoginPage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";
import { useNetworkToast } from "./notifications.js";
import SignupPage from "./SignupPage.jsx";

const App = ({ socket }) => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  useNetworkToast(socket, Boolean(token));

  return (
    <>
      <title>{t("app.title")}</title>
      <AppHeader />
      <Routes>
        <Route
          path="/"
          element={token ? <ChatPage socket={socket} /> : <Navigate to="/login" replace />}
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
};

export default App;
