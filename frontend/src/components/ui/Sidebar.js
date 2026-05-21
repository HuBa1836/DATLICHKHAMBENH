import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ role }) => {
    const { user, logout } = useAuth();
    
    if (!role) return <div className="admin-sidebar p-3">Đang tải...</div>;

    const isAdmin = role === 'ROLE_ADMIN' || role === 'ADMIN';
    const displayRole = role.replace('ROLE_', '').toLowerCase();
    
    // Lấy tên người dùng từ user object
    const userName = user?.fullName || user?.username || 'Người dùng';

    const adminLinks = [
        { to: '/admin/doctors', icon: 'bi-person-gear', label: 'Bác sĩ' },
        { to: '/admin/specialties', icon: 'bi-hospital', label: 'Chuyên khoa' },
        { to: '/admin/services', icon: 'bi-briefcase', label: 'Dịch vụ' },
        { to: '/admin/news', icon: 'bi-newspaper', label: 'Tin tức' },
        { to: '/admin/about', icon: 'bi-info-circle', label: 'Về chúng tôi' },
        { to: '/admin/facility-articles', icon: 'bi-building', label: 'Cơ sở vật chất' },
        { to: '/admin/training-activities', icon: 'bi-mortarboard', label: 'Hoạt động đào tạo' },
        { to: '/admin/nurse-space', icon: 'bi-heart-pulse', label: 'Không gian NSG' }
    ];

    const doctorLinks = [
        { to: '/doctor/bookings', icon: 'bi-calendar-check', label: 'Lịch hẹn' },
        { to: '/doctor/patients', icon: 'bi-people', label: 'Bệnh nhân' }
    ];

    const links = isAdmin ? adminLinks : doctorLinks;

    return (
        <aside className="admin-sidebar">
            <div>
                <img 
                    src="https://benhviennamsaigon.com/wp-content/uploads/2024/12/logo_footer.svg" 
                    alt="Logo" 
                    style={{ 
                        maxWidth: '100%', 
                        height: 'auto', 
                        display: 'block' 
                    }}
                />
            </div>

            <div className="sidebar-section-label"></div>
            <nav className="sidebar-nav">
                <NavLink to={`/${displayRole}/dashboard`} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                    <span className="sidebar-icon"><i className="bi bi-speedometer2"></i></span>
                    <span>Tổng quan</span>
                </NavLink>
                {links.map((item) => (
                    <NavLink key={item.to} to={item.to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                        <span className="sidebar-icon"><i className={`bi ${item.icon}`}></i></span>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-user-card">
                <div className="sidebar-user-icon"><i className="bi bi-person-circle"></i></div>
                <div>
                    <div className="fw-bold">{userName}</div>
                    <div className="small opacity-75">{isAdmin ? 'Quản trị viên' : 'Bác sĩ'}</div>
                </div>
            </div>

            <a href="/login" className="sidebar-link sidebar-logout" onClick={(e) => {
                e.preventDefault();
                logout();
                window.location.href = '/login';
            }}>
                <span className="sidebar-icon"><i className="bi bi-box-arrow-right"></i></span>
                <span>Đăng xuất</span>
            </a>
        </aside>
    );
};

export default Sidebar;
