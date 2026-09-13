const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:8000`;

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    credentials: "include",
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const detail = Array.isArray(body.detail)
      ? body.detail.map((item) => item.msg || String(item)).join("; ")
      : body.detail;
    throw new Error(detail || `Request failed: ${response.status}`);
  }
  return response.status === 204 ? null : response.json();
}

function normalizeOrder(order) {
  return {
    ...order,
    orderNumber: order.order_number,
    customerEmail: order.customer_email,
    customerName: order.customer_name,
    name: order.customer_name,
    billedAt: order.billed_at,
    billNumber: order.bill_number,
    createdAt: order.created_at,
    items: order.items.map((item) => ({ id: item.product_id, name: item.product_name, price: Number(item.unit_price), qty: item.quantity })),
  };
}

export const api = {
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/auth/me"),
  logout: () => request("/auth/logout", { method: "POST" }),
  products: () => request("/products"),
  categories: () => request("/categories"),
  createCategory: (category) => request("/categories", { method: "POST", body: JSON.stringify(category) }),
  updateCategory: (id, category) => request(`/categories/${id}`, { method: "PATCH", body: JSON.stringify(category) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: "DELETE" }),
  createProduct: (product) => request("/products", { method: "POST", body: JSON.stringify(product) }),
  updateProduct: (id, product) => request(`/products/${id}`, { method: "PATCH", body: JSON.stringify(product) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE" }),
  orders: (email) => request(`/orders?customer_email=${encodeURIComponent(email)}`),
  allOrders: () => request("/orders"),
  createOrder: async (order) => normalizeOrder(await request("/orders", { method: "POST", body: JSON.stringify(order) })),
  billOrder: async (id) => normalizeOrder(await request(`/orders/${id}/bill`, { method: "PATCH" })),
  normalizeOrders: (orders) => orders.map(normalizeOrder),
};