import axiosInstance from "./axiosInstance";

export const getCart = async () => {
  return await axiosInstance.get("/cart");
};

export const addToCart = async (courseId) => {
  return await axiosInstance.post(`/cart/${courseId}`);
};

export const removeFromCart = async (courseId) => {
  return await axiosInstance.delete(`/cart/${courseId}`);
};
