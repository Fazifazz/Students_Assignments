import { apiClient } from "./client.js";

export async function createOrder(items) {
  const response = await apiClient.post("/orders", { items });
  return response.data;
}
