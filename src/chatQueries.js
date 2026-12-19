import { queryOptions } from "@tanstack/react-query";

import { filterProfanity } from "./profanityFilter.js";

const filterMessage = (message) => ({ ...message, body: filterProfanity(message.body) });
const filterChannel = (channel) => ({ ...channel, name: filterProfanity(channel.name) });

const filters = { channels: filterChannel, messages: filterMessage };

const chatRequest = async (path, token, options) => {
  const response = await fetch(`/api/v1/${path}`, {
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

const collectionKey = (username, collection) => ["chat", username, collection];
const itemsById = (items) => new Map(items.map((item) => [item.id, item]));

const reconcileSnapshot = (snapshot, previous, current) => {
  if (!current || current === previous) {
    return snapshot;
  }

  // Preserve changes received through the socket while the REST request was in flight.
  const before = itemsById(previous ?? []);
  const after = itemsById(current);
  const changes = current.filter((item) => before.get(item.id) !== item);
  const changesById = itemsById(changes);
  const snapshotById = itemsById(snapshot);
  const remaining = snapshot
    .filter(({ id }) => !before.has(id) || after.has(id))
    .map((item) => changesById.get(item.id) ?? item);
  const added = changes.filter(({ id }) => !before.has(id) && !snapshotById.has(id));

  return [...remaining, ...added];
};

export const chatCollectionQuery = (collection, { username, token }) =>
  queryOptions({
    queryKey: collectionKey(username, collection),
    queryFn: async ({ client, queryKey, signal }) => {
      const previous = client.getQueryData(queryKey);
      const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
      const snapshot = await chatRequest(collection, token, { signal: requestSignal });
      return reconcileSnapshot(snapshot.map(filters[collection]), previous, client.getQueryData(queryKey));
    },
    retry: 1,
  });

export const refreshChat = (queryClient, username) =>
  queryClient.invalidateQueries({ queryKey: ["chat", username] });

export const cacheMessage = (queryClient, username, message) => {
  queryClient.setQueryData(collectionKey(username, "messages"), (messages = []) =>
    messages.some(({ id }) => id === message.id) ? messages : [...messages, filterMessage(message)],
  );
};

export const cacheChannel = (queryClient, username, channel) => {
  const filtered = filterChannel(channel);
  queryClient.setQueryData(collectionKey(username, "channels"), (channels = []) =>
    channels.some(({ id }) => id === channel.id)
      ? channels.map((item) => item.id === channel.id ? filtered : item)
      : [...channels, filtered],
  );
};

const updateAfterRemoval = (queryClient, queryKey, filter) => {
  const data = queryClient.getQueryData(queryKey);
  if (data) {
    queryClient.setQueryData(queryKey, data.filter(filter));
    return;
  }

  // With no baseline to filter, restart the initial fetch after the deletion.
  const filters = { queryKey, exact: true };
  void queryClient.cancelQueries(filters).then(() => queryClient.invalidateQueries(filters));
};

export const removeCachedChannel = (queryClient, username, channelId) => {
  updateAfterRemoval(queryClient, collectionKey(username, "channels"), ({ id }) => id !== channelId);
  updateAfterRemoval(
    queryClient,
    collectionKey(username, "messages"),
    (message) => message.channelId !== channelId,
  );
};

const changeChat = (path, token, method, data) =>
  chatRequest(path, token, {
    method,
    ...(data && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    signal: AbortSignal.timeout(15000),
  });

export const postMessage = (token, message) =>
  changeChat("messages", token, "POST", filterMessage(message));
export const createChannel = (token, name) =>
  changeChat("channels", token, "POST", { name: filterProfanity(name) });
export const renameChannel = (token, id, name) =>
  changeChat(`channels/${encodeURIComponent(id)}`, token, "PATCH", { name: filterProfanity(name) });
export const deleteChannel = (token, id) =>
  changeChat(`channels/${encodeURIComponent(id)}`, token, "DELETE");
