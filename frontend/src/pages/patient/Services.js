import React, { useDeferredValue, useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// Giả định bạn đã tạo Service tương ứng để quản lý API tập trung
import MedicalService from '../../services/MedicalService';
import BookingPopup from '../../components/common/BookingPopup'; 
const Services = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const [showBookingPopup, setShowBookingPopup] = useState(false);
    useEffect(() => {
        const fetchServices = async () => {
            try {
                // Thay vì gọi axios trực tiếp, dùng Service để dễ quản lý URL base
                const res = await MedicalService.getAllServices();
                setServices(res.data);
            } catch (err) {
                console.error("Lỗi khi tải danh sách dịch vụ:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchServices();
    }, []);
    const toPlainText = (text) => {
        if (!text) return "";
        return String(text).replace(/<[^>]*>?/gm, '').trim();
    };

    // Tối ưu hàm cắt văn bản: Loại bỏ HTML và xử lý khoảng trắng thừa
    const truncateDescription = (text, maxLength) => {
        const plainText = toPlainText(text);
        return plainText.length > maxLength 
            ? plainText.substring(0, maxLength) + "..." 
            : plainText;
    };

    const filteredServices = useMemo(() => {
        const q = (deferredQuery || '').trim().toLowerCase();
        if (!q) return services;
        return services.filter((s) => {
            const name = (s?.name || '').toLowerCase();
            const desc = toPlainText(s?.description || '').toLowerCase();
            return name.includes(q) || desc.includes(q);
        });
    }, [deferredQuery, services]);
    return (
        <div className="services-page">
            {/* Banner Section */}
            <section 
                className="about-banner py-5 text-white text-center shadow-sm"
                style={{
                    backgroundImage: 'url(/Banner.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            >
                <div className="container text-center">
                    <h1 className="display-5 fw-bold text-uppercase mb-3">Dịch vụ y tế</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center mb-0">
                            <li className="breadcrumb-item">
                                <Link to="/" className="text-white text-decoration-none opacity-75">Trang chủ</Link>
                            </li>
                            <li className="breadcrumb-item active text-white" aria-current="page">
                                Dịch vụ
                            </li>
                        </ol>
                    </nav>
                </div>
            </section>
            {/* Services Grid Section */}
            <section className="py-5 bg-light">
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="fw-bold text-dark">Chăm Sóc Sức Khỏe Toàn Diện</h2>
                        <p className="text-muted mx-auto" style={{ maxWidth: '700px' }}>
                            Chúng tôi cung cấp đa dạng các dịch vụ y tế chuyên sâu với đội ngũ bác sĩ tận tâm và trang thiết bị hiện đại.
                        </p>
                    </div>

                    {!loading && (
                        <div className="row justify-content-center mb-4">
                            <div className="col-lg-8">
                                <div className="position-relative">
                                    <i className="bi bi-search position-absolute top-50 translate-middle-y text-muted" style={{ left: '18px' }}></i>
                                    <input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        className="form-control form-control-lg rounded-pill ps-5 shadow-sm"
                                        placeholder="Tìm dịch vụ theo tên hoặc mô tả..."
                                        aria-label="Tìm dịch vụ"
                                    />
                                    {query && (
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary position-absolute top-50 translate-middle-y rounded-pill"
                                            style={{ right: '12px' }}
                                            onClick={() => setQuery('')}
                                        >
                                            Xoá
                                        </button>
                                    )}
                                </div>
                                <div className="d-flex justify-content-between align-items-center mt-2 px-2">
                                    <div className="small text-muted">
                                        Hiển thị <strong>{filteredServices.length}</strong> / {services.length} dịch vụ
                                    </div>
                                    {deferredQuery.trim() && filteredServices.length === 0 && (
                                        <div className="small text-danger">Không tìm thấy kết quả phù hợp</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                            <p className="mt-2 text-muted">Đang tải danh sách dịch vụ...</p>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {filteredServices.length > 0 ? (
                                filteredServices.map((s) => (
                                    <div className="col-lg-4 col-md-6" key={s.id}>
                                        <div className="service-card border-0 p-4 bg-white rounded-4 shadow-sm h-100 transition-all shadow-hover text-center">
                                            {/* Icon Circle */}
                                            <div className="service-icon-circle shadow-sm mx-auto mb-4 d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary" 
                                                 style={{ width: '85px', height: '85px', borderRadius: '50%', fontSize: '2.2rem', transition: '0.3s' }}>
                                                <i className={`bi ${s.icon || 'bi-hospital'}`}></i>
                                            </div>
                                            <h4 className="fw-bold mb-3 h5 text-dark">
                                                {s.name}
                                            </h4>
                                            <p className="text-secondary mb-4 px-2" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                                                {truncateDescription(s.description, 110)}
                                            </p>
                                            <Link 
                                                to={`/services/${s.id}`} 
                                                className="btn btn-outline-primary rounded-pill px-4 fw-bold btn-sm"
                                            >
                                                Xem chi tiết <i className="bi bi-chevron-right ms-1"></i>
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <div className="p-5 bg-white rounded-4 shadow-sm">
                                        <i className={`bi ${services.length > 0 ? 'bi-search' : 'bi-info-circle'} fs-1 text-muted d-block mb-3`}></i>
                                        <h5 className="text-muted">
                                            {services.length > 0 ? 'Không có dịch vụ phù hợp với từ khoá.' : 'Danh sách dịch vụ đang được cập nhật...'}
                                        </h5>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>
            {/* Thêm một phần hỗ trợ nhanh */}
            <section className="py-5 bg-white">
                <div className="container text-center">
                    <h5 className="mb-4">Bạn cần hỗ trợ tư vấn dịch vụ?</h5>
                    <div className="d-flex justify-content-center gap-3">
                        <a href="tel:19001234" className="btn btn-primary rounded-pill px-4">
                            <i className="bi bi-telephone me-2"></i>1900 1234
                        </a>
                        <button 
                            onClick={() => setShowBookingPopup(true)}
                            className="btn btn-outline-primary rounded-pill px-4"
                        >
                            Đặt lịch ngay
                        </button>
                    </div>
                </div>
            </section>
            <BookingPopup isOpen={showBookingPopup} onClose={() => setShowBookingPopup(false)} />
        </div>
    );
};
export default Services;
