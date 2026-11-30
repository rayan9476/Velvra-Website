import type { User, Order, CartItem, PaymentMethodType } from "@/types/v2";

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: "same-origin",
  });

  const contentType = res.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const errorMsg =
      (typeof data === "object" && data !== null && "message" in data
        ? String((data as { message: unknown }).message)
        : null) ||
      (typeof data === "object" && data !== null && "errors" in data
        ? Array.isArray((data as { errors: unknown[] }).errors)
          ? (data as { errors: unknown[] }).errors.join(", ")
          : String((data as { errors: unknown }).errors)
        : null) ||
      `Request failed with status ${res.status}`;

    throw new ApiError(errorMsg, res.status, data);
  }

  return data as T;
}

// ─── Auth API ──────────────────────────────────────────────
export const authApi = {
  login: async (email: string, password: string): Promise<{ message: string; user: User }> => {
    return request<{ message: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  register: async (name: string, email: string, password: string): Promise<{ message: string; user: User }> => {
    return request<{ message: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },

  logout: async (): Promise<{ message: string }> => {
    return request<{ message: string }>("/api/auth/logout", {
      method: "POST",
    });
  },

  me: async (): Promise<{ user: User }> => {
    return request<{ user: User }>("/api/auth/me", {
      method: "GET",
    });
  },
};

// ─── Cart API ──────────────────────────────────────────────
export interface BackendCartResponse {
  cartItems: Array<{
    id: number;
    quantity: number;
    size: string;
    color: string;
    product_id: number;
    name: string;
    price: number;
    image: string;
    category?: string;
  }>;
  total: string;
  itemCount: number;
}

export const cartApi = {
  getCart: async (): Promise<BackendCartResponse> => {
    return request<BackendCartResponse>("/api/cart", {
      method: "GET",
    });
  },

  addItem: async (
    productId: number,
    quantity: number,
    size: string = "M",
    color: string = "#111111"
  ): Promise<{ message: string }> => {
    return request<{ message: string }>("/api/cart", {
      method: "POST",
      body: JSON.stringify({ productId, quantity, size, color }),
    });
  },

  updateQuantity: async (productId: number, quantity: number): Promise<{ message: string }> => {
    return request<{ message: string }>("/api/cart", {
      method: "PUT",
      body: JSON.stringify({ productId, quantity }),
    });
  },

  removeItem: async (productId: number): Promise<{ message: string }> => {
    return request<{ message: string }>(`/api/cart/${productId}`, {
      method: "DELETE",
    });
  },
};

// ─── Orders API ────────────────────────────────────────────
export interface PlaceOrderPayload {
  paymentMethod: PaymentMethodType;
  deliveryMethod?: "standard" | "express" | "pickup";
  shipping?: {
    contactPhone: string;
    name: string;
    phone: string;
    address: string;
    city: string;
    postalCode?: string;
  };
  items?: Array<{
    product_id: number;
    name: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
  }>;
}

export interface PlaceOrderResponse {
  message: string;
  orderId: number;
  orderNumber: string;
  totalPrice: string;
  tax: string;
  finalTotal: string;
  paymentMethod: PaymentMethodType;
  status: string;
  items: unknown[];
}

export const ordersApi = {
  placeOrder: async (payload: PlaceOrderPayload): Promise<PlaceOrderResponse> => {
    return request<PlaceOrderResponse>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getOrders: async (excludeCancelled: boolean = false): Promise<{ orders: Order[]; totalOrders: number }> => {
    const query = excludeCancelled ? "?status=exclude_cancelled" : "";
    return request<{ orders: Order[]; totalOrders: number }>(`/api/orders${query}`, {
      method: "GET",
    });
  },

  getOrderById: async (id: number | string): Promise<{ order: Order }> => {
    return request<{ order: Order }>(`/api/orders/${id}`, {
      method: "GET",
    });
  },

  cancelOrder: async (id: number | string): Promise<{ message: string }> => {
    return request<{ message: string }>(`/api/orders/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status: "cancelled" }),
    });
  },
};
