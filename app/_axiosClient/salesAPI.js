import instance from "./axiosClient";

const fechdata = async (param) => {
    try {
        const rs = await instance.get('/sales/', { params: param });
        return rs
    } catch (error) {
        throw error;
    }
}
const AddData = async (param) => {
    try {
        const rs = await instance.post('/sales/add', param);
        return rs
    } catch (error) {
        throw error
    }
}
const updataSales = async (param, id) => {
    try {
        const rs = await instance.put(`/sales/update/${id}`, param);
        return rs
    } catch (error) {
        throw error
    }
}
const deleteSales = async (id) => {
    try {
        const rs = await instance.delete(`/sales/delete/${id}`);
        return rs
    } catch (error) {
        throw error
    }
}
const importFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const rs = await instance.post(
            '/sales/import',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        return rs;
    } catch (error) {
        throw error;
    }
}
export default { fechdata, AddData, updataSales, deleteSales, importFile }