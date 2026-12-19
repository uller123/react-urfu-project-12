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

import { useAuthStore } from "./authStore.js";
import {
  cacheMessage,
  chatCollectionQuery,
  chatMessagesQuery,
  refreshMessages,
} from "./chatQueries.js";
import { useChatStore } from "./chatStore.js";
import MessageForm from "./MessageForm.jsx";

const ChannelList = ({ channels, activeChannelId, onSelect }) => (
  <Paper component="nav" aria-label="Каналы" withBorder p="md" radius="md">
    <Title order={2} size="h4" mb="sm">Каналы</Title>
    <Stack gap="xs">
      {channels.map(({ id, name }) => (
        <Button
          key={id}
          justify="start"
          variant={id === activeChannelId ? "light" : "subtle"}
          aria-pressed={id === activeChannelId}
          onClick={() => onSelect(id)}
        >
          # {name}
        </Button>
      ))}
    </Stack>
  </Paper>
);

const ChannelChat = ({ channel, messages }) => (
  <Paper component="section" aria-label="Чат" withBorder p="md" radius="md">
    <Stack mih={360}>
      <Title order={2} size="h3"># {channel.name}</Title>

      <ScrollArea.Autosize mah={440}>
        {messages.length > 0 ? (
          <List listStyleType="none" spacing="sm">
            {messages.map(({ id, username, body }) => (
              <List.Item key={id}>
                <Text span fw={600}>{username}</Text>{" "}
                <Text span>{body}</Text>
              </List.Item>
            ))}
          </List>
        ) : (
          <Text c="dimmed">В этом канале пока нет сообщений</Text>
        )}
      </ScrollArea.Autosize>

      <MessageForm key={channel.id} channelId={channel.id} />
    </Stack>
  </Paper>
);

const ChatPage = ({ socket }) => {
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
  const selectChannel = useChatStore((state) => state.selectChannel);
  const channelsQuery = useQuery(chatCollectionQuery("channels", { username, token }));
  const messagesQuery = useQuery(chatMessagesQuery({ username, token }));
  const queryClient = useQueryClient();

  useEffect(() => {
    const onMessage = (message) => cacheMessage(queryClient, username, message);
    const onConnect = () => refreshMessages(queryClient, username);

    socket.on("newMessage", onMessage);
    socket.on("connect", onConnect);

    return () => {
      socket.off("newMessage", onMessage);
      socket.off("connect", onConnect);
    };
  }, [socket, username, queryClient]);

  const { data: channels } = channelsQuery;
  const { data: messages } = messagesQuery;
  const activeChannel = channels?.find(({ id }) => id === activeChannelId)
    ?? channels?.find(({ name }) => name === "general")
    ?? channels?.[0];

  const loadFailed = (!channels && channelsQuery.isError) || (!messages && messagesQuery.isError);
  const isLoading = !channels || !messages;
  const retryLoad = () => {
    if (!channels) channelsQuery.refetch();
    if (!messages) messagesQuery.refetch();
  };

  return (
    <Container component="main" size="xl" py="xl">
      <Group justify="space-between" mb="lg">
        <Title order={1}>Чат Хекслета</Title>
        <Text role="status" c="dimmed">
          {isConnected ? "Подключено" : "Подключение к чату…"}
        </Text>
      </Group>
      {loadFailed && (
        <Stack align="start">
          <Text role="alert" c="red">Не удалось загрузить данные чата</Text>
          <Button
            onClick={retryLoad}
            loading={channelsQuery.isFetching || messagesQuery.isFetching}
          >
            Повторить
          </Button>
        </Stack>
      )}
      {!loadFailed && isLoading && <Text role="status">Загружаем данные чата…</Text>}
      {!isLoading && !activeChannel && <Text>Каналов пока нет</Text>}
      {!isLoading && activeChannel && (
        <Grid>
          <Grid.Col span={{ base: 12, sm: 4, md: 3 }}>
            <ChannelList
              channels={channels}
              activeChannelId={activeChannel.id}
              onSelect={selectChannel}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 8, md: 9 }}>
            <ChannelChat
              channel={activeChannel}
              messages={messages.filter(({ channelId }) => channelId === activeChannel.id)}
            />
          </Grid.Col>
        </Grid>
      )}
    </Container>
  );
};

export default ChatPage;
