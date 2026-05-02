import { useEffect, useMemo, useState } from "react";
import {
  Box,
  CircularProgress,
  Fab,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";

import { chatWithHelpdesk, getHelpdeskSuggestions } from "../api/helpdeskApi";

export default function HelpDeskWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi, I am Vyapaari AI Help Desk. I can help with orders, payments, OTP, delivery ETA, and shop support.",
    },
  ]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const history = useMemo(
    () => messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
    [messages]
  );

  useEffect(() => {
    if (!open) return;
    getHelpdeskSuggestions()
      .then((data) => setSuggestions(data.items || []))
      .catch(() => setSuggestions([]));
  }, [open]);

  async function submitMessage(messageText) {
    const text = (messageText || "").trim();
    if (!text || loading) return;

    const next = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const data = await chatWithHelpdesk({
        message: text,
        history,
      });
      let reply = data.answer || "I am here to help. Could you share more details?";
      if (data.escalate_to_human) {
        reply += " If needed, we can connect you to human support soon.";
      }
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
      if (Array.isArray(data.suggested_questions) && data.suggested_questions.length) {
        setSuggestions(data.suggested_questions);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Support service is temporarily unavailable. Please try again in a few moments.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {open && (
        <Paper
          elevation={14}
          sx={{
            position: "fixed",
            right: 16,
            bottom: 86,
            width: { xs: "calc(100vw - 24px)", sm: 380 },
            maxHeight: "66vh",
            zIndex: 1300,
            borderRadius: 3,
            border: "1px solid rgba(14,116,144,0.16)",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              px: 1.5,
              py: 1,
              bgcolor: "secondary.dark",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              AI Help Desk
            </Typography>
            <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: "white" }}>
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Box>

          <Stack spacing={1} sx={{ p: 1.25, overflowY: "auto", maxHeight: "42vh", bgcolor: "#f7fbfd" }}>
            {messages.map((message, index) => (
              <Box
                key={`${message.role}-${index}`}
                sx={{
                  alignSelf: message.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "86%",
                  px: 1.25,
                  py: 0.9,
                  borderRadius: 2,
                  bgcolor: message.role === "user" ? "primary.main" : "white",
                  color: message.role === "user" ? "white" : "text.primary",
                  border: message.role === "assistant" ? "1px solid rgba(14,116,144,0.15)" : "none",
                }}
              >
                <Typography variant="body2">{message.text}</Typography>
              </Box>
            ))}
            {loading && <CircularProgress size={18} sx={{ alignSelf: "center", my: 0.5 }} />}
          </Stack>

          {!!suggestions.length && (
            <Stack direction="row" spacing={0.75} sx={{ px: 1.25, py: 1, overflowX: "auto", bgcolor: "#edf7fa" }}>
              {suggestions.slice(0, 4).map((item) => (
                <Typography
                  key={item}
                  variant="caption"
                  onClick={() => submitMessage(item)}
                  sx={{
                    whiteSpace: "nowrap",
                    px: 1,
                    py: 0.5,
                    bgcolor: "white",
                    borderRadius: 999,
                    border: "1px solid rgba(14,116,144,0.20)",
                    cursor: "pointer",
                  }}
                >
                  {item}
                </Typography>
              ))}
            </Stack>
          )}

          <Box sx={{ display: "flex", gap: 0.8, p: 1.2, borderTop: "1px solid rgba(2,32,71,0.08)" }}>
            <TextField
              size="small"
              fullWidth
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Describe your issue"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  submitMessage(input);
                }
              }}
            />
            <IconButton
              color="primary"
              onClick={() => submitMessage(input)}
              disabled={loading || !input.trim()}
            >
              <SendRoundedIcon />
            </IconButton>
          </Box>
        </Paper>
      )}

      <Fab
        color="secondary"
        onClick={() => setOpen((prev) => !prev)}
        sx={{
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 1300,
          boxShadow: "0 12px 26px rgba(14,116,144,0.35)",
        }}
      >
        {open ? <CloseRoundedIcon /> : <SupportAgentRoundedIcon />}
      </Fab>
    </>
  );
}