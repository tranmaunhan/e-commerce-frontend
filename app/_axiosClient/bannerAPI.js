import instance from "./axiosClient";

const Banner = async () => {
    try {
        const result = await instance.get('/banner/slide');
        return result.data;
    } catch (error) {
        throw error;

    }
}

const Poster = async () => {
    try {
        const result = await instance.get('/banner/poster');
        return result.data;
    } catch (error) {
        throw error;

    }
}
export default {
    Banner, Poster
}