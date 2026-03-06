import instance from "./axiosClient";

const createOrder = async (data) => {
    try {
        const rs = await instance.post('/orders/add/', data)
        return rs
    } catch (error) {
        throw error
    }
}

const checkOrders = async (order_code) => {
    try {
        const rs = await instance.get(`/orders/check/${order_code}`);
        return rs
    } catch (error) {
        throw error
    }
}
const GetOrderById = async (user_id) => {
    try {
        const rs = await instance.get(`/orders/${user_id}`);
        return rs
    } catch (error) {
        throw error
    }
}
export default {
    createOrder,
    checkOrders,
    GetOrderById
}