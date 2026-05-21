import React, { useDeferredValue, useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SpecialtyService from '../../services/SpecialtyService';
const Specialties = () => {
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    useEffect(() => {
        const fetchSpecialties = async () => {
            try {
                const res = await SpecialtyService.getAll();
                setSpecialties(res.data);
            } catch (err) {
                console.error("Lỗi khi tải danh sách chuyên khoa:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSpecialties();
    }, []);
    // Hàm cắt ngắn mô tả tổng quan và dọn dẹp khoảng trắng
    const abbreviate = (text, maxLength) => {
        if (!text) return "";
        const cleanText = text.replace(/<[^>]*>?/gm, '').trim(); 
        return cleanText.length > maxLength ? cleanText.substring(0, maxLength) + "..." : cleanText;
    };

    const filteredSpecialties = useMemo(() => {
        const q = (deferredQuery || '').trim().toLowerCase();
        if (!q) return specialties;
        return specialties.filter((s) => {
            const name = (s?.name || '').toLowerCase();
            const overview = (s?.overview || '').replace(/<[^>]*>?/gm, '').toLowerCase();
            return name.includes(q) || overview.includes(q);
        });
    }, [deferredQuery, specialties]);
    return (
        <div className="specialties-page bg-light-subtle">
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
                    <h1 className="display-5 fw-bold text-uppercase mb-3">Chuyên khoa chuyên sâu</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center mb-0">
                            <li className="breadcrumb-item">
                                <Link to="/" className="text-white text-decoration-none opacity-75">Trang chủ</Link>
                            </li>
                            <li className="breadcrumb-item active text-white" aria-current="page">
                                Chuyên khoa
                            </li>
                        </ol>
                    </nav>
                </div>
            </section>
            {/* Specialties Grid Section */}
            <section className="py-5">
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="fw-bold text-dark">Các chuyên khoa nổi bật</h2>
                        <div className="mx-auto bg-primary" style={{ width: '60px', height: '3px' }}></div>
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
                                        placeholder="Tìm chuyên khoa theo tên hoặc mô tả..."
                                        aria-label="Tìm chuyên khoa"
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
                                        Hiển thị <strong>{filteredSpecialties.length}</strong> / {specialties.length} chuyên khoa
                                    </div>
                                    {deferredQuery.trim() && filteredSpecialties.length === 0 && (
                                        <div className="small text-danger">Không tìm thấy kết quả phù hợp</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                            <p className="mt-2 text-muted">Đang tải dữ liệu...</p>
                        </div>
                    ) : (
                        <div className="row g-4 justify-content-center">
                            {filteredSpecialties.length > 0 ? (
                                filteredSpecialties.map((s) => (
                                    <div className="col-sm-6 col-md-4 col-lg-3" key={s.id}>
                                        <div className="card h-100 shadow-sm specialty-card border-0 text-center p-3 rounded-4 bg-white">
                                            {/* Icon/Image Section */}
                                            <div className="specialty-icon-container mb-3 mx-auto p-3 bg-light rounded-circle d-flex align-items-center justify-content-center shadow-inner" 
                                                 style={{ width: '100px', height: '100px', transition: '0.3s' }}>
                                                <img 
                                                    src={s.imageUrl || 'https://cdn-icons-png.flaticon.com/512/387/387561.png'} 
                                                    alt={s.name}
                                                    className="img-fluid"
                                                    style={{ maxHeight: '60px', objectFit: 'contain' }}
                                                />
                                            </div>
                                            <div className="card-body p-0 d-flex flex-column">
                                                <h5 className="fw-bold mb-2 text-primary" style={{ fontSize: '1.1rem' }}>
                                                    {s.name}
                                                </h5>
                                                <p className="text-muted small flex-grow-1 mb-3">
                                                    {abbreviate(s.overview, 85)}
                                                </p>
                                                <Link 
                                                    to={`/specialties/${s.id}`} 
                                                    className="btn btn-sm btn-link text-primary text-decoration-none fw-bold mt-auto"
                                                >
                                                    Xem chi tiết <i className="bi bi-chevron-right small"></i>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <div className="bg-white p-5 rounded-4 shadow-sm border">
                                        <i className={`bi ${specialties.length > 0 ? 'bi-search' : 'bi-folder2-open'} fs-1 text-muted`}></i>
                                        <p className="mt-3 text-muted">
                                            {specialties.length > 0 ? 'Không có chuyên khoa phù hợp với từ khoá.' : 'Hiện chưa có dữ liệu chuyên khoa.'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};
export default Specialties;
