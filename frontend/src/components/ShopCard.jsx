import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";

export default function ShopCard({ shop }) {
  return (
    <Card
      component={Link}
      to={`/shops/${shop.id}`}
      className="hover-lift"
      sx={{
        textDecoration: "none",
        position: "relative",
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Gradient top bar */}
      <Box
        sx={{
          height: 4,
          background: shop.featured
            ? "linear-gradient(90deg, #f59e0b, #ef4444)"
            : "linear-gradient(90deg, #14b8a6, #0ea5e9)",
        }}
      />

      <CardContent sx={{ flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                background: "linear-gradient(135deg, rgba(20,184,166,0.15), rgba(14,165,233,0.15))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StorefrontRoundedIcon sx={{ color: "#14b8a6", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ lineHeight: 1.15, fontSize: "1rem" }}>
                {shop.name}
              </Typography>
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                {shop.category}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.5}>
            {shop.featured && (
              <Chip
                label="⭐ Featured"
                size="small"
                sx={{
                  bgcolor: "rgba(245, 158, 11, 0.12)",
                  color: "#f59e0b",
                  fontWeight: 700,
                  fontSize: "0.68rem",
                  height: 24,
                  border: "1px solid rgba(245, 158, 11, 0.25)",
                }}
              />
            )}
          </Stack>
        </Stack>

        <Typography
          variant="body2"
          sx={{ color: "#94a3b8", minHeight: 38, lineHeight: 1.5, mb: 1.5 }}
        >
          {shop.address || "Local neighborhood shop"}
        </Typography>

        <Stack direction="row" spacing={2}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <PlaceRoundedIcon sx={{ fontSize: 16, color: "#64748b" }} />
            <Typography variant="body2" sx={{ color: "#94a3b8", fontWeight: 600 }}>
              {shop.distance_km ? `${shop.distance_km} km` : "Nearby"}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <StarRoundedIcon sx={{ fontSize: 16, color: "#f59e0b" }} />
            <Typography variant="body2" sx={{ color: "#94a3b8", fontWeight: 600 }}>
              {shop.avg_rating || "New"}
            </Typography>
          </Stack>
          <Chip
            label={shop.delivery_available ? "🚚 Delivery" : "🏪 Pickup"}
            size="small"
            sx={{
              bgcolor: shop.delivery_available
                ? "rgba(20, 184, 166, 0.1)"
                : "rgba(148, 163, 184, 0.1)",
              color: shop.delivery_available ? "#14b8a6" : "#94a3b8",
              fontWeight: 600,
              fontSize: "0.68rem",
              height: 22,
            }}
          />
        </Stack>
      </CardContent>
    </Card>
  );
}
