import { api } from "./client";

export async function placeOrder(payload) {
  const { data } = await api.post("/orders", payload);
  return data;
}

export async function createUpiPaymentOrder(payload) {
  const { data } = await api.post("/orders/payment/upi-order", payload);
  return data;
}

export async function getRazorpayConfig() {
  const { data } = await api.get("/orders/payment/razorpay-config");
  return data;
}

export async function quoteOrder(payload) {
  const { data } = await api.post("/orders/quote", payload);
  return data;
}

export async function listOrders() {
  const { data } = await api.get("/orders");
  return data;
}

export async function updateOrderStatus(orderId, status) {
  const { data } = await api.patch(`/orders/${orderId}/status`, { status });
  return data;
}
