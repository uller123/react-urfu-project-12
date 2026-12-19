import "@mantine/core/styles.css";

import { MantineProvider } from "@mantine/core";
import { BrowserRouter } from "react-router";

import App from "./App.jsx";

const init = async (socket) => (
  <MantineProvider>
    <BrowserRouter>
      <App socket={socket} />
    </BrowserRouter>
  </MantineProvider>
);

export default init;
