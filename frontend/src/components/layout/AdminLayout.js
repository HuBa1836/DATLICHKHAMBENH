import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../ui/Sidebar';

const pageTitles = {
    '/admin/dashboard': 'Tổng quan hệ thống',
    '/admin/doctors': 'Quản lý bác sĩ',
    '/admin/specialties': 'Quản lý chuyên khoa',
    '/admin/services': 'Quản lý dịch vụ',
    '/admin/news': 'Quản lý tin tức',
    '/admin/about': 'Quản lý Về chúng tôi',
    '/admin/facility-articles': 'Quản lý Cơ sở vật chất',
    '/admin/training-activities': 'Quản lý Hoạt động đào tạo',
    '/admin/nurse-space': 'Quản lý Không gian NSG',
    '/doctor/dashboard': 'Tổng quan bác sĩ',
    '/doctor/bookings': 'Lịch hẹn',
    '/doctor/patients': 'Bệnh nhân'
};

const AdminLayout = ({ role }) => {
    const location = useLocation();
    const isDoctor = role === 'ROLE_DOCTOR' || role === 'DOCTOR';
    const title = pageTitles[location.pathname] || (isDoctor ? 'Không gian bác sĩ' : 'Không gian quản trị');
    const today = new Date().toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    return (
        <div className="admin-main-wrapper">
            <Sidebar role={role} />
            <div className="admin-content-v2">
                <div className="admin-topbar">
                    <div>
                        <h1>{title}</h1>
                    </div>
                    <div className="admin-topbar-meta">
                        <i className="bi bi-calendar3"></i>
                        <span>{today}</span>
                    </div>
                </div>
                <div className="container-fluid px-0">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
