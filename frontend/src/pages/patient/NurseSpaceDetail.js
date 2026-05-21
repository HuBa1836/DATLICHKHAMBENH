import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import NurseSpaceService from '../../services/NurseSpaceService';

const NurseSpaceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [nurseSpace, setNurseSpace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchNurseSpace = async () => {
            try {
                const data = await NurseSpaceService.getNurseSpaceById(id);
                setNurseSpace(data);
                
                // Update document title
                document.title = `${data.title} - Không gian RSG | Bệnh viện Nam Sài Gòn`;
                
            } catch (err) {
                setError('Không tìm thấy không gian RSG');
                console.error('Error fetching nurse space:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchNurseSpace();
        
        // Cleanup: reset title on unmount
        return () => {
            document.title = 'Bệnh viện Nam Sài Gòn';
        };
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

    if (error || !nurseSpace) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger text-center">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error || 'Không tìm thấy không gian RSG'}
                </div>
            </div>
        );
    }

    return (
        <>

            <div className="container py-5">
                {/* Breadcrumb */}
                <nav aria-label="breadcrumb" className="mb-4">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                            <button 
                                onClick={() => navigate('/about')} 
                                className="btn btn-link text-decoration-none p-0"
                            >
                                Về chúng tôi
                            </button>
                        </li>
                        <li className="breadcrumb-item active" aria-current="page">
                            Không gian điều dưỡng
                        </li>
                    </ol>
                </nav>

                {/* Header */}
                <div className="text-center mb-5">
                    <h1 className="fw-bold mb-3">{nurseSpace.title}</h1>
                    <div className="border-bottom border-primary border-3 w-25 mx-auto"></div>
                </div>

                {/* Content */}
                <div className="row">
                    <div className="col-lg-8 mx-auto">
                        {/* Image */}
                        {nurseSpace.imageUrl && (
                            <div className="text-center mb-5">
                                <img 
                                    src={nurseSpace.imageUrl} 
                                    alt={nurseSpace.title}
                                    className="img-fluid rounded-3 shadow-lg"
                                    style={{ maxHeight: '500px', objectFit: 'cover' }}
                                    onError={(e) => {
                                        e.target.src = 'https://picsum.photos/seed/nurse-space/500/400.jpg';
                                    }}
                                />
                            </div>
                        )}

                        {/* Description */}
                        <div className="mb-5">
                            <h3 className="fw-bold mb-3">Giới thiệu</h3>
                            <p className="text-muted" style={{ lineHeight: '1.7' }}>
                                {nurseSpace.summary}
                            </p>
                        </div>

                        {/* Back Button */}
                        <div className="text-center mt-5">
                            <button 
                                onClick={() => navigate('/about')} 
                                className="btn btn-outline-primary btn-lg"
                            >
                                <i className="bi bi-arrow-left me-2"></i>
                                Quay lại Về chúng tôi
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default NurseSpaceDetail;
