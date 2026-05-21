import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

class NurseSpaceService {
    // Get all active nurse spaces (for public view)
    async getAllActiveNurseSpaces() {
        try {
            const response = await axios.get(`${API_BASE_URL}/nurse-space`);
            return response.data;
        } catch (error) {
            console.error('Error fetching active nurse spaces:', error);
            throw error;
        }
    }

    // Get active nurse space (for public view)
    async getActiveNurseSpace() {
        try {
            const response = await axios.get(`${API_BASE_URL}/nurse-space/active`);
            return response.data;
        } catch (error) {
            console.error('Error fetching active nurse space:', error);
            throw error;
        }
    }

    // Get nurse space by ID
    async getNurseSpaceById(id) {
        try {
            const response = await axios.get(`${API_BASE_URL}/nurse-space/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching nurse space:', error);
            throw error;
        }
    }

    // Create new nurse space (admin only)
    async createNurseSpace(nurseSpace) {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_BASE_URL}/nurse-space`, nurseSpace, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error creating nurse space:', error);
            throw error;
        }
    }

    // Update nurse space (admin only)
    async updateNurseSpace(id, nurseSpace) {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_BASE_URL}/nurse-space/${id}`, nurseSpace, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error updating nurse space:', error);
            throw error;
        }
    }

    // Delete nurse space (admin only)
    async deleteNurseSpace(id) {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_BASE_URL}/nurse-space/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return true;
        } catch (error) {
            console.error('Error deleting nurse space:', error);
            throw error;
        }
    }
}

const nurseSpaceService = new NurseSpaceService();

export default nurseSpaceService;
