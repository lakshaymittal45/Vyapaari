import { useEffect, useState } from "react";
import { Alert, Box, Button, Chip, Divider, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import DirectionsBikeRoundedIcon from "@mui/icons-material/DirectionsBikeRounded";

import { getOrderInvoice } from "../api/advancedApi";
import { listOrders, updateOrderStatus } from "../api/orderApi";
import RealtimeOrderStatus from "../components/RealtimeOrderStatus";
import { useAuth } from "../context/AuthContext";
import { useRealtime } from "../hooks/useRealtime";

export default function OrdersPage() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchOrders() {
    if (!token || !user?.id) return;
    setLoading(true);
    setError("");
    try {
      const response = await listOrders();
      setOrders(response.items || []);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Unable to load orders right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token || !user?.id) return;
    fetchOrders();
  }, [token, user?.id]);

  useRealtime({
    role: user?.role,
    userId: user?.id,
    onEvent: (event) => {
      if (event.event === "order:status") {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === event.data.order_id
              ? { ...order, status: event.data.status, ...event.data.order }
              : order
          )
        );
      }
      if (event.event === "order:new" && user?.role === "shopkeeper") {
        setOrders((prev) => [event.data, ...prev]);
      }
    },
  });

  async function handleStatusUpdate(orderId, status) {
    await updateOrderStatus(orderId, status);
    fetchOrders();
  }

  if (!user) {
    return (
      <Paper className="glass-panel" sx={{ p: 4, textAlign: "center", borderRadius: 4 }}>
        <Typography variant="h6" sx={{ color: "#94a3b8" }}>
          Please login to view your orders.
        </Typography>
      </Paper>
    );
  }

  function downloadInvoice(orderId, content) {
    const blob = new Blob([content], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vyapaari-invoice-${orderId}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  if (!loading && orders.length === 0) {
    return (
      <Stack spacing={2}>
        {error && (
          <Alert severity="error" sx={{ borderRadius: 3 }}>
            {error}
          </Alert>
        )}
        <Paper className="glass-panel" sx={{ p: 6, textAlign: "center", borderRadius: 4 }}>
          <ReceiptLongRoundedIcon sx={{ fontSize: 64, color: "#64748b", mb: 2 }} />
          <Typography variant="h5" sx={{ color: "#94a3b8", mb: 1 }}>
            No orders yet
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b" }}>
            {user.role === "consumer" ? "Your order history will appear here once you place an order." : "New orders will appear here automatically."}
          </Typography>
          {error && (
            <Button variant="outlined" sx={{ mt: 2 }} onClick={fetchOrders}>
              Retry
            </Button>
          )}
        </Paper>
      </Stack>
    );
  }

  return (
    <Stack spacing={3} className="stagger-children">
      {error && (
        <Alert severity="warning" sx={{ borderRadius: 3 }}>
          {error}
        </Alert>
      )}
      <Stack direction="row" spacing={1.5} alignItems="center">
        <ReceiptLongRoundedIcon sx={{ color: user.role === "consumer" ? "#14b8a6" : "#f59e0b", fontSize: 28 }} />
        <Typography variant="h4">{user.role === "consumer" ? "My Orders" : "Incoming Orders"}</Typography>
        {user.role === "consumer" && user.loyalty_points > 0 && (
          <Chip
            icon={<PaymentsRoundedIcon sx={{ fontSize: 16 }} />}
            label={`${user.loyalty_points} Points`}
            size="small"
            sx={{ bgcolor: "rgba(245,158,11,0.1)", color: "#f59e0b", fontWeight: 700 }}
          />
        )}
      </Stack>

      <Stack spacing={2.5}>
        {orders.map((order) => (
          <Paper key={order.id} className="glass-panel" sx={{ p: 3, borderRadius: 4, position: "relative", overflow: "hidden" }}>
            {/* Status Indicator Bar */}
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                bottom: 0,
                width: 4,
                background: order.status === "delivered"
                  ? "linear-gradient(180deg, #22c55e, #14b8a6)"
                  : order.status === "rejected"
                    ? "#f43f5e"
                    : "linear-gradient(180deg, #14b8a6, #0ea5e9)",
              }}
            />

            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>
                  Order #{order.id.slice(-8).toUpperCase()}
                </Typography>
                <Stack direction="row" spacing={2} sx={{ color: "#94a3b8" }}>
                  <Typography variant="body2">
                    {new Date(order.created_at || Date.now()).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </Typography>
                </Stack>
              </Box>

              <Typography variant="h6" className="gradient-text" sx={{ fontWeight: 900 }}>
                ₹{order.total_amount}
              </Typography>
            </Stack>

            <Divider sx={{ my: 2, borderColor: "rgba(255,255,255,0.06)" }} />

            <Box mb={2.5}>
              <Typography variant="caption" sx={{ color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5, display: "block", mb: 1 }}>
                Products
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {(order.items || []).map((item, idx) => (
                  <Chip
                    key={`${order.id}-${item.product_id || idx}`}
                    label={`${item.product_name || `Product ${String(item.product_id || "").slice(-6)}`} x${item.quantity}`}
                    size="small"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.05)",
                      color: "#cbd5e1",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {user.role === "shopkeeper" && (
              <Paper
                variant="outlined"
                sx={{
                  mb: 2,
                  p: 1.5,
                  borderRadius: 2,
                  borderColor: "rgba(255,255,255,0.1)",
                  bgcolor: "rgba(255,255,255,0.02)",
                }}
              >
                <Typography variant="caption" sx={{ color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5, display: "block", mb: 0.75 }}>
                  Customer Details
                </Typography>
                <Typography variant="body2" sx={{ color: "#e2e8f0" }}>
                  Name: {order.consumer_name || "Not available"}
                </Typography>
                <Typography variant="body2" sx={{ color: "#e2e8f0" }}>
                  Phone: {order.consumer_phone || "Not available"}
                </Typography>
                <Typography variant="body2" sx={{ color: "#e2e8f0" }}>
                  Address: {order.delivery_mode === "pickup" ? "Pickup order" : (order.delivery_address || "Not provided")}
                </Typography>
              </Paper>
            )}

            <Grid2 container spacing={3} mb={3}>
              <Grid2 size={{ xs: 6, sm: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                  <PaymentsRoundedIcon sx={{ color: "#64748b", fontSize: 18 }} />
                  <Typography variant="caption" sx={{ color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5 }}>
                    Payment
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {order.payment_mode?.toUpperCase()}
                </Typography>
                <Chip
                  size="small"
                  label={order.payment_status || "Pending"}
                  sx={{
                    mt: 0.5,
                    height: 20,
                    fontSize: "0.65rem",
                    bgcolor: order.payment_status === "completed" ? "rgba(34,197,94,0.1)" : "rgba(245,158,11,0.1)",
                    color: order.payment_status === "completed" ? "#22c55e" : "#f59e0b",
                  }}
                />
              </Grid2>

              <Grid2 size={{ xs: 6, sm: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                  <DirectionsBikeRoundedIcon sx={{ color: "#64748b", fontSize: 18 }} />
                  <Typography variant="caption" sx={{ color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5 }}>
                    Delivery
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {order.delivery_mode === "delivery" ? "Home Delivery" : "Store Pickup"}
                </Typography>
                {order.delivery_mode === "delivery" && order.estimated_delivery_minutes && (
                  <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5 }}>
                    <AccessTimeRoundedIcon sx={{ fontSize: 14, color: order.delayed ? "#f43f5e" : "#14b8a6" }} />
                    <Typography variant="caption" sx={{ color: order.delayed ? "#f43f5e" : "#14b8a6", fontWeight: 700 }}>
                      {order.estimated_delivery_minutes} mins
                    </Typography>
                  </Stack>
                )}
                {order.delayed && (
                  <Typography variant="caption" sx={{ color: "#f43f5e", display: "block" }}>
                    {order.delay_reason || "Delayed by crowd"}
                  </Typography>
                )}
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5, display: "block", mb: 1 }}>
                  Live Status Tracking
                </Typography>
                <RealtimeOrderStatus status={order.status} />
              </Grid2>
            </Grid2>

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Button
                variant="outlined"
                size="small"
                onClick={async () => {
                  const text = await getOrderInvoice(order.id);
                  downloadInvoice(order.id, text);
                }}
                sx={{ borderRadius: 2 }}
              >
                Download Invoice
              </Button>

              {user.role === "shopkeeper" && order.status !== "delivered" && order.status !== "rejected" && (
                <Stack direction="row" spacing={1.5}>
                  <TextField
                    select
                    size="small"
                    value={order.status}
                    onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                    sx={{ width: 140, "& .MuiInputBase-root": { height: 36 } }}
                  >
                    <MenuItem value="accepted">Accept</MenuItem>
                    <MenuItem value="preparing">Preparing</MenuItem>
                    <MenuItem value="ready">Ready</MenuItem>
                    <MenuItem value="delivered">Delivered</MenuItem>
                    <MenuItem value="rejected">Reject</MenuItem>
                  </TextField>
                  {order.status === "placed" && (
                    <Button
                      variant="contained"
                      size="small"
                      color="secondary"
                      onClick={() => handleStatusUpdate(order.id, "accepted")}
                      sx={{ borderRadius: 2 }}
                    >
                      Quick Accept
                    </Button>
                  )}
                </Stack>
              )}
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Stack>
  );
}
