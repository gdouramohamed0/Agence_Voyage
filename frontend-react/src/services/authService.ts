import axios from "axios";

const API = `${import.meta.env.VITE_API_URL}/auth`;

const setToken = (token: string) => localStorage.setItem("accessToken", token);
export const getToken = () => localStorage.getItem("accessToken");

export const authHeader = () => ({
  Authorization: `Bearer ${getToken()}`
});

export const signup = async (data: any) => {
  return axios.post(`${API}/signup`, data);
};

export const login = async (data: any) => {
  const res = await axios.post(`${API}/login`, data);
  setToken(res.data.access_token);
  return res.data;
};

export const logout = () => {
  localStorage.removeItem("accessToken");
};

export const googleLogin = async (googleToken: string) => {
  const res = await axios.post(`${API}/google`, {
    token: googleToken,
  });

  if (!res.data.access_token) {
    throw new Error("Token non reçu depuis le backend Google login");
  }

  localStorage.setItem("accessToken", res.data.access_token);

  return res.data;
};

// ⭐ NOUVEAU SERVICE
export const forgotPassword = async (email: string) => {
  return axios.post(`${API}/forgot-password`, { email });
};
