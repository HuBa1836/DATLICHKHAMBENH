import axios from 'axios';
const API_URL = '/api/auth';
const login = async (username, password) => {
    const response = await axios.post(`${API_URL}/login`, { username, password });
    // Nếu có token trả về, lưu ngay vào localStorage
    if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
        // Lưu cả object user để các component khác dùng hiển thị tên, email
        localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data; 
};
const register = async (userData) => {
    const response = await axios.post(`${API_URL}/register`, userData);
    return response.data;
};
const AuthService = {
    login,
    register
};
export default AuthService;