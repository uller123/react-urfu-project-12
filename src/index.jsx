import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";

import init from "./init.jsx";
import { initMonitoring } from "./monitoring.js";

const start = async () => {
  const rootOptions = await initMonitoring().catch((error) => {
    console.error("Could not initialize error monitoring", error);
  });
  const root = createRoot(document.getElementById("chat"), rootOptions);
  const socket = io();

  root.render(await init(socket));
};

start();
