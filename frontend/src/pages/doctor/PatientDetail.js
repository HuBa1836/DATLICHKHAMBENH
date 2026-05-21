import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
const PatientDetail = () => {
    const { id } = useParams();
    const [patient, setPatient] = useState(null);
    const navigate = useNavigate();
    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const response = await api.get(`/doctor/bookings/${id}`);
                setPatient(response.data);
            } catch (error) {
                console.error("Lỗi tải chi tiết:", error);
            }
        };
        fetchDetail();
    }, [id]);
    if (!patient) return <div className="p-5 text-center">Đang tải dữ liệu...</div>;
    return (
        <div className="container py-4">
            <button className="btn btn-link mb-3 text-decoration-none" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left"></i> Quay lại
            </button>
            <div className="card shadow-sm border-0 rounded-4 p-4">
                <h3 className="text-primary fw-bold mb-4">Hồ Sơ Chi Tiết</h3>
                <div className="row">
                    <div className="col-md-6 mb-3">
                        <label className="text-muted small">Họ và Tên</label>
                        <p className="fw-bold fs-5">{patient.patientName}</p>
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="text-muted small">Số điện thoại</label>
                        <p className="fw-bold fs-5">{patient.phoneNumber || 'Chưa cập nhật'}</p>
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="text-muted small">Ngày sinh</label>
                        <p className="fw-bold">{patient.birthDate ? new Date(patient.birthDate).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}</p>
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="text-muted small">Địa chỉ</label>
                        <p className="fw-bold">{patient.address || 'Chưa cập nhật'}</p>
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="text-muted small">Ngày hẹn</label>
                        <p className="fw-bold">{patient.appointmentDate ? new Date(patient.appointmentDate).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}</p>
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="text-muted small">Giờ hẹn</label>
                        <p className="fw-bold">{patient.appointmentTime || 'Chưa cập nhật'}</p>
                    </div>
                    <div className="col-md-12 mb-3">
                        <label className="text-muted small">Lý do khám</label>
                        <div className="p-3 bg-light rounded-3">{patient.reason || 'Chưa cập nhật'}</div>
                    </div>
                    <div className="col-md-12 mb-3">
                        <label className="text-muted small">Trạng thái</label>
                        <div className="d-flex align-items-center gap-2">
                            <span className={`badge rounded-pill px-3 py-2 ${patient.status === 'COMPLETED' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                {patient.status === 'COMPLETED' ? 'Đã khám' : 'Đang chờ'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDetail;