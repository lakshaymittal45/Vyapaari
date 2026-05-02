from collections import defaultdict
from typing import Any

from fastapi import WebSocket


class WebSocketManager:
    def __init__(self) -> None:
        self.connections: dict[str, list[WebSocket]] = defaultdict(list)

    def _channel(self, role: str, user_id: str) -> str:
        return f"{role}:{user_id}"

    async def connect(self, websocket: WebSocket, role: str, user_id: str) -> None:
        await websocket.accept()
        self.connections[self._channel(role, user_id)].append(websocket)

    def disconnect(self, role: str, user_id: str, websocket: WebSocket) -> None:
        channel = self._channel(role, user_id)
        if channel not in self.connections:
            return
        if websocket in self.connections[channel]:
            self.connections[channel].remove(websocket)

    async def broadcast_user(self, role: str, user_id: str, event: str, data: Any) -> None:
        channel = self._channel(role, user_id)
        to_remove = []
        for connection in list(self.connections.get(channel, [])):
            try:
                await connection.send_json({"event": event, "data": data})
            except Exception:
                to_remove.append(connection)
        
        for conn in to_remove:
            self.disconnect(role, user_id, conn)

    async def broadcast_role(self, role: str, event: str, data: Any) -> None:
        prefix = f"{role}:"
        for channel, sockets in self.connections.items():
            if not channel.startswith(prefix):
                continue
            to_remove = []
            for socket in list(sockets):
                try:
                    await socket.send_json({"event": event, "data": data})
                except Exception:
                    to_remove.append(socket)
            
            for conn in to_remove:
                user_id = channel.split(":", 1)[1]
                self.disconnect(role, user_id, conn)


ws_manager = WebSocketManager()
