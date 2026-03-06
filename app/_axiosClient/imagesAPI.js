import instance from "./axiosClient";
import instanceMutipart from "./axiosMutipart";

const upload = async (data) => {
    try {
        const rs = await instanceMutipart.post('/images/upload', data);
        return rs;
    } catch (error) {
        throw error
    }
}
const GetByProductID = async (id) => {
    try {
        const rs = await instance.get('images/getbyproductId/' + id);
        return rs;
    } catch (error) {
        throw error
    }
}
const deleteProduct_image = async (id) => {
    try {
        const rs = await instance.delete('images/delete/' + id);
    } catch (error) {

    }
}
export default {
    upload,
    GetByProductID,
    deleteProduct_image
}