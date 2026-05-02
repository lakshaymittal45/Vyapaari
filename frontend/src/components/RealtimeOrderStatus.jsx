import { Box, Chip, Stack, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";

const ORDER_STEPS = ["placed", "accepted", "preparing", "ready", "delivered"];

const STEP_ICONS = {
  placed: "📦",
  accepted: "✅",
  preparing: "👨‍🍳",
  ready: "🎉",
  delivered: "🏠",
};

export default function RealtimeOrderStatus({ status }) {
  const currentIndex = ORDER_STEPS.indexOf(status);

  return (
    <Box sx={{ mt: 1.5 }}>
      {/* Progress bar */}
      <Box
        sx={{
          position: "relative",
          height: 4,
          borderRadius: 99,
          bgcolor: "rgba(255,255,255,0.06)",
          mb: 1.5,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            height: "100%",
            width: `${Math.max(5, ((currentIndex + 1) / ORDER_STEPS.length) * 100)}%`,
            borderRadius: 99,
            background: status === "delivered"
              ? "linear-gradient(90deg, #22c55e, #14b8a6)"
              : "linear-gradient(90deg, #14b8a6, #0ea5e9)",
            transition: "width 600ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </Box>

      {/* Steps */}
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {ORDER_STEPS.map((step, index) => {
          const isComplete = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <Chip
              key={step}
              icon={
                isComplete ? (
                  <CheckCircleRoundedIcon sx={{ fontSize: 14 }} />
                ) : (
                  <RadioButtonUncheckedRoundedIcon sx={{ fontSize: 14 }} />
                )
              }
              label={`${STEP_ICONS[step]} ${step.charAt(0).toUpperCase() + step.slice(1)}`}
              size="small"
              className={isCurrent ? "status-active" : ""}
              sx={{
                bgcolor: isComplete
                  ? "rgba(20, 184, 166, 0.12)"
                  : "rgba(255, 255, 255, 0.04)",
                color: isComplete ? "#14b8a6" : "#64748b",
                border: `1px solid ${isComplete ? "#14b8a633" : "rgba(255,255,255,0.06)"}`,
                fontWeight: isCurrent ? 700 : 500,
                fontSize: "0.72rem",
                transition: "all 300ms ease",
              }}
            />
          );
        })}
      </Stack>

      {status === "rejected" && (
        <Chip
          label="❌ Rejected"
          size="small"
          sx={{
            mt: 1,
            bgcolor: "rgba(244, 63, 94, 0.12)",
            color: "#f43f5e",
            fontWeight: 700,
            border: "1px solid rgba(244, 63, 94, 0.25)",
          }}
        />
      )}
    </Box>
  );
}
