import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
const ProtectedRoute = ({ allowedRoles }) => {
    const location = useLocation();
    // 1. Lấy thông tin an toàn từ localStorage
    const getUser = () => {
        try {
            const userJson = localStorage.getItem('user');
            return userJson ? JSON.parse(userJson) : null;
        } catch (e) {
            return null;
        }
    };
    const user = getUser();
    // 2. Chưa đăng nhập: Lưu lại trang định vào để sau khi login xong thì quay lại (state: { from: location })
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    // 3. Kiểm tra quyền hạn
    // Lưu ý: user.role phải là 'ROLE_ADMIN' hoặc 'ROLE_DOCTOR' tùy theo Backend trả về
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }
    // 4. Mọi thứ ổn: Cho phép truy cập
    return <Outlet />;
};
export default ProtectedRoute;