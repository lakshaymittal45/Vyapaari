import { useMemo, useState } from "react";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import FiberManualRecordRoundedIcon from "@mui/icons-material/FiberManualRecordRounded";

import { useAuth } from "../context/AuthContext";
import { useRealtime } from "../hooks/useRealtime";

export default function AdminLiveActivity() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);

  useRealtime({
    role: user?.role,
    userId: user?.id,
    onEvent: (event) => {
      if (event.event === "platform:activity") {
        setEvents((prev) => [event.data, ...prev].slice(0, 20));
      }
    },
  });

  const hasEvents = useMemo(() => events.length > 0, [events]);

  return (
    <Paper className="glass-panel" sx={{ p: 3, borderRadius: 4, height: "100%", display: "flex", flexDirection: "column" }}>
      <Stack direction="row" spacing={1.5} alignItems="center" mb={3}>
        <TimelineRoundedIcon sx={{ color: "#a78bfa", fontSize: 28 }} />
        <Typography variant="h6">Live Platform Pulse</Typography>
        <Box sx={{ display: "flex", alignItems: "center", ml: "auto !important" }}>
          <FiberManualRecordRoundedIcon sx={{ color: "#22c55e", fontSize: 14, animation: "pulseGlow 2s infinite" }} />
          <Typography variant="caption" sx={{ ml: 0.5, color: "#22c55e", fontWeight: 700 }}>LIVE</Typography>
        </Box>
      </Stack>

      {!hasEvents ? (
        <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Typography variant="body2" sx={{ color: "#64748b" }}>Waiting for platform events...</Typography>
        </Box>
      ) : (
        <Stack spacing={1.5} sx={{ overflowY: "auto", maxH: 300, flex: 1 }}>
          {events.map((item, index) => (
            <Paper
              key={`${item.type}-${index}`}
              className="fade-in"
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#f1f5f9" }}>{item.type}</Typography>
                  <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                    Order #{item?.order?.id ? item.order.id.slice(-6).toUpperCase() : "-"}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={item?.order?.status || "-"}
                  sx={{
                    bgcolor: "rgba(167, 139, 250, 0.15)",
                    color: "#a78bfa",
                    fontWeight: 600,
                    fontSize: "0.65rem",
                    height: 20,
                  }}
                />
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Paper>
  );
}
