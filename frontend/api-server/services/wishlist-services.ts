import axios from "axios";

import { api } from "../axios/axios";



export const addToWishlist = async (productId: number) => {
    try {
        const response = await api.post(
            "/wishlists",
            { product_id: productId },
        );
        return response.data;
    } catch (error) {
        console.error(error);
        throw error;
    }
  }

export const getWishlists = async () => {
    try {
        const response = await api.get("/wishlists");
        return response.data;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export const removeFromWishlist = async (productId: number) => {
    try {
        const response = await api.delete(`/wishlists/${productId}`);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
            return { success: true, data: { product_id: productId } };
        }
        console.error(error);
        throw error;
    }
};