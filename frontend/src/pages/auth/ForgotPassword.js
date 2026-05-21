import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
const ForgotPassword = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1); // 1: input, 2: verification, 3: success
    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const navigate = useNavigate();
    const { showToast } = useToast();

    const handleSendCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            // Simulate API call to send verification code
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            showToast({
                type: 'success',
                title: 'Gửi mã thành công',
                message: `Mã xác minh đã được gửi đến số điện thoại ${phoneNumber}`,
                durationMs: 3000
            });
            
            setStep(2);
        } catch (err) {
            showToast({
                type: 'error',
                title: 'Gửi mã thất bại',
                message: 'Không thể gửi mã xác minh. Vui lòng thử lại.'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            // Simulate verification
            if (verificationCode === '123456') {
                setStep(3);
                showToast({
                    type: 'success',
                    title: 'Xác minh thành công',
                    message: 'Vui lòng đặt lại mật khẩu mới.',
                    durationMs: 3000
                });
            } else {
                throw new Error('Mã xác minh không chính xác');
            }
        } catch (err) {
            showToast({
                type: 'error',
                title: 'Xác minh thất bại',
                message: err.message || 'Mã xác minh không chính xác.'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        
        if (newPassword !== confirmPassword) {
            showToast({
                type: 'error',
                title: 'Lỗi',
                message: 'Mật khẩu xác nhận không khớp.'
            });
            return;
        }
        
        setLoading(true);
        
        try {
            // Simulate API call to reset password
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            showToast({
                type: 'success',
                title: 'Đặt lại mật khẩu thành công',
                message: 'Mật khẩu của bạn đã được cập nhật. Đang chuyển đến trang đăng nhập...',
                durationMs: 3000
            });
            
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            showToast({
                type: 'error',
                title: 'Đặt lại mật khẩu thất bại',
                message: 'Không thể cập nhật mật khẩu. Vui lòng thử lại.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-5">
                    <div className="card shadow border-0">
                        <div className="card-body p-5">
                            <h2 className="text-center mb-4">
                                {step === 1 && 'Quên Mật Khẩu'}
                                {step === 2 && 'Xác Minh Mã'}
                                {step === 3 && 'Đặt Lại Mật Khẩu'}
                            </h2>
                            
                            {step === 1 && (
                                <form onSubmit={handleSendCode}>
                                    <div className="mb-3">
                                        <label className="form-label">Số điện thoại</label>
                                        <input
                                            type="tel"
                                            className="form-control"
                                            value={phoneNumber}
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                            required
                                            placeholder="Nhập số điện thoại của bạn..."
                                            pattern="[0-9]{10}"
                                        />
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn btn-primary w-100 py-2"
                                        disabled={loading}
                                    >
                                        {loading ? 'Đang gửi...' : 'Gửi mã xác minh'}
                                    </button>
                                </form>
                            )}
                            
                            {step === 2 && (
                                <form onSubmit={handleVerifyCode}>
                                    <div className="mb-3">
                                        <label className="form-label">Mã xác minh</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={verificationCode}
                                            onChange={(e) => setVerificationCode(e.target.value)}
                                            required
                                            placeholder="Nhập mã 6 số..."
                                            maxLength={6}
                                        />
                                        <small className="text-muted">
                                            Mã đã được gửi đến số điện thoại {phoneNumber}
                                        </small>
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn btn-primary w-100 py-2"
                                        disabled={loading}
                                    >
                                        {loading ? 'Đang xác minh...' : 'Xác minh'}
                                    </button>
                                    <button 
                                        type="button" 
                                        className="btn btn-outline-secondary w-100 py-2 mt-2"
                                        onClick={() => setStep(1)}
                                    >
                                        Quay lại
                                    </button>
                                </form>
                            )}
                            
                            {step === 3 && (
                                <form onSubmit={handleResetPassword}>
                                    <div className="mb-3">
                                        <label className="form-label">Mật khẩu mới</label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            required
                                            placeholder="Nhập mật khẩu mới..."
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="form-label">Xác nhận mật khẩu mới</label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                            placeholder="Nhập lại mật khẩu mới..."
                                        />
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn btn-success w-100 py-2"
                                        disabled={loading}
                                    >
                                        {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                                    </button>
                                </form>
                            )}
                            
                            <div className="text-center mt-3">
                                <p className="small">
                                    <Link to="/login" className="text-decoration-none">Quay lại đăng nhập</Link>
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

export default ForgotPassword;
