import axios from 'axios';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5199/api',
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true, // <--- разрешает куки
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('authUser');
        }
        return Promise.reject(error);
    }
);

export default apiClient;