import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,

    webpack: (config) => {
        config.resolve.alias["@"] = path.resolve(__dirname, "app");
        config.resolve.alias["@/api"] = path.resolve(__dirname, "app/_axiosClient");

        return config;
    },

    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'mycv.info.vn',
                port: '',
                pathname: '/uploads/products/**',
            },
            {
                protocol: 'https',
                hostname: 'template.canva.com',
                port: '',
                pathname: '/**',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '8080',
                pathname: '/api/public/products/image/**',
            }

        ],
    },
};

export default nextConfig;