import { Button, Container, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { hasLength, isNotEmpty, matchesField, useForm } from "@mantine/form";
import { useState } from "react";

import { useAuthSubmit } from "./authRequest.js";

const required = isNotEmpty("Обязательное поле");
const usernameLength = hasLength({ min: 3, max: 20 }, "От 3 до 20 символов");
const passwordLength = hasLength({ min: 6 }, "Не менее 6 символов");
const confirmPassword = matchesField("password", "Пароли не совпадают");

const SignupPage = () => {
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
      form.setFieldError("username", "Такой пользователь уже существует");
    } else {
      setSubmitError("Не удалось зарегистрироваться. Попробуйте ещё раз.");
    }
  });

  const handleSignup = (credentials) => {
    setSubmitError(null);
    return signup(credentials);
  };

  return (
    <Container component="main" size={420} py="xl">
      <Title order={1} mb="lg">Регистрация</Title>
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
            label="Имя пользователя"
            name="username"
            autoComplete="username"
            required
            readOnly={form.submitting}
            {...form.getInputProps("username")}
          />
          <TextInput
            label="Пароль"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            readOnly={form.submitting}
            {...form.getInputProps("password")}
          />
          <TextInput
            label="Подтвердите пароль"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            readOnly={form.submitting}
            {...form.getInputProps("confirmPassword")}
          />
          {submitError && <Text c="red" role="alert">{submitError}</Text>}
          <Button type="submit" loading={form.submitting}>Зарегистрироваться</Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default SignupPage;
