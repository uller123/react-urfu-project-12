import { queryOptions } from "@tanstack/react-query";

const chatRequest = async (collection, token, options) => {
  const response = await fetch(`/api/v1/${collection}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Chat request failed: ${response.status}`);
  }

  return response.json();
};

const messagesKey = (username) => ["chat", username, "messages"];

export const chatCollectionQuery = (collection, { username, token }) =>
  queryOptions({
    queryKey: ["chat", username, collection],
    queryFn: ({ signal }) => chatRequest(collection, token, { signal }),
    retry: 1,
  });

const messageIds = (messages) => new Set(messages.map(({ id }) => id));

export const chatMessagesQuery = ({ username, token }) =>
  queryOptions({
    queryKey: messagesKey(username),
    queryFn: async ({ client, queryKey, signal }) => {
      const previous = client.getQueryData(queryKey);
      const messages = await chatRequest("messages", token, { signal });
      const current = client.getQueryData(queryKey);

      if (!current || current === previous) {
        return messages;
      }

      // Keep socket messages that arrived while this snapshot was in flight.
      const existingIds = messageIds(previous ?? []);
      const fetchedIds = messageIds(messages);
      const incoming = current.filter(({ id }) => !existingIds.has(id) && !fetchedIds.has(id));
      return [...messages, ...incoming];
    },
    retry: 1,
  });

export const refreshMessages = (queryClient, username) =>
  queryClient.invalidateQueries({ queryKey: messagesKey(username), exact: true });

export const cacheMessage = (queryClient, username, message) => {
  queryClient.setQueryData(messagesKey(username), (messages = []) =>
    messages.some(({ id }) => id === message.id) ? messages : [...messages, message],
  );
};

export const postMessage = (token, message) =>
  chatRequest("messages", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(15000),
  });
