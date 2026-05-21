import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import NewsService from '../../services/NewsService'; // Giả định bạn đã tạo NewsService tương tự DoctorService
const News = () => {
    const [newsList, setNewsList] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchNews = async () => {
            try {
                const res = await NewsService.getAllNews();
                setNewsList(res.data);
            } catch (err) {
                console.error("Lỗi khi tải tin tức:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchNews();
    }, []);
    const formatDate = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };
    const abbreviate = (text, maxLength) => {
        if (!text) return "";
        return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
    };
    return (
        <div className="news-page bg-light-subtle">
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
                    <h1 className="display-5 fw-bold text-uppercase">Tin tức & Sự kiện</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center mb-0">
                            <li className="breadcrumb-item"><Link to="/" className="text-white text-decoration-none">Trang chủ</Link></li>
                            <li className="breadcrumb-item active text-white-50" aria-current="page">Tin tức</li>
                        </ol>
                    </nav>
                </div>
            </section>
            {/* News Grid Section */}
            <section className="py-5">
                <div className="container">
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                            <p className="mt-2 text-muted">Đang cập nhật tin tức mới nhất...</p>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {newsList.length > 0 ? (
                                newsList.map((n) => (
                                    <div className="col-md-6 col-lg-4" key={n.id}>
                                        <article className="card h-100 shadow-sm border-0 overflow-hidden hover-lift">
                                            <div className="position-relative">
                                                <img 
                                                    src={n.imageUrl || 'https://picsum.photos/seed/news/400/250.jpg'} 
                                                    className="card-img-top" 
                                                    alt={n.title}
                                                    style={{ height: '240px', objectFit: 'cover' }}
                                                />
                                                <div className="position-absolute top-0 end-0 m-3">
                                                    <span className="badge bg-white text-primary shadow-sm">
                                                        Y học
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="card-body p-4">
                                                <div className="d-flex align-items-center mb-2 small text-muted">
                                                    <i className="bi bi-calendar3 me-2 text-primary"></i>
                                                    {formatDate(n.createdAt)}
                                                </div>
                                                <h5 className="fw-bold text-dark mb-3 line-clamp-2" style={{ 
                                                    display: '-webkit-box', 
                                                    WebkitLineClamp: 2, 
                                                    WebkitBoxOrient: 'vertical', 
                                                    overflow: 'hidden',
                                                    height: '3rem',
                                                    lineHeight: '1.5rem'
                                                }}>
                                                    {n.title}
                                                </h5>
                                                <p className="text-secondary small mb-4">
                                                    {abbreviate(n.summary, 120)}
                                                </p>
                                                <Link 
                                                    to={`/news/${n.id}`} 
                                                    className="btn btn-link text-primary p-0 fw-bold text-decoration-none"
                                                >
                                                    Xem thêm <i className="bi bi-arrow-right ms-1"></i>
                                                </Link>
                                            </div>
                                        </article>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <i className="bi bi-newspaper fs-1 text-muted"></i>
                                    <p className="mt-3 text-muted">Hiện tại chưa có tin tức mới.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};
export default News;