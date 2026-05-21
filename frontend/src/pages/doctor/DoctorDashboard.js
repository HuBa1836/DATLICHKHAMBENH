import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

const DoctorDashboard = () => {
    const [stats, setStats] = useState({ totalBookings: 0, pendingBookings: 0 });
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsResponse, bookingsResponse] = await Promise.all([
                    api.get('/doctor/stats'),
                    api.get('/doctor/bookings')
                ]);
                setStats(statsResponse.data);
                setBookings(bookingsResponse.data || []);
            } catch (error) {
                console.error('Lỗi tải dữ liệu dashboard bác sĩ:', error);
                setStats({ totalBookings: 0, pendingBookings: 0 });
                setBookings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const dashboardStats = useMemo(() => {
        const uniquePatients = new Set(bookings.map(item => item.phoneNumber).filter(Boolean)).size;
        const completedCount = bookings.filter(item => item.status === 'COMPLETED').length;
        const today = new Date().toISOString().split('T')[0];
        const todayCount = bookings.filter(item => item.appointmentDate === today).length;
        return {
            totalBookings: stats.totalBookings || bookings.length,
            pendingBookings: stats.pendingBookings || 0,
            totalPatients: uniquePatients,
            completedCount,
            todayCount
        };
    }, [bookings, stats]);

    const upcomingBookings = useMemo(() => {
        return [...bookings]
            .sort((a, b) => {
                const dateCompare = String(a.appointmentDate).localeCompare(String(b.appointmentDate));
                if (dateCompare !== 0) return dateCompare;
                return String(a.appointmentTime).localeCompare(String(b.appointmentTime));
            })
            .slice(0, 4);
    }, [bookings]);

    const chartConfig = useMemo(() => {
        const labels = [];
        const values = [];
        for (let offset = 6; offset >= 0; offset -= 1) {
            const date = new Date();
            date.setDate(date.getDate() - offset);
            const isoDate = date.toISOString().split('T')[0];
            labels.push(date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }));
            values.push(bookings.filter(item => item.appointmentDate === isoDate).length);
        }

        return {
            data: {
                labels,
                datasets: [
                    {
                        label: 'Lịch hẹn',
                        data: values,
                        borderColor: '#0f4c81',
                        backgroundColor: 'rgba(15, 76, 129, 0.14)',
                        fill: true,
                        tension: 0.35,
                        pointRadius: 4,
                        pointHoverRadius: 5
                    }
                ]
            },
            options: {
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 }
                    }
                }
            }
        };
    }, [bookings]);

    if (loading) return <div className="p-4">Đang tải dữ liệu dashboard...</div>;

    return (
        <div className="doctor-shell container-fluid py-4">
            <div className="doctor-page-header p-4 p-lg-5 mb-4">
                <div className="row align-items-center g-4 position-relative">
                    <div className="col-lg-8">
                        <h1 className="fw-bold mb-3">Tổng quan làm việc trong ngày</h1>
                    </div>
                    <div className="col-lg-4 text-lg-end">
                        <div className="d-flex flex-wrap justify-content-lg-end gap-2">
                            <span className="doctor-soft-pill">
                                <i className="bi bi-calendar-week"></i>
                                {dashboardStats.todayCount} lịch hôm nay
                            </span>
                            <span className="doctor-soft-pill">
                                <i className="bi bi-activity"></i>
                                {dashboardStats.pendingBookings} đang chờ
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4 mb-4">
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Tổng lịch hẹn</div>
                                <h2 className="fw-bold mb-1">{dashboardStats.totalBookings}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-primary bg-opacity-10 text-primary">
                                <i className="bi bi-calendar2-check"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Đang chờ khám</div>
                                <h2 className="fw-bold mb-1">{dashboardStats.pendingBookings}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-warning bg-opacity-10 text-warning">
                                <i className="bi bi-hourglass-split"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Bệnh nhân đã tiếp nhận</div>
                                <h2 className="fw-bold mb-1">{dashboardStats.totalPatients}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-info bg-opacity-10 text-info">
                                <i className="bi bi-people"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Đã hoàn tất</div>
                                <h2 className="fw-bold mb-1">{dashboardStats.completedCount}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-success bg-opacity-10 text-success">
                                <i className="bi bi-clipboard2-pulse"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-xl-7">
                    <div className="doctor-panel p-4 h-100">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h4 className="doctor-section-title mb-1">Lịch hẹn gần nhất</h4>
                            </div>
                            <Link to="/doctor/bookings" className="btn btn-outline-primary rounded-pill px-4">
                                Xem toàn bộ
                            </Link>
                        </div>

                        {upcomingBookings.length > 0 ? (
                            <div className="d-grid gap-3">
                                {upcomingBookings.map(item => (
                                    <div key={item.id} className="doctor-summary-card p-3">
                                        <div className="d-flex flex-wrap justify-content-between gap-3">
                                            <div>
                                                <div className="fw-bold fs-5">{item.patientName}</div>
                                                <div className="text-muted small">{item.phoneNumber || 'Chưa có số điện thoại'}</div>
                                            </div>
                                            <span className={`badge rounded-pill px-3 py-2 ${item.status === 'COMPLETED' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                                {item.status === 'COMPLETED' ? 'Đã hoàn tất' : 'Đang chờ'}
                                            </span>
                                        </div>
                                        <div className="row g-3 mt-1">
                                            <div className="col-md-4">
                                                <div className="doctor-kv">
                                                    <span className="doctor-kv-label">Ngày khám</span>
                                                    <span className="fw-semibold">{item.appointmentDate}</span>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="doctor-kv">
                                                    <span className="doctor-kv-label">Buổi khám</span>
                                                    <span className="fw-semibold">{item.appointmentTime}</span>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="doctor-kv">
                                                    <span className="doctor-kv-label">Chuyên khoa</span>
                                                    <span className="fw-semibold">{item.doctor?.specialty?.name || 'Chưa cập nhật'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-3 text-muted small">
                                            <strong className="text-dark">Lý do khám:</strong> {item.reason || 'Bệnh nhân chưa nhập nội dung.'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="doctor-empty">
                                <i className="bi bi-calendar-x fs-1 d-block mb-2"></i>
                                Chưa có lịch hẹn nào để hiển thị.
                            </div>
                        )}
                    </div>
                </div>

                <div className="col-xl-5">
                    <div className="doctor-chart-card p-4 mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h4 className="doctor-section-title mb-1">Nhịp lịch hẹn 7 ngày</h4>
                            </div>
                            <span className="doctor-soft-pill">
                                <i className="bi bi-graph-up-arrow"></i>7 ngày gần nhất
                            </span>
                        </div>
                        <div className="doctor-mini-chart-wrap">
                            <Line data={chartConfig.data} options={chartConfig.options} />
                        </div>
                    </div>

                    <div className="doctor-panel p-4 mb-4">
                        <h4 className="doctor-section-title mb-3">Nhịp làm việc</h4>
                        <div className="d-grid gap-3">
                            <div className="doctor-highlight-card p-3">
                                <div className="text-muted small text-uppercase fw-bold mb-2">Cần ưu tiên</div>
                                <div className="fw-bold fs-5 mb-1">{dashboardStats.pendingBookings} lịch chờ xác nhận hoặc khám</div>
                            </div>
                            <div className="doctor-highlight-card p-3">
                                <div className="text-muted small text-uppercase fw-bold mb-2">Tải bệnh nhân</div>
                                <div className="fw-bold fs-5 mb-1">{dashboardStats.totalPatients} bệnh nhân đã phát sinh</div>
                            </div>
                        </div>
                    </div>

                    <div className="doctor-panel p-4">
                        <h4 className="doctor-section-title mb-3">Thao tác nhanh</h4>
                        <div className="d-grid gap-3">
                            <Link to="/doctor/bookings" className="doctor-quick-action">
                                <div className="fw-bold mb-1"><i className="bi bi-journal-medical me-2 text-primary"></i>Mở danh sách lịch hẹn</div>
                            </Link>
                            <Link to="/doctor/patients" className="doctor-quick-action">
                                <div className="fw-bold mb-1"><i className="bi bi-search-heart me-2 text-primary"></i>Tra cứu bệnh nhân</div>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
