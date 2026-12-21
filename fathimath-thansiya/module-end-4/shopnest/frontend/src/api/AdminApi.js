import { httpClient } from "./ApiClient";

/** The API stores Mongo ids — keep the storefront's `id` field pointing at them. */
function normalizeProduct(product) {
  if (!product) return null;

  return {
    ...product,
    id: product._id ?? product.id,
    stock: product.stock ?? 0,
    compareAtPrice: product.compareAtPrice ?? null,
    position: product.position ?? 0,
  };
}

export async function fetchAdminStats({ signal } = {}) {
  const { data } = await httpClient.get("/admin/stats", { signal });
  return data?.stats ?? null;
}

export async function fetchAdminOrders(
  { status, q, page, limit, signal } = {},
) {
  const { data } = await httpClient.get("/orders", {
    params: { status, q, page, limit },
    signal,
  });

  return {
    orders: Array.isArray(data?.orders) ? data.orders : [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pages: data?.pages ?? 1,
  };
}

export async function updateOrderStatus(id, status) {
  const { data } = await httpClient.put(
    `/orders/${encodeURIComponent(id)}/status`,
    { status },
  );
  return data?.order ?? null;
}

export async function fetchAdminCustomers({ q, page, limit, signal } = {}) {
  const { data } = await httpClient.get("/admin/users", {
    params: { q, page, limit },
    signal,
  });

  return {
    customers: Array.isArray(data?.customers) ? data.customers : [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pages: data?.pages ?? 1,
  };
}

export async function fetchAdminProducts({ q, category, page, limit, signal } = {}) {
  const { data } = await httpClient.get("/admin/products", {
    params: { q, category, page, limit },
    signal,
  });

  return {
    products: (Array.isArray(data?.products) ? data.products : []).map(
      normalizeProduct,
    ),
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pages: data?.pages ?? 1,
  };
}

export async function updateAdminProduct(id, changes) {
  const { data } = await httpClient.put(
    `/products/${encodeURIComponent(id)}`,
    changes,
  );
  return normalizeProduct(data?.product ?? null);
}

export async function deleteAdminProduct(id) {
  await httpClient.delete(`/products/${encodeURIComponent(id)}`);
}

export async function fetchContactMessages({ signal } = {}) {
  const { data } = await httpClient.get("/contact", { signal });
  return Array.isArray(data?.messages) ? data.messages : [];
}

export async function deleteContactMessage(id) {
  await httpClient.delete(`/admin/messages/${encodeURIComponent(id)}`);
}
