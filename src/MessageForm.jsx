import { Button, Group, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "./authStore.js";
import { cacheMessage, postMessage } from "./chatQueries.js";

const MessageForm = ({ channelId }) => {
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const queryClient = useQueryClient();
  const form = useForm({ initialValues: { body: "" } });

  const mutation = useMutation({
    mutationFn: (message) => postMessage(token, message),
    networkMode: "always",
    retry: false,
    onSuccess: (message) => {
      if (useAuthStore.getState().token === token) cacheMessage(queryClient, username, message);
    },
  });

  const send = ({ body }) => {
    const text = body.trim();
    if (!text || mutation.isPending) return;

    mutation.mutate(
      { body: text, channelId, username },
      { onSuccess: () => form.reset() },
    );
  };

  return (
    <Stack component="form" gap="xs" mt="auto" onSubmit={form.onSubmit(send)}>
      <Group align="end">
        <TextInput
          label="Новое сообщение"
          name="body"
          autoComplete="off"
          flex={1}
          readOnly={mutation.isPending}
          {...form.getInputProps("body")}
        />
        <Button
          type="submit"
          disabled={!form.values.body.trim()}
          loading={mutation.isPending}
        >
          Отправить
        </Button>
      </Group>
      {mutation.isError && (
        <Text c="red" role="alert">Не удалось отправить сообщение. Попробуйте ещё раз.</Text>
      )}
    </Stack>
  );
};

export default MessageForm;
