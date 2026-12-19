import { Anchor, Button, Container, Group } from "@mantine/core";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";

import { useAppStores, useAuthStore } from "./appStores.js";

const AppHeader = () => {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const { authStore, chatStore } = useAppStores();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const logout = () => {
    authStore.getState().clearSession();
    chatStore.getState().resetChat();
    queryClient.clear();
    navigate("/login", { replace: true });
  };

  return (
    <Container component="header" size="xl" py="sm">
      <Group justify="space-between">
        <Anchor component={Link} to="/" size="lg" fw={700} underline="hover">
          {t("app.brand")}
        </Anchor>
        {token && <Button variant="light" onClick={logout}>{t("app.logout")}</Button>}
      </Group>
    </Container>
  );
};

export default AppHeader;
