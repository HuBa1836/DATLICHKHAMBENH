import api from './api';

const AboutContentService = {
    // Lấy nội dung trang About
    getAboutContent: async () => {
        const response = await api.get('/about');
        return response.data;
    },

    // Cập nhật nội dung trang About
    updateAboutContent: async (content) => {
        const response = await api.put('/about', content);
        return response.data;
    }
};

export default AboutContentService;
