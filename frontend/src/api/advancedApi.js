import { api } from "./client";

export async function getRecommendations() {
  const { data } = await api.get("/recommendations/home");
  return data;
}

export async function getMyNotifications() {
  const { data } = await api.get("/notifications");
  return data;
}

export async function getShopAnalytics() {
  const { data } = await api.get("/analytics/shop");
  return data;
}

export async function getPlatformAnalytics() {
  const { data } = await api.get("/analytics/platform");
  return data;
}

export async function getOffers(activeOnly = true) {
  const { data } = await api.get("/offers", { params: { active_only: activeOnly } });
  return data;
}

export async function getShopReviews(shopId) {
  const { data } = await api.get(`/reviews/shop/${shopId}`);
  return data;
}

export async function createShopReview(payload) {
  const { data } = await api.post("/reviews", payload);
  return data;
}

export async function getAdminPerformance() {
  const { data } = await api.get("/admin/performance");
  return data;
}

export async function getAdminShopDetails(shopId) {
  const { data } = await api.get(`/admin/shops/${shopId}/details`);
  return data;
}

export async function setShopFeatured(shopId, featured, sponsoredRank = 0) {
  const { data } = await api.patch(`/admin/shops/${shopId}/featured`, null, {
    params: { featured, sponsored_rank: sponsoredRank },
  });
  return data;
}

export async function listSubscriptionPlans() {
  const { data } = await api.get("/subscriptions/plans");
  return data;
}

export async function createSubscriptionPlan(payload) {
  const { data } = await api.post("/subscriptions/plans", payload);
  return data;
}

export async function getCommissionReport() {
  const { data } = await api.get("/subscriptions/commissions");
  return data;
}

export async function uploadProductImage(file) {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post("/products/upload-image", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function getOrderInvoice(orderId) {
  const { data } = await api.get(`/orders/${orderId}/invoice`, { responseType: "text" });
  return data;
}
