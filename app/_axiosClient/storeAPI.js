import instance from "./axiosClient";

const postData = async (data) => {
    try {
        const rs = await instance.post('/store/add', data)
        return rs;
    } catch (error) {
        throw error;
    }
}
const getData = async (param) => {
    try {
        const res = await instance.get('/store/data/', { params: param })
        return res
    } catch (error) {
        throw error
    }
}
const deletestore = async (id) => {
    try {
        const rs = await instance.delete(`/store/delete/${id}`);
        console.log(rs);
        return rs
    } catch (error) {
        throw error
    }
}
const updateStore = async (id, param) => {
    try {
        const rs = await instance.put(`/store/update/${id}`, param);
        return rs
    } catch (error) {
        throw error
    }


}


export default {
    postData,
    getData,
    deletestore,
    updateStore
}
