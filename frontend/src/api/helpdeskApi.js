import { api } from "./client";

export async function chatWithHelpdesk(payload) {
  const { data } = await api.post("/helpdesk/chat", payload);
  return data;
}

export async function getHelpdeskSuggestions() {
  const { data } = await api.get("/helpdesk/suggestions");
  return data;
}