import { Anchor, Button, Container, Group } from "@mantine/core";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";

import { useAuthStore } from "./authStore.js";
import { useChatStore } from "./chatStore.js";

const AppHeader = () => {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const logout = () => {
    useAuthStore.getState().clearSession();
    useChatStore.getState().resetChat();
    queryClient.clear();
    navigate("/login", { replace: true });
  };

  return (
    <Container component="header" size="xl" py="sm">
      <Group justify="space-between">
        <Anchor component={Link} to="/" size="lg" fw={700} underline="hover">
          Hexlet Chat
        </Anchor>
        {token && <Button variant="light" onClick={logout}>Выйти</Button>}
      </Group>
    </Container>
  );
};

export default AppHeader;
