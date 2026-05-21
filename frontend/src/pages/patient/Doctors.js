import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DoctorService from '../../services/DoctorService';

const abbreviate = (text, maxLength) => {
    if (!text) return '';
    // Một số bác sĩ (vd: nhập từ editor) có thể lưu kèm HTML như <p>, <br>...
    // Ở danh sách chỉ nên hiển thị preview dạng text thuần để không "lộ thẻ".
    const plain = String(text)
        .replace(/<[^>]*>?/gm, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/\s+/g, ' ')
        .trim();
    if (plain.length <= maxLength) return plain;
    return plain.substring(0, maxLength) + '...';
};

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const pageSize = 8;

    const getSpecialtyName = (doc) => {
        if (!doc) return '';
        if (typeof doc.specialty === 'string') return doc.specialty;
        return doc.specialty?.name || '';
    };

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                setLoading(true);
                let res;
                if (searchTerm.trim()) {
                    // Nếu có từ khóa tìm kiếm, gọi API tìm kiếm
                    res = await DoctorService.searchDoctors(searchTerm.trim(), 0, 1000); // Lấy nhiều kết quả cho tìm kiếm
                    if (res.data && res.data.content) {
                        setDoctors(res.data.content);
                        setTotalPages(1); // Tìm kiếm không phân trang
                    } else {
                        setDoctors([]);
                        setTotalPages(0);
                    }
                } else {
                    // Nếu không có từ khóa, lấy theo phân trang
                    res = await DoctorService.getAllDoctors(currentPage, pageSize);
                    if (res.data && res.data.content) {
                        setDoctors(res.data.content);
                        setTotalPages(res.data.totalPages);
                    }
                }
            } catch (err) {
                console.error('Lỗi fetch bác sĩ:', err);
                setDoctors([]);
                setTotalPages(0);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, [currentPage, searchTerm]);

    // Không cần filter nữa vì API đã trả về kết quả đã tìm kiếm
    const filteredDoctors = doctors;

    const renderPagination = () => {
        const pages = [];
        for (let i = 0; i < totalPages; i += 1) {
            pages.push(
                <li key={i} className={`page-item ${currentPage === i ? 'active' : ''}`}>
                    <button className="page-link shadow-none" onClick={() => setCurrentPage(i)}>
                        {i + 1}
                    </button>
                </li>
            );
        }

        return (
            <nav className="mt-5">
                <ul className="pagination justify-content-center custom-pagination">
                    <li className={`page-item ${currentPage === 0 ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => setCurrentPage(currentPage - 1)}>
                            &laquo;
                        </button>
                    </li>
                    {pages}
                    <li className={`page-item ${currentPage === totalPages - 1 ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => setCurrentPage(currentPage + 1)}>
                            &raquo;
                        </button>
                    </li>
                </ul>
            </nav>
        );
    };

    return (
        <div className="doctors-page">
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
                    <h1 className="display-5 fw-bold text-uppercase">Đội ngũ bác sĩ</h1>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb justify-content-center">
                            <li className="breadcrumb-item">
                                <Link to="/" className="text-white text-decoration-none">Trang chủ</Link>
                            </li>
                            <li className="breadcrumb-item active text-white-50" aria-current="page">
                                Đội ngũ bác sĩ
                            </li>
                        </ol>
                    </nav>
                </div>
            </section>

            <section className="py-5">
                <div className="container">
                    <div className="row justify-content-between align-items-center mb-4 g-3">
                        <div className="col-lg-6">
                            <h3 className="fw-bold mb-1">Chọn bác sĩ phù hợp với nhu cầu khám</h3>
                            <p className="text-muted mb-0">Tìm nhanh theo tên, chuyên khoa hoặc chức danh để đặt lịch thuận tiện hơn.</p>
                        </div>
                        <div className="col-lg-4">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0 rounded-start-pill">
                                    <i className="bi bi-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0 rounded-end-pill"
                                    placeholder="Tìm bác sĩ..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                            <p className="mt-2 text-muted">Đang tải danh sách bác sĩ...</p>
                        </div>
                    ) : (
                        <>
                            <div className="row g-4">
                                {filteredDoctors.length > 0 ? (
                                    filteredDoctors.map((doc) => (
                                        <div className="col-md-6 col-lg-3" key={doc.id}>
                                            <div className="card h-100 shadow-sm doctor-card border-0 transition-hover">
                                                <div className="position-relative overflow-hidden">
                                                    <img
                                                        src={doc.imageUrl || '/LogoBV.png'}
                                                        className="card-img-top doctor-img"
                                                        alt={doc.fullName}
                                                        style={{ height: '320px', objectFit: 'cover' }}
                                                    />
                                                    <span className="position-absolute bottom-0 start-0 m-2 badge bg-primary">
                                                        {getSpecialtyName(doc) || 'Chuyên khoa'}
                                                    </span>
                                                </div>
                                                <div className="card-body text-center">
                                                    <h5 className="fw-bold text-dark mb-1">{doc.fullName}</h5>
                                                    {doc.bio && (
                                                        <p className="small text-muted mb-3" style={{ height: '40px' }}>
                                                            {abbreviate(doc.bio, 70)}
                                                        </p>
                                                    )}
                                                    <div className="d-flex justify-content-center gap-2 flex-wrap">
                                                        <Link to={`/doctors/${doc.id}`} className="btn btn-outline-primary rounded-pill px-4">
                                                            Xem chi tiết
                                                        </Link>
                                                        <Link to={`/booking?doctorId=${doc.id}`} className="btn btn-primary rounded-pill px-4">
                                                            Đặt lịch
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-12 text-center py-5">
                                        <i className="bi bi-people fs-1 text-muted"></i>
                                        <p className="mt-3 text-muted">
                                            {searchTerm ? 'Không tìm thấy bác sĩ phù hợp với từ khóa tìm kiếm.' : 'Hiện tại chưa có thông tin bác sĩ.'}
                                        </p>
                                    </div>
                                )}
                            </div>
                            {!loading && totalPages > 1 && renderPagination()}
                        </>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Doctors;
