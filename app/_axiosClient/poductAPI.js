import instance from "./axiosClient";
import instanceMutipart from "./axiosMutipart";

const fechProduct_sale = async () => {
    try {
        const res = await instance.get('/products/getsale');
        return res.data;
    } catch (error) {
        throw error
    }
}
const getProductByID = async (id) => {
    try {
        const rs = await instance.get('/productsmanage/detail/' + id);
        return rs
    } catch (error) {
        throw error
    }
}
const fechProduct_new = async () => {
    try {
        const res = await instance.get('/products/getnew');
        return res.data;
    } catch (error) {
        throw error
    }
}
const fech_defaut = async (slug) => {
    try {
        const res = await instance.get(`/public/products/${slug}`);
        return res.data;
    } catch (error) {
        throw error;
    }
}
const fech_all = async () => {
    try {
        const res = await instance.get('/public/products');

        return res.data;
    } catch (error) {

    }
}
const countProducts = async () => {
    try {
        const res = await instance.get('/products/count');
        return res.data
    } catch (error) {
        throw error
    }
}




const ProductDetail = async (slug) => {
    try {
        const rs = await instance.get(`/products/detail/${slug}`);
        return rs
    } catch (error) {
        throw error
    }
}


export default {
    fechProduct_sale,
    fech_all,
    fech_defaut,
    fechProduct_new,
    countProducts,
    getProductByID,
    ProductDetail
}