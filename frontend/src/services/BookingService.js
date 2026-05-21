import api from './api';
const BookingService = {
    // 1. Lấy dữ liệu ban đầu cho Form (danh sách bác sĩ, chuyên khoa)
    // Dữ liệu này công khai nên không cần Auth
    getInitData: async () => {
        try {
            const response = await api.get('/patient/booking/init');
            return response.data;
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu khởi tạo lịch hẹn:", error);
            throw error;
        }
    },
    // 2. Gửi form đặt lịch
    saveBooking: async (bookingData) => {
        try {
            const payload = {
                doctorId: bookingData.doctorId ? Number(bookingData.doctorId) : null,
                patientName: bookingData.patientName,
                patientPhone: bookingData.phoneNumber,
                birthDate: bookingData.birthDate,
                address: bookingData.address,
                appointmentDate: bookingData.appointmentDate,
                appointmentTime: bookingData.appointmentTime,
                reason: bookingData.reason
            };
            const response = await api.post('/patient/booking/save', payload);
            return response.data; // Trả về { status: 'success', message: '...' }
        } catch (error) {
            console.error("Lỗi khi lưu lịch hẹn:", error);
            throw error;
        }
    },
    // 2b. Lịch hẹn của tôi (bệnh nhân đã đăng nhập)
    getMyAppointments: async () => {
        try {
            const response = await api.get('/patient/booking/my');
            return response.data;
        } catch (error) {
            console.error("Lỗi khi lấy lịch hẹn của tôi:", error);
            throw error;
        }
    },
    // 3. Dành cho bác sĩ: Xem toàn bộ lịch hẹn
    // Cần kiểm tra kỹ quyền DOCTOR
    cancelMyAppointment: async (id) => {
        try {
            const response = await api.put(`/patient/booking/${id}/cancel`);
            return response.data;
        } catch (error) {
            console.error("Lỗi khi hủy lịch hẹn:", error);
            throw error;
        }
    },
    getAllByDoctor: async () => {
        try {
            const response = await api.get('/doctor/bookings');
            return response.data;
        } catch (error) {
            console.error("Lỗi khi lấy danh sách lịch hẹn của bác sĩ:", error);
            throw error;
        }
    },
    // 4. (Gợi ý thêm) Lấy chi tiết một lịch hẹn cụ thể
    getBookingDetail: async (id) => {
        const response = await api.get(`/doctor/bookings/${id}`);
        return response.data;
    }
};
export default BookingService;
