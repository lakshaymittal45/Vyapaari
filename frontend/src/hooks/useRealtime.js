import { useCallback, useEffect, useRef } from "react";

export function useRealtime({ role, userId, onEvent }) {
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Stabilize callback reference to prevent reconnection loops
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const connect = useCallback(() => {
    if (!role || !userId) return;

    // Clean up existing socket
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    const wsBase = import.meta.env.VITE_WS_BASE_URL || "ws://localhost:8000";
    const socket = new WebSocket(`${wsBase}/ws/${role}/${userId}`);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        onEventRef.current?.(payload);
      } catch {
        // Ignore malformed events
      }
    };

    socket.onclose = (event) => {
      // Auto-reconnect after 3 seconds unless intentionally closed
      if (!event.wasClean) {
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 3000);
      }
    };

    socket.onerror = () => {
      socket.close();
    };
  }, [role, userId]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [connect]);

  return socketRef;
}
