import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
// 1. Sử dụng Service đã thống nhất
import DoctorService from '../../services/DoctorService';

const looksLikeHtml = (value) => /<\/?[a-z][\s\S]*>/i.test(String(value || ''));

const RichText = ({ className, style, content }) => {
    if (!content) return null;
    if (looksLikeHtml(content)) {
        return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: content }} />;
    }
    return (
        <div className={className} style={style}>
            {content}
        </div>
    );
};
const DoctorDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const specialtyName = typeof doctor?.specialty === 'string'
        ? doctor.specialty
        : (doctor?.specialty?.name || '');
    useEffect(() => {
        const fetchDoctorDetail = async () => {
            try {
                // Gọi qua Service
                const res = await DoctorService.getDoctorById(id);
                setDoctor(res.data);
            } catch (err) {
                console.error("Lỗi khi tải chi tiết bác sĩ:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctorDetail();
    }, [id]);
    if (loading) return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2 text-muted">Đang tải thông tin bác sĩ...</p>
        </div>
    );
    if (!doctor) return (
        <div className="container py-5 text-center">
            <h3 className="text-danger">Không tìm thấy thông tin bác sĩ.</h3>
            <Link to="/doctors" className="btn btn-primary mt-3">Quay lại danh sách</Link>
        </div>
    );
    return (
        <div className="doctor-detail-page bg-light">
            {/* Banner Section */}
            <section 
                className="about-banner py-5 text-white text-center"
                style={{
                    backgroundImage: 'url(/Banner.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            >
                <div className="container">
                    <h1 className="display-5 fw-bold text-uppercase">{doctor.fullName}</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center mb-0">
                            <li className="breadcrumb-item"><Link to="/" className="text-white text-decoration-none">Trang chủ</Link></li>
                            <li className="breadcrumb-item"><Link to="/doctors" className="text-white text-decoration-none">Đội ngũ bác sĩ</Link></li>
                            <li className="breadcrumb-item active text-white-50" aria-current="page">{doctor.fullName}</li>
                        </ol>
                    </nav>
                </div>
            </section>
            <section className="py-5">
                <div className="container">
                    <div className="row g-4">
                        {/* Cột trái: Profile Card */}
                        <div className="col-lg-4">
                            <div className="card border-0 shadow-sm rounded-4 sticky-top overflow-hidden" style={{ top: '100px', zIndex: 10 }}>
                                <img 
                                    src={doctor.imageUrl || '/LogoBV.png'} 
                                    className="card-img-top" 
                                    alt={doctor.fullName} 
                                    style={{ objectFit: 'cover', height: '400px' }} 
                                />
                                <div className="card-body text-center p-4">
                                    <h4 className="fw-bold text-primary mb-1">{doctor.fullName}</h4>
                                    <p className="text-muted mb-3">{doctor.position || 'Bác sĩ chuyên khoa'}</p>
                                    <div className="mb-4">
                                        <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill">
                                            <i className="bi bi-briefcase me-2"></i>{specialtyName || 'Chuyên khoa'}
                                        </span>
                                    </div>
                                    <div className="d-grid gap-2">
                                        <button 
                                            onClick={() => navigate(`/booking?doctorId=${doctor.id}`)}
                                            className="btn btn-primary btn-lg rounded-pill shadow-sm fw-bold"
                                        >
                                            <i className="bi bi-calendar-check me-2"></i>Đặt lịch hẹn
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Cột phải: Detailed Info */}
                        <div className="col-lg-8">
                            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
                                {/* Component nhỏ để tái sử dụng giao diện Section */}
                                <InfoSection title="Giới thiệu" icon="bi-person-lines-fill" content={doctor.bio} />
                                <InfoSection title="Lĩnh vực chuyên sâu" icon="bi-star-fill" content={doctor.expertise} />
                                <InfoSection title="Quá trình công tác" icon="bi-clock-history" content={doctor.workHistory} />
                                {(doctor.qualifications || doctor.education) && (
                                    <div className="mb-5">
                                        <h5 className="section-title border-start border-primary border-4 ps-3 mb-4 fw-bold text-uppercase">
                                            <i className="bi bi-mortarboard-fill me-2 text-primary"></i>Bằng cấp & Đào tạo
                                        </h5>
                                        {doctor.qualifications && (
                                            <div className="mb-3 d-flex align-items-start">
                                                <i className="bi bi-check-circle-fill text-success me-2 mt-1"></i>
                                                <div className="text-secondary mb-0">
                                                    <span className="fw-bold text-dark">Chứng chỉ:</span>{' '}
                                                    <RichText
                                                        className="d-inline"
                                                        style={{ whiteSpace: 'pre-wrap' }}
                                                        content={doctor.qualifications}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        {doctor.education && (
                                            <div className="d-flex align-items-start">
                                                <i className="bi bi-check-circle-fill text-success me-2 mt-1"></i>
                                                <div className="text-secondary mb-0">
                                                    <span className="fw-bold text-dark">Đào tạo:</span>{' '}
                                                    <RichText
                                                        className="d-inline"
                                                        style={{ whiteSpace: 'pre-wrap' }}
                                                        content={doctor.education}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {/* Kinh nghiệm & Ngôn ngữ Footer */}
                                <div className="row g-3 bg-light p-4 rounded-4 mt-2 border border-secondary border-opacity-10">
                                    <div className="col-md-6 border-md-end border-white">
                                        <div className="d-flex align-items-center justify-content-center justify-content-md-start">
                                            <i className="bi bi-award fs-2 text-primary me-3"></i>
                                            <div>
                                                <div className="small text-muted">Kinh nghiệm</div>
                                                <div className="fw-bold fs-5">{doctor.yearsOfExperience} năm+</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-6 text-center text-md-start">
                                        <div className="d-flex align-items-center justify-content-center justify-content-md-start">
                                            <i className="bi bi-translate fs-2 text-primary me-3"></i>
                                            <div>
                                                <div className="small text-muted">Ngôn ngữ</div>
                                                <div className="fw-bold fs-5">{doctor.languages || "Tiếng Việt"}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
// Helper Component để code ngắn gọn hơn
const InfoSection = ({ title, icon, content }) => {
    if (!content) return null;
    return (
        <div className="mb-5">
            <h5 className="section-title border-start border-primary border-4 ps-3 mb-4 fw-bold text-uppercase">
                <i className={`bi ${icon} me-2 text-primary`}></i>{title}
            </h5>
            <RichText
                className="text-secondary lh-lg doctor-richtext"
                style={{ whiteSpace: 'pre-wrap', textAlign: 'justify' }}
                content={content}
            />
        </div>
    );
};
export default DoctorDetail;
