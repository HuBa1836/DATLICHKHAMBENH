import api from './api';
const DoctorService = {
    // --- DÀNH CHO BỆNH NHÂN (Public - Không cần login) ---
    // Lấy danh sách bác sĩ có phân trang
    getAllDoctors: (page, size) => {
        return api.get(`/patient/public/doctors?page=${page}&size=${size}`);
    },
    // Lấy chi tiết 1 bác sĩ (Khắc phục lỗi 404)
    getDoctorById: (id) => {
        return api.get(`/patient/public/doctors/${id}`);
    },
    // Lấy danh sách bác sĩ theo chuyên khoa
    getDoctorsBySpecialty: (specialtyId, page = 0, size = 6) => {
        // Sửa lại endpoint để khớp với @GetMapping("/specialties/{id}/doctors") ở Backend
        return api.get(`/patient/public/specialties/${specialtyId}/doctors?page=${page}&size=${size}`);
    },
    // Tìm kiếm bác sĩ theo từ khóa
    searchDoctors: (keyword, page = 0, size = 100) => {
        return api.get(`/patient/public/doctors/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
    },
    // --- DÀNH CHO ADMIN (Cần quyền ROLE_ADMIN) ---
    // Lưu bác sĩ (Thêm mới/Cập nhật)
    saveDoctor: (doctorData) => {
        return api.post('/admin/doctors/save', doctorData);
    },
    // Xóa bác sĩ
    deleteDoctor: (id) => {
        return api.delete(`/admin/doctors/delete/${id}`);
    },
    // Lấy thống kê cho Dashboard Admin
    getAdminStats: () => {
        return api.get('/admin/dashboard');
    }
};
export default DoctorService;