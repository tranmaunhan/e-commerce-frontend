import axios from "axios";
import Cookies from "js-cookie"; // 1. Import thư viện js-cookie

const instanceMutipart = axios.create({
    baseURL: 'https://mycv.info.vn/api',
    timeout: 15000,
    headers: {
        'Accept': 'application/json',

        'Content-Type': 'multipart/form-data'
    }
});

instanceMutipart.interceptors.request.use(
    (config) => {
        const token = Cookies.get('__access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default instanceMutipart;