import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [newsletterMessage, setNewsletterMessage] = useState('');

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        const normalizedEmail = newsletterEmail.trim();

        if (!normalizedEmail) {
            setNewsletterMessage('Vui lòng nhập email để nhận bản tin.');
            return;
        }

        const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
        if (!isValidEmail) {
            setNewsletterMessage('Email chưa đúng định dạng.');
            return;
        }

        setNewsletterMessage('Đăng ký nhận tin thành công. Chúng tôi sẽ gửi thông tin mới tới bạn.');
        setNewsletterEmail('');
    };

    return (
        <footer className="footer-section mt-5">
            <div className="footer-top py-5 text-white">
                <div className="container">
                    <div className="row g-4">
                        <div className="col-lg-4 col-md-6">
                            <div className="footer-logo-container mb-4">
                                <img
                                    src="https://benhviennamsaigon.com/wp-content/uploads/2024/12/logo_footer.svg"
                                    alt="Logo Nam Sai Gon"
                                    height="65"
                                    className=""
                                />
                            </div>
                            <div className="hospital-info small">
                                <p className="mb-2">
                                    <strong>Địa chỉ:</strong> Số 88, Đường số 8, Khu dân cư Trung Sơn, Xã Bình Hưng, Huyện Bình Chánh, TP. Hồ Chí Minh
                                </p>
                                <p className="mb-2">
                                    <strong>Email:</strong> dichvukhachhang@nih.com.vn
                                </p>
                                <p className="mb-0">
                                    <strong>GPĐKKD:</strong> 0312088602 cấp ngày 14/12/2012 bởi Sở Kế hoạch và Đầu tư TP.HCM.
                                </p>
                            </div>
                        </div>

                        <div className="col-lg-2 col-md-6">
                            <h5 className="fw-bold mb-4">Về chúng tôi</h5>
                            <ul className="list-unstyled footer-links">
                                <li><Link to="/about">Giới thiệu bệnh viện</Link></li>
                                <li><Link to="/doctors">Đội ngũ bác sĩ</Link></li>
                                <li><Link to="/specialties">Chuyên khoa</Link></li>
                                <li><Link to="/services">Dịch vụ y tế</Link></li>
                                <li><Link to="/news">Tin tức sức khỏe</Link></li>
                            </ul>
                        </div>

                        <div className="col-lg-3 col-md-6">
                            <h5 className="fw-bold mb-4">Giờ làm việc</h5>
                            <div className="working-time small">
                                <p className="mb-1">Từ thứ 2 đến thứ 7</p>
                                <p className="mb-1">Thời gian: 7:00 - 17:00</p>
                                <div className="hotline-box mt-3">
                                    <a href="tel:18006767" className="btn btn-warning fw-bold rounded-pill px-3 text-decoration-none">
                                        Hotline: 1800 6767
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-3 col-md-6">
                            <h5 className="fw-bold mb-4">Liên hệ</h5>
                            <div className="social-icons d-flex gap-2 mb-4">
                                <a href="https://benhviennamsaigon.com.vn" target="_blank" rel="noreferrer" aria-label="Website"><i className="bi bi-globe"></i></a>
                                <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
                                <a href="mailto:dichvukhachhang@nih.com.vn" aria-label="Email"><i className="bi bi-envelope"></i></a>
                                <a href="tel:18006767" aria-label="Hotline"><i className="bi bi-telephone"></i></a>
                                <a href="/booking" aria-label="Đặt lịch"><i className="bi bi-calendar-check"></i></a>
                            </div>
                            <p className="small mb-3">Theo dõi bản tin của chúng tôi</p>
                            <form className="newsletter-box input-group" onSubmit={handleNewsletterSubmit}>
                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="Email nhận tin"
                                    value={newsletterEmail}
                                    onChange={(e) => setNewsletterEmail(e.target.value)}
                                />
                                <button type="submit" className="btn btn-primary px-3 fw-bold">Đăng ký</button>
                            </form>
                            {newsletterMessage && <p className="small mt-2 mb-0 text-white">{newsletterMessage}</p>}
                        </div>
                    </div>
                </div>
            </div>

            <div className="footer-bottom py-3 text-center border-top border-white border-opacity-10">
                <div className="container">
                    <p className="mb-0 small opacity-75 text-white">
                        © 2026 Bệnh viện Đa khoa Quốc tế Nam Sài Gòn.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
