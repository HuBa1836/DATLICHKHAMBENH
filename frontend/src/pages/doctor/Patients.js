import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await api.get('/doctor/patients');
                setPatients(response.data || []);
            } catch (error) {
                console.error('Lỗi khi tải danh sách bệnh nhân:', error);
                setPatients([]);
            } finally {
                setLoading(false);
            }
        };

        fetchPatients();
    }, []);

    const filteredPatients = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();
        return patients.filter(item => {
            if (!keyword) return true;
            return (
                item.patientName?.toLowerCase().includes(keyword) ||
                item.phoneNumber?.includes(keyword) ||
                item.address?.toLowerCase().includes(keyword)
            );
        });
    }, [patients, searchTerm]);

    const patientSummary = useMemo(() => {
        const uniquePhones = new Set(patients.map(item => item.phoneNumber).filter(Boolean));
        const completedCount = patients.filter(item => item.status === 'COMPLETED').length;
        return {
            totalRecords: patients.length,
            uniquePatients: uniquePhones.size,
            completedCount
        };
    }, [patients]);

    const revisitMap = useMemo(() => {
        const counts = new Map();
        patients.forEach(item => {
            if (!item.phoneNumber) return;
            counts.set(item.phoneNumber, (counts.get(item.phoneNumber) || 0) + 1);
        });
        return counts;
    }, [patients]);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="doctor-shell container-fluid py-4">
            <div className="doctor-page-header p-4 p-lg-5 mb-4">
                <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
                    <div>
                        <h1 className="fw-bold mb-2">Danh sách bệnh nhân</h1>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        <span className="doctor-soft-pill"><i className="bi bi-card-list"></i>{patientSummary.totalRecords} lượt khám</span>
                        <span className="doctor-soft-pill"><i className="bi bi-people"></i>{patientSummary.uniquePatients} bệnh nhân</span>
                        <span className="doctor-soft-pill"><i className="bi bi-check2-square"></i>{patientSummary.completedCount} lượt hoàn tất</span>
                    </div>
                </div>
            </div>

            <div className="doctor-filter-bar mb-4">
                <div className="row g-3 align-items-center">
                    <div className="col-lg-8">
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0 rounded-start-pill"><i className="bi bi-search"></i></span>
                            <input
                                type="text"
                                className="form-control border-start-0 rounded-end-pill"
                                placeholder="Tìm theo tên, số điện thoại hoặc địa chỉ..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-lg-4 text-lg-end text-muted small">
                        Hiển thị {filteredPatients.length} / {patientSummary.totalRecords} hồ sơ lượt khám
                    </div>
                </div>
            </div>

            {filteredPatients.length > 0 ? (
                <div className="row g-4">
                    {filteredPatients.map(item => (
                        <div className="col-md-6 col-xl-4" key={item.id}>
                            <div className="doctor-patient-card">
                                <div className="d-flex align-items-start gap-3 mb-3">
                                    <div className="doctor-avatar">
                                        <i className="bi bi-person"></i>
                                    </div>
                                    <div className="flex-grow-1">
                                        <div className="fw-bold fs-5">{item.patientName}</div>
                                        <div className="text-muted small">SĐT: {item.phoneNumber || 'Chưa cập nhật'}</div>
                                    </div>
                                </div>

                                <div className="d-flex flex-wrap gap-2 mb-3">
                                    <span className={`badge rounded-pill px-3 py-2 ${item.status === 'COMPLETED' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                        {item.status === 'COMPLETED' ? 'Đã khám' : 'Đang chờ'}
                                    </span>
                                    <span className={`doctor-revisit-badge ${revisitMap.get(item.phoneNumber) > 1 ? 'is-returning' : 'is-first'}`}>
                                        <i className={`bi ${revisitMap.get(item.phoneNumber) > 1 ? 'bi-arrow-repeat' : 'bi-stars'}`}></i>
                                        {revisitMap.get(item.phoneNumber) > 1 ? 'Bệnh nhân tái khám' : 'Lần khám đầu'}
                                    </span>
                                </div>

                                <div className="d-grid gap-3 mb-4">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Ngày sinh</span>
                                        <span className="fw-semibold">{item.birthDate ? new Date(item.birthDate).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}</span>
                                    </div>
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Địa chỉ</span>
                                        <span className="fw-semibold">{item.address || 'Chưa cập nhật'}</span>
                                    </div>
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Lịch hẹn gần nhất</span>
                                        <span className="fw-semibold">{item.appointmentDate ? new Date(item.appointmentDate).toLocaleDateString('vi-VN') : 'Chưa cập nhật'} - {item.appointmentTime || 'Chưa cập nhật'}</span>
                                    </div>
                                </div>

                                <div className="d-flex gap-2 flex-wrap">
                                    <button
                                        className="btn btn-outline-primary btn-sm rounded-pill px-3"
                                        onClick={() => navigate(`/doctor/patient-detail/${item.id}`)}
                                    >
                                        <i className="bi bi-eye me-1"></i>Hồ sơ
                                    </button>
                                    <button
                                        className="btn btn-light btn-sm rounded-pill px-3"
                                        onClick={() => navigate(`/doctor/patient-history/${item.id}`)}
                                    >
                                        <i className="bi bi-clock-history me-1"></i>Lịch sử
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="doctor-empty">
                    <i className="bi bi-search fs-1 d-block mb-2"></i>
                    Không tìm thấy bệnh nhân nào khớp với từ khóa hiện tại.
                </div>
            )}
        </div>
    );
};

export default Patients;
