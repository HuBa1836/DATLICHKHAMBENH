import api from './api';
const NewsService = {
    // --- DÀNH CHO BỆNH NHÂN (Public) ---
    // Lấy danh sách tất cả tin tức
    getAllNews: () => {
        return api.get('/patient/public/news');
    },
    // Lấy chi tiết bài viết theo ID
    getNewsById: (id) => {
        return api.get(`/patient/public/news/${id}`);
    },
    // --- DÀNH CHO ADMIN (Cần quyền ROLE_ADMIN) ---
    // Lưu bài viết (Tạo mới hoặc Cập nhật)
    saveNews: (newsData) => {
        return api.post('/admin/news/save', newsData);
    },
    // Xóa bài viết
    deleteNews: (id) => {
        return api.delete(`/admin/news/delete/${id}`);
    }
};
export default NewsService;