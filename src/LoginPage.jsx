import { Button, Container, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuthStore } from "./authStore.js";

const LoginPage = () => {
  const form = useForm({ initialValues: { username: "", password: "" } });
  const [submitError, setSubmitError] = useState(null);
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();

  const handleLogin = async (credentials) => {
    setSubmitError(null);

    try {
      const response = await fetch("/api/v1/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (response.status === 401) {
        setSubmitError("Неверные имя пользователя или пароль");
        return;
      }

      if (!response.ok) {
        throw new Error("Login request failed");
      }

      const session = await response.json();
      if (typeof session.token !== "string" || !session.token) {
        throw new Error("Login response did not contain a token");
      }

      setSession(session);
      navigate("/", { replace: true });
    } catch {
      setSubmitError("Не удалось войти. Попробуйте ещё раз.");
    }
  };

  return (
    <Container component="main" size={420} py="xl">
      <Title order={1} mb="lg">Вход в чат</Title>
      <Paper
        component="form"
        onSubmit={form.onSubmit(handleLogin)}
        withBorder
        p="lg"
        radius="md"
      >
        <Stack>
          <TextInput
            label="Ваш ник"
            name="username"
            autoComplete="username"
            {...form.getInputProps("username")}
          />
          <TextInput
            label="Пароль"
            name="password"
            type="password"
            autoComplete="current-password"
            {...form.getInputProps("password")}
          />
          {submitError && <Text c="red" role="alert">{submitError}</Text>}
          <Button type="submit" loading={form.submitting}>Войти</Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default LoginPage;
