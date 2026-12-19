import { Button, Container, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { hasLength, isNotEmpty, matchesField, useForm } from "@mantine/form";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuthSubmit } from "./authRequest.js";

const usernameRange = { min: 3, max: 20 };
const passwordRange = { min: 6 };

const SignupPage = () => {
  const { t } = useTranslation();
  const required = isNotEmpty(t("validation.required"));
  const usernameLength = hasLength(usernameRange, t("validation.lengthRange", usernameRange));
  const passwordLength = hasLength(passwordRange, t("validation.minLength", passwordRange));
  const confirmPassword = matchesField("password", t("auth.signup.passwordMismatch"));

  const form = useForm({
    initialValues: { username: "", password: "", confirmPassword: "" },
    validate: {
      username: (value) => required(value) || usernameLength(value),
      password: (value) => required(value) || passwordLength(Array.from(value)),
      confirmPassword: (value, values) => required(value) || confirmPassword(value, values),
    },
    transformValues: ({ username, password }) => ({ username: username.trim(), password }),
  });
  const [submitError, setSubmitError] = useState(null);
  const signup = useAuthSubmit("signup", (error) => {
    if (error.status === 409) {
      form.setFieldError("username", t("auth.signup.usernameTaken"));
    } else {
      setSubmitError("auth.signup.failed");
    }
  });

  const handleSignup = (credentials) => {
    setSubmitError(null);
    return signup(credentials);
  };

  return (
    <Container component="main" size={420} py="xl">
      <Title order={1} mb="lg">{t("auth.signup.title")}</Title>
      <Paper
        component="form"
        onSubmit={form.onSubmit(handleSignup)}
        noValidate
        withBorder
        p="lg"
        radius="md"
      >
        <Stack>
          <TextInput
            label={t("auth.signup.username")}
            name="username"
            autoComplete="username"
            required
            withAsterisk={false}
            readOnly={form.submitting}
            {...form.getInputProps("username")}
          />
          <TextInput
            label={t("auth.password")}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            withAsterisk={false}
            readOnly={form.submitting}
            {...form.getInputProps("password")}
          />
          <TextInput
            label={t("auth.signup.confirmPassword")}
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            withAsterisk={false}
            readOnly={form.submitting}
            {...form.getInputProps("confirmPassword")}
          />
          {submitError && <Text c="red" role="alert">{t(submitError)}</Text>}
          <Button type="submit" loading={form.submitting}>{t("auth.signup.submit")}</Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default SignupPage;
