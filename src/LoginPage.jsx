import { Anchor, Button, Container, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { Link } from "react-router";

import { useAuthSubmit } from "./authRequest.js";

const LoginPage = () => {
  const form = useForm({ initialValues: { username: "", password: "" } });
  const [submitError, setSubmitError] = useState(null);
  const login = useAuthSubmit("login", (error) => {
    setSubmitError(error.status === 401
      ? "Неверные имя пользователя или пароль"
      : "Не удалось войти. Попробуйте ещё раз.");
  });

  const handleLogin = (credentials) => {
    setSubmitError(null);
    return login(credentials);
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
          <Anchor component={Link} to="/signup">Регистрация</Anchor>
        </Stack>
      </Paper>
    </Container>
  );
};

export default LoginPage;
