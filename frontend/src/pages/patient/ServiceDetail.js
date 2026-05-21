import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import MedicalService from '../../services/MedicalService'; // Dùng chung Service cho gọn
const ServiceDetail = () => {
    const { id } = useParams();
    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchServiceDetail = async () => {
            try {
                const res = await MedicalService.getServiceById(id);
                setService(res.data);
            } catch (err) {
                console.error("Lỗi khi tải chi tiết dịch vụ:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchServiceDetail();
        window.scrollTo(0, 0); // Luôn cuộn lên đầu khi xem dịch vụ mới
    }, [id]);
    if (loading) return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2 text-muted">Đang tải thông tin dịch vụ...</p>
        </div>
    );
    if (!service) return (
        <div className="container py-5 text-center">
            <div className="p-5 bg-white rounded-4 shadow-sm">
                <i className="bi bi-search fs-1 text-muted mb-3"></i>
                <h3 className="fw-bold">Không tìm thấy dịch vụ</h3>
                <p className="text-muted">Dịch vụ này có thể đã bị gỡ bỏ hoặc ID không chính xác.</p>
                <Link to="/services" className="btn btn-primary mt-3 rounded-pill px-4">Quay lại danh sách</Link>
            </div>
        </div>
    );
    return (
        <div className="service-detail-page bg-light-subtle">
            {/* Header Banner */}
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
                    <h1 className="display-6 fw-bold text-uppercase mb-3">{service.name}</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center mb-0">
                            <li className="breadcrumb-item"><Link to="/" className="text-white text-decoration-none opacity-75">Trang chủ</Link></li>
                            <li className="breadcrumb-item"><Link to="/services" className="text-white text-decoration-none opacity-75">Dịch vụ</Link></li>
                            <li className="breadcrumb-item active text-white" aria-current="page">Chi tiết</li>
                        </ol>
                    </nav>
                </div>
            </section>
            {/* Content Section */}
            <div className="container py-5">
                <div className="row g-4">
                    {/* Cột trái: Nội dung chính */}
                    <div className="col-lg-8 order-lg-1">
                        <article className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                            {/* Feature Image */}
                            {service.imageUrl && (
                                <div className="position-relative">
                                    <img 
                                        src={service.imageUrl} 
                                        className="w-100 shadow-sm" 
                                        alt={service.name}
                                        style={{ maxHeight: '450px', objectFit: 'cover' }}
                                    />
                                    <div className="position-absolute bottom-0 start-0 p-4 bg-dark bg-opacity-50 text-white w-100 backdrop-blur">
                                        <h2 className="h4 mb-0"><i className="bi bi-shield-check me-2"></i>Dịch vụ chất lượng cao</h2>
                                    </div>
                                </div>
                            )}
                            <div className="card-body p-4 p-md-5">
                                <h3 className="fw-bold text-primary mb-4 border-start border-4 border-primary ps-3">
                                    Thông tin chi tiết
                                </h3>
                                <div className="service-content mb-5">
                                    {service.description ? (
                                        <div 
                                            className="service-body text-dark fs-5"
                                            style={{ lineHeight: '1.9', textAlign: 'justify' }}
                                            dangerouslySetInnerHTML={{ __html: service.description }} 
                                        />
                                    ) : (
                                        <div className="alert alert-info border-0 rounded-4">
                                            <i className="bi bi-info-circle me-2"></i> Nội dung chi tiết dịch vụ đang được cập nhật. Vui lòng quay lại sau.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </article>
                        {/* Additional Support Info */}
                        <div className="mt-4 text-center">
                            <p className="small text-muted">
                                <i className="bi bi-telephone-fill me-2"></i> Hỗ trợ khẩn cấp: <strong>1900 1234</strong> (24/7)
                            </p>
                        </div>
                    </div>
                    {/* Cột phải: Sidebar */}
                    <div className="col-lg-4 order-lg-2">
                        <div className="card border-0 shadow-sm rounded-4 sticky-top overflow-hidden" style={{ top: '80px', zIndex: 5 }}>
                            <img 
                                src={service.imageUrl || '/LogoBV.png'} 
                                className="card-img-top" 
                                alt="Service Thumbnail" 
                                style={{ objectFit: 'cover', height: '250px' }} 
                            />
                            <div className="card-body p-4">
                                <div className="bg-primary bg-opacity-10 p-3 rounded-3 mb-4 text-center">
                                    <i className="bi bi-award text-primary fs-1 mb-2"></i>
                                    <h5 className="fw-bold text-primary mb-0">{service.name}</h5>
                                </div>
                                
                                <h4 className="fw-bold mb-3">Đặt lịch hẹn với chuyên gia</h4>
                                <p className="text-muted mb-4">Nhận tư vấn trực tiếp về dịch vụ từ đội ngũ bác sĩ hàng đầu.</p>
                                
                                <div className="d-grid gap-3">
                                    <Link to="/booking" className="btn btn-primary rounded-pill fw-bold shadow-sm">
                                        <i className="bi bi-calendar-plus me-2"></i>Đặt lịch ngay
                                    </Link>
                                    <Link to="/services" className="btn btn-outline-secondary rounded-pill">
                                        <i className="bi bi-arrow-left me-2"></i>Xem dịch vụ khác
                                    </Link>
                                </div>
                                
                                <hr className="my-4" />
                                
                                <div className="text-center">
                                    <div className="d-flex align-items-center justify-content-center mb-3">
                                        <i className="bi bi-telephone-fill text-success fs-4 me-2"></i>
                                        <span className="fw-bold">Hotline: 1900 6767</span>
                                    </div>
                                    <small className="text-muted">Hỗ trợ 24/7</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default ServiceDetail;
