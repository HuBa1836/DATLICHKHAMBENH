import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import FacilityArticleService from '../../services/FacilityArticleService';

const FacilityArticleDetail = () => {
    const { id } = useParams();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                const data = await FacilityArticleService.getFacilityArticleById(id);
                setArticle(data);
            } catch (error) {
                console.error('Error fetching facility article:', error);
                setError('Không thể tải thông tin cơ sở vật chất');
            } finally {
                setLoading(false);
            }
        };

        fetchArticle();
    }, [id]);

    if (loading) {
        return (
            <div className="container py-5">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Đang tải...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !article) {
        return (
            <div className="container py-5">
                <div className="text-center text-danger">
                    <h4>{error || 'Không tìm thấy thông tin cơ sở vật chất'}</h4>
                    <Link to="/about" className="btn btn-primary mt-3">
                        Quay lại trang Về chúng tôi
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-5">
            {/* Breadcrumb */}
            <nav aria-label="breadcrumb" className="mb-4">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                        <Link to="/">Trang chủ</Link>
                    </li>
                    <li className="breadcrumb-item">
                        <Link to="/about">Về chúng tôi</Link>
                    </li>
                    <li className="breadcrumb-item">
                        <Link to="/about#co-so-vat-chat">Cơ sở vật chất</Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                        {article.title}
                    </li>
                </ol>
            </nav>

            {/* Article Content */}
            <div className="row">
                <div className="col-lg-8">
                    <h1 className="fw-bold mb-4">{article.title}</h1>
                    
                    {article.imageUrl && (
                        <img 
                            src={article.imageUrl} 
                            className="img-fluid rounded-4 shadow-lg mb-4" 
                            alt={article.title}
                            style={{ width: '100%', height: '400px', objectFit: 'cover' }}
                        />
                    )}

                    <div 
                        className="content-detail text-muted"
                        style={{ textAlign: 'justify', lineHeight: '1.7' }}
                        dangerouslySetInnerHTML={{ __html: article.content || '' }}
                    />
                </div>

                <div className="col-lg-4">
                    {/* Sidebar */}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <h5 className="card-title fw-bold mb-3">Thông tin</h5>
                            <p className="text-muted small mb-2">
                                <i className="bi bi-calendar me-2"></i>
                                Ngày đăng: {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                            </p>
                            {article.updatedAt && article.updatedAt !== article.createdAt && (
                                <p className="text-muted small mb-2">
                                    <i className="bi bi-pencil me-2"></i>
                                    Cập nhật: {new Date(article.updatedAt).toLocaleDateString('vi-VN')}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Back button */}
                    <Link to="/about#co-so-vat-chat" className="btn btn-outline-primary w-100">
                        <i className="bi bi-arrow-left me-2"></i>
                        Quay lại Cơ sở vật chất
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default FacilityArticleDetail;
