import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

class FacilityArticleService {
    // Get all active facility articles (for public view)
    async getAllActiveFacilityArticles() {
        try {
            const response = await axios.get(`${API_BASE_URL}/facility-articles`);
            return response.data;
        } catch (error) {
            console.error('Error fetching active facility articles:', error);
            throw error;
        }
    }

    // Get all facility articles (for admin)
    async getAllFacilityArticles() {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/facility-articles/all`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching all facility articles:', error);
            throw error;
        }
    }

    // Get facility article by ID
    async getFacilityArticleById(id) {
        try {
            const response = await axios.get(`${API_BASE_URL}/facility-articles/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching facility article:', error);
            throw error;
        }
    }

    // Create new facility article (admin only)
    async createFacilityArticle(facilityArticle) {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_BASE_URL}/facility-articles`, facilityArticle, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error creating facility article:', error);
            throw error;
        }
    }

    // Update facility article (admin only)
    async updateFacilityArticle(id, facilityArticle) {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_BASE_URL}/facility-articles/${id}`, facilityArticle, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error updating facility article:', error);
            throw error;
        }
    }

    // Delete facility article (admin only)
    async deleteFacilityArticle(id) {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_BASE_URL}/facility-articles/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return true;
        } catch (error) {
            console.error('Error deleting facility article:', error);
            throw error;
        }
    }
}

const facilityArticleService = new FacilityArticleService();

export default facilityArticleService;
