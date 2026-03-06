import instance from "./axiosClient";

const register = async (data) => {
    try {
        const result = await instance.post('/auth/register', data)
        return result;
    } catch (error) {
        throw error
    }

}
const login = async (data) => {
    try {
        console.log(data);

        const rs = await instance.post('/login', data);
        return rs.data;

    } catch (error) {
        throw error;
    }
}
const profile = async () => {
    try {
        const rs = await instance.get('auth/profile');
        return rs.data;
    } catch (error) {

        throw error;
    }
}
const GetAll = async () => {
    try {
        const rs = await instance.get('/users/');
        return rs;
    } catch (error) {
        throw error;
    }
}
const updateUser = async (id, data) => {
    try {
        const rs = await instance.put(`users/update/${id}`, data);
        return rs;
    } catch (error) {
        throw error;
    }
}
const deleteUser = async (id, data) => {
    try {
        const rs = await instance.delete(`users/delete/${id}`);
        return rs;
    } catch (error) {
        throw error;
    }
}



export default {
    register,
    login,
    profile,
    GetAll,
    updateUser,
    deleteUser
}