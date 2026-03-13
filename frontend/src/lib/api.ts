export type UserRole = "staff" | "secretariat" | "case_manager" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000/api";

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("neoconnect_token");
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem("neoconnect_token", token);
  } else {
    window.localStorage.removeItem("neoconnect_token");
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined" ? window.localStorage.getItem("neoconnect_token") : null;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Request failed");
  }

  return res.json();
}

