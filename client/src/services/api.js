import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const client = axios.create({ baseURL: API });

export const authHeaders = (user) => user?.session?.access_token
  ? { Authorization: `Bearer ${user.session.access_token}` }
  : {};

export const getHistory = (user) => client.get("/api/history", { headers: authHeaders(user) });
export const analyzeRepository = (url, user) => client.post("/api/analyze", { url }, { headers: authHeaders(user) });
export const authenticate = (mode, values) => client.post(`/api/auth/${mode}`, values);
