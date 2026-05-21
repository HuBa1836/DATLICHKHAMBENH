import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import AuthService from '../../services/AuthService';
import { useToast } from '../../context/ToastContext';
const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { showToast } = useToast();
    const fromPath = location.state?.from?.pathname;
    const fromSearch = location.state?.from?.search || '';
    const fromTarget = fromPath ? `${fromPath}${fromSearch}` : '';
    const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        const data = await AuthService.login(username, password);
            // Gọi hàm login của Context để cập nhật trạng thái toàn cục cho App
            login(data);
            // Đợi 1 chút để localStorage kịp ghi dữ liệu trước khi chuyển trang
            setTimeout(() => {
                if (data.role === 'ROLE_ADMIN') {
                    navigate(fromPath?.startsWith('/admin') ? fromTarget : '/admin/dashboard');
                } else if (data.role === 'ROLE_DOCTOR') {
                    navigate(fromPath?.startsWith('/doctor') ? fromTarget : '/doctor/bookings');
                } else {
                    navigate(fromTarget || '/');
                }
            }, 100);
        } catch (err) {
            showToast({
                type: 'error',
                title: 'Đăng nhập thất bại',
                message: err.response?.data?.message || 'Tên đăng nhập hoặc mật khẩu không đúng'
            });
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-5">
                    <div className="card shadow border-0">
                        <div className="card-body p-5">
                            <h2 className="text-center mb-4">Đăng Nhập</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">Tên đăng nhập/Số điện thoại</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                        placeholder="Nhập tên đăng nhập hoặc số điện thoại..."
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label">Mật khẩu</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        placeholder="Nhập mật khẩu..."
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    className="btn btn-primary w-100 py-2"
                                    disabled={loading}
                                >
                                    {loading ? 'Đang kiểm tra...' : 'Đăng Nhập'}
                                </button>
                            </form>
                            <div className="text-center mt-3">
                                <p className="small">
                                    <Link to="/forgot-password" className="text-decoration-none">Quên mật khẩu?</Link>
                                </p>
                                <p className="small">
                                    Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
                                </p>
                                <Link to="/" className="text-muted small">Quay lại trang chủ</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Login;
