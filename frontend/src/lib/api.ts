/**
 * PaisaTrack API Client
 * Connects Next.js frontend to the Laravel backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: any;
};

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
  return undefined;
}

async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers: extraHeaders, ...rest } = options;

  const isFormData = body instanceof FormData;

  // Get and decode the XSRF token for state-changing requests
  const xsrfToken = getCookie("XSRF-TOKEN");
  const decodedToken = xsrfToken ? decodeURIComponent(xsrfToken) : undefined;

  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",           // send cookies (Sanctum session)
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      Accept: "application/json",
      ...(decodedToken ? { "X-XSRF-TOKEN": decodedToken } : {}),
      ...extraHeaders,
    },
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    ...rest,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message ?? "API Error");
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json();
}

// ── CSRF handshake (call once before login/register) ─────
export async function getCsrfCookie(): Promise<void> {
  await fetch(`${API_BASE}/sanctum/csrf-cookie`, {
    credentials: "include",
  });
}

// ── Auth ─────────────────────────────────────────────────
export const auth = {
  login: (email: string, password: string) =>
    request<{ user: User; token?: string }>("/api/login", {
      method: "POST",
      body: { email, password },
    }),

  register: (data: RegisterData) =>
    request<{ user: User }>("/api/register", {
      method: "POST",
      body: data,
    }),

  logout: () => request("/api/logout", { method: "POST" }),

  me: () => request<User>("/api/user"),

  updateProfile: (data: Partial<User>) =>
    request<{ user: User; message: string }>("/api/user/profile", {
      method: "PUT",
      body: data,
    }),

  updatePreferences: (data: {
    default_page: string;
    date_format: string;
    language: string;
    number_format: string;
    emoji_icons: boolean;
    dark_mode: boolean;
    animations: boolean;
    compact_view: boolean;
  }) =>
    request<{ user: User; message: string }>("/api/user/preferences", {
      method: "PUT",
      body: data,
    }),

  updatePassword: (data: Record<string, string>) =>
    request<{ message: string }>("/api/user/password", {
      method: "PUT",
      body: data,
    }),
};

// ── Transactions ──────────────────────────────────────────
export const transactions = {
  list:   (params?: string) => request<Paginated<Transaction>>(`/api/transactions?${params ?? ""}`),
  get:    (id: number)      => request<Transaction>(`/api/transactions/${id}`),
  create: (data: Partial<Transaction>) =>
    request<Transaction>("/api/transactions", { method: "POST", body: data }),
  update: (id: number, data: Partial<Transaction>) =>
    request<Transaction>(`/api/transactions/${id}`, { method: "PUT", body: data }),
  delete: (id: number) =>
    request(`/api/transactions/${id}`, { method: "DELETE" }),
};

// ── Accounts ──────────────────────────────────────────────
export const accounts = {
  list:   ()              => request<Account[]>("/api/accounts"),
  create: (data: Partial<Account>) =>
    request<Account>("/api/accounts", { method: "POST", body: data }),
  update: (id: number, data: Partial<Account>) =>
    request<Account>(`/api/accounts/${id}`, { method: "PUT", body: data }),
  delete: (id: number) =>
    request(`/api/accounts/${id}`, { method: "DELETE" }),
  transfer: (from: number, to: number, amount: number, note?: string) =>
    request("/api/accounts/transfer", {
      method: "POST",
      body: { from_account_id: from, to_account_id: to, amount, note },
    }),
};

// ── Categories ─────────────────────────────────────────────
export const categories = {
  list:   () => request<Category[]>("/api/categories"),
  create: (data: { name: string; type: string; color?: string; icon?: string; description?: string }) =>
    request<{ category: Category; message: string }>("/api/categories", { method: "POST", body: data }),
  delete: (id: number) =>
    request<{ message: string }>(`/api/categories/${id}`, { method: "DELETE" }),
};

// ── Goals ─────────────────────────────────────────────────
export const goals = {
  list:   async () => {
    const res = await request<Goal[]>("/api/goals");
    return res.map(g => ({
      ...g,
      saved_amount: Number(g.current_amount ?? g.saved_amount ?? 0)
    }));
  },
  get:    async (id: number) => {
    const res = await request<Goal>(`/api/goals/${id}`);
    return {
      ...res,
      saved_amount: Number(res.current_amount ?? res.saved_amount ?? 0)
    };
  },
  create: (data: Partial<Goal>) =>
    request<Goal>("/api/goals", { method: "POST", body: data }),
  update: (id: number, data: Partial<Goal>) =>
    request<Goal>(`/api/goals/${id}`, { method: "PUT", body: data }),
  delete: (id: number) =>
    request(`/api/goals/${id}`, { method: "DELETE" }),
  deposit: (id: number, amount: number) =>
    request(`/api/goals/${id}/deposit`, { method: "POST", body: { amount } }),
};

// ── Calendar Events ───────────────────────────────────────
export const events = {
  list:   (params?: string) => request<CalendarEvent[]>(`/api/events?${params ?? ""}`),
  create: (data: Partial<CalendarEvent>) =>
    request<CalendarEvent>("/api/events", { method: "POST", body: data }),
  update: (id: number, data: Partial<CalendarEvent>) =>
    request<CalendarEvent>(`/api/events/${id}`, { method: "PUT", body: data }),
  delete: (id: number) =>
    request(`/api/events/${id}`, { method: "DELETE" }),
};

// ── Attachments ───────────────────────────────────────────
export const attachments = {
  list: () => request<any[]>("/api/attachments"),
};

// ── Notifications ─────────────────────────────────────────
export const notifications = {
  list:        () => request<DBNotification[]>("/api/notifications"),
  markRead:    (id: number) =>
    request<{ notification: DBNotification; message: string }>(`/api/notifications/${id}/read`, { method: "PUT" }),
  markAllRead: () =>
    request<{ message: string }>("/api/notifications/read-all", { method: "PUT" }),
  delete:      (id: number) =>
    request<{ message: string }>(`/api/notifications/${id}`, { method: "DELETE" }),
  clearAll:    () =>
    request<{ message: string }>("/api/notifications/clear", { method: "DELETE" }),
};

// ── File Upload (Cloudflare R2) ───────────────────────────
export const storage = {
  /** Upload a file to R2 via Laravel backend */
  upload: async (file: File, folder = "uploads"): Promise<{ url: string; path: string }> => {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    return request("/api/storage/upload", { method: "POST", body: form });
  },
  /** Delete a file from R2 */
  delete: (path: string) =>
    request("/api/storage/delete", { method: "DELETE", body: { path } }),
  /** Detach an attachment from a calendar event or transaction */
  detach: (type: "event" | "transaction", id: number) =>
    request("/api/storage/detach", { method: "POST", body: { type, id } }),
};

// ── Reports & Dashboard ───────────────────────────────────
export const reports = {
  dashboard: () => request<DashboardSummary>("/api/dashboard/summary"),
  data: (startDate?: string, endDate?: string) =>
    request<ReportData>(`/api/reports/data?start_date=${startDate ?? ""}&end_date=${endDate ?? ""}`),
  stats: (type: "income" | "expense" | "saving") =>
    request<TypeStats>(`/api/reports/stats?type=${type}`),
};

// ─────────────────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────────────────

export interface DBNotification {
  id: number;
  type: "reminder" | "goal" | "security" | "system";
  title: string;
  description: string;
  read: boolean;
  created_at: string;
  updated_at?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  dob?: string;
  currency?: string;
  timezone?: string;
  default_page?: string;
  date_format?: string;
  language?: string;
  number_format?: string;
  emoji_icons?: boolean;
  dark_mode?: boolean;
  animations?: boolean;
  compact_view?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface Transaction {
  id: number;
  type: "income" | "expense" | "saving" | "transfer" | "credit_given" | "credit_taken";
  amount: number;
  currency: string;
  category: any;
  account_id: number;
  account?: Account;
  date: string;
  time?: string;
  description?: string;
  tags?: string[];
  attachment_url?: string;
}

export interface Account {
  id: number;
  name: string;
  type: string;
  balance: number;
  currency: string;
  color?: string;
  icon?: string;
  account_number?: string;
  holder_name?: string;
  description?: string;
  include_in_reports?: boolean;
  opening_balance_date?: string;
}

export interface Goal {
  id: number;
  name: string;
  category: string;
  target_amount: number;
  saved_amount?: number;
  current_amount?: number;
  initial_deposit?: number;
  account_id?: number | null;
  target_date: string;
  priority: "high" | "medium" | "low";
  icon?: string;
  description?: string;
}

export interface CalendarEvent {
  id: number;
  name: string;
  provider?: string;
  type: string;
  is_paid?: boolean;
  date: string;
  time?: string;
  amount?: number;
  category_id?: number;
  category?: any;
  account_id?: number;
  account?: any;
  reminder?: string;
  repeat_event?: string;
  priority?: string;
  description?: string;
  attachment?: string;
  attachment_url?: string;
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface DashboardSummary {
  total_balance: number;
  monthly_income: number;
  monthly_expense: number;
  monthly_savings: number;
  total_income: number;
  total_expense: number;
  total_savings: number;
  credit_given: number;
  credit_taken: number;
  recent_transactions: Transaction[];
  accounts: Account[];
  monthly_chart_data: { date: string; income: number; expense: number }[];
  recent_bills: {
    id: number;
    name: string;
    date: string;
    time?: string | null;
    attachment_url: string;
  }[];
}

export interface ReportData {
  category_breakdown: {
    category: string;
    type: string;
    total: number;
    color: string;
  }[];
  monthly_trend: {
    month: string;
    income: number;
    expense: number;
    saving: number;
    net_savings: number;
  }[];
}

export interface TypeStats {
  type: string;
  this_month_total: number;
  last_month_total: number;
  avg_daily_this_month: number;
  avg_daily_last_month: number;
  this_month_count: number;
  last_month_count: number;
  highest_value: number;
  highest_date: string | null;
  highest_desc: string | null;
  total_savings_all_time: number;
  total_savings_last_month: number;
}

export interface Category {
  id: number;
  user_id: number | null;
  name: string;
  type: string;
  color?: string;
  icon?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}
