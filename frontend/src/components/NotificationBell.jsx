import { useEffect, useMemo, useState } from "react";
import { Badge, IconButton, List, ListItemText, Menu, MenuItem, Typography } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";

import { getMyNotifications } from "../api/advancedApi";
import { useAuth } from "../context/AuthContext";
import { useRealtime } from "../hooks/useRealtime";

export default function NotificationBell() {
  const { user } = useAuth();
  const [anchor, setAnchor] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    getMyNotifications().then((res) => setNotifications(res.items || [])).catch(() => {});
  }, []);

  useRealtime({
    role: user?.role,
    userId: user?.id,
    onEvent: (event) => {
      if (event.event === "notification:new") {
        setNotifications((prev) => [event.data, ...prev]);
      }
    },
  });

  const unread = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);

  return (
    <>
      <IconButton onClick={(e) => setAnchor(e.currentTarget)}>
        <Badge badgeContent={unread} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Menu open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}>
        <Typography variant="subtitle2" sx={{ px: 2, py: 1 }}>Notifications</Typography>
        {(notifications || []).slice(0, 8).map((item) => (
          <MenuItem key={item.id}>
            <List dense disablePadding>
              <ListItemText primary={item.title} secondary={item.body} />
            </List>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
