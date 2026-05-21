import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

class TrainingActivityService {
    // Get all active training activities (for public view)
    async getAllActiveTrainingActivities() {
        try {
            const response = await axios.get(`${API_BASE_URL}/training-activities`);
            return response.data;
        } catch (error) {
            console.error('Error fetching active training activities:', error);
            throw error;
        }
    }

    // Get all training activities (for admin)
    async getAllTrainingActivities() {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/training-activities/all`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching all training activities:', error);
            throw error;
        }
    }

    // Get training activity by ID
    async getTrainingActivityById(id) {
        try {
            const response = await axios.get(`${API_BASE_URL}/training-activities/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching training activity:', error);
            throw error;
        }
    }

    // Create new training activity (admin only)
    async createTrainingActivity(trainingActivity) {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_BASE_URL}/training-activities`, trainingActivity, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error creating training activity:', error);
            throw error;
        }
    }

    // Update training activity (admin only)
    async updateTrainingActivity(id, trainingActivity) {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_BASE_URL}/training-activities/${id}`, trainingActivity, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error updating training activity:', error);
            throw error;
        }
    }

    // Delete training activity (admin only)
    async deleteTrainingActivity(id) {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_BASE_URL}/training-activities/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return true;
        } catch (error) {
            console.error('Error deleting training activity:', error);
            throw error;
        }
    }
}

const trainingActivityService = new TrainingActivityService();

export default trainingActivityService;
