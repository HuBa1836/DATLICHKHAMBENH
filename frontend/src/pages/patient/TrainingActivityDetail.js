import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import TrainingActivityService from '../../services/TrainingActivityService';

const TrainingActivityDetail = () => {
    const { id } = useParams();
    const [activity, setActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                const data = await TrainingActivityService.getTrainingActivityById(id);
                setActivity(data);
            } catch (error) {
                console.error('Error fetching training activity:', error);
                setError('Không thể tải thông tin hoạt động đào tạo');
            } finally {
                setLoading(false);
            }
        };

        fetchActivity();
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

    if (error || !activity) {
        return (
            <div className="container py-5">
                <div className="text-center text-danger">
                    <h4>{error || 'Không tìm thấy thông tin hoạt động đào tạo'}</h4>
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
                        <Link to="/about#hoat-dong-dao-tao">Hoạt động đào tạo</Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                        {activity.title}
                    </li>
                </ol>
            </nav>

            {/* Activity Content */}
            <div className="row">
                <div className="col-lg-8">
                    <h1 className="fw-bold mb-4">{activity.title}</h1>
                    
                    {activity.imageUrl && (
                        <img 
                            src={activity.imageUrl} 
                            className="img-fluid rounded-4 shadow-lg mb-4" 
                            alt={activity.title}
                            style={{ width: '100%', height: '400px', objectFit: 'cover' }}
                        />
                    )}

                    <div 
                        className="content-detail text-muted"
                        style={{ textAlign: 'justify', lineHeight: '1.7' }}
                        dangerouslySetInnerHTML={{ __html: activity.content || '' }}
                    />
                </div>

                <div className="col-lg-4">
                    {/* Sidebar */}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <h5 className="card-title fw-bold mb-3">Thông tin</h5>
                            <p className="text-muted small mb-2">
                                <i className="bi bi-calendar me-2"></i>
                                Ngày đăng: {new Date(activity.createdAt).toLocaleDateString('vi-VN')}
                            </p>
                            {activity.updatedAt && activity.updatedAt !== activity.createdAt && (
                                <p className="text-muted small mb-2">
                                    <i className="bi bi-pencil me-2"></i>
                                    Cập nhật: {new Date(activity.updatedAt).toLocaleDateString('vi-VN')}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Back button */}
                    <Link to="/about#hoat-dong-dao-tao" className="btn btn-outline-primary w-100">
                        <i className="bi bi-arrow-left me-2"></i>
                        Quay lại Hoạt động đào tạo
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default TrainingActivityDetail;
