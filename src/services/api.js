import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "/api/v1";

const api = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    try {
        const sesion = JSON.parse(
            localStorage.getItem("nutrivida-sesion")
        );

        if (sesion?.token) {
            config.headers.Authorization = `Bearer ${sesion.token}`;
        }
    } catch {
        localStorage.removeItem("nutrivida-sesion");
    }

    return config;
});

api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401 && !e.config?.url?.includes('/auth/login')) {localStorage.removeItem('nutrivida-sesion');window.dispatchEvent(new Event('nutrivida-expirada'));}return Promise.reject(e);});
export default api;
