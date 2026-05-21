import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import BookingService from '../../services/BookingService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';

const BookingForm = () => {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { user } = useAuth();
    const [booking, setBooking] = useState({
        patientName: '',
        birthDate: '',
        phoneNumber: '',
        address: '',
        specialtyName: '',
        doctorId: '',
        appointmentDate: '',
        appointmentTime: 'Sáng',
        reason: '',
        bookingForRelative: false
    });
    const [specialties, setSpecialties] = useState([]);
    const [allDoctors, setAllDoctors] = useState([]);
    const [filteredDoctors, setFilteredDoctors] = useState([]);
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        const fetchInitData = async () => {
            try {
                const res = await BookingService.getInitData();
                if (res) {
                    setSpecialties(res.specialties || []);
                    setAllDoctors(res.doctors || []);
                    setFilteredDoctors(res.doctors || []);
                }
            } catch (err) {
                console.error('Không thể tải dữ liệu khởi tạo', err);
            }
        };

        fetchInitData();
    }, []);

    useEffect(() => {
        const doctorIdFromQuery = searchParams.get('doctorId');
        if (!doctorIdFromQuery || allDoctors.length === 0) return;

        const matchedDoctor = allDoctors.find((doctor) => String(doctor.id) === doctorIdFromQuery);
        if (!matchedDoctor) return;

        setBooking((prev) => ({
            ...prev,
            doctorId: String(matchedDoctor.id),
            specialtyName: matchedDoctor.specialty?.name || prev.specialtyName
        }));
    }, [searchParams, allDoctors]);

    useEffect(() => {
        if (booking.specialtyName) {
            const filtered = allDoctors.filter((doctor) => doctor.specialty?.name === booking.specialtyName);
            setFilteredDoctors(filtered);
            if (!filtered.some((doctor) => String(doctor.id) === booking.doctorId)) {
                setBooking((prev) => ({ ...prev, doctorId: '' }));
            }
        } else {
            setFilteredDoctors(allDoctors);
        }
    }, [booking.specialtyName, booking.doctorId, allDoctors]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (type === 'checkbox') {
            setBooking({ ...booking, [name]: checked });
            // Nếu tick "Đặt hẹn cho người thân" và user đã đăng nhập, tự động điền thông tin
            if (name === 'bookingForRelative' && checked && user) {
                setBooking(prev => ({
                    ...prev,
                    bookingForRelative: true,
                    patientName: user.fullName || '',
                    phoneNumber: user.phoneNumber || '',
                    address: user.address || ''
                }));
            } else if (name === 'bookingForRelative' && !checked) {
                // Nếu bỏ tick, xóa thông tin đã điền tự động
                setBooking(prev => ({
                    ...prev,
                    bookingForRelative: false,
                    patientName: '',
                    phoneNumber: '',
                    address: ''
                }));
            }
        } else {
            setBooking({ ...booking, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            showToast({
                type: 'warning',
                title: 'Cần đăng nhập',
                message: 'Vui lòng đăng nhập để lịch hẹn được lưu vào tài khoản của bạn.'
            });
            navigate('/login', { state: { from: location } });
            return;
        }

        try {
            const result = await BookingService.saveBooking(booking);
            if (result && result.status === 'success') {
                showToast({
                    type: 'success',
                    title: 'Đặt lịch thành công',
                    message: 'Chúng tôi sẽ liên hệ sớm để xác nhận lịch hẹn.'
                });
                navigate('/my-appointments');
            } else {
                showToast({
                    type: 'error',
                    title: 'Không thể đặt lịch',
                    message: result?.message || 'Có lỗi xảy ra, vui lòng thử lại.'
                });
            }
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Có lỗi xảy ra, vui lòng kiểm tra lại kết nối.';
            showToast({ type: 'error', title: 'Không thể đặt lịch', message: errorMessage });
        }
    };

    return (
        <section className="booking-page py-5 bg-light">
            <div className="container shadow-lg bg-white rounded-4 overflow-hidden p-0">
                <div className="row g-0">
                    <div className="col-lg-7 p-4 p-md-5">
                        <h3 className="text-center fw-bold text-primary mb-2">Thông tin đặt khám</h3>
                        <p className="text-center text-muted mb-4">Điền vài thông tin cơ bản, chúng tôi sẽ liên hệ để xác nhận lịch hẹn.</p>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Họ và Tên*</label>
                                    <input type="text" name="patientName" value={booking.patientName} onChange={handleChange} className="form-control" placeholder="Nhập Họ và Tên" required />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Ngày sinh</label>
                                    <input type="date" name="birthDate" value={booking.birthDate} onChange={handleChange} className="form-control" />
                                </div>
                                <div className="col-md-12">
                                    <label className="form-label small fw-bold">Số điện thoại*</label>
                                    <input type="tel" name="phoneNumber" value={booking.phoneNumber} onChange={handleChange} className="form-control" placeholder="Nhập số điện thoại" required />
                                </div>
                                <div className="col-md-12">
                                    <label className="form-label small fw-bold">Địa chỉ*</label>
                                    <input type="text" name="address" value={booking.address} onChange={handleChange} className="form-control" placeholder="Chi tiết địa chỉ" required />
                                </div>
                                <div className="col-md-12">
                                    <div className="form-check">
                                        <input 
                                            className="form-check-input" 
                                            type="checkbox" 
                                            name="bookingForRelative" 
                                            checked={booking.bookingForRelative} 
                                            onChange={handleChange} 
                                            id="bookingForRelative"
                                        />
                                        <label className="form-check-label small fw-bold text-primary" htmlFor="bookingForRelative">
                                            <i className="bi bi-people-fill me-1"></i>
                                            Đặt hẹn cho người thân
                                        </label>
                                    </div>
                                    {booking.bookingForRelative && (
                                        <small className="text-muted d-block mt-1">
                                            <i className="bi bi-info-circle me-1"></i>
                                            Bạn đang đặt lịch hẹn cho người thân khác. Vui lòng điền thông tin của người thân.
                                        </small>
                                    )}
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Chuyên khoa</label>
                                    <select name="specialtyName" value={booking.specialtyName} onChange={handleChange} className="form-select">
                                        <option value="">Chọn chuyên khoa</option>
                                        {specialties.map((specialty) => <option key={specialty.id} value={specialty.name}>{specialty.name}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Bác sĩ</label>
                                    <select name="doctorId" value={booking.doctorId} onChange={handleChange} className="form-select" required>
                                        <option value="">Chọn bác sĩ</option>
                                        {filteredDoctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.fullName}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Ngày khám*</label>
                                    <input
                                        type="date"
                                        name="appointmentDate"
                                        value={booking.appointmentDate}
                                        onChange={handleChange}
                                        className="form-control"
                                        required
                                        min={today}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Sáng/Chiều</label>
                                    <div className="d-flex gap-3 mt-1">
                                        <div className="form-check">
                                            <input className="form-check-input" type="radio" name="appointmentTime" value="Sáng" checked={booking.appointmentTime === 'Sáng'} onChange={handleChange} id="sang" />
                                            <label className="form-check-label" htmlFor="sang">Sáng</label>
                                        </div>
                                        <div className="form-check">
                                            <input className="form-check-input" type="radio" name="appointmentTime" value="Chiều" checked={booking.appointmentTime === 'Chiều'} onChange={handleChange} id="chieu" />
                                            <label className="form-check-label" htmlFor="chieu">Chiều</label>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-12">
                                    <label className="form-label small fw-bold">Lý do khám</label>
                                    <textarea name="reason" value={booking.reason} onChange={handleChange} className="form-control" rows="3" placeholder="Nhập lý do khám"></textarea>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary w-100 py-2 mt-4 fw-bold shadow-sm">
                                Đặt lịch hẹn
                            </button>
                        </form>
                    </div>
                    <div className="col-lg-5 d-none d-lg-block">
                        <img src="https://benhviennamsaigon.com/wp-content/uploads/2024/12/fb_1.jpg" className="h-100 w-100" style={{ objectFit: 'cover' }} alt="Booking" />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BookingForm;
