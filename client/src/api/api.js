
import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);

export const uploadResume = (file, token) => {
  const fd = new FormData();
  fd.append("resume", file);
  return API.post("/resume/upload", fd, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const getHistory = (token) =>
  API.get("/resume/history", { headers: { Authorization: `Bearer ${token}` } });
