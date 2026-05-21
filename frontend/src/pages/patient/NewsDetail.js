import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import NewsService from '../../services/NewsService'; // Sử dụng Service thống nhất
const NewsDetail = () => {
    const { id } = useParams();
    const [news, setNews] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchNewsDetail = async () => {
            try {
                const res = await NewsService.getNewsById(id);
                setNews(res.data);
            } catch (err) {
                console.error("Lỗi khi tải chi tiết tin tức:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchNewsDetail();
        // Cuộn lên đầu trang khi vào chi tiết tin
        window.scrollTo(0, 0);
    }, [id]);
    const formatDate = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };
    if (loading) return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2 text-muted">Đang tải nội dung...</p>
        </div>
    );
    if (!news) return (
        <div className="container py-5 text-center">
            <h3 className="text-danger">Không tìm thấy tin tức.</h3>
            <Link to="/news" className="btn btn-primary mt-3">Quay lại danh sách</Link>
        </div>
    );
    return (
        <div className="news-detail-page bg-light">
            {/* Header Section */}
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
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center mb-3">
                            <li className="breadcrumb-item"><Link to="/" className="text-white text-decoration-none opacity-75">Trang chủ</Link></li>
                            <li className="breadcrumb-item"><Link to="/news" className="text-white text-decoration-none opacity-75">Tin tức</Link></li>
                            <li className="breadcrumb-item active text-white" aria-current="page">Chi tiết bài viết</li>
                        </ol>
                    </nav>
                    <h1 className="display-6 fw-bold">{news.title}</h1>
                </div>
            </section>
            <section className="py-5">
                <div className="container">
                    <div className="row g-4">
                        {/* Cột trái: Sidebar Info */}
                        <div className="col-lg-4 order-lg-2">
                            <div className="card border-0 shadow-sm rounded-4 sticky-top overflow-hidden" style={{ top: '100px', zIndex: 10 }}>
                                <img 
                                    src={news.imageUrl || '/LogoBV.png'} 
                                    className="card-img-top" 
                                    alt="Thumbnail" 
                                    style={{ objectFit: 'cover', height: '250px' }} 
                                />
                                <div className="card-body p-4">
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
                                            <i className="bi bi-calendar-event text-primary fs-5"></i>
                                        </div>
                                        <div>
                                            <div className="small text-muted">Ngày đăng</div>
                                            <div className="fw-bold">{formatDate(news.createdAt)}</div>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center mb-4">
                                        <div className="bg-success bg-opacity-10 p-2 rounded-circle me-3">
                                            <i className="bi bi-person text-success fs-5"></i>
                                        </div>
                                        <div>
                                            <div className="small text-muted">Tác giả</div>
                                            <div className="fw-bold">{news.author || 'Ban biên tập'}</div>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="d-grid">
                                        <Link to="/news" className="btn btn-outline-primary rounded-pill">
                                            <i className="bi bi-arrow-left me-2"></i>Tất cả tin tức
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Cột phải: Article Content */}
                        <div className="col-lg-8 order-lg-1">
                            <article className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white bài-viết-content">
                                {/* Tóm tắt bài viết (Summary) */}
                                {news.summary && (
                                    <div className="lead text-primary fw-medium mb-4 p-3 bg-primary bg-opacity-10 rounded-3 border-start border-primary border-4">
                                        {news.summary}
                                    </div>
                                )}
                                {/* Nội dung chi tiết */}
                                <div 
                                    className="article-body text-dark"
                                    style={{ 
                                        lineHeight: '1.8', 
                                        fontSize: '1.1rem',
                                        textAlign: 'justify'
                                    }}
                                    dangerouslySetInnerHTML={{ __html: news.content }} 
                                />
                                <div className="mt-5 pt-4 border-top">
                                    <div className="d-flex align-items-center justify-content-between">
                                        <p className="text-muted mb-0 fst-italic">Nguồn: Bệnh viện Nam Sài Gòn</p>
                                        <div className="share-buttons">
                                            <span className="small me-2">Chia sẻ:</span>
                                            <i className="bi bi-facebook text-primary me-2 cursor-pointer"></i>
                                            <i className="bi bi-share text-secondary cursor-pointer"></i>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
export default NewsDetail;
