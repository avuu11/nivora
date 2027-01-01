import axios from 'axios';
import { getAuthToken } from './firebase.ts';

export const api = axios.create({
  baseURL: '/api',
  timeout: 25000,
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Public request proceeds without token
  }
  return config;
});

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(err)) {
    const msg = err.response?.data?.error;
    if (typeof msg === 'string' && msg.trim()) return msg;
    if (err.message) return fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
