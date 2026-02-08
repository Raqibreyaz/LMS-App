import axiosInstance from "./axiosInstance";

export const registerUserApi = async (data) => {
  return await axiosInstance.post("/auth/register", data);
};

export const loginUserApi = async (data) => {
  return await axiosInstance.post("/auth/login", data);
};

export const getUserApi = async () => {
  return await axiosInstance.get("/auth");
};

export const logoutUserApi = async () => {
  return await axiosInstance.post("/auth/logout");
};
