import instance from "./axiosClient";

const GetAll = async (user_id) => {
    try {
        const id = user_id;
        const rs = await instance.get(`/cart/${id}`);
        return rs
    } catch (error) {
        throw error
    }
}
const update = async (data) => {
    try {
        const rs = await instance.post('/cart/update', data)
        return rs
    } catch (error) {
        throw error;

    }
}
const Delete = async (data) => {
    try {
        const rs = await instance.delete('/cart/delete', { data: data })
        return rs
    } catch (error) {
        throw error;

    }
}
export default {
    GetAll,
    update,
    Delete
}