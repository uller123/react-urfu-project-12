import "@mantine/core/styles.css";

import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";

import App from "./App.jsx";

const init = async (socket) => {
  const queryClient = new QueryClient();

  return (
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App socket={socket} />
        </BrowserRouter>
      </QueryClientProvider>
    </MantineProvider>
  );
};

export default init;
