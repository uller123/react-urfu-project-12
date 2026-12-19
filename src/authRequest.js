import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";

import { useAuthStore } from "./authStore.js";
import { useChatStore } from "./chatStore.js";

const requestSession = async (action, credentials, signal) => {
  const response = await fetch(`/api/v1/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
    signal,
  });

  if (!response.ok) {
    throw Object.assign(new Error("Authentication request failed"), { status: response.status });
  }

  const session = await response.json();
  if (typeof session.token !== "string" || !session.token) {
    throw new Error("Authentication response did not contain a token");
  }

  return session;
};

export const useAuthSubmit = (action, onError) => {
  const pendingRequest = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => () => pendingRequest.current?.abort(), []);

  return async (credentials) => {
    if (pendingRequest.current) return;

    const request = new AbortController();
    pendingRequest.current = request;

    try {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(15000)]);
      const session = await requestSession(action, credentials, signal);
      if (request.signal.aborted) return;

      queryClient.clear();
      useChatStore.getState().resetChat();
      useAuthStore.getState().setSession(session);
      navigate("/", { replace: true });
    } catch (error) {
      if (!request.signal.aborted) onError(error);
    } finally {
      pendingRequest.current = null;
    }
  };
};
