import instance from "./axiosClient";


const fech_post = async () => {
    try {
        const getll = await instance.get('posts');
        return getll.data;
    } catch (error) {
        throw error
    }

}
export default { fech_post };