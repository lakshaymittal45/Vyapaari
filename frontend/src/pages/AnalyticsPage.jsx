import { useEffect, useState } from "react";
import { Alert, Box, Grid2, Paper, Stack, Typography } from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";

import { getPlatformAnalytics, getShopAnalytics } from "../api/advancedApi";
import AnalyticsCharts from "../components/AnalyticsCharts";

export default function AnalyticsPage({ mode = "shop" }) {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetcher = mode === "admin" ? getPlatformAnalytics : getShopAnalytics;
    fetcher().then(setAnalytics).catch(() => setAnalytics(null));
  }, [mode]);

  if (!analytics) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ color: "#94a3b8" }}>Loading analytics data...</Typography>
      </Box>
    );
  }

  function StatCard({ icon, label, value, color, glow }) {
    return (
      <Paper className="glass-panel hover-lift" sx={{ p: 3, borderRadius: 4, position: "relative", overflow: "hidden" }}>
        <Box sx={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: glow, filter: "blur(20px)" }} />
        <Stack direction="row" spacing={2} alignItems="center" sx={{ position: "relative", zIndex: 1 }}>
          <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}15`, color: color }}>
            {icon}
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>{value}</Typography>
          </Box>
        </Stack>
      </Paper>
    );
  }

  if (mode === "admin") {
    return (
      <Stack spacing={4} className="stagger-children">
        <Box>
          <Typography variant="h4" sx={{ color: "#a78bfa", mb: 0.5 }}>Platform Analytics</Typography>
          <Typography variant="body2" sx={{ color: "#94a3b8" }}>Macro-level view of the entire Vyapaari ecosystem.</Typography>
        </Box>

        <Grid2 container spacing={3}>
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard icon={<StorefrontRoundedIcon fontSize="large" />} label="Total Shops" value={analytics.shops} color="#a78bfa" glow="rgba(167, 139, 250, 0.3)" />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard icon={<StorefrontRoundedIcon fontSize="large" />} label="Approved" value={analytics.approved_shops} color="#14b8a6" glow="rgba(20, 184, 166, 0.3)" />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard icon={<ShoppingBagRoundedIcon fontSize="large" />} label="Total Orders" value={analytics.orders} color="#f59e0b" glow="rgba(245, 158, 11, 0.3)" />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard icon={<TrendingUpRoundedIcon fontSize="large" />} label="Total Revenue" value={`₹${analytics.revenue}`} color="#0ea5e9" glow="rgba(14, 165, 233, 0.3)" />
          </Grid2>
        </Grid2>
      </Stack>
    );
  }

  return (
    <Stack spacing={4} className="stagger-children role-shopkeeper">
      <Box>
        <Typography variant="h4" sx={{ color: "#0ea5e9", mb: 0.5 }}>Shop Analytics</Typography>
        <Typography variant="body2" sx={{ color: "#94a3b8" }}>Deep dive into your store's performance metrics.</Typography>
      </Box>

      <Grid2 container spacing={3}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<ShoppingBagRoundedIcon fontSize="large" />} label="Daily Orders" value={analytics.daily?.orders || 0} color="#14b8a6" glow="rgba(20, 184, 166, 0.3)" />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<ShoppingBagRoundedIcon fontSize="large" />} label="Weekly Orders" value={analytics.weekly?.orders || 0} color="#f59e0b" glow="rgba(245, 158, 11, 0.3)" />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<SpeedRoundedIcon fontSize="large" />} label="Peak Hour" value={analytics.peak_order_hour ?? "-"} color="#a78bfa" glow="rgba(167, 139, 250, 0.3)" />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<TrendingUpRoundedIcon fontSize="large" />} label="Conversion" value={`${analytics.conversion_rate ?? 0}%`} color="#f43f5e" glow="rgba(244, 63, 94, 0.3)" />
        </Grid2>
      </Grid2>

      <AnalyticsCharts analytics={analytics} />
    </Stack>
  );
}
