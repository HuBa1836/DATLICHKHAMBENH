import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import DoctorService from '../../services/DoctorService';
import SpecialtyService from '../../services/SpecialtyService';

const Home = () => {
    const [doctors, setDoctors] = useState([]);
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(true);
    const headCarouselRef = useRef(null);
    const headIndexRef = useRef(1); // index in rendered slides (including clones). Start at first real slide.
    const headAnimatingRef = useRef(false);
    const headScrollEndTimerRef = useRef(0);
    const headRafRef = useRef(0);

    
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const [doctorsRes, specialtiesRes] = await Promise.all([
                    DoctorService.getAllDoctors(0, 200),
                    SpecialtyService.getAll()
                ]);
                const doctorList = Array.isArray(doctorsRes.data) ? doctorsRes.data : (doctorsRes.data.content || []);
                setDoctors(doctorList);
                setSpecialties(Array.isArray(specialtiesRes.data) ? specialtiesRes.data : []);
            } catch (err) {
                console.error('Lỗi khi tải danh sách bác sĩ:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, []);

    const highlights = useMemo(() => ([
        {
            title: 'Đặt lịch hẹn',
            icon: 'bi-calendar2-plus',
            to: '/booking',
            cta: 'Đặt ngay'
        },
        {
            title: 'Chuyên khoa',
            icon: 'bi-grid-3x3-gap',
            to: '/specialties',
            cta: 'Khám phá'
        },
        {
            title: 'Dịch vụ',
            icon: 'bi-clipboard2-pulse',
            to: '/services',
            cta: 'Xem dịch vụ'
        },
        {
            title: 'Tin tức',
            icon: 'bi-newspaper',
            to: '/news',
            cta: 'Đọc ngay'
        },
        {
            title: 'Bác sĩ',
            icon: 'bi-person-badge',
            to: '/doctors',
            cta: 'Tìm bác sĩ'
        },
        {
            title: 'Lịch hẹn của tôi',
            icon: 'bi-journal-check',
            to: '/my-appointments',
            cta: 'Xem lịch'
        }
    ]), []);

    const headDoctorsBySpecialty = useMemo(() => {
        const normalize = (s) => String(s || '').toLowerCase();
        const isHead = (pos) => {
            const p = normalize(pos);
            if (!p) return false;
            // Linh hoạt theo dữ liệu thực tế: "Trưởng khoa", "Trưởng bộ môn", "Trưởng"
            return p.includes('trưởng') || p.includes('truong');
        };

        const bySpecId = new Map();
        doctors.forEach((d) => {
            const specId = d?.specialty?.id;
            if (!specId) return;
            if (!bySpecId.has(specId)) bySpecId.set(specId, []);
            bySpecId.get(specId).push(d);
        });

        const pickBest = (list) => {
            if (!list || list.length === 0) return null;
            const head = list.find((d) => isHead(d?.position));
            if (head) return head;
            // fallback: chọn người có yearsOfExperience cao nhất
            const sorted = [...list].sort((a, b) => Number(b?.yearsOfExperience || 0) - Number(a?.yearsOfExperience || 0));
            return sorted[0];
        };

        const result = [];
        specialties.forEach((spec) => {
            const list = bySpecId.get(spec.id) || [];
            const picked = pickBest(list);
            if (picked) result.push({ specialty: spec, doctor: picked });
        });
        return result.slice(0, 12);
    }, [doctors, specialties]);

    const headSlides = useMemo(() => {
        if (headDoctorsBySpecialty.length === 0) return [];
        const first = headDoctorsBySpecialty[0];
        const last = headDoctorsBySpecialty[headDoctorsBySpecialty.length - 1];
        // Add clones at both ends for seamless "infinite" feel.
        return [
            { ...last, __clone: 'last' },
            ...headDoctorsBySpecialty.map((x) => ({ ...x, __clone: null })),
            { ...first, __clone: 'first' }
        ];
    }, [headDoctorsBySpecialty]);

    const getHeadCarouselIndex = useCallback(() => {
        const el = headCarouselRef.current;
        if (!el) return 0;
        const items = Array.from(el.querySelectorAll('.head-doc-slide'));
        if (items.length === 0) return 0;

        const x = el.scrollLeft;
        let bestIdx = 0;
        let bestDist = Infinity;
        items.forEach((node, idx) => {
            const dist = Math.abs(node.offsetLeft - x);
            if (dist < bestDist) {
                bestDist = dist;
                bestIdx = idx;
            }
        });
        return bestIdx;
    }, []);

    const getHeadSlideEls = useCallback(() => {
        const el = headCarouselRef.current;
        if (!el) return [];
        return Array.from(el.querySelectorAll('.head-doc-slide'));
    }, []);

    const jumpHeadToIndex = useCallback((idx) => {
        const el = headCarouselRef.current;
        const items = getHeadSlideEls();
        if (!el || items.length === 0) return;

        const safeIdx = ((idx % items.length) + items.length) % items.length;
        const node = items[safeIdx];

        const prev = el.style.scrollBehavior;
        el.style.scrollBehavior = 'auto';
        el.scrollLeft = node.offsetLeft;
        el.style.scrollBehavior = prev || '';

        headIndexRef.current = safeIdx;
    }, [getHeadSlideEls]);

    const animateHeadToIndex = (idx, wrapToIdx = null) => {
        const el = headCarouselRef.current;
        const items = getHeadSlideEls();
        if (!el || items.length === 0) return;
        // If user clicks rapidly, cancel the previous animation and start a new one.
        if (headAnimatingRef.current) {
            if (headRafRef.current) cancelAnimationFrame(headRafRef.current);
            headAnimatingRef.current = false;
        }

        const safeIdx = ((idx % items.length) + items.length) % items.length;
        const node = items[safeIdx];
        const targetLeft = node.offsetLeft;

        headAnimatingRef.current = true;
        headIndexRef.current = safeIdx;

        el.scrollTo({ left: targetLeft, behavior: 'smooth' });

        const start = performance.now();
        const tick = () => {
            const done = Math.abs(el.scrollLeft - targetLeft) < 2 || (performance.now() - start) > 900;
            if (done) {
                if (wrapToIdx != null) {
                    const wrapSafe = ((wrapToIdx % items.length) + items.length) % items.length;
                    const wrapNode = items[wrapSafe];
                    const prev = el.style.scrollBehavior;
                    el.style.scrollBehavior = 'auto';
                    el.scrollLeft = wrapNode.offsetLeft;
                    el.style.scrollBehavior = prev || '';
                    headIndexRef.current = wrapSafe;
                }
                headAnimatingRef.current = false;
                return;
            }
            headRafRef.current = requestAnimationFrame(tick);
        };

        if (headRafRef.current) cancelAnimationFrame(headRafRef.current);
        headRafRef.current = requestAnimationFrame(tick);
    };

    const scrollHeadNext = () => {
        const items = getHeadSlideEls();
        if (items.length === 0) return;

        const len = items.length;
        let current = headIndexRef.current;
        if (current <= 0) current = 1;
        if (current >= len) current = 1;

        const next = (current + 1) % len;
        // Move to clone-first (last index) then silently jump to real-first (index 1)
        const wrapTo = next === (len - 1) ? 1 : null;
        animateHeadToIndex(next, wrapTo);
    };

    const scrollHeadPrev = () => {
        const items = getHeadSlideEls();
        if (items.length === 0) return;

        const len = items.length;
        let current = headIndexRef.current;
        if (current <= 0) current = 1;
        if (current >= len) current = 1;

        const prev = (current - 1 + len) % len;
        // Move to clone-last (index 0) then silently jump to real-last (index len - 2)
        const wrapTo = prev === 0 ? (len - 2) : null;
        animateHeadToIndex(prev, wrapTo);
    };

    useEffect(() => {
        // When slides render, start at the first REAL slide (index 1) to keep clones off-screen.
        const el = headCarouselRef.current;
        if (!el) return;
        if (headSlides.length < 3) return;
        headAnimatingRef.current = false;
        const id = requestAnimationFrame(() => jumpHeadToIndex(1));
        return () => cancelAnimationFrame(id);
    }, [headSlides.length, jumpHeadToIndex]);

    useEffect(() => {
        const el = headCarouselRef.current;
        if (!el) return;

        const onScroll = () => {
            if (headScrollEndTimerRef.current) window.clearTimeout(headScrollEndTimerRef.current);
            headScrollEndTimerRef.current = window.setTimeout(() => {
                // Update current index when user swipes manually (touchpad/mobile).
                const items = getHeadSlideEls();
                if (items.length === 0) return;
                const idx = getHeadCarouselIndex();

                // If user lands on clones, normalize silently to real slides.
                if (idx === 0) {
                    jumpHeadToIndex(items.length - 2);
                    return;
                }
                if (idx === items.length - 1) {
                    jumpHeadToIndex(1);
                    return;
                }
                headIndexRef.current = idx;
            }, 140);
        };

        el.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            el.removeEventListener('scroll', onScroll);
            if (headScrollEndTimerRef.current) window.clearTimeout(headScrollEndTimerRef.current);
            if (headRafRef.current) cancelAnimationFrame(headRafRef.current);
        };
    }, [getHeadCarouselIndex, getHeadSlideEls, headSlides.length, jumpHeadToIndex]);

    return (
        <div className="home-page">
            <section
                className="hero-section d-flex align-items-center py-5 position-relative overflow-hidden"
                style={{ 
                    minHeight: '85vh',
                    backgroundImage: 'url(/Banner.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            >
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6">
                            <div className="bg-white bg-opacity-75 rounded-4 p-5 shadow-lg reveal">
                                <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill mb-3 fw-bold">
                                    <i className="bi bi-shield-check me-2"></i>Tiêu chuẩn quốc tế
                                </span>
                                <h1 className="hero-title fw-bold mb-4 display-5 text-dark" style={{ lineHeight: '1.2' }}>
                                    Bệnh viện Đa khoa <br />
                                    <span className="text-primary">Quốc tế Nam Sài Gòn</span>
                                </h1>
                                <p className="hero-desc mb-4 fs-6 text-muted">
                                    Bệnh viện Đa khoa Quốc tế Nam Sài Gòn quy tụ đội ngũ chuyên gia, bác sĩ, dược sĩ và điều dưỡng có trình độ chuyên môn cao, tay nghề giỏi, tận tâm và chuyên...
                                </p>
                                <div className="d-flex gap-3">
                                    <Link to="/booking" className="btn btn-primary btn-lg rounded-pill px-4 shadow-sm fw-bold">
                                        Đặt lịch ngay
                                    </Link>
                                    <Link to="/about" className="btn btn-outline-primary btn-lg rounded-pill px-4 fw-bold">
                                        Tìm hiểu thêm
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6"></div>
                    </div>
                </div>
            </section>

            <div className="container position-relative" style={{ zIndex: 5, marginTop: '20px' }}>
                <div className="row g-4 justify-content-center">
                    <div className="col-md-4 col-lg-3">
                        <div className="card border-0 shadow-lg rounded-4 p-4 text-center h-100 action-card">
                            <div className="icon-circle mb-3 mx-auto bg-primary bg-opacity-10 text-primary">
                                <i className="bi bi-telephone-plus fs-2"></i>
                            </div>
                            <h5 className="fw-bold">Hotline Cấp Cứu</h5>
                            <p className="text-muted small mb-3">Hỗ trợ khẩn cấp 24/7</p>
                            <a href="tel:18006767" className="fw-bold text-primary text-decoration-none fs-5">1800 6767</a>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-3">
                        <div className="card border-0 shadow-lg rounded-4 p-4 text-center h-100 bg-primary text-white action-card">
                            <div className="icon-circle mb-3 mx-auto bg-white bg-opacity-25 text-white">
                                <i className="bi bi-calendar2-check fs-2"></i>
                            </div>
                            <h5 className="fw-bold">Đặt Lịch Khám</h5>
                            <p className="text-white-50 small mb-3">Tiết kiệm thời gian chờ</p>
                            <Link to="/booking" className="btn btn-light btn-sm rounded-pill px-4 fw-bold text-primary shadow-sm">Đăng ký ngay</Link>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-3">
                        <div className="card border-0 shadow-lg rounded-4 p-4 text-center h-100 action-card"
                             style={{ 
                                 transition: 'all 0.3s ease',
                                 cursor: 'pointer'
                             }}
                             >
                            <div className="icon-circle mb-3 mx-auto bg-primary bg-opacity-10 text-primary">
                                <i className="bi bi-search-heart fs-2"></i>
                            </div>
                            <h5 className="fw-bold">Tìm Bác Sĩ</h5>
                            <p className="text-muted small mb-3">Tra cứu thông tin chuyên gia</p>
                            <Link to="/doctors" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold">Tìm kiếm ngay</Link>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-3">
                        <div className="card border-0 shadow-lg rounded-4 p-4 text-center h-100 action-card"
                             style={{ 
                                 transition: 'all 0.3s ease',
                                 cursor: 'pointer'
                             }}
                             >
                            <div className="icon-circle mb-3 mx-auto bg-primary bg-opacity-10 text-primary">
                                <i className="bi bi-journal-richtext fs-2"></i>
                            </div>
                            <h5 className="fw-bold">Cẩm nang sức khỏe</h5>
                            <p className="text-muted small mb-3">Tin tức và kiến thức y khoa</p>
                            <Link to="/news" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold">Xem ngay</Link>
                        </div>
                    </div>
                </div>
            </div>

            <section className="py-5" style={{ marginTop: '60px' }}>
                <div className="container">
                    <div className="d-flex justify-content-between align-items-end mb-4">
                        <div>
                            <h2 className="fw-bold text-dark mb-0">Tác Vụ</h2>
                            <div className="bg-primary mt-2" style={{ width: '50px', height: '4px', borderRadius: '2px' }}></div>
                        </div>
                    </div>

                    <div className="row g-4">
                        {highlights.map((it) => (
                            <div className="col-md-6 col-lg-4" key={it.title}>
                                <div className="card highlight-card border-0 shadow-sm rounded-4 p-4 h-100">
                                    <div className="d-flex align-items-start gap-3">
                                        <div className="highlight-icon">
                                            <i className={`bi ${it.icon} fs-4`}></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <div className="fw-bold text-dark">{it.title}</div>
                                            <div className="text-muted small mt-1" style={{ lineHeight: '1.55' }}>{it.desc}</div>
                                            <div className="mt-3">
                                                <Link to={it.to} className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold">
                                                    {it.cta} <i className="bi bi-arrow-right ms-1"></i>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-5" style={{ marginTop: '10px' }}>
                <div className="container">
                    <div className="d-flex justify-content-between align-items-end mb-5">
                        <div>
                            <h2 className="fw-bold text-dark mb-0">Đội Ngũ Bác Sĩ</h2>
                            <div className="bg-primary mt-2" style={{ width: '50px', height: '4px', borderRadius: '2px' }}></div>
                        </div>
                        <Link to="/doctors" className="text-decoration-none fw-bold small">
                            Xem tất cả bác sĩ <i className="bi bi-arrow-right ms-1"></i>
                        </Link>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                        </div>
                    ) : (
                        <div className="doctor-carousel-wrap">
                            <button type="button" className="carousel-nav-btn prev" onClick={scrollHeadPrev} aria-label="Trước">
                                <i className="bi bi-chevron-left"></i>
                            </button>
                            <button type="button" className="carousel-nav-btn next" onClick={scrollHeadNext} aria-label="Sau">
                                <i className="bi bi-chevron-right"></i>
                            </button>

                            {headSlides.length > 0 ? (
                                <div className="doctor-carousel" ref={headCarouselRef}>
                                    {headSlides.map(({ specialty, doctor, __clone }) => (
                                        <div
                                            className="card border-0 shadow-sm rounded-4 overflow-hidden h-100 doctor-card bg-white head-doc-slide"
                                            key={`${__clone || 'real'}-${specialty.id}-${doctor.id}`}
                                                                                                                                >
                                            <div className="position-relative overflow-hidden" style={{ background: 'rgba(0, 74, 153, 0.06)' }}>
                                                <img
                                                    src={doctor.imageUrl || '/LogoBV.png'}
                                                    className="w-100 img-zoom"
                                                    alt={doctor.fullName}
                                                    style={{ height: '240px', objectFit: 'cover' }}
                                                />
                                                <span className="position-absolute top-0 start-0 m-3 badge bg-white text-primary shadow-sm rounded-pill px-3 py-2">
                                                    <i className="bi bi-building me-2"></i>{specialty.name}
                                                </span>
                                            </div>
                                            <div className="card-body p-4">
                                                <div className="fw-bold text-dark">{doctor.fullName}</div>
                                                <div className="small text-muted mt-1">
                                                    {doctor.position || 'Bác sĩ chuyên khoa'}{doctor.yearsOfExperience ? ` • ${doctor.yearsOfExperience} năm kinh nghiệm` : ''}
                                                </div>
                                                <div className="d-flex gap-2 mt-3 flex-wrap">
                                                    <Link to={`/specialties/${specialty.id}`} className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-bold">
                                                        Xem chuyên khoa
                                                    </Link>
                                                    <Link to={`/doctors/${doctor.id}`} className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-bold">
                                                        Xem hồ sơ
                                                    </Link>
                                                    <Link to={`/booking?doctorId=${doctor.id}`} className="btn btn-primary btn-sm rounded-pill px-3 fw-bold shadow-sm">
                                                        Đặt lịch
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-5 bg-white rounded-4 shadow-sm border">
                                    <p className="text-muted mb-0">Chưa có dữ liệu bác sĩ trưởng khoa để hiển thị.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Home;
