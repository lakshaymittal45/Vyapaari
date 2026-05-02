import { Box, Card, CardContent, Grid2, Typography } from "@mui/material";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  BarElement,
  Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

ChartJS.defaults.color = "#94a3b8";
ChartJS.defaults.font.family = "'Inter', sans-serif";

export default function AnalyticsCharts({ analytics }) {
  const revenueData = {
    labels: ["Daily", "Weekly", "Monthly"],
    datasets: [
      {
        label: "Revenue (₹)",
        data: [analytics?.daily?.revenue || 0, analytics?.weekly?.revenue || 0, analytics?.monthly?.revenue || 0],
        borderColor: "#0ea5e9",
        backgroundColor: "rgba(14, 165, 233, 0.15)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#0ea5e9",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  const productData = {
    labels: (analytics?.top_products || []).map((p) => `#${p.product_id.slice(-5)}`),
    datasets: [
      {
        label: "Units Sold",
        data: (analytics?.top_products || []).map((p) => p.qty),
        backgroundColor: "rgba(20, 184, 166, 0.8)",
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(10, 15, 26, 0.9)",
        titleColor: "#f1f5f9",
        bodyColor: "#f1f5f9",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { font: { size: 12 } },
      },
      y: {
        grid: { color: "rgba(255,255,255,0.05)", drawBorder: false },
        beginAtZero: true,
      },
    },
  };

  return (
    <Grid2 container spacing={3}>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <Card className="glass-panel" sx={{ borderRadius: 4, height: "100%" }}>
          <CardContent sx={{ p: 3, height: "100%", display: "flex", flexDirection: "column" }}>
            <Typography variant="h6" mb={3} sx={{ fontWeight: 700 }}>Revenue Trend</Typography>
            <Box sx={{ flex: 1, minHeight: 300 }}>
              <Line data={revenueData} options={options} />
            </Box>
          </CardContent>
        </Card>
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <Card className="glass-panel" sx={{ borderRadius: 4, height: "100%" }}>
          <CardContent sx={{ p: 3, height: "100%", display: "flex", flexDirection: "column" }}>
            <Typography variant="h6" mb={3} sx={{ fontWeight: 700 }}>Top Products</Typography>
            <Box sx={{ flex: 1, minHeight: 300 }}>
              <Bar data={productData} options={options} />
            </Box>
          </CardContent>
        </Card>
      </Grid2>
    </Grid2>
  );
}
