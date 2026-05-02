import { Box, Card, CardActionArea, CardContent, Grid2, Typography, Stack } from "@mui/material";
import { useNavigate } from "react-router-dom";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import InventoryRoundedIcon from "@mui/icons-material/InventoryRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import AnalyticsRoundedIcon from "@mui/icons-material/AnalyticsRounded";

const cards = [
  {
    title: "Shop Profile",
    path: "/shopkeeper/shop",
    desc: "Manage brand, location, and delivery settings.",
    icon: <StorefrontRoundedIcon sx={{ fontSize: 40 }} />,
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.15)",
  },
  {
    title: "Products",
    path: "/shopkeeper/products",
    desc: "Update catalog, pricing, and stock status.",
    icon: <InventoryRoundedIcon sx={{ fontSize: 40 }} />,
    color: "#14b8a6",
    bg: "rgba(20, 184, 166, 0.15)",
  },
  {
    title: "Live Orders",
    path: "/shopkeeper/orders",
    desc: "Accept and track incoming orders in real-time.",
    icon: <ReceiptLongRoundedIcon sx={{ fontSize: 40 }} />,
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.15)",
  },
  {
    title: "Analytics",
    path: "/shopkeeper/analytics",
    desc: "Revenue, peak hours, and overall performance.",
    icon: <AnalyticsRoundedIcon sx={{ fontSize: 40 }} />,
    color: "#0ea5e9",
    bg: "rgba(14, 165, 233, 0.15)",
  },
];

export default function ShopkeeperDashboardPage() {
  const navigate = useNavigate();
  return (
    <Box className="role-shopkeeper">
      <Typography variant="h4" mb={0.5} sx={{ color: "#f59e0b" }}>
        Shopkeeper Dashboard
      </Typography>
      <Typography variant="body1" sx={{ color: "#94a3b8", mb: 4, maxWidth: 600 }}>
        Welcome back. Control your entire store operations, manage your catalog, and fulfill orders all from one seamless interface.
      </Typography>
      <Grid2 container spacing={3} className="stagger-children">
        {cards.map((item) => (
          <Grid2 key={item.path} size={{ xs: 12, sm: 6 }}>
            <Card
              className="hover-lift"
              sx={{
                height: "100%",
                borderRadius: 4,
                overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.06)",
                bgcolor: "rgba(22, 33, 62, 0.55)",
              }}
            >
              <CardActionArea
                onClick={() => navigate(item.path)}
                sx={{ height: "100%", p: 3, display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start" }}
              >
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: 4,
                    bgcolor: item.bg,
                    color: item.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2.5,
                  }}
                >
                  {item.icon}
                </Box>
                <Typography variant="h5" sx={{ mb: 1, fontWeight: 700 }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" sx={{ color: "#94a3b8", lineHeight: 1.6 }}>
                  {item.desc}
                </Typography>
              </CardActionArea>
            </Card>
          </Grid2>
        ))}
      </Grid2>
    </Box>
  );
}
