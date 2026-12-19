import { useCallback, useSyncExternalStore } from "react";
import { Link } from "react-router";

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

  return (
    <main>
      <h1>Чат Хекслета</h1>
      <p role="status">{isConnected ? "Подключено" : "Подключение к чату…"}</p>
      <Link to="/login">Войти</Link>
    </main>
  );
};

export default ChatPage;
