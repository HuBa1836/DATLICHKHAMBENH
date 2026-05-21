import api from './api';
const MedicalService = {
    // --- DÀNH CHO BỆNH NHÂN (Công khai) ---
    // Lấy tất cả dịch vụ (để hiện ở trang chủ hoặc trang danh sách dịch vụ)
    getAllServices: () => {
        return api.get('/patient/public/services');
    },
    // Lấy chi tiết 1 dịch vụ
    getServiceById: (id) => {
        return api.get(`/patient/public/services/${id}`);
    },
    // --- DÀNH CHO ADMIN (Yêu cầu đăng nhập ROLE_ADMIN) ---
    // Thêm mới hoặc cập nhật dịch vụ
    saveService: (serviceData) => {
        return api.post('/admin/services/save', serviceData);
    },
    // Xóa dịch vụ
    deleteService: (id) => {
        return api.delete(`/admin/services/delete/${id}`);
    }
};
export default MedicalService;