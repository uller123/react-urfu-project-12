import { Button, Group, Modal, Stack, Text, TextInput } from "@mantine/core";
import { hasLength, useForm } from "@mantine/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "./authStore.js";
import {
  cacheChannel,
  createChannel,
  deleteChannel,
  refreshChat,
  removeCachedChannel,
  renameChannel,
} from "./chatQueries.js";
import { useChatStore } from "./chatStore.js";

const validateLength = hasLength({ min: 3, max: 20 }, "От 3 до 20 символов");

const operations = {
  create: {
    title: "Добавить канал",
    run: (token, _id, name) => createChannel(token, name),
  },
  rename: {
    title: "Переименовать канал",
    run: renameChannel,
  },
  remove: {
    title: "Удалить канал",
    run: deleteChannel,
  },
};

const ChannelDialog = ({ dialog, channel, channels }) => {
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const selectChannel = useChatStore((state) => state.selectChannel);
  const closeDialog = useChatStore((state) => state.closeDialog);
  const queryClient = useQueryClient();
  const { type, channelId } = dialog;
  const { title, run } = operations[type];
  const isRemoving = type === "remove";

  const form = useForm({
    initialValues: { name: channel?.name ?? "" },
    validate: {
      name: (value) => {
        const lengthError = validateLength(value);
        if (lengthError) return lengthError;

        const name = value.trim().toLowerCase();
        const duplicate = channels.some((item) =>
          item.id !== channelId && item.name.toLowerCase() === name,
        );
        return duplicate ? "Канал с таким именем уже существует" : null;
      },
    },
  });

  const mutation = useMutation({
    mutationFn: (name) => run(token, channelId, name),
    networkMode: "always",
    retry: false,
    onSuccess: (result) => {
      if (useAuthStore.getState().token !== token) return;

      if (type === "create") {
        cacheChannel(queryClient, username, result);
        selectChannel(result.id);
      } else if (isRemoving) {
        removeCachedChannel(queryClient, username, result.id);
      } else {
        void refreshChat(queryClient, username);
      }
      closeDialog(dialog);
    },
  });

  const requestClose = () => {
    if (!mutation.isPending) closeDialog(dialog);
  };

  const submit = ({ name }) => {
    if (!mutation.isPending) mutation.mutate(name.trim());
  };

  const confirmRemoval = (event) => {
    event.preventDefault();
    if (!mutation.isPending) mutation.mutate();
  };

  return (
    <Modal
      opened
      onClose={requestClose}
      title={title}
      centered
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={!mutation.isPending}
      withCloseButton={!mutation.isPending}
      closeButtonProps={{ "aria-label": "Закрыть" }}
    >
      <Stack component="form" onSubmit={isRemoving ? confirmRemoval : form.onSubmit(submit)}>
        {isRemoving ? (
          <Text style={{ overflowWrap: "anywhere" }}>
            Удалить канал «{channel.name}» и все его сообщения?
          </Text>
        ) : (
          <TextInput
            label="Имя канала"
            name="name"
            autoComplete="off"
            data-autofocus
            readOnly={mutation.isPending}
            {...form.getInputProps("name")}
          />
        )}
        {mutation.isError && (
          <Text role="alert" c="red">Не удалось изменить канал. Попробуйте ещё раз.</Text>
        )}
        <Group justify="flex-end">
          <Button type="button" variant="default" disabled={mutation.isPending} onClick={requestClose}>
            Отменить
          </Button>
          <Button
            type="submit"
            color={isRemoving ? "red" : undefined}
            data-autofocus={isRemoving || undefined}
            loading={mutation.isPending}
          >
            {isRemoving ? "Удалить" : "Отправить"}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default ChannelDialog;
