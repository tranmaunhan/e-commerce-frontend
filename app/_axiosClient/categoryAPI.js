import instance from "./axiosClient";


const fech_categories = async () => {
    try {
        const result = await instance.get('/public/categories');
        return result.data;
    } catch (error) {
        throw error

    }
}

export default {
    fech_categories,
 
  
}