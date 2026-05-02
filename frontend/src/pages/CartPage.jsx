import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PaymentRoundedIcon from "@mui/icons-material/PaymentRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";

import { createUpiPaymentOrder, getRazorpayConfig, placeOrder, quoteOrder } from "../api/orderApi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items, subtotal, clearCart, removeFromCart, updateQuantity } = useCart();
  const [status, setStatus] = useState("");
  const [paymentMode, setPaymentMode] = useState("upi");
  const [upiApp, setUpiApp] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [deliveryMode, setDeliveryMode] = useState("delivery");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [successCountdown, setSuccessCountdown] = useState(null);
  const [quote, setQuote] = useState(null);
  const [geo, setGeo] = useState({ lat: null, lng: null });
  const hasMixedShops = new Set(items.map((item) => item.shop_id).filter(Boolean)).size > 1;

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeo({ lat: position.coords.latitude, lng: position.coords.longitude });
      },
      () => {}
    );
  }, []);

  useEffect(() => {
    async function fetchQuote() {
      if (!items.length) {
        setQuote(null);
        return;
      }
      try {
        const data = await quoteOrder({
          shop_id: items[0].shop_id,
          items: items.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
            unit_price: item.price,
          })),
          delivery_mode: deliveryMode,
          user_latitude: geo.lat,
          user_longitude: geo.lng,
        });
        setQuote(data);
      } catch {
        setQuote(null);
      }
    }
    fetchQuote();
  }, [items, deliveryMode, geo.lat, geo.lng]);

  useEffect(() => {
    if (successCountdown == null) return undefined;
    if (successCountdown <= 0) {
      navigate("/orders");
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setSuccessCountdown((prev) => (prev == null ? prev : prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [successCountdown, navigate]);

  async function placeFinalOrder(paymentMeta = null) {
    if (hasMixedShops) {
      throw new Error("Your cart contains products from multiple shops. Please place separate orders per shop.");
    }
    if (!items[0]?.shop_id) {
      throw new Error("Some cart items are missing shop information. Remove and re-add those products.");
    }
    if (deliveryMode === "delivery" && !deliveryAddress.trim()) {
      throw new Error("Please enter delivery address before placing the order.");
    }

    const payload = {
      shop_id: items[0].shop_id,
      items: items.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price,
      })),
      payment_mode: paymentMode,
      preferred_upi_app: upiApp,
      upi_id: upiId || null,
      delivery_mode: deliveryMode,
      delivery_address: deliveryMode === "delivery" ? deliveryAddress.trim() : null,
      user_latitude: geo.lat,
      user_longitude: geo.lng,
      payment_meta: paymentMeta,
    };
    await placeOrder(payload);
    clearCart();
    setStatus("Payment successful. Finalizing your order...");
    setSuccessCountdown(5);
  }

  async function handleCheckout() {
    if (!items.length || isPlacingOrder) return;
    setIsPlacingOrder(true);
    try {
      if (["upi", "gpay", "phonepe", "paytm", "bhim"].includes(paymentMode)) {
        const razorpayConfig = await getRazorpayConfig();
        if (!razorpayConfig.enabled) {
          await placeFinalOrder();
          setStatus("Real UPI is currently disabled. Order placed in mock UPI mode.");
          return;
        }
        if (!razorpayConfig.configured || !razorpayConfig.key_id) {
          await placeFinalOrder();
          setStatus("Razorpay is not fully configured. Order placed in mock UPI mode.");
          return;
        }
        const paymentOrder = await createUpiPaymentOrder({
          shop_id: items[0].shop_id,
          items: items.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
            unit_price: item.price,
          })),
          delivery_mode: deliveryMode,
          delivery_address: deliveryMode === "delivery" ? deliveryAddress.trim() : null,
          user_latitude: geo.lat,
          user_longitude: geo.lng,
        });
        if (!window.Razorpay) throw new Error("Razorpay SDK not loaded");
        await new Promise((resolve, reject) => {
          const options = {
            key: razorpayConfig.key_id,
            amount: paymentOrder.amount,
            currency: paymentOrder.currency,
            name: "Vyapaari",
            description: "UPI Payment",
            order_id: paymentOrder.order_id,
            handler: async (response) => {
              try {
                await placeFinalOrder({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });
                resolve(true);
              } catch (err) {
                reject(err);
              }
            },
            modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
            prefill: { name: user?.name, contact: user?.phone, vpa: upiId || undefined },
            method: { upi: true },
            notes: { preferred_upi_app: upiApp },
            theme: { color: "#14b8a6" },
          };
          const rzp = new window.Razorpay(options);
          rzp.on("payment.failed", (resp) => reject(new Error(resp?.error?.description || "Payment failed")));
          rzp.open();
        });
      } else {
        await placeFinalOrder();
      }
    } catch (err) {
      const detail = err?.response?.data?.detail || "";
      if (typeof detail === "string" && detail.includes("Real UPI payment is disabled")) {
        try {
          await placeFinalOrder();
          setStatus("Real UPI is currently disabled. Order placed in mock UPI mode.");
          return;
        } catch (fallbackErr) {
          const fallbackMsg = fallbackErr?.response?.data?.detail || fallbackErr?.message || "Failed to place order/payment";
          setStatus(fallbackMsg);
          return;
        }
      }
      const message = err?.response?.data?.detail || err?.message || "Failed to place order/payment";
      setStatus(message);
    } finally {
      setIsPlacingOrder(false);
    }
  }

  if (user?.role !== "consumer") {
    return (
      <Paper sx={{ p: 4, textAlign: "center", borderRadius: 4 }}>
        <Typography variant="h6" sx={{ color: "#94a3b8" }}>
          Only consumers can access the cart.
        </Typography>
      </Paper>
    );
  }

  if (!items.length && successCountdown == null) {
    return (
      <Paper sx={{ p: 6, textAlign: "center", borderRadius: 4 }}>
        <ShoppingCartRoundedIcon sx={{ fontSize: 64, color: "#64748b", mb: 2 }} />
        <Typography variant="h5" sx={{ color: "#94a3b8", mb: 1 }}>
          Your cart is empty
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
          Discover nearby shops and add your favorite products.
        </Typography>
        <Button variant="contained" onClick={() => navigate("/home")}>
          Browse Shops
        </Button>
      </Paper>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <ShoppingCartRoundedIcon sx={{ color: "#14b8a6", fontSize: 28 }} />
        <Typography variant="h4">Your Cart</Typography>
        <Chip
          label={`${items.length} item${items.length > 1 ? "s" : ""}`}
          size="small"
          sx={{ bgcolor: "rgba(20,184,166,0.1)", color: "#14b8a6" }}
        />
      </Stack>

      {/* Cart Items */}
      <Stack spacing={1.5}>
        {items.map((item) => (
          <Paper
            key={item.id}
            className="glass-panel"
            sx={{ p: 2, borderRadius: 3 }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {item.name}
                </Typography>
                <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                  ₹{item.price} each
                </Typography>
              </Box>

              {/* Quantity Controls */}
              <Stack direction="row" alignItems="center" spacing={1}>
                <IconButton
                  size="small"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  sx={{
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#94a3b8",
                    width: 32,
                    height: 32,
                  }}
                >
                  <RemoveRoundedIcon fontSize="small" />
                </IconButton>

                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 800, minWidth: 28, textAlign: "center" }}
                >
                  {item.quantity}
                </Typography>

                <IconButton
                  size="small"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  sx={{
                    border: "1px solid rgba(20,184,166,0.3)",
                    color: "#14b8a6",
                    width: 32,
                    height: 32,
                  }}
                >
                  <AddRoundedIcon fontSize="small" />
                </IconButton>

                <Typography
                  variant="subtitle1"
                  className="gradient-text"
                  sx={{ fontWeight: 800, minWidth: 70, textAlign: "right" }}
                >
                  ₹{(item.price * item.quantity).toFixed(0)}
                </Typography>

                <IconButton
                  size="small"
                  onClick={() => {
                    removeFromCart(item.id);
                    setStatus("Item removed from cart.");
                  }}
                  sx={{
                    color: "#f43f5e",
                    "&:hover": { bgcolor: "rgba(244,63,94,0.1)" },
                  }}
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>
          </Paper>
        ))}
      </Stack>

      {/* Bill Summary */}
      {quote && (
        <Paper className="glass-panel" sx={{ p: 2.5, borderRadius: 4 }}>
          <Stack direction="row" spacing={1} alignItems="center" mb={2}>
            <ReceiptLongRoundedIcon sx={{ color: "#14b8a6" }} />
            <Typography variant="h6">Bill Summary</Typography>
          </Stack>

          <Stack spacing={1}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" sx={{ color: "#94a3b8" }}>Subtotal</Typography>
              <Typography variant="body2">₹{quote.subtotal}</Typography>
            </Stack>
            {quote.discount_amount > 0 && (
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" sx={{ color: "#22c55e" }}>Discount</Typography>
                <Typography variant="body2" sx={{ color: "#22c55e" }}>- ₹{quote.discount_amount}</Typography>
              </Stack>
            )}
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" sx={{ color: "#94a3b8" }}>GST</Typography>
              <Typography variant="body2">₹{quote.gst_amount}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" sx={{ color: "#94a3b8" }}>Delivery Fee</Typography>
              <Typography variant="body2">₹{quote.delivery_fee}</Typography>
            </Stack>
            <Divider sx={{ borderColor: "rgba(255,255,255,0.06)" }} />
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="h6" className="gradient-text">Grand Total</Typography>
              <Typography variant="h6" className="gradient-text" sx={{ fontWeight: 900 }}>
                ₹{quote.total_amount}
              </Typography>
            </Stack>
            {deliveryMode === "delivery" && quote.estimated_delivery_minutes && (
              <Stack direction="row" spacing={0.5} alignItems="center">
                <LocalShippingRoundedIcon sx={{ fontSize: 16, color: "#64748b" }} />
                <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                  Estimated delivery: {quote.estimated_delivery_minutes} mins
                </Typography>
              </Stack>
            )}
          </Stack>
        </Paper>
      )}

      {/* Payment & Delivery Options */}
      <Paper className="glass-panel" sx={{ p: 2.5, borderRadius: 4 }}>
        <Stack direction="row" spacing={1} alignItems="center" mb={2}>
          <PaymentRoundedIcon sx={{ color: "#14b8a6" }} />
          <Typography variant="h6">Payment & Delivery</Typography>
        </Stack>

        <Stack spacing={2}>
          <TextField
            select
            label="Payment Mode"
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
          >
            <MenuItem value="upi">UPI</MenuItem>
            <MenuItem value="gpay">Google Pay (UPI)</MenuItem>
            <MenuItem value="phonepe">PhonePe (UPI)</MenuItem>
            <MenuItem value="paytm">Paytm UPI</MenuItem>
            <MenuItem value="bhim">BHIM UPI</MenuItem>
            <MenuItem value="cod">Cash on Delivery</MenuItem>
          </TextField>

          {paymentMode !== "cod" && (
            <>
              <TextField
                select
                label="Preferred UPI App"
                value={upiApp}
                onChange={(e) => setUpiApp(e.target.value)}
              >
                <MenuItem value="gpay">Google Pay</MenuItem>
                <MenuItem value="phonepe">PhonePe</MenuItem>
                <MenuItem value="paytm">Paytm</MenuItem>
                <MenuItem value="bhim">BHIM</MenuItem>
              </TextField>
              <TextField
                label="UPI ID (optional)"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@bank"
              />
            </>
          )}

          <TextField
            select
            label="Delivery Mode"
            value={deliveryMode}
            onChange={(e) => setDeliveryMode(e.target.value)}
          >
            <MenuItem value="delivery">🚚 Delivery</MenuItem>
            <MenuItem value="pickup">🏪 Pickup from Shop</MenuItem>
          </TextField>

          {deliveryMode === "delivery" && (
            <TextField
              label="Delivery Address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="House/Flat, Street, Landmark, Area"
              multiline
              minRows={2}
            />
          )}
        </Stack>
      </Paper>

      {/* Checkout */}
      <Button
        variant="contained"
        size="large"
        disabled={!items.length || isPlacingOrder || hasMixedShops}
        onClick={handleCheckout}
        sx={{
          py: 1.6,
          fontSize: "1rem",
          fontWeight: 800,
          borderRadius: 3,
        }}
      >
        {isPlacingOrder ? "Processing..." : `Place Order — ₹${quote?.total_amount || subtotal.toFixed(0)}`}
      </Button>

      {hasMixedShops && (
        <Alert severity="warning" sx={{ borderRadius: 3 }}>
          Cart has items from multiple shops. Remove items so all products are from the same shop, then place order.
        </Alert>
      )}

      {status && (
        <Alert severity={status.includes("success") ? "success" : "error"} sx={{ borderRadius: 3 }}>
          {status}
        </Alert>
      )}
      {successCountdown != null && (
        <Alert severity="success" sx={{ borderRadius: 3 }}>
          ✅ Payment received. Redirecting to orders in {successCountdown}s...
        </Alert>
      )}
    </Stack>
  );
}
