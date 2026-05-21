import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import './ProfileInfo.css';

const ProfileInfo = () => {
    const { user } = useContext(AuthContext);
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [profileData, setProfileData] = useState({
        fullName: '',
        email: '',
        birthDate: '',
        address: '',
        phoneNumber: '',
        username: ''
    });

    const [passwordData, setPasswordData] = useState({
        newPassword: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchProfileData = useCallback(async () => {
        try {
            const response = await api.get('/patient/profile');

            if (response.data) {
                setProfileData({
                    fullName: response.data.fullName || '',
                    email: response.data.email || '',
                    birthDate: response.data.birthDate ? response.data.birthDate.split('T')[0] : '',
                    address: response.data.address || '',
                    phoneNumber: response.data.phoneNumber || '',
                    username: response.data.username || ''
                });
            } else {
                showToast({ message: 'Không thể tải thông tin cá nhân', type: 'error' });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            showToast({ message: 'Lỗi khi tải thông tin cá nhân', type: 'error' });
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchProfileData();
    }, [user, navigate, fetchProfileData]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const response = await api.put('/patient/profile', profileData);

            if (response.data) {
                showToast({ message: 'Cập nhật thông tin thành công!', type: 'success' });
                fetchProfileData(); // Refresh data
            } else {
                showToast({ message: 'Cập nhật thông tin thất bại', type: 'error' });
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            showToast({ message: error.response?.data?.message || 'Lỗi khi cập nhật thông tin', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showToast({ message: 'Mật khẩu xác nhận không khớp', type: 'error' });
            return;
        }

        if (passwordData.newPassword.length < 6) {
            showToast({ message: 'Mật khẩu phải có ít nhất 6 ký tự', type: 'error' });
            return;
        }

        setSaving(true);

        try {
            const response = await api.put('/patient/profile/password', { 
                newPassword: passwordData.newPassword 
            });

            if (response.data) {
                showToast({ message: 'Đổi mật khẩu thành công!', type: 'success' });
                setPasswordData({ newPassword: '', confirmPassword: '' });
            } else {
                showToast({ message: 'Đổi mật khẩu thất bại', type: 'error' });
            }
        } catch (error) {
            console.error('Error updating password:', error);
            showToast({ message: error.response?.data?.message || 'Lỗi khi đổi mật khẩu', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-container">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="profile-card">
                            <div className="profile-header">
                                <h2 className="profile-title">Thông tin cá nhân</h2>
                                <p className="profile-subtitle">Quản lý thông tin tài khoản của bạn</p>
                            </div>

                            {/* Thông tin cá nhân */}
                            <div className="profile-section">
                                <h3 className="section-title">Thông tin cá nhân</h3>
                                <form onSubmit={handleProfileSubmit}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Tên đăng nhập</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={profileData.username}
                                                disabled
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Họ tên *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="fullName"
                                                value={profileData.fullName}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Email *</label>
                                            <input
                                                type="email"
                                                className="form-control"
                                                name="email"
                                                value={profileData.email}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Ngày sinh</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                name="birthDate"
                                                value={profileData.birthDate}
                                                onChange={handleInputChange}
                                                max={new Date().toISOString().split('T')[0]}
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Địa chỉ</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="address"
                                            value={profileData.address}
                                            onChange={handleInputChange}
                                            placeholder="Nhập địa chỉ của bạn"
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label">Số điện thoại</label>
                                        <input
                                            type="tel"
                                            className="form-control"
                                            name="phoneNumber"
                                            value={profileData.phoneNumber}
                                            onChange={handleInputChange}
                                            placeholder="Nhập số điện thoại"
                                            pattern="[0-9]{10,11}"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary profile-btn"
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Đang lưu...
                                            </>
                                        ) : (
                                            'Cập nhật thông tin'
                                        )}
                                    </button>
                                </form>
                            </div>

                            {/* Đổi mật khẩu */}
                            <div className="profile-section">
                                <h3 className="section-title">Đổi mật khẩu</h3>
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label">Mật khẩu mới *</label>
                                        <div className="input-group">
                                            <input
                                                type={showNewPassword ? "text" : "password"}
                                                className="form-control"
                                                name="newPassword"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordChange}
                                                required
                                                minLength="6"
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                            >
                                                <i className={`bi ${showNewPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label">Xác nhận mật khẩu mới *</label>
                                        <div className="input-group">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                className="form-control"
                                                name="confirmPassword"
                                                value={passwordData.confirmPassword}
                                                onChange={handlePasswordChange}
                                                required
                                                minLength="6"
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-warning profile-btn"
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Đang xử lý...
                                            </>
                                        ) : (
                                            'Đổi mật khẩu'
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileInfo;
