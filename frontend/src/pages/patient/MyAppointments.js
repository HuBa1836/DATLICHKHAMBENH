import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import BookingService from '../../services/BookingService';
import { useToast } from '../../context/ToastContext';

const normalizeStatus = (status) => String(status || '').toUpperCase();
const statusMeta = (status) => {
    const s = normalizeStatus(status);
    if (s === 'COMPLETED') return { label: 'Đã hoàn tất', cls: 'bg-success bg-opacity-10 text-success border-success' };
    if (s === 'CANCELLED') return { label: 'Đã huỷ', cls: 'bg-danger bg-opacity-10 text-danger border-danger' };
    return { label: 'Đang chờ', cls: 'bg-warning bg-opacity-10 text-warning border-warning' };
};

const formatDate = (isoDate) => {
    if (!isoDate) return '';
    // Backend trả LocalDate -> chuỗi yyyy-mm-dd
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return String(isoDate);
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const MyAppointments = () => {
    const { showToast } = useToast();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL'); // ALL | PENDING | COMPLETED | CANCELLED
    const [cancellingId, setCancellingId] = useState(null);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                setLoading(true);
                const data = await BookingService.getMyAppointments();
                setBookings(Array.isArray(data) ? data : []);
            } catch (err) {
                showToast({
                    type: 'error',
                    title: 'Không thể tải lịch hẹn',
                    message: err.response?.data?.message || 'Vui lòng thử lại sau.'
                });
                setBookings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
        window.scrollTo(0, 0);
    }, [showToast]);

    const filtered = useMemo(() => {
        const f = normalizeStatus(filter);
        const list = [...bookings].sort((a, b) => {
            const da = String(a?.appointmentDate || '');
            const db = String(b?.appointmentDate || '');
            if (da !== db) return db.localeCompare(da);
            return Number(b?.id || 0) - Number(a?.id || 0);
        });
        if (f === 'ALL') return list;
        return list.filter((b) => normalizeStatus(b?.status) === f);
    }, [bookings, filter]);

    const handleCancel = async (bookingId) => {
        if (!window.confirm('Bạn có chắc chắn muốn hủy lịch hẹn này?')) return;

        try {
            setCancellingId(bookingId);
            const result = await BookingService.cancelMyAppointment(bookingId);
            setBookings((prev) => prev.map((item) => (
                item.id === bookingId ? { ...item, status: 'CANCELLED' } : item
            )));
            showToast({
                type: 'success',
                title: 'Đã hủy lịch hẹn',
                message: result?.message || 'Lịch hẹn của bạn đã được hủy.'
            });
        } catch (err) {
            showToast({
                type: 'error',
                title: 'Không thể hủy lịch hẹn',
                message: err.response?.data?.message || 'Vui lòng thử lại sau.'
            });
        } finally {
            setCancellingId(null);
        }
    };

    return (
        <div className="my-appointments-page bg-light-subtle">
            <section 
                className="about-banner py-5 text-white text-center shadow-sm"
                style={{
                    backgroundImage: 'url(/Banner.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            >
                <div className="container">
                    <h1 className="display-6 fw-bold text-uppercase mb-2">Lịch hẹn của tôi</h1>
                    <p className="opacity-75 mb-0">Xem toàn bộ thông tin lịch hẹn bạn đã đặt</p>
                </div>
            </section>

            <section className="py-5">
                <div className="container">
                    <div className="d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between mb-4">
                        <div>
                            <h3 className="fw-bold mb-1">Danh sách lịch hẹn</h3>
                            <div className="text-muted small">Tổng: <strong>{filtered.length}</strong> lịch hẹn</div>
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={`btn btn-sm rounded-pill ${filter === 'ALL' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('ALL')}
                            >
                                Tất cả
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm rounded-pill ${filter === 'PENDING' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('PENDING')}
                            >
                                Đang chờ
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm rounded-pill ${filter === 'COMPLETED' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('COMPLETED')}
                            >
                                Đã hoàn tất
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm rounded-pill ${filter === 'CANCELLED' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('CANCELLED')}
                            >
                                Đã huỷ
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                            <p className="mt-2 text-muted">Đang tải lịch hẹn...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="bg-white rounded-4 shadow-sm p-5 text-center border">
                            <i className="bi bi-calendar2-x fs-1 text-muted"></i>
                            <h5 className="fw-bold mt-3 mb-1">Chưa có lịch hẹn</h5>
                            <p className="text-muted mb-4">Bạn có thể đặt lịch khám để hệ thống lưu lại lịch hẹn tại đây.</p>
                            <Link to="/booking" className="btn btn-primary rounded-pill px-4 fw-bold">
                                <i className="bi bi-calendar-plus me-2"></i>Đặt lịch ngay
                            </Link>
                        </div>
                    ) : (
                        <div className="accordion" id="myAppointmentsAccordion">
                            {filtered.map((b) => {
                                const meta = statusMeta(b?.status);
                                const id = `booking-${b.id}`;
                                const doctorName = b?.doctor?.fullName || 'Bác sĩ';
                                const specialtyName = b?.doctor?.specialty?.name || '';
                                const apptDate = formatDate(b?.appointmentDate);
                                const apptTime = b?.appointmentTime || '';
                                return (
                                    <div className="accordion-item border-0 shadow-sm rounded-4 overflow-hidden mb-3 bg-white" key={b.id}>
                                        <h2 className="accordion-header" id={`${id}-heading`}>
                                            <button className="accordion-button collapsed fw-bold" type="button" data-bs-toggle="collapse" data-bs-target={`#${id}-collapse`}>
                                                <div className="d-flex flex-column flex-md-row gap-2 gap-md-3 align-items-md-center w-100">
                                                    <span className={`badge border ${meta.cls} rounded-pill px-3 py-2`}>
                                                        {meta.label}
                                                    </span>
                                                    <span className="text-dark">
                                                        <i className="bi bi-calendar-event me-2 text-primary"></i>{apptDate} ({apptTime})
                                                    </span>
                                                    <span className="text-muted small ms-md-auto">
                                                        <i className="bi bi-person-badge me-2"></i>{doctorName}{specialtyName ? ` • ${specialtyName}` : ''}
                                                    </span>
                                                </div>
                                            </button>
                                        </h2>
                                        <div id={`${id}-collapse`} className="accordion-collapse collapse" data-bs-parent="#myAppointmentsAccordion">
                                            <div className="accordion-body p-4 p-md-5">
                                                <div className="row g-4">
                                                    <div className="col-md-6">
                                                        <div className="fw-bold text-primary mb-2">
                                                            <i className="bi bi-person-lines-fill me-2"></i>Thông tin bệnh nhân
                                                        </div>
                                                        <div className="small text-muted">
                                                            <div><span className="fw-semibold text-dark">Họ tên:</span> {b?.patientName || '-'}</div>
                                                            <div><span className="fw-semibold text-dark">SĐT:</span> {b?.phoneNumber || '-'}</div>
                                                            <div><span className="fw-semibold text-dark">Ngày sinh:</span> {b?.birthDate ? formatDate(b.birthDate) : '-'}</div>
                                                            <div><span className="fw-semibold text-dark">Địa chỉ:</span> {b?.address || '-'}</div>
                                                        </div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="fw-bold text-primary mb-2">
                                                            <i className="bi bi-clipboard2-pulse me-2"></i>Thông tin lịch hẹn
                                                        </div>
                                                        <div className="small text-muted">
                                                            <div><span className="fw-semibold text-dark">Bác sĩ:</span> {doctorName}</div>
                                                            <div><span className="fw-semibold text-dark">Chuyên khoa:</span> {specialtyName || '-'}</div>
                                                            <div><span className="fw-semibold text-dark">Ngày khám:</span> {apptDate}</div>
                                                            <div><span className="fw-semibold text-dark">Buổi:</span> {apptTime || '-'}</div>
                                                        </div>
                                                    </div>
                                                    <div className="col-12">
                                                        <div className="fw-bold text-primary mb-2">
                                                            <i className="bi bi-chat-left-text me-2"></i>Lý do khám / ghi chú
                                                        </div>
                                                        <div className="p-3 rounded-4 bg-light border text-muted" style={{ whiteSpace: 'pre-wrap' }}>
                                                            {b?.reason || 'Chưa có nội dung.'}
                                                        </div>
                                                    </div>
                                                    <div className="col-12 d-flex flex-column flex-sm-row gap-2 justify-content-end">
                                                        {normalizeStatus(b?.status) === 'PENDING' && (
                                                            <button
                                                                type="button"
                                                                className="btn btn-outline-danger rounded-pill px-4"
                                                                onClick={() => handleCancel(b.id)}
                                                                disabled={cancellingId === b.id}
                                                            >
                                                                <i className="bi bi-x-circle me-2"></i>
                                                                {cancellingId === b.id ? 'Đang hủy...' : 'Hủy lịch hẹn'}
                                                            </button>
                                                        )}
                                                        <Link to={`/doctors/${b?.doctor?.id || ''}`} className="btn btn-outline-primary rounded-pill px-4">
                                                            <i className="bi bi-person-vcard me-2"></i>Xem bác sĩ
                                                        </Link>
                                                        <Link to="/booking" className="btn btn-primary rounded-pill px-4 fw-bold">
                                                            <i className="bi bi-calendar-plus me-2"></i>Đặt lịch mới
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default MyAppointments;
