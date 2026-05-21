import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AboutContentService from '../../services/AboutContentService';
import FacilityArticleService from '../../services/FacilityArticleService';
import TrainingActivityService from '../../services/TrainingActivityService';
import NurseSpaceService from '../../services/NurseSpaceService';

const About = () => {
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [facilityArticles, setFacilityArticles] = useState([]);
    const [trainingActivities, setTrainingActivities] = useState([]);
    const [nurseSpaces, setNurseSpaces] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAllContent = async () => {
            try {
                // Fetch About content
                const aboutData = await AboutContentService.getAboutContent();
                setContent(aboutData);

                // Fetch facility articles
                const facilityData = await FacilityArticleService.getAllActiveFacilityArticles();
                setFacilityArticles(facilityData);

                // Fetch training activities
                const trainingData = await TrainingActivityService.getAllActiveTrainingActivities();
                setTrainingActivities(trainingData);

                // Fetch nurse spaces
                try {
                    const nurseSpacesData = await NurseSpaceService.getAllActiveNurseSpaces();
                    setNurseSpaces(nurseSpacesData);
                } catch (nurseSpaceError) {
                    // Xử lý lỗi khi không có nurse space data
                    console.error('Lỗi khi tải nurse spaces:', nurseSpaceError);
                    setNurseSpaces([]);
                }

            } catch (error) {
                console.error('Lỗi khi tải nội dung About:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllContent();
    }, []);

    const handleViewArticle = (type, id) => {
        if (type === 'facility') {
            navigate(`/co-so-vat-chat/${id}`);
        } else if (type === 'training') {
            navigate(`/hoat-dong-dao-tao/${id}`);
        } else if (type === 'nurse-space') {
            navigate(`/khong-gian-dieu-duong/${id}`);
        }
    };


    // Auto-scroll indicators
    useEffect(() => {
        const checkScrollIndicators = () => {
            const facilityContainer = document.querySelector('.facility-scroll');
            const trainingContainer = document.querySelector('.training-scroll');
            
            // Check if scroll is needed
            if (facilityContainer) {
                const hasScroll = facilityContainer.scrollWidth > facilityContainer.clientWidth;
                const leftBtn = facilityContainer.parentElement?.querySelector('.scroll-left');
                const rightBtn = facilityContainer.parentElement?.querySelector('.scroll-right');
                
                if (leftBtn && rightBtn) {
                    leftBtn.style.display = hasScroll ? 'block' : 'none';
                    rightBtn.style.display = hasScroll ? 'block' : 'none';
                }
            }
            
            if (trainingContainer) {
                const hasScroll = trainingContainer.scrollWidth > trainingContainer.clientWidth;
                const leftBtn = trainingContainer.parentElement?.querySelector('.scroll-left');
                const rightBtn = trainingContainer.parentElement?.querySelector('.scroll-right');
                
                if (leftBtn && rightBtn) {
                    leftBtn.style.display = hasScroll ? 'block' : 'none';
                    rightBtn.style.display = hasScroll ? 'block' : 'none';
                }
            }
        };
        
        // Check after content loads
        setTimeout(checkScrollIndicators, 100);
        
        // Check on window resize
        window.addEventListener('resize', checkScrollIndicators);
        
        return () => window.removeEventListener('resize', checkScrollIndicators);
    }, [facilityArticles, trainingActivities]);

    const getIconColor = (icon) => {
        const iconColors = {
            'heart-pulse': 'text-danger',
            'shield-check': 'text-primary',
            'hand-thumbs-up': 'text-success',
            'star': 'text-warning',
            'award': 'text-warning',
            'lightbulb': 'text-info'
        };
        return iconColors[icon] || 'text-primary';
    };

    const parseCoreValues = (coreValuesText) => {
        if (!coreValuesText) return [];
        
        // Nếu coreValuesText là JSON string mới, parse nó
        if (typeof coreValuesText === 'string' && coreValuesText.startsWith('{')) {
            try {
                const coreValuesObj = JSON.parse(coreValuesText);
                return [
                    { ...coreValuesObj.value1, icon: coreValuesObj.value1?.icon || 'heart-pulse' },
                    { ...coreValuesObj.value2, icon: coreValuesObj.value2?.icon || 'shield-check' },
                    { ...coreValuesObj.value3, icon: coreValuesObj.value3?.icon || 'hand-thumbs-up' }
                ].filter(value => value.title || value.description); // Lọc ra các giá trị có nội dung
            } catch (e) {
                // Nếu parse thất bại, xử lý theo cách cũ
                console.error('Error parsing coreValues JSON:', e);
            }
        }
        
        // Fallback: xử lý theo cách cũ (string cũ)
        return coreValuesText.split('\n').filter(line => line.trim()).map((line, index) => {
            const parts = line.split('-').map(part => part.trim());
            const icons = ['heart-pulse', 'shield-check', 'hand-thumbs-up'];
            return {
                title: parts[0] || '',
                description: parts[1] || '',
                icon: icons[index % icons.length]
            };
        });
    };

    // Function to strip HTML tags for plain text display
    const stripHtml = (html) => {
        const temp = document.createElement('div');
        temp.innerHTML = html;
        return temp.textContent || temp.innerText || '';
    };

    const coreValues = content ? parseCoreValues(content.coreValues) : [];


    return (
        <div className="about-page">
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
                    <h1 className="display-5 fw-bold text-uppercase mb-3">VỀ CHÚNG TÔI</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center">
                            <li className="breadcrumb-item">
                                <Link to="/" className="text-white text-decoration-none">Trang chủ</Link>
                            </li>
                            <li className="breadcrumb-item active text-white-50" aria-current="page">
                                Về chúng tôi
                            </li>
                        </ol>
                    </nav>
                </div>
            </section>

            {loading ? (
                <section className="py-5">
                    <div className="container text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                        <p className="mt-3 text-muted">Đang tải nội dung...</p>
                    </div>
                </section>
            ) : !content ? (
                <section className="py-5">
                    <div className="container text-center py-5">
                        <p className="text-muted mb-0">Không thể tải nội dung trang.</p>
                    </div>
                </section>
            ) : (
                <>
            {/* Introduction Section */}
            <section className="py-5">
                <div className="container">
                    <div className="row g-5" style={{ display: 'flex', alignItems: 'stretch' }}>
                        <div className="col-lg-6">
                            <div className="mb-4">
                                <h6 className="text-primary fw-bold text-uppercase mb-3">Lời giới thiệu</h6>
                                <h2 className="fw-bold mb-4 section-title text-dark">Kính thưa quý khách hàng!</h2>
                            </div>
                            <div 
                                className="content-detail text-muted flex-grow-1" 
                                style={{ textAlign: 'justify', lineHeight: '1.7' }}
                                dangerouslySetInnerHTML={{ __html: content.introduction || '' }}
                            />
                            {/* Khẩu hiệu */}
                            <div className="mt-4 text-center">
                                <p className="fst-italic text-primary" style={{ fontSize: '1.4rem', lineHeight: '1.7' }}>
                                    <span className="fw-bold">Khẩu hiệu của chúng tôi là:</span> "{stripHtml(content.slogan || '')}"
                                </p>
                            </div>
                        </div>
                        <div className="col-lg-6 d-flex flex-column">
                            {/* Ảnh bên phải Lời giới thiệu */}
                            {content.introductionImage && (
                                <img 
                                    src={content.introductionImage} 
                                    className="img-fluid rounded-4 shadow-lg flex-grow-1" 
                                    alt="Lời giới thiệu"
                                    style={{ 
                                        width: '100%', 
                                        objectFit: 'cover',
                                        transition: 'all 0.3s ease',
                                        cursor: 'pointer'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'scale(1.02)';
                                        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 123, 255, 0.15)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'scale(1)';
                                        e.currentTarget.style.boxShadow = '';
                                    }}
                                    onError={(e) => {
                                        if (!e.target.dataset.errorHandled) {
                                            e.target.dataset.errorHandled = 'true';
                                            e.target.src = '/assets/images/hospital-building.jpg';
                                        }
                                    }}
                                />
                            )}
                            {/* Fallback ảnh cũ nếu không có ảnh mới */}
                            {content.imageUrl && !content.introductionImage && (
                                <img 
                                    src={content.imageUrl} 
                                    className="img-fluid rounded-4 shadow-lg flex-grow-1" 
                                    alt="Toàn cảnh bệnh viện"
                                    style={{ width: '100%', objectFit: 'cover' }}
                                    onError={(e) => {
                                        if (!e.target.dataset.errorHandled) {
                                            e.target.dataset.errorHandled = 'true';
                                            e.target.src = '/assets/images/hospital-building.jpg';
                                        }
                                    }}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission & Vision Section */}
            <section className="py-6 bg-light">
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="fw-bold mb-4 display-6">Định hướng phát triển</h2>
                        <div className="border-bottom border-primary border-2 w-25 mx-auto"></div>
                    </div>
                    <div className="row g-5 align-items-center">
                        {/* Ảnh bên trái */}
                        <div className="col-lg-6">
                            <div className="position-relative">
                                {content.missionVisionImage && (
                                    <img 
                                        src={content.missionVisionImage} 
                                        className="img-fluid rounded-4 shadow-lg" 
                                        alt="Tầm nhìn và Sứ mệnh"
                                        style={{ 
                                            width: '100%', 
                                            height: '450px', 
                                            objectFit: 'cover',
                                            transition: 'all 0.3s ease',
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'scale(1.02)';
                                            e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 123, 255, 0.15)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'scale(1)';
                                            e.currentTarget.style.boxShadow = '';
                                        }}
                                        onError={(e) => {
                                            if (!e.target.dataset.errorHandled) {
                                                e.target.dataset.errorHandled = 'true';
                                                e.target.src = '/assets/images/hospital-building.jpg';
                                            }
                                        }}
                                    />
                                )}
                                {/* Decorative elements */}
                                <div className="position-absolute top-0 end-0 w-20 h-20 bg-info rounded-4 opacity-10"></div>
                                <div className="position-absolute bottom-0 start-0 w-16 h-16 bg-primary rounded-4 opacity-10"></div>
                            </div>
                        </div>
                        
                        {/* Nội dung bên phải */}
                        <div className="col-lg-6">
                            {/* Tầm nhìn */}
                            <div className="mb-4">
                                <h6 className="text-primary fw-bold text-uppercase mb-3">Tầm nhìn</h6>
                                <h2 className="fw-bold mb-4 section-title text-dark">Trở thành bệnh viện hàng đầu</h2>
                            </div>
                            <div 
                                className="content-detail text-muted mb-4"
                                style={{ textAlign: 'justify', lineHeight: '1.7' }}
                                dangerouslySetInnerHTML={{ __html: content.vision }}
                            />
                            
                            {/* Sứ mệnh */}
                            <div className="mb-4 mt-5">
                                <h6 className="text-primary fw-bold text-uppercase mb-3">Sứ mệnh</h6>
                                <h2 className="fw-bold mb-4 section-title text-dark">Phục vụ sức khỏe cộng đồng</h2>
                            </div>
                            <div 
                                className="content-detail text-muted mb-4"
                                style={{ textAlign: 'justify', lineHeight: '1.7' }}
                                dangerouslySetInnerHTML={{ __html: content.mission }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            
            
            {/* Cơ sở vật chất Section */}
            <section className="py-5 bg-light">
                <div className="container">
                    <h2 className="fw-bold mb-4 section-title text-center">Cơ sở vật chất</h2>
                    <div className="position-relative">
                        <div className="facility-scroll-container">
                            <div className="facility-scroll d-flex gap-3" style={{ overflowX: 'auto', scrollBehavior: 'smooth' }}>
                                {facilityArticles.map((article, index) => (
                                    <div key={article.id} className="facility-card flex-shrink-0" style={{ minWidth: '300px', maxWidth: '300px' }}>
                                        <div className="card h-100 border-0 shadow-sm bg-white rounded-3 hover-card"
                                             style={{ 
                                                 transition: 'all 0.3s ease',
                                                 cursor: 'pointer'
                                             }}
                                             onMouseEnter={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(-6px)';
                                                 e.currentTarget.style.boxShadow = '0 12px 24px rgba(0, 123, 255, 0.15)';
                                                 const img = e.currentTarget.querySelector('.card-img-top');
                                                 if (img) img.style.transform = 'scale(1.05)';
                                             }}
                                             onMouseLeave={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(0)';
                                                 e.currentTarget.style.boxShadow = '';
                                                 const img = e.currentTarget.querySelector('.card-img-top');
                                                 if (img) img.style.transform = 'scale(1)';
                                             }}>
                                            {article.imageUrl && (
                                                <div className="position-relative overflow-hidden rounded-top-3">
                                                    <img 
                                                        src={article.imageUrl} 
                                                        className="card-img-top" 
                                                        alt={article.title}
                                                        style={{ height: '180px', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                                                    />
                                                    <div className="position-absolute top-2 end-2">
                                                        <span className="badge bg-primary bg-opacity-90 text-white px-2 py-1 rounded-pill">
                                                            {index + 1}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                            <div className="card-body d-flex flex-column p-3">
                                                <h5 className="card-title fw-bold mb-2 fs-6 text-truncate" title={article.title}>{article.title}</h5>
                                                <p className="card-text text-muted small flex-grow-1 mb-3" 
                                                   style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                                                   dangerouslySetInnerHTML={{ __html: article.summary || '' }} />
                                                <div className="d-grid">
                                                    <button 
                                                        className="btn btn-primary btn-sm"
                                                        onClick={() => handleViewArticle('facility', article.id)}
                                                    >
                                                        <i className="bi bi-eye me-1"></i>
                                                        Xem chi tiết
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    {facilityArticles.length === 0 && (
                        <div className="text-center text-muted py-4">
                            <i className="bi bi-building fs-1 text-muted mb-3 d-block"></i>
                            <p>Chưa có thông tin về cơ sở vật chất.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Hoạt động đào tạo Section */}
            <section className="py-5">
                <div className="container">
                    <h2 className="fw-bold mb-4 section-title text-center">Hoạt động đào tạo</h2>
                    <div className="position-relative">
                        <div className="training-scroll-container">
                            <div className="training-scroll d-flex gap-3" style={{ overflowX: 'auto', scrollBehavior: 'smooth' }}>
                                {trainingActivities.map((activity, index) => (
                                    <div key={activity.id} className="training-card flex-shrink-0" style={{ minWidth: '300px', maxWidth: '300px' }}>
                                        <div className="card h-100 border-0 shadow-sm bg-white rounded-3 hover-card"
                                             style={{ 
                                                 transition: 'all 0.3s ease',
                                                 cursor: 'pointer'
                                             }}
                                             onMouseEnter={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(-6px)';
                                                 e.currentTarget.style.boxShadow = '0 12px 24px rgba(25, 135, 84, 0.15)';
                                                 const img = e.currentTarget.querySelector('.card-img-top');
                                                 if (img) img.style.transform = 'scale(1.05)';
                                             }}
                                             onMouseLeave={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(0)';
                                                 e.currentTarget.style.boxShadow = '';
                                                 const img = e.currentTarget.querySelector('.card-img-top');
                                                 if (img) img.style.transform = 'scale(1)';
                                             }}>
                                            {activity.imageUrl && (
                                                <div className="position-relative overflow-hidden rounded-top-3">
                                                    <img 
                                                        src={activity.imageUrl} 
                                                        className="card-img-top" 
                                                        alt={activity.title}
                                                        style={{ height: '180px', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                                                    />
                                                    <div className="position-absolute top-2 end-2">
                                                        <span className="badge bg-success bg-opacity-90 text-white px-2 py-1 rounded-pill">
                                                            {index + 1}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                            <div className="card-body d-flex flex-column p-3">
                                                <h5 className="card-title fw-bold mb-2 fs-6 text-truncate" title={activity.title}>{activity.title}</h5>
                                                <p className="card-text text-muted small flex-grow-1 mb-3" 
                                                   style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                                                   dangerouslySetInnerHTML={{ __html: activity.summary || '' }} />
                                                <div className="d-grid">
                                                    <button 
                                                        className="btn btn-primary btn-sm"
                                                        onClick={() => handleViewArticle('training', activity.id)}
                                                    >
                                                        <i className="bi bi-eye me-1"></i>
                                                        Xem chi tiết
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    {trainingActivities.length === 0 && (
                        <div className="text-center text-muted py-4">
                            <i className="bi bi-mortarboard fs-1 text-muted mb-3 d-block"></i>
                            <p>Chưa có thông tin về hoạt động đào tạo.</p>
                        </div>
                    )}
                </div>
            </section>


            {/* Không gian NSG Section */}
            <section className="py-5 bg-light">
                <div className="container">
                    <h2 className="fw-bold mb-4 section-title text-center">Không gian NSG</h2>
                    <div className="position-relative">
                        <div className="nurse-space-scroll-container">
                            <div className="nurse-space-scroll d-flex gap-3" style={{ overflowX: 'auto', scrollBehavior: 'smooth' }}>
                                {nurseSpaces.map((space, index) => (
                                    <div key={space.id} className="nurse-space-card flex-shrink-0" style={{ minWidth: '300px', maxWidth: '300px' }}>
                                        <div className="card h-100 border-0 shadow-sm bg-white rounded-3 hover-card"
                                             style={{ 
                                                 transition: 'all 0.3s ease',
                                                 cursor: 'pointer'
                                             }}
                                             onMouseEnter={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(-6px)';
                                                 e.currentTarget.style.boxShadow = '0 12px 24px rgba(13, 202, 240, 0.15)';
                                                 const img = e.currentTarget.querySelector('.card-img-top');
                                                 if (img) img.style.transform = 'scale(1.05)';
                                             }}
                                             onMouseLeave={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(0)';
                                                 e.currentTarget.style.boxShadow = '';
                                                 const img = e.currentTarget.querySelector('.card-img-top');
                                                 if (img) img.style.transform = 'scale(1)';
                                             }}>
                                            {space.imageUrl && (
                                                <div className="position-relative overflow-hidden rounded-top-3">
                                                    <img 
                                                        src={space.imageUrl} 
                                                        className="card-img-top" 
                                                        alt={space.title}
                                                        style={{ height: '300px', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                                                    />
                                                    <div className="position-absolute top-2 end-2">
                                                        <span className="badge bg-info bg-opacity-90 text-white px-2 py-1 rounded-pill">
                                                            {index + 1}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                            <div className="card-body d-flex flex-column p-3">
                                                <h5 className="card-title fw-bold mb-2 fs-6 text-truncate" title={space.title}>{space.title}</h5>
                                                <p className="card-text text-muted small flex-grow-1 mb-3" 
                                                   style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                   {space.summary}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    {nurseSpaces.length === 0 && (
                        <div className="text-center py-5">
                            <i className="bi bi-house-heart fs-1 text-muted mb-3 d-block"></i>
                            <p className="text-muted">Chưa có thông tin về không gian điều dưỡng.</p>
                        </div>
                    )}
                </div>
            </section>


            {/* Core Values Section */}
            {coreValues.length > 0 && (
                <section className="py-6">
                    <div className="container">
                        <div className="text-center mb-5">
                            <h2 className="fw-bold mb-4 display-6">Giá trị cốt lõi</h2>
                            <div className="border-bottom border-primary border-2 w-25 mx-auto"></div>
                        </div>
                        <div className="row g-4">
                            {coreValues.map((value, index) => (
                                <div className="col-md-4" key={index}>
                                    <div className="card border-0 shadow-sm h-100 bg-white rounded-4 transition-all hover-lift"
                                             style={{ 
                                                 transition: 'all 0.3s ease',
                                                 cursor: 'pointer'
                                             }}
                                             onMouseEnter={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(-8px)';
                                                 e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 123, 255, 0.15)';
                                                 const icon = e.currentTarget.querySelector('.value-icon');
                                                 if (icon) icon.style.transform = 'scale(1.1) rotate(5deg)';
                                             }}
                                             onMouseLeave={(e) => {
                                                 e.currentTarget.style.transform = 'translateY(0)';
                                                 e.currentTarget.style.boxShadow = '';
                                                 const icon = e.currentTarget.querySelector('.value-icon');
                                                 if (icon) icon.style.transform = 'scale(1) rotate(0deg)';
                                             }}>
                                        <div className="card-body p-4 text-center">
                                            <div className="mb-4">
                                                <div className="value-icon">
                                                    <i className={`bi bi-${value.icon || 'heart-pulse'} fs-1 ${getIconColor(value.icon || 'heart-pulse')}`}></i>
                                                </div>
                                            </div>
                                            <h5 className="fw-bold mb-3">{value.title}</h5>
                                            <p className="text-muted fs-5">{value.description}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
                </>
            )}

            <style>{`
                .value-icon {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, rgba(0, 123, 255, 0.1), rgba(0, 123, 255, 0.05));
                    margin: 0 auto;
                    transition: all 0.3s ease;
                }
                
                .value-icon:hover {
                    transform: scale(1.1);
                    background: linear-gradient(135deg, rgba(0, 123, 255, 0.2), rgba(0, 123, 255, 0.1));
                }
                
                .hover-lift:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
                    transition: all 0.3s ease;
                }
                
                .facility-scroll::-webkit-scrollbar,
                .training-scroll::-webkit-scrollbar {
                    height: 8px;
                }
                
                .facility-scroll::-webkit-scrollbar-track,
                .training-scroll::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 4px;
                }
                
                .facility-scroll::-webkit-scrollbar-thumb,
                .training-scroll::-webkit-scrollbar-thumb {
                    background: #0d6efd;
                    border-radius: 4px;
                    border: 1px solid #dee2e6;
                }
                
                .facility-scroll::-webkit-scrollbar-thumb:hover,
                .training-scroll::-webkit-scrollbar-thumb:hover {
                    background: #0b5ed7;
                }
                
                .hover-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
                    transition: all 0.3s ease;
                }
                
                .hover-card:hover .card-img-top {
                    transform: scale(1.05);
                }
                
                .facility-scroll-container,
                .training-scroll-container {
                    position: relative;
                }
                
                .facility-scroll-container::before,
                .training-scroll-container::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    bottom: 0;
                    width: 20px;
                    background: linear-gradient(to right, white, transparent);
                    z-index: 1;
                    pointer-events: none;
                }
                
                .facility-scroll-container::after,
                .training-scroll-container::after {
                    content: '';
                    position: absolute;
                    right: 0;
                    top: 0;
                    bottom: 0;
                    width: 20px;
                    background: linear-gradient(to left, white, transparent);
                    z-index: 1;
                    pointer-events: none;
                }
            `}</style>
        </div>
    );
};

export default About;
