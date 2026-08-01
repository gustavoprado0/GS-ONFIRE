import axios from "axios";

/**
 * Instância central do axios.
 * Configure a URL do seu backend (gsconf-api) em .env.local:
 *   NEXT_PUBLIC_API_URL=http://localhost:3000
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

/** Extrai uma mensagem de erro amigável de qualquer erro do axios/backend. */
export function getApiErrorMessage(error: unknown, fallback = "Ocorreu um erro. Tente novamente."): string {
  if (axios.isAxiosError(error)) {
    const backendMessage = error.response?.data?.message;
    if (typeof backendMessage === "string" && backendMessage.trim()) {
      return backendMessage;
    }
    if (error.code === "ECONNABORTED") {
      return "Tempo de conexão esgotado. Verifique sua internet e tente novamente.";
    }
    if (!error.response) {
      return "Não foi possível conectar ao servidor. Verifique se o backend está no ar.";
    }
  }
  return fallback;
}
