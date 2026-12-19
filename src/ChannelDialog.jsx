import { Button, Group, Modal, Stack, Text, TextInput } from "@mantine/core";
import { hasLength, useForm } from "@mantine/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { useAppStores, useAuthStore, useChatStore } from "./appStores.js";
import {
  cacheChannel,
  createChannel,
  deleteChannel,
  refreshChat,
  removeCachedChannel,
  renameChannel,
} from "./chatQueries.js";
import { showToast } from "./notifications.js";
import { filterProfanity } from "./profanityFilter.js";

const nameRange = { min: 3, max: 20 };

const operations = {
  create: {
    titleKey: "channels.add",
    successKey: "notifications.channelCreated",
    run: (token, _id, name) => createChannel(token, name),
  },
  rename: {
    titleKey: "channels.renameTitle",
    successKey: "notifications.channelRenamed",
    run: renameChannel,
  },
  remove: {
    titleKey: "channels.removeTitle",
    successKey: "notifications.channelRemoved",
    run: deleteChannel,
  },
};

const ChannelDialog = ({ dialog, channel, channels }) => {
  const { t } = useTranslation();
  const { authStore, notificationsStore } = useAppStores();
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const selectChannel = useChatStore((state) => state.selectChannel);
  const closeDialog = useChatStore((state) => state.closeDialog);
  const queryClient = useQueryClient();
  const { type, channelId } = dialog;
  const { titleKey, successKey, run } = operations[type];
  const isRemoving = type === "remove";
  const validateLength = hasLength(nameRange, t("validation.lengthRange", nameRange));

  const form = useForm({
    initialValues: { name: channel?.name ?? "" },
    validate: {
      name: (value) => {
        const lengthError = validateLength(value);
        if (lengthError) return lengthError;

        const name = filterProfanity(value.trim()).toLowerCase();
        const duplicate = channels.some((item) =>
          item.id !== channelId && item.name.toLowerCase() === name,
        );
        return duplicate ? t("channels.duplicate") : null;
      },
    },
  });

  const mutation = useMutation({
    mutationFn: (name) => run(token, channelId, name),
    networkMode: "always",
    retry: false,
    onSuccess: (result) => {
      if (authStore.getState().token !== token) return;

      if (type === "create") {
        cacheChannel(queryClient, username, result);
        selectChannel(result.id);
      } else if (isRemoving) {
        removeCachedChannel(queryClient, username, result.id);
      } else {
        void refreshChat(queryClient, username);
      }
      closeDialog(dialog);
      showToast(notificationsStore, t, successKey, { color: "teal" });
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
      title={t(titleKey)}
      centered
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={!mutation.isPending}
      withCloseButton={!mutation.isPending}
      closeButtonProps={{ "aria-label": t("actions.close") }}
    >
      <Stack component="form" onSubmit={isRemoving ? confirmRemoval : form.onSubmit(submit)}>
        {isRemoving ? (
          <Text style={{ overflowWrap: "anywhere" }}>
            {t("channels.removeConfirmation", { name: channel.name })}
          </Text>
        ) : (
          <TextInput
            label={t("channels.name")}
            name="name"
            autoComplete="off"
            data-autofocus
            readOnly={mutation.isPending}
            {...form.getInputProps("name")}
          />
        )}
        {mutation.isError && (
          <Text role="alert" c="red">{t("channels.changeFailed")}</Text>
        )}
        <Group justify="flex-end">
          <Button type="button" variant="default" disabled={mutation.isPending} onClick={requestClose}>
            {t("actions.cancel")}
          </Button>
          <Button
            type="submit"
            color={isRemoving ? "red" : undefined}
            data-autofocus={isRemoving || undefined}
            loading={mutation.isPending}
          >
            {t(isRemoving ? "actions.remove" : "actions.send")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default ChannelDialog;
