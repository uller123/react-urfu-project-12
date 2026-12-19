import { Navigate, Route, Routes } from "react-router";

import ChatPage from "./ChatPage.jsx";
import LoginPage from "./LoginPage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";
import { useAuthStore } from "./authStore.js";

const App = ({ socket }) => {
  const token = useAuthStore((state) => state.token);

  return (
    <Routes>
      <Route
        path="/"
        element={token ? <ChatPage socket={socket} /> : <Navigate to="/login" replace />}
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default App;
