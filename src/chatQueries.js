import { queryOptions } from "@tanstack/react-query";

const getCollection = async (collection, token, signal) => {
  const response = await fetch(`/api/v1/${collection}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Could not load ${collection}: ${response.status}`);
  }

  return response.json();
};

export const chatCollectionQuery = (collection, { username, token }) =>
  queryOptions({
    queryKey: ["chat", username, collection],
    queryFn: ({ signal }) => getCollection(collection, token, signal),
    retry: 1,
  });
