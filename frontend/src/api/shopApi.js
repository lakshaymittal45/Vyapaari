import { api } from "./client";

export async function getShops(params) {
  const { data } = await api.get("/shops", { params });
  return data;
}

export async function getShop(shopId) {
  const { data } = await api.get(`/shops/${shopId}`);
  return data;
}

export async function getProducts(params) {
  const { data } = await api.get("/products", { params });
  return data;
}

export async function searchProducts(params) {
  const { data } = await api.get("/search/products", { params });
  return data;
}
