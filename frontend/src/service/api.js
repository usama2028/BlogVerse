import axios from "axios";

// ✅ One instance with your backend URL
const api = axios.create({
  baseURL: "http://localhost:5000/api/v1",
  withCredentials: true, // sends cookies (refresh token) automatically
});

// ✅ Request interceptor — attach access token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response interceptor — if token expired, refresh it automatically
api.interceptors.response.use(
  (response) => response, // if response is fine, just return it
  async (error) => {
    const originalRequest = error.config;

    // If 401 (unauthorized) and we haven't already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Ask backend for a new access token using the refresh token cookie
        const res = await axios.post(
          "http://localhost:5000/api/v1/users/refresh-token",
          {},
          { withCredentials: true }
        );

        const newToken = res.data.data.accessToken;
        localStorage.setItem("accessToken", newToken);

        // Retry the original failed request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);

      } catch (refreshError) {
        // Refresh token also expired → force logout
        localStorage.removeItem("accessToken");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;