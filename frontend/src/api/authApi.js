import { api } from "./client";

export async function sendOtp(phone) {
  const { data } = await api.post("/auth/send-otp", { phone });
  return data;
}

export async function verifyOtp(phone, otp, role, name) {
  const { data } = await api.post("/auth/verify-otp", { phone, otp, role, name });
  return data;
}
