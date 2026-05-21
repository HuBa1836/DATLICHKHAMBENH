import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

const Header = () => {
    const [specialties, setSpecialties] = useState([]);
    const [services, setServices] = useState([]);
    const [isScrolled, setIsScrolled] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMenuData = async () => {
            try {
                const res = await api.get('/patient/public/init-menu');
                if (res.data) {
                    setSpecialties(res.data.specialties || []);
                    setServices(res.data.services || []);
                }
            } catch (err) {
                console.error('Lỗi khi tải menu:', err);
            }
        };

        fetchMenuData();
    }, []);

    useEffect(() => {
        let raf = 0;
        const onScroll = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                setIsScrolled(window.scrollY > 10);
            });
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    const handleLogout = (e) => {
        e.preventDefault();
        if (window.confirm('Bạn có chắc chắn muốn đăng xuất?')) {
            logout();
            navigate('/login');
        }
    };

    const getPrimaryPortalLink = () => {
        if (!user) return '/login';
        if (user.role === 'ROLE_ADMIN') return '/admin/dashboard';
        if (user.role === 'ROLE_DOCTOR') return '/doctor/bookings';
        return '/my-appointments';
    };

    const getPrimaryPortalLabel = () => {
        if (!user) return 'Đăng nhập';
        if (user.role === 'ROLE_ADMIN') return 'Trang quản trị';
        if (user.role === 'ROLE_DOCTOR') return 'Trang bác sĩ';
        return 'Lịch hẹn của tôi';
    };

    return (
        <header className="main-header">
            <div className="top-bar d-none d-lg-block">
                <div className="container d-flex justify-content-between align-items-center py-2">
                    <div className="contact-info">
                        <span className="me-4">
                            <i className="bi bi-telephone-fill me-1"></i> Hotline: <strong>1800 6767</strong>
                        </span>
                        <span>
                            <i className="bi bi-envelope-fill me-1"></i> benhviennamsaigon.com
                        </span>
                    </div>
                    <div className="auth-links">
                        {user ? (
                            <div className="dropdown d-inline-block">
                                <div
                                    className="user-profile-header px-3 py-1 rounded-pill bg-white cursor-pointer d-flex align-items-center gap-2 shadow-sm"
                                    data-bs-toggle="dropdown"
                                >
                                    <i className="bi bi-person-circle text-primary fs-5"></i>
                                    <span className="fw-bold text-dark small">Xin chào, {user.fullName}</span>
                                    <i className="bi bi-chevron-down small"></i>
                                </div>
                                <ul className="dropdown-menu dropdown-menu-end shadow border-0">
                                    <li>
                                        <Link className="dropdown-item py-2" to={getPrimaryPortalLink()}>
                                            <i className="bi bi-person-lines-fill me-2"></i>{getPrimaryPortalLabel()}
                                        </Link>
                                    </li>
                                    {user.role === 'ROLE_PATIENT' && (
                                        <li>
                                            <Link className="dropdown-item py-2" to="/profile">
                                                <i className="bi bi-person-gear me-2"></i>Thông tin cá nhân
                                            </Link>
                                        </li>
                                    )}
                                    <li><hr className="dropdown-divider" /></li>
                                    <li>
                                        <button onClick={handleLogout} className="dropdown-item py-2 text-danger fw-bold">
                                            <i className="bi bi-box-arrow-right me-2"></i>Đăng xuất
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <Link to="/login" className="text-decoration-none fw-bold text-primary small">
                                <i className="bi bi-box-arrow-in-right me-1"></i> Đăng nhập / Đăng ký
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <nav className={`navbar navbar-expand-lg navbar-light sticky-top hospital-nav ${isScrolled ? 'is-scrolled' : ''}`}>
                <div className="container">
                    <Link className="navbar-brand" to="/">
                        <img
                            src="https://benhviennamsaigon.com/wp-content/uploads/2024/12/logo.png"
                            alt="Logo"
                            height="55"
                            className="d-inline-block align-top brand-logo"
                        />
                    </Link>
                    <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="collapse navbar-collapse" id="mainNav">
                        <ul className="navbar-nav mx-auto text-uppercase">
                            <li className="nav-item">
                                <NavLink className="nav-link fw-bold nav-link-anim" to="/" end>Trang Chủ</NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link fw-bold nav-link-anim" to="/about">Về chúng tôi</NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link fw-bold nav-link-anim" to="/doctors">Bác sĩ</NavLink>
                            </li>
                            <li className="nav-item dropdown">
                                <span className="nav-link dropdown-toggle fw-bold" role="button" data-bs-toggle="dropdown" style={{ cursor: 'pointer' }}>
                                    Chuyên khoa
                                </span>
                                <ul className="dropdown-menu border-0 shadow dropdown-menu-anim">
                                    {specialties.length > 0 ? specialties.map((spec) => (
                                        <li key={spec.id}>
                                            <Link className="dropdown-item fw-semibold" to={`/specialties/${spec.id}`}>{spec.name}</Link>
                                        </li>
                                    )) : <li className="dropdown-item disabled small text-muted">Đang cập nhật...</li>}
                                </ul>
                            </li>
                            <li className="nav-item dropdown">
                                <span className="nav-link dropdown-toggle fw-bold" role="button" data-bs-toggle="dropdown" style={{ cursor: 'pointer' }}>
                                    Dịch vụ
                                </span>
                                <ul className="dropdown-menu border-0 shadow dropdown-menu-anim">
                                    {services.length > 0 ? services.map((service) => (
                                        <li key={service.id}>
                                            <Link className="dropdown-item fw-semibold" to={`/services/${service.id}`}>{service.name}</Link>
                                        </li>
                                    )) : <li className="dropdown-item disabled small text-muted">Đang cập nhật...</li>}
                                </ul>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link fw-bold nav-link-anim" to="/news">Tin tức</NavLink>
                            </li>
                        </ul>
                        <div className="d-flex align-items-center ms-lg-3">
                            <Link to="/booking" className="btn btn-booking rounded-pill px-4 py-2">
                                <i className="bi bi-calendar-check me-2"></i>Đặt lịch hẹn
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
};

export default Header;
