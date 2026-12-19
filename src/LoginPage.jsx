import { Button, Container, Paper, Stack, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";

const LoginPage = () => {
  const form = useForm({ initialValues: { username: "", password: "" } });

  return (
    <Container component="main" size={420} py="xl">
      <Title order={1} mb="lg">Вход в чат</Title>
      <Paper
        component="form"
        onSubmit={(event) => event.preventDefault()}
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
          <Button type="submit">Войти</Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default LoginPage;
