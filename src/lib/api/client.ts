import axios, { AxiosError } from "axios";
import type { ApiError } from "@/lib/types";
import { useAuthStore } from "@/store/auth-store";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: { message?: string } }>) => {
    const normalized: ApiError = {
      status: error.response?.status ?? 0,
      message:
        error.response?.data?.message ??
        error.response?.data?.error?.message ??
        error.message ??
        "Something went wrong. Please try again.",
    };

    if (normalized.status === 401) {
      useAuthStore.getState().logout();
    }

    return Promise.reject(normalized);
  },
);
