import instance from "./axiosClient";


const fech_attributes = async () => {
    try {
        const rs = await instance.get('/attributes/');
        return rs
    } catch (error) {
        throw error
    }
}
const post_attribute = async (data) => {
    try {
        const rs = await instance.post('/attributes/addAttribute', data);
        return rs
    } catch (error) {
        throw error
    }
}
const post_attribute_value = async (data) => {
    try {
        const rs = await instance.post('/attributes/addatriproduct', data);
        return rs
    } catch (error) {
        throw error
    }
}
const fech_byproduct_id = async (id) => {
    try {
        const rs = await instance.get('/attributes/byproduct/' + id);
        return rs.data;
    } catch (error) {
        throw error;

    }
}
const delete_attributevalue = async (id) => {
    try {
        const rs = await instance.delete('/attributes/deleteValueAttribute/' + id);
        console.log(rs);

        return rs;
    } catch (error) {
        throw error
    }
}
export default {
    fech_attributes,
    post_attribute,
    post_attribute_value,
    fech_byproduct_id,
    delete_attributevalue
}