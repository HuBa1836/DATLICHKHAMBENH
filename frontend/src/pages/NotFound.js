import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const NotFound = ({ variant = 'patient' }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const primaryCta = variant === 'doctor'
        ? { to: '/doctor/dashboard', label: 'Về Dashboard' }
        : variant === 'admin'
            ? { to: '/admin/dashboard', label: 'Về Dashboard' }
            : { to: '/', label: 'Về Trang Chủ' };

    return (
        <div className="notfound-page py-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-9">
                        <div className="notfound-hero p-4 p-md-5 rounded-4 shadow-sm bg-white overflow-hidden position-relative">
                            <div className="notfound-bg-orb notfound-bg-orb-1" aria-hidden="true"></div>
                            <div className="notfound-bg-orb notfound-bg-orb-2" aria-hidden="true"></div>

                            <div className="d-flex flex-column flex-md-row align-items-md-center gap-4">
                                <div className="notfound-mark">
                                    <div className="notfound-badge">
                                        <i className="bi bi-exclamation-triangle-fill me-2"></i>404
                                    </div>
                                    <div className="notfound-title mt-3">Không tìm thấy trang</div>
                                    <div className="text-muted mt-2">
                                        Đường dẫn <span className="fw-semibold">{location.pathname}</span> không tồn tại hoặc đã được thay đổi.
                                    </div>
                                </div>

                                <div className="ms-md-auto d-flex flex-column gap-2 w-100" style={{ maxWidth: '340px' }}>
                                    <Link to={primaryCta.to} className="btn btn-primary btn-lg rounded-pill fw-bold shadow-sm">
                                        <i className="bi bi-house-door me-2"></i>{primaryCta.label}
                                    </Link>
                                    <button
                                        type="button"
                                        className="btn btn-outline-primary btn-lg rounded-pill fw-bold"
                                        onClick={() => navigate(-1)}
                                    >
                                        <i className="bi bi-arrow-left me-2"></i>Quay lại
                                    </button>
                                    <div className="small text-muted text-center mt-1">
                                        Nếu bạn nghĩ đây là lỗi, hãy thử tải lại trang hoặc liên hệ quản trị.
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="text-center mt-4 small text-muted">
                            Mẹo: Bạn có thể dùng menu trên đầu trang để tìm Chuyên khoa, Dịch vụ, Bác sĩ.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NotFound;

