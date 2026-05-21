import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import SpecialtyService from '../../services/SpecialtyService';
const SpecialtyDetail = () => {
    const { id } = useParams();
    const [specialty, setSpecialty] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pills-overview');
    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const [specialtyRes, doctorsRes] = await Promise.all([
                    SpecialtyService.getSpecialtyDetail(id),
                    SpecialtyService.getDoctorsBySpecialty(id)
                ]);
                setSpecialty(specialtyRes.data);
                setDoctors(doctorsRes.data?.content || []);
            } catch (err) {
                console.error("Lỗi khi tải chi tiết chuyên khoa:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
        window.scrollTo(0, 0);
    }, [id]);
    if (loading) return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2 text-muted">Đang tải thông tin chuyên khoa...</p>
        </div>
    );
    if (!specialty) return (
        <div className="container py-5 text-center">
            <div className="p-5 bg-white rounded-4 shadow-sm">
                <h3>Không tìm thấy chuyên khoa.</h3>
                <Link to="/specialties" className="btn btn-primary mt-3 rounded-pill px-4">Quay lại danh sách</Link>
            </div>
        </div>
    );
    const tabs = [
        { id: 'pills-overview', label: 'Tổng quan', icon: 'bi-info-circle' },
        { id: 'pills-services', label: 'Dịch vụ', icon: 'bi-briefcase' },
        { id: 'pills-tech', label: 'Kỹ thuật & Công nghệ', icon: 'bi-cpu' },
        { id: 'pills-doctors', label: 'Đội ngũ bác sĩ', icon: 'bi-people' }
    ];
    const overviewContent = specialty?.overview?.trim()
        ? specialty.overview
        : "Dữ liệu tổng quan đang được cập nhật...";
    const servicesContent = specialty?.services?.trim()
        ? specialty.services
        : "Dữ liệu dịch vụ đang được cập nhật...";
    // IMPORTANT: Không fallback sang `services/overview` cho tab Công nghệ để tránh hiển thị sai nội dung.
    const technologyContent = specialty?.technology?.trim()
        ? specialty.technology
        : "Chuyên khoa này chưa cập nhật nội dung Kỹ thuật & Công nghệ.";
    return (
        <div className="specialty-detail-page bg-light-subtle">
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
                <div className="container">
                    <h1 className="display-5 fw-bold text-uppercase mb-3">{specialty.name}</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center mb-0">
                            <li className="breadcrumb-item"><Link to="/" className="text-white text-decoration-none opacity-75">Trang chủ</Link></li>
                            <li className="breadcrumb-item"><Link to="/specialties" className="text-white text-decoration-none opacity-75">Chuyên khoa</Link></li>
                            <li className="breadcrumb-item active text-white" aria-current="page">{specialty.name}</li>
                        </ol>
                    </nav>
                </div>
            </section>
            <div className="container py-5">
                {/* Tab Navigation */}
                <div className="d-flex justify-content-center mb-5">
                    <ul className="nav nav-pills p-2 bg-white rounded-pill shadow-sm border" role="tablist">
                        {tabs.map((tab) => (
                            <li className="nav-item" key={tab.id}>
                                <button 
                                    className={`nav-link rounded-pill px-3 px-md-4 fw-bold transition-all ${activeTab === tab.id ? 'active' : 'text-secondary'}`}
                                    onClick={() => setActiveTab(tab.id)}
                                    type="button"
                                >
                                    <i className={`bi ${tab.icon} me-2 d-none d-md-inline`}></i>
                                    {tab.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                {/* Tab Content */}
                <div className="row justify-content-center">
                    <div className="col-lg-11">
                        <div className="tab-content">
                            {/* Render cho các tab Content (Overview, Services, Tech) */}
                            {['pills-overview', 'pills-services', 'pills-tech'].includes(activeTab) && (
                                <div className="tab-pane fade show active">
                                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                                        <div className="card-body p-4 p-md-5">
                                            <div className="row align-items-center">
                                                <div className={activeTab === 'pills-tech' && specialty.technologyImageUrl ? 'col-md-7' : 'col-12'}>
                                                    <h3 className="fw-bold text-primary mb-4 border-start border-4 border-primary ps-3 text-uppercase">
                                                        {tabs.find(t => t.id === activeTab).label}
                                                    </h3>
                                                    <div className="text-dark fs-5" style={{ whiteSpace: 'pre-line', lineHeight: '1.8' }}>
                                                        {activeTab === 'pills-overview' && overviewContent}
                                                        {activeTab === 'pills-services' && servicesContent}
                                                        {activeTab === 'pills-tech' && technologyContent}
                                                    </div>
                                                </div>
                                                {activeTab === 'pills-tech' && specialty.technologyImageUrl && (
                                                    <div className="col-md-5 mt-4 mt-md-0 text-center">
                                                        <img src={specialty.technologyImageUrl} className="img-fluid rounded-4 shadow" alt="Technology" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {/* Doctors Tab */}
                            {activeTab === 'pills-doctors' && (
                                <div className="tab-pane fade show active">
                                    <h3 className="fw-bold text-center mb-5">Bác sĩ phụ trách chuyên khoa</h3>
                                    <div className="row g-4 justify-content-center">
                                        {doctors.length > 0 ? (
                                            doctors.map((doc) => (
                                                <div className="col-6 col-md-4 col-lg-3" key={doc.id}>
                                                    <div className="card border-0 shadow-sm h-100 text-center rounded-4 overflow-hidden doctor-card-hover transition-all bg-white">
                                                        <div className="overflow-hidden">
                                                            <img 
                                                                src={doc.imageUrl || '/LogoBV.png'} 
                                                                className="card-img-top img-zoom" 
                                                                alt={doc.fullName} 
                                                                style={{ height: '260px', objectFit: 'cover' }} 
                                                            />
                                                        </div>
                                                        <div className="card-body p-3">
                                                            <h6 className="fw-bold text-primary mb-1">{doc.fullName}</h6>
                                                            <p className="small text-muted mb-3" style={{ minHeight: '40px' }}>{doc.position}</p>
                                                            <Link to={`/doctors/${doc.id}`} className="btn btn-sm btn-outline-primary rounded-pill w-100">
                                                                Xem hồ sơ
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="col-12 text-center py-5 bg-white shadow-sm rounded-4">
                                                <i className="bi bi-person-exclamation fs-1 text-muted"></i>
                                                <p className="mt-3 text-muted">Thông tin đội ngũ bác sĩ chuyên khoa đang được cập nhật...</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                {/* Bottom CTA */}
                <div className="mt-5 text-center">
                    <Link to="/booking" className="btn btn-primary btn-lg rounded-pill px-5 shadow">
                        Đặt lịch hẹn
                    </Link>
                </div>
            </div>
        </div>
    );
};
export default SpecialtyDetail;
