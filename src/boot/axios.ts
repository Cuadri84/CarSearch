import { boot } from "quasar/wrappers";
import axios from "axios";
import type { AxiosInstance } from "axios";

declare module "@vue/runtime-core" {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

// Instancia base (para mock local)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Interceptor de respuesta — para API real, manejar auth/errors globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("[API Error]", error?.response?.status, error?.message);
    return Promise.reject(error);
  },
);

export default boot(({ app }) => {
  app.config.globalProperties.$axios = axios;
  app.config.globalProperties.$api = api;
});

export { api };
