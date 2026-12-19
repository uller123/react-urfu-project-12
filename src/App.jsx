import { Route, Routes } from "react-router";

import ChatPage from "./ChatPage.jsx";
import LoginPage from "./LoginPage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

const App = ({ socket }) => (
  <Routes>
    <Route path="/" element={<ChatPage socket={socket} />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default App;
