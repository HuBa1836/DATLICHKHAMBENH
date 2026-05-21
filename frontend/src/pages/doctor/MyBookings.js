import React, { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const STATUS_OPTIONS = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'PENDING', label: 'Đang chờ' },
    { value: 'COMPLETED', label: 'Đã hoàn tất' }
];

const getStatusMeta = (status) => {
    if (status === 'COMPLETED') {
        return { label: 'Đã hoàn tất', className: 'bg-success-subtle text-success' };
    }
    return { label: 'Đang chờ', className: 'bg-warning-subtle text-warning' };
};

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await api.get('/doctor/bookings');
            setBookings(response.data || []);
        } catch (error) {
            console.error('Lỗi tải danh sách:', error);
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredBookings = useMemo(() => {
        return bookings.filter(item => {
            const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
            const keyword = searchTerm.trim().toLowerCase();
            const matchesKeyword =
                !keyword ||
                item.patientName?.toLowerCase().includes(keyword) ||
                item.phoneNumber?.includes(keyword) ||
                item.reason?.toLowerCase().includes(keyword);
            return matchesStatus && matchesKeyword;
        });
    }, [bookings, searchTerm, statusFilter]);

    const bookingSummary = useMemo(() => ({
        total: bookings.length,
        pending: bookings.filter(item => item.status === 'PENDING').length,
        completed: bookings.filter(item => item.status === 'COMPLETED').length
    }), [bookings]);

    const groupedBookings = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        return {
            today: filteredBookings.filter(item => item.status !== 'COMPLETED' && item.appointmentDate === today),
            upcoming: filteredBookings.filter(item => item.status !== 'COMPLETED' && item.appointmentDate > today),
            completed: filteredBookings.filter(item => item.status === 'COMPLETED')
        };
    }, [filteredBookings]);

    const renderBookingCard = (item) => {
        const statusMeta = getStatusMeta(item.status);
        return (
            <div key={item.id} className={`doctor-booking-card ${item.status === 'COMPLETED' ? 'is-completed' : 'is-pending'}`}>
                <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                    <div>
                        <div className="fw-bold fs-5">{item.patientName}</div>
                        <div className="text-muted small">{item.phoneNumber || 'Chưa có số điện thoại'}</div>
                    </div>
                    <span className={`badge rounded-pill px-3 py-2 ${statusMeta.className}`}>{statusMeta.label}</span>
                </div>

                <div className="row g-3 mb-3">
                    <div className="col-6">
                        <div className="doctor-kv">
                            <span className="doctor-kv-label">Ngày khám</span>
                            <span className="fw-semibold">{item.appointmentDate}</span>
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="doctor-kv">
                            <span className="doctor-kv-label">Buổi khám</span>
                            <span className="fw-semibold">{item.appointmentTime}</span>
                        </div>
                    </div>
                    <div className="col-12">
                        <div className="doctor-kv">
                            <span className="doctor-kv-label">Địa chỉ</span>
                            <span className="fw-semibold">{item.address || 'Chưa cập nhật'}</span>
                        </div>
                    </div>
                </div>

                <div className="text-muted small mb-3" style={{ minHeight: 58 }}>
                    <strong className="text-dark">Lý do khám:</strong> {item.reason || 'Bệnh nhân chưa để lại mô tả.'}
                </div>

                <div className="d-flex justify-content-between align-items-center">
                    <span className="text-muted small">Mã lịch #{item.id}</span>
                    <button onClick={() => handleViewDetail(item)} className="btn btn-primary btn-sm rounded-pill px-3">
                        <i className="bi bi-file-earmark-medical me-1"></i>Xem chi tiết
                    </button>
                </div>
            </div>
        );
    };

    const handleComplete = async (id) => {
        try {
            await api.put(`/doctor/bookings/${id}/complete`, { notes });
            alert('Xác nhận hoàn tất khám bệnh!');
            setNotes('');
            setSelectedBooking(null);
            fetchBookings();
        } catch (error) {
            alert('Lỗi khi cập nhật!');
        }
    };

    const handleViewDetail = (booking) => {
        setSelectedBooking(booking);
        setNotes(booking.status === 'COMPLETED' ? booking.reason || '' : '');
    };

    const handleBackToList = () => {
        setSelectedBooking(null);
        setNotes('');
    };

    if (loading) return <div className="p-4">Đang tải danh sách lịch hẹn...</div>;

    if (selectedBooking) {
        const statusMeta = getStatusMeta(selectedBooking.status);

        return (
            <div className="doctor-shell container-fluid py-4">
                <div className="doctor-page-header p-4 p-lg-5 mb-4">
                    <button onClick={handleBackToList} className="btn btn-light rounded-pill px-4 mb-3">
                        <i className="bi bi-arrow-left me-2"></i>Quay lại danh sách
                    </button>
                    <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
                        <div>
                            <h2 className="fw-bold mb-2">Phiếu khám #{selectedBooking.id}</h2>
                        </div>
                        <span className={`badge rounded-pill px-3 py-2 fs-6 ${statusMeta.className}`}>{statusMeta.label}</span>
                    </div>
                </div>

                <div className="row g-4">
                    <div className="col-xl-8">
                        <div className="doctor-panel p-4 mb-4">
                            <h4 className="doctor-section-title mb-4">Thông tin bệnh nhân</h4>
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Bệnh nhân</span>
                                        <span className="fs-4 fw-bold">{selectedBooking.patientName}</span>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Số điện thoại</span>
                                        <span className="fs-5 fw-semibold text-success">{selectedBooking.phoneNumber || 'Chưa cập nhật'}</span>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Ngày sinh</span>
                                        <span className="fw-semibold">{selectedBooking.birthDate || 'Chưa cập nhật'}</span>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Địa chỉ</span>
                                        <span className="fw-semibold">{selectedBooking.address || 'Chưa cập nhật'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="doctor-panel p-4 mb-4">
                            <h4 className="doctor-section-title mb-4">Nội dung khám</h4>
                            <div className="row g-4">
                                <div className="col-md-4">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Ngày khám</span>
                                        <span className="fw-semibold">{selectedBooking.appointmentDate}</span>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Buổi khám</span>
                                        <span className="fw-semibold">{selectedBooking.appointmentTime}</span>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="doctor-kv">
                                        <span className="doctor-kv-label">Chuyên khoa</span>
                                        <span className="fw-semibold">{selectedBooking.doctor?.specialty?.name || 'Chưa cập nhật'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-4">
                                <div className="doctor-kv mb-2">
                                    <span className="doctor-kv-label">Lý do khám ban đầu</span>
                                </div>
                                <div className="p-3 rounded-4 bg-warning bg-opacity-10 border-start border-4 border-warning">
                                    {selectedBooking.reason || 'Bệnh nhân chưa cung cấp lý do khám.'}
                                </div>
                            </div>
                        </div>

                        <div className="doctor-panel p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="doctor-section-title mb-0">Ghi chú bác sĩ</h4>
                                {selectedBooking.status === 'COMPLETED' && (
                                    <span className="doctor-soft-pill">
                                        <i className="bi bi-check2-circle"></i>Ca khám đã khóa trạng thái hoàn tất
                                    </span>
                                )}
                            </div>
                            <textarea
                                className="form-control doctor-note-box rounded-4"
                                rows="6"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                disabled={selectedBooking.status === 'COMPLETED'}
                            />
                            <div className="d-flex flex-wrap justify-content-end gap-3 mt-4">
                                <button onClick={handleBackToList} className="btn btn-outline-secondary rounded-pill px-4">
                                    Đóng
                                </button>
                                {selectedBooking.status !== 'COMPLETED' && (
                                    <button className="btn btn-success rounded-pill px-5" onClick={() => handleComplete(selectedBooking.id)}>
                                        <i className="bi bi-check-circle me-2"></i>Hoàn tất khám
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="col-xl-4">
                        <div className="doctor-detail-sidebar p-4 mb-4">
                            <h5 className="doctor-section-title mb-3">Tóm tắt ca khám</h5>
                            <div className="d-grid gap-3">
                                <div className="doctor-kv">
                                    <span className="doctor-kv-label">Bác sĩ phụ trách</span>
                                    <span className="fw-semibold">{selectedBooking.doctor?.fullName || 'Chưa cập nhật'}</span>
                                </div>
                                <div className="doctor-kv">
                                    <span className="doctor-kv-label">Mã lịch hẹn</span>
                                    <span className="fw-semibold">#{selectedBooking.id}</span>
                                </div>
                                <div className="doctor-kv">
                                    <span className="doctor-kv-label">Trạng thái hệ thống</span>
                                    <span className={`badge rounded-pill px-3 py-2 align-self-start ${statusMeta.className}`}>{statusMeta.label}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="doctor-shell container-fluid py-4">
            <div className="doctor-page-header p-4 p-lg-5 mb-4">
                <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
                    <div>
                        <h1 className="fw-bold mb-2">Danh sách lịch hẹn khám</h1>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        <span className="doctor-soft-pill"><i className="bi bi-journal-text"></i>{bookingSummary.total} tổng lịch</span>
                        <span className="doctor-soft-pill"><i className="bi bi-hourglass"></i>{bookingSummary.pending} đang chờ</span>
                        <span className="doctor-soft-pill"><i className="bi bi-patch-check"></i>{bookingSummary.completed} hoàn tất</span>
                    </div>
                </div>
            </div>

            <div className="doctor-filter-bar mb-4">
                <div className="row g-3 align-items-center">
                    <div className="col-lg-6">
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0 rounded-start-pill"><i className="bi bi-search"></i></span>
                            <input
                                type="text"
                                className="form-control border-start-0 rounded-end-pill"
                                placeholder="Tìm theo tên, SĐT, lý do khám..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-lg-3">
                        <select className="form-select rounded-pill" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            {STATUS_OPTIONS.map(option => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-lg-3 text-lg-end text-muted small">
                        Hiển thị {filteredBookings.length} / {bookingSummary.total} lịch hẹn
                    </div>
                </div>
            </div>

            {filteredBookings.length > 0 ? (
                <div className="d-grid gap-4">
                    <div>
                        <h4 className="doctor-group-title">
                            Hôm nay <span className="badge rounded-pill bg-primary-subtle text-primary ms-2">{groupedBookings.today.length}</span>
                        </h4>
                        {groupedBookings.today.length > 0 ? (
                            <div className="doctor-booking-grid">
                                {groupedBookings.today.map(renderBookingCard)}
                            </div>
                        ) : (
                            <div className="doctor-empty py-4">Không có lịch nào trong hôm nay.</div>
                        )}
                    </div>

                    <div>
                        <h4 className="doctor-group-title">
                            Sắp tới <span className="badge rounded-pill bg-info-subtle text-info ms-2">{groupedBookings.upcoming.length}</span>
                        </h4>
                        {groupedBookings.upcoming.length > 0 ? (
                            <div className="doctor-booking-grid">
                                {groupedBookings.upcoming.map(renderBookingCard)}
                            </div>
                        ) : (
                            <div className="doctor-empty py-4">Chưa có lịch sắp tới.</div>
                        )}
                    </div>

                    <div>
                        <h4 className="doctor-group-title">
                            Đã hoàn tất <span className="badge rounded-pill bg-success-subtle text-success ms-2">{groupedBookings.completed.length}</span>
                        </h4>
                        {groupedBookings.completed.length > 0 ? (
                            <div className="doctor-booking-grid">
                                {groupedBookings.completed.map(renderBookingCard)}
                            </div>
                        ) : (
                            <div className="doctor-empty py-4">Chưa có lịch hoàn tất nào.</div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="doctor-empty">
                    <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                    Không có lịch hẹn nào.
                </div>
            )}
        </div>
    );
};

export default MyBookings;
