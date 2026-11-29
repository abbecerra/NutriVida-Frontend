import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "/api/v1";

const api = axios.create({
    baseURL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    try {
        const sesionRaw = localStorage.getItem("nutrivida-sesion");
        if (sesionRaw) {
            const sesion = JSON.parse(sesionRaw);
            if (sesion?.token) {
                config.headers.Authorization = `Bearer ${sesion.token}`;
            }
        }
    } catch {

        
    }
    return config;
});

export default api;