import axios from 'axios';
const API_BASE_URL = "/api";
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});
api.interceptors.request.use(
    (config) => {
        // Lấy token trực tiếp từ localStorage (chỗ mà AuthService vừa lưu vào)
        const token = localStorage.getItem('token');
        if (token) {
            // Chuyển sang dùng Bearer Auth thay vì Basic Auth
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            console.error("Lỗi xác thực: Bạn không có quyền hoặc token hết hạn.");
            // Nếu muốn, có thể thêm: window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
export default api;