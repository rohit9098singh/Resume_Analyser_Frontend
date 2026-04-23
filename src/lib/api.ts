import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const api = axios.create({
	baseURL: API_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Add auth token to requests
api.interceptors.request.use((config) => {
	if (typeof window !== "undefined") {
		const token = localStorage.getItem("token");
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
	}
	return config;
});

// Handle auth errors
api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			if (typeof window !== "undefined") {
				const requestUrl = error.config?.url || "";
				const isAuthEndpoint =
					requestUrl.includes("/auth/login") ||
					requestUrl.includes("/auth/register");

				// Only clear storage, let auth context handle logout and redirect
				localStorage.removeItem("token");
				localStorage.removeItem("user");

				// Ignore login/register 401 (invalid credentials), only handle session-expiry cases
				if (!isAuthEndpoint) {
					window.dispatchEvent(new Event("auth-error-401"));
				}
			}
		}
		return Promise.reject(error);
	},
);

export default api;
