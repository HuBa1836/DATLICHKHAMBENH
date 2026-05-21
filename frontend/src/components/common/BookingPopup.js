import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
const BookingPopup = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        phoneNumber: '',
        email: '',
        preferredDate: '',
        preferredTime: '',
        service: '',
        doctor: '',
        notes: ''
    });
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            showToast({
                type: 'success',
                title: 'Đặt lịch thành công',
                message: 'Yêu cầu đặt lịch của bạn đã được gửi. Chúng tôi sẽ liên hệ xác nhận sớm.',
                durationMs: 3000
            });
            
            onClose();
            // Reset form
            setFormData({
                fullName: '',
                phoneNumber: '',
                email: '',
                preferredDate: '',
                preferredTime: '',
                service: '',
                doctor: '',
                notes: ''
            });
        } catch (err) {
            showToast({
                type: 'error',
                title: 'Đặt lịch thất bại',
                message: 'Không thể gửi yêu cầu đặt lịch. Vui lòng thử lại.'
            });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header border-0">
                        <h5 className="modal-title fw-bold">
                            <i className="bi bi-calendar-check me-2 text-primary"></i>
                            Đặt lịch hẹn với chuyên gia
                        </h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        <form onSubmit={handleSubmit}>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Họ và tên *</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        className="form-control"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nhập họ và tên của bạn"
                                    />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Số điện thoại *</label>
                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        className="form-control"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nhập số điện thoại"
                                        pattern="[0-9]{10}"
                                    />
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="Nhập email của bạn"
                                    />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Dịch vụ *</label>
                                    <select
                                        name="service"
                                        className="form-select"
                                        value={formData.service}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Chọn dịch vụ</option>
                                        <option value="kham-tong-quat">Khám tổng quát</option>
                                        <option value="kham-chuyen-khoa">Khám chuyên khoa</option>
                                        <option value="tiem-chung">Tiêm chủng</option>
                                        <option value="xet-nghiem">Xét nghiệm</option>
                                        <option value="sieu-am">Siêu âm</option>
                                        <option value="khoa-nam">Khoa Nam</option>
                                        <option value="khoa-phu">Khoa Phụ</option>
                                    </select>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Ngày mong muốn *</label>
                                    <input
                                        type="date"
                                        name="preferredDate"
                                        className="form-control"
                                        value={formData.preferredDate}
                                        onChange={handleChange}
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Giờ mong muốn *</label>
                                    <select
                                        name="preferredTime"
                                        className="form-select"
                                        value={formData.preferredTime}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Chọn giờ</option>
                                        <option value="08:00">08:00</option>
                                        <option value="08:30">08:30</option>
                                        <option value="09:00">09:00</option>
                                        <option value="09:30">09:30</option>
                                        <option value="10:00">10:00</option>
                                        <option value="10:30">10:30</option>
                                        <option value="11:00">11:00</option>
                                        <option value="14:00">14:00</option>
                                        <option value="14:30">14:30</option>
                                        <option value="15:00">15:00</option>
                                        <option value="15:30">15:30</option>
                                        <option value="16:00">16:00</option>
                                        <option value="16:30">16:30</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Bác sĩ (không bắt buộc)</label>
                                <select
                                    name="doctor"
                                    className="form-select"
                                    value={formData.doctor}
                                    onChange={handleChange}
                                >
                                    <option value="">Chọn bác sĩ</option>
                                    <option value="bs-nguyen-van-a">BS. Nguyễn Văn A</option>
                                    <option value="bs-tran-thi-b">BS. Trần Thị B</option>
                                    <option value="bs-le-van-c">BS. Lê Văn C</option>
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Ghi chú</label>
                                <textarea
                                    name="notes"
                                    className="form-control"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Mô tả triệu chứng hoặc yêu cầu đặc biệt (nếu có)"
                                ></textarea>
                            </div>
                            <div className="d-flex justify-content-end gap-2">
                                <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
                                    Hủy
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Đang gửi...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-send me-2"></i>
                                            Gửi yêu cầu
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingPopup;
