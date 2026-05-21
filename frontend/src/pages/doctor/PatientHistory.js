// src/pages/doctor/PatientHistory.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
const PatientHistory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [history, setHistory] = useState([]);
    const [patientInfo, setPatientInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchHistoryData = async () => {
            try {
                // 1. Lấy thông tin lượt khám hiện tại
                const currentBooking = await api.get(`/doctor/bookings/${id}`);
                const phone = currentBooking.data.phoneNumber;
                setPatientInfo(currentBooking.data);
                // 2. Gọi API thật để lấy lịch sử theo số điện thoại
                const response = await api.get(`/doctor/patients/history?phone=${phone}`);
                setHistory(response.data);
            } catch (error) {
                console.error("Lỗi khi tải lịch sử khám từ server:", error);
                // Không fake data nữa, để history là mảng rỗng để hiển thị thông báo "Không tìm thấy"
                setHistory([]); 
            } finally {
                setLoading(false);
            }
        };
        fetchHistoryData();
    }, [id]);
    if (loading) return <div className="p-5 text-center">Đang tải lịch sử...</div>;
    return (
        <div className="container-fluid py-4">
            <button className="btn btn-link mb-3 text-decoration-none p-0" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left"></i> Quay lại danh sách
            </button>
            <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">
                    <h4 className="fw-bold text-primary mb-1">Lịch sử khám bệnh</h4>
                    {patientInfo && (
                        <p className="text-muted">
                            Bệnh nhân: <strong>{patientInfo.patientName}</strong> - SĐT: {patientInfo.phoneNumber}
                        </p>
                    )}
                </div>
            </div>
            <div className="timeline-container">
                {history.length > 0 ? (
                    history.map((item) => (
                        <div className="card border-0 shadow-sm rounded-4 mb-3 border-start border-primary border-4" key={item.id}>
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <h6 className="fw-bold mb-1">Ngày khám: {item.appointmentDate ? new Date(item.appointmentDate).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}</h6>
                                        <p className="mb-2 text-primary small">
                                            <i className="bi bi-hospital me-1"></i>{item.appointmentTime || 'Chưa cập nhật'}
                                        </p>
                                        <div className="bg-light p-2 rounded-3 small">
                                            <strong>Lý do khám:</strong> {item.reason || 'Chưa cập nhật'}
                                        </div>
                                        {item.status === 'COMPLETED' && item.reason && (
                                            <div className="mt-2 text-dark small">
                                                <strong>Kết quả/Ghi chú:</strong> {item.reason}
                                            </div>
                                        )}
                                    </div>
                                    <span className="badge bg-success-soft text-success rounded-pill px-3">Hoàn tất</span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                        <i className="bi bi-calendar-x fs-1 text-muted"></i>
                        <p className="mt-2 text-muted">Bệnh nhân này chưa có lịch sử khám trước đó.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
export default PatientHistory;
