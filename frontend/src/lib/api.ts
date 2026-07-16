import axios from 'axios';

const baseURL = import.meta?.env?.VITE_API_URL ?? 'http://127.0.0.1:8000';

export const api = axios.create({
  baseURL,
  timeout: 15000,
});

export async function predictDigit(image: string) {
  const response = await api.post('/predict', { image });
  return response.data;
}
