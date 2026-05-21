import api from './api';
const SpecialtyService = {
    // --- DÀNH CHO BỆNH NHÂN ---
    // Lấy danh sách tất cả chuyên khoa
    getAll: () => {
        return api.get('/patient/public/specialties');
    },
    // Trả về dữ liệu gộp: thông tin chuyên khoa và danh sách bác sĩ thuộc khoa đó
    getSpecialtyDetail: (id) => {
        return api.get(`/patient/public/specialties/${id}`);
    },
    // Lấy danh sách bác sĩ theo chuyên khoa (có phân trang)
    getDoctorsBySpecialty: (id, page = 0, size = 6) => {
        return api.get(`/patient/public/specialties/${id}/doctors?page=${page}&size=${size}`);
    },
    // --- DÀNH CHO ADMIN ---
    // Lưu chuyên khoa (Thêm mới hoặc Cập nhật)
    save: (specialtyData) => {
        return api.post('/admin/specialties/save', specialtyData);
    },
    // Xóa chuyên khoa
    delete: (id) => {
        return api.delete(`/admin/specialties/delete/${id}`);
    }
};
export default SpecialtyService;