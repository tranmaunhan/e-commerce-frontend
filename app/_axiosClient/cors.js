// lib/cors.js
import Cors from 'cors';
import initMiddleware from './init-middleware.js';

const cors = initMiddleware(
    Cors({
        origin: 'http://localhost:3000',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    })
);

export default cors;
