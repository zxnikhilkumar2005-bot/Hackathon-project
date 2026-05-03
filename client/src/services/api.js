import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const API_PUBLIC_URL = API_BASE_URL.replace(/\/api$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
});

let accessToken = localStorage.getItem("accessToken") || "";
let refreshToken = localStorage.getItem("refreshToken") || "";
let refreshPromise = null;
let onSessionExpired = null;

export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

export const setAuthTokens = (tokens) => {
  if (typeof tokens.accessToken !== "undefined") {
    accessToken = tokens.accessToken || "";
    if (tokens.accessToken) {
      localStorage.setItem("accessToken", tokens.accessToken);
    } else {
      localStorage.removeItem("accessToken");
    }
  }

  if (typeof tokens.refreshToken !== "undefined") {
    refreshToken = tokens.refreshToken || "";
    if (tokens.refreshToken) {
      localStorage.setItem("refreshToken", tokens.refreshToken);
    } else {
      localStorage.removeItem("refreshToken");
    }
  }
};

export const clearAuthTokens = () => {
  accessToken = "";
  refreshToken = "";
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
};

const refreshAccessToken = async () => {
  if (!refreshToken) {
    throw new Error("No refresh token found");
  }

  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
      .then((response) => {
        const newTokens = {
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
        };
        setAuthTokens(newTokens);
        return newTokens.accessToken;
      })
      .catch((error) => {
        clearAuthTokens();
        if (onSessionExpired) onSessionExpired();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    const status = error.response?.status;
    const requestUrl = originalRequest.url || "";
    const isAuthRoute =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/refresh");

    if (status === 401 && !originalRequest._retry && !isAuthRoute && refreshToken) {
      originalRequest._retry = true;
      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const registerUser = (payload) => api.post("/auth/register", payload);
export const loginUser = (payload) => api.post("/auth/login", payload);
export const logoutUser = () =>
  api.post("/auth/logout", {
    refreshToken: localStorage.getItem("refreshToken"),
  });

export const getUserProfile = () => api.get("/user/profile");
export const updateUserProfile = (formData) =>
  api.put("/user/profile", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const getAdminUsers = () => api.get("/admin/users");
export const deleteAdminUser = (id) => api.delete(`/admin/user/${id}`);

export default api;
