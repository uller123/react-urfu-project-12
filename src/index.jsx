import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";

import init from "./init.jsx";

const start = async () => {
  const root = createRoot(document.getElementById("chat"));
  const socket = io();

  root.render(await init(socket));
};

start();
