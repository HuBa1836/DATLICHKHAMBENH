import React, { createContext, useState, useEffect, useContext } from 'react';
// Khởi tạo Context
export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        // Kiểm tra xem có user trong localStorage không khi load lại trang
        const initAuth = () => {
            try {
                const savedUser = localStorage.getItem('user');
                if (savedUser) {
                    // Thêm kiểm tra dữ liệu hợp lệ trước khi parse
                    const parsedUser = JSON.parse(savedUser);
                    setUser(parsedUser);
                }
            } catch (err) {
                console.error("Lỗi khi đọc dữ liệu đăng nhập:", err);
                localStorage.removeItem('user'); // Xóa nếu dữ liệu bị hỏng
            } finally {
                setLoading(false);
            }
        };
        initAuth();
    }, []);
    // Hàm đăng nhập: Lưu vào state và localStorage
    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };
    // Hàm đăng xuất: Xóa sạch dấu vết
    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token'); // Xóa thêm token nếu Bang có dùng JWT
    };
    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {/* Chỉ render ứng dụng khi đã kiểm tra xong trạng thái đăng nhập */}
            {!loading && children}
        </AuthContext.Provider>
    );
};
// Custom hook để sử dụng Auth nhanh hơn ở các component khác
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth phải được sử dụng trong AuthProvider");
    }
    return context;
};