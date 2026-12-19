import {
  Button,
  Container,
  Grid,
  Group,
  List,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

import { useAuthStore } from "./authStore.js";
import ChannelDialog from "./ChannelDialog.jsx";
import ChannelList from "./ChannelList.jsx";
import {
  cacheChannel,
  cacheMessage,
  chatCollectionQuery,
  refreshChat,
  removeCachedChannel,
} from "./chatQueries.js";
import { useChatStore } from "./chatStore.js";
import MessageForm from "./MessageForm.jsx";

const ChannelChat = ({ channel, messages }) => {
  const { t } = useTranslation();

  return (
    <Paper component="section" aria-label={t("chat.region")} withBorder p="md" radius="md">
      <Stack mih={360}>
        <Title order={2} size="h3" style={{ overflowWrap: "anywhere" }}>{t("channels.nameFormat", { name: channel.name })}</Title>

        <ScrollArea.Autosize mah={440} scrollbars="y" offsetScrollbars="present">
          {messages.length > 0 ? (
            <List
              listStyleType="none"
              spacing="sm"
              style={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}
            >
              {messages.map(({ id, username, body }) => (
                <List.Item key={id}>
                  <Text span fw={600}>{username}</Text>{" "}
                  <Text span>{body}</Text>
                </List.Item>
              ))}
            </List>
          ) : (
            <Text c="dimmed">{t("chat.emptyMessages")}</Text>
          )}
        </ScrollArea.Autosize>

        <MessageForm key={channel.id} channelId={channel.id} />
      </Stack>
    </Paper>
  );
};

const ChatPage = ({ socket }) => {
  const { t } = useTranslation();
  const subscribe = useCallback(
    (onConnectionChange) => {
      socket.on("connect", onConnectionChange);
      socket.on("disconnect", onConnectionChange);

      return () => {
        socket.off("connect", onConnectionChange);
        socket.off("disconnect", onConnectionChange);
      };
    },
    [socket],
  );

  const isConnected = useSyncExternalStore(
    subscribe,
    () => socket.connected,
    () => false,
  );
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const activeChannelId = useChatStore((state) => state.activeChannelId);
  const dialog = useChatStore((state) => state.dialog);
  const syncChannels = useChatStore((state) => state.syncChannels);
  const channelsQuery = useQuery(chatCollectionQuery("channels", { username, token }));
  const messagesQuery = useQuery(chatCollectionQuery("messages", { username, token }));
  const queryClient = useQueryClient();
  const { data: channels } = channelsQuery;
  const { data: messages } = messagesQuery;

  useEffect(() => {
    const onMessage = (message) => cacheMessage(queryClient, username, message);
    const onChannelChanged = (channel) => cacheChannel(queryClient, username, channel);
    const onChannelRemoved = ({ id }) => removeCachedChannel(queryClient, username, id);
    const onConnect = () => refreshChat(queryClient, username);

    socket.on("newMessage", onMessage);
    socket.on("newChannel", onChannelChanged);
    socket.on("renameChannel", onChannelChanged);
    socket.on("removeChannel", onChannelRemoved);
    socket.on("connect", onConnect);

    return () => {
      socket.off("newMessage", onMessage);
      socket.off("newChannel", onChannelChanged);
      socket.off("renameChannel", onChannelChanged);
      socket.off("removeChannel", onChannelRemoved);
      socket.off("connect", onConnect);
    };
  }, [socket, username, queryClient]);

  useEffect(() => {
    if (channels) syncChannels(channels);
  }, [channels, syncChannels]);

  const activeChannel = channels?.find(({ id }) => id === activeChannelId)
    ?? channels?.find(({ name }) => name === "general")
    ?? channels?.[0];
  const dialogChannel = channels?.find(({ id }) => id === dialog?.channelId);

  const loadFailed = (!channels && channelsQuery.isError) || (!messages && messagesQuery.isError);
  const isLoading = !channels || !messages;
  const retryLoad = () => {
    if (!channels) channelsQuery.refetch();
    if (!messages) messagesQuery.refetch();
  };

  return (
    <Container component="main" size="xl" py="xl">
      <Group justify="space-between" mb="lg">
        <Title order={1}>{t("app.title")}</Title>
        <Text role="status" c="dimmed">
          {t(isConnected ? "chat.connected" : "chat.connecting")}
        </Text>
      </Group>
      {loadFailed && (
        <Stack align="start">
          <Text role="alert" c="red">{t("chat.loadFailed")}</Text>
          <Button
            onClick={retryLoad}
            loading={channelsQuery.isFetching || messagesQuery.isFetching}
          >
            {t("actions.retry")}
          </Button>
        </Stack>
      )}
      {!loadFailed && isLoading && <Text role="status">{t("chat.loading")}</Text>}
      {!isLoading && (
        <Grid>
          <Grid.Col span={{ base: 12, sm: 4, md: 3 }}>
            <ChannelList channels={channels} activeChannelId={activeChannel?.id} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 8, md: 9 }}>
            {activeChannel ? (
              <ChannelChat
                channel={activeChannel}
                messages={messages.filter(({ channelId }) => channelId === activeChannel.id)}
              />
            ) : <Text>{t("channels.empty")}</Text>}
          </Grid.Col>
        </Grid>
      )}
      {dialog && (dialog.type === "create" || dialogChannel) && (
        <ChannelDialog
          key={`${dialog.type}:${dialog.channelId}`}
          dialog={dialog}
          channel={dialogChannel}
          channels={channels}
        />
      )}
    </Container>
  );
};

export default ChatPage;
