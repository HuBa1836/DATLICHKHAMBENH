import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthService from '../../services/AuthService';
import { useToast } from '../../context/ToastContext';
const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: '',
        email: '',
        phoneNumber: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { showToast } = useToast();
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate passwords match
        if (formData.password !== formData.confirmPassword) {
            showToast({
                type: 'error',
                title: 'Lỗi xác nhận',
                message: 'Mật khẩu và xác nhận mật khẩu không khớp.',
                durationMs: 3000
            });
            return;
        }
        
        // Validate password length
        if (formData.password.length < 6) {
            showToast({
                type: 'error',
                title: 'Lỗi mật khẩu',
                message: 'Mật khẩu phải có ít nhất 6 ký tự.',
                durationMs: 3000
            });
            return;
        }
        
        setLoading(true);
        try {
            // Gọi đến API register của AuthService
            const response = await AuthService.register(formData);
            // Nếu Backend trả về chuỗi "Đăng ký thành công!"
            if (response.includes("thành công")) {
                showToast({
                    type: 'success',
                    title: 'Đăng ký thành công',
                    message: 'Tài khoản của bạn đã được tạo. Đang chuyển sang trang đăng nhập...',
                    durationMs: 3000
                });
                setTimeout(() => navigate('/login'), 700);
            } else {
                showToast({ type: 'error', title: 'Đăng ký thất bại', message: response });
            }
        } catch (err) {
            showToast({
                type: 'error',
                title: 'Đăng ký thất bại',
                message: err.response?.data?.message || 'Đã có lỗi xảy ra khi đăng ký'
            });
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card shadow border-0">
                        <div className="card-body p-5">
                            <h2 className="text-center mb-4">Đăng Ký Tài Khoản</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">Họ và tên *</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        className="form-control"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nguyễn Văn A"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="example@gmail.com"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Số điện thoại *</label>
                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        className="form-control"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nhập số điện thoại..."
                                        pattern="[0-9]{10}"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Tên đăng nhập *</label>
                                    <input
                                        type="text"
                                        name="username"
                                        className="form-control"
                                        value={formData.username}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nhập username..."
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Mật khẩu *</label>
                                    <input
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nhập mật khẩu..."
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label">Xác nhận mật khẩu *</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        className="form-control"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nhập lại mật khẩu..."
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    className="btn btn-success w-100 py-2 fw-bold"
                                    disabled={loading}
                                >
                                    {loading ? 'Đang xử lý...' : 'Tạo tài khoản'}
                                </button>
                            </form>
                            <div className="text-center mt-3">
                                <p className="small">
                                    Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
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
export default Register;
