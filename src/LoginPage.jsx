import { Anchor, Button, Container, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useAuthSubmit } from "./authRequest.js";

const LoginPage = () => {
  const { t } = useTranslation();
  const form = useForm({ initialValues: { username: "", password: "" } });
  const [submitError, setSubmitError] = useState(null);
  const login = useAuthSubmit("login", (error) => {
    setSubmitError(error.status === 401
      ? "auth.login.invalidCredentials"
      : "auth.login.failed");
  });

  const handleLogin = (credentials) => {
    setSubmitError(null);
    return login(credentials);
  };

  return (
    <Container component="main" size={420} py="xl">
      <Title order={1} mb="lg">{t("auth.login.title")}</Title>
      <Paper
        component="form"
        onSubmit={form.onSubmit(handleLogin)}
        withBorder
        p="lg"
        radius="md"
      >
        <Stack>
          <TextInput
            label={t("auth.login.username")}
            name="username"
            autoComplete="username"
            {...form.getInputProps("username")}
          />
          <TextInput
            label={t("auth.password")}
            name="password"
            type="password"
            autoComplete="current-password"
            {...form.getInputProps("password")}
          />
          {submitError && <Text c="red" role="alert">{t(submitError)}</Text>}
          <Button type="submit" loading={form.submitting}>{t("auth.login.submit")}</Button>
          <Anchor component={Link} to="/signup">{t("auth.signup.title")}</Anchor>
        </Stack>
      </Paper>
    </Container>
  );
};

export default LoginPage;
