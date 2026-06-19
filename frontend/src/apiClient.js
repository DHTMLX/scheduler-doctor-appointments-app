import axios from 'axios';
import { apiURL } from './env.js';
import { getToken, clearSession } from './auth/session.js';

const createApiClient = () => {
    const apiClient = axios.create({ baseURL: apiURL });

    apiClient.interceptors.request.use((config) => {
        const token = getToken();
        // The public /login endpoint never needs the token; attaching a stale
        // one is pointless and was a source of confusing failures.
        const isLogin = typeof config.url === 'string' && config.url.includes('/login');
        if (token && !isLogin) {
            config.headers.authorization = `Bearer ${token}`;
        }
        return config;
    });

    // Self-heal on auth failure: a stale/expired token clears the session and
    // sends the user back to login instead of leaving the app wedged.
    apiClient.interceptors.response.use(
        (response) => response,
        (error) => {
            if (error.response?.status === 401) {
                clearSession();
                if (!window.location.hash.startsWith('#/login')) {
                    window.location.hash = '#/login';
                }
            }
            return Promise.reject(error);
        }
    );

    return apiClient;
};

export default createApiClient;