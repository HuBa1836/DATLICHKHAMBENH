import React, { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import Swal from 'sweetalert2';
import { Line } from 'react-chartjs-2';
import '../../styles/admin-dashboard.css';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalDoctors: 0,
        totalSpecialties: 0,
        totalServices: 0,
        totalNews: 0,
        monthlyAppointments: [],
        dailyAppointmentLabels: [],
        dailyAppointments: [],
        recentActivities: []
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/dashboard');
                setStats(response.data);
                console.log('Dashboard data updated:', response.data);
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
                Swal.fire('Lỗi!', 'Không thể tải dữ liệu thống kê', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
        
        // Tự động cập nhật mỗi 30 giây để có dữ liệu mới nhất
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleManualRefresh = async () => {
        setRefreshing(true);
        try {
            const response = await api.get('/admin/dashboard');
            setStats(response.data);
            console.log('Dashboard data manually refreshed:', response.data);
            Swal.fire('Thành công!', 'Dữ liệu đã được cập nhật', 'success');
        } catch (error) {
            console.error('Error refreshing dashboard stats:', error);
            Swal.fire('Lỗi!', 'Không thể cập nhật dữ liệu thống kê', 'error');
        } finally {
            setRefreshing(false);
        }
    };

    const chartData = useMemo(() => {
        const monthLabels = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
        const appointmentData = stats.monthlyAppointments || [];
        
        return {
            labels: monthLabels,
            datasets: [
                {
                    label: 'Số lịch hẹn',
                    data: appointmentData,
                    borderColor: '#0f4c81',
                    backgroundColor: 'rgba(15, 76, 129, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#0f4c81',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }
            ]
        };
    }, [stats.monthlyAppointments]);

    const dailyChartData = useMemo(() => {
        const dailyAppointments = stats.dailyAppointments || [];
        const dayLabels = stats.dailyAppointmentLabels?.length
            ? stats.dailyAppointmentLabels
            : dailyAppointments.map((_, index) => `${index + 1}`);

        return {
            labels: dayLabels,
            datasets: [
                {
                    label: 'Số lịch hẹn',
                    data: dailyAppointments,
                    borderColor: '#0f9f9a',
                    backgroundColor: 'rgba(15, 159, 154, 0.12)',
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: '#0f9f9a',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 3,
                    pointHoverRadius: 6
                }
            ]
        };
    }, [stats.dailyAppointmentLabels, stats.dailyAppointments]);

    const chartOptions = {
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#13233f',
                padding: 12,
                titleColor: '#ffffff',
                bodyColor: '#ffffff',
                borderColor: '#0f9f9a',
                borderWidth: 1,
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: '#667085' },
            },
            y: {
                grid: { 
                    color: 'rgba(102, 112, 133, 0.1)',
                    drawBorder: false 
                },
                ticks: { 
                    color: '#667085',
                    precision: 0,
                    stepSize: 1,
                    callback: function(value) {
                        if (Math.floor(value) === value) {
                            return value;
                        }
                    }
                },
                beginAtZero: true
            },
        },
    };

    // const statCards = [
    //     { title: 'Bác sĩ', value: stats.totalDoctors, icon: 'bi-person-vcard', hint: 'Hồ sơ chuyên gia' },
    //     { title: 'Chuyên khoa', value: stats.totalSpecialties, icon: 'bi-hospital', hint: 'Đơn vị chuyên môn' },
    //     { title: 'Dịch vụ', value: stats.totalServices, icon: 'bi-briefcase', hint: 'Dịch vụ đang mở' },
    //     { title: 'Tin tức', value: stats.totalNews, icon: 'bi-newspaper', hint: 'Bài viết đã đăng' }
    // ];

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
                <p className="mt-2">Đang tải dữ liệu thống kê...</p>
            </div>
        );
    }

    return (
        <div className="doctor-shell container-fluid py-4">
            <div className="doctor-page-header p-4 p-lg-5 mb-4">
                <div className="row align-items-center g-4 position-relative">
                    <div className="col-lg-8">
                        <div className="eyebrow mb-2">Admin Workspace</div>
                        <h1 className="fw-bold mb-3">Tổng quan hệ thống</h1>
                    </div>
                </div>
            </div>

            <div className="row g-4 mb-4">
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4 stat-card-hover">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Bác sĩ</div>
                                <h2 className="fw-bold mb-1 stat-number">{stats.totalDoctors}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-primary bg-opacity-10 text-primary stat-icon">
                                <i className="bi bi-people"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4 stat-card-hover">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Chuyên khoa</div>
                                <h2 className="fw-bold mb-1 stat-number">{stats.totalSpecialties}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-success bg-opacity-10 text-success stat-icon">
                                <i className="bi bi-hospital"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4 stat-card-hover">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Dịch vụ</div>
                                <h2 className="fw-bold mb-1 stat-number">{stats.totalServices}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-info bg-opacity-10 text-info stat-icon">
                                <i className="bi bi-briefcase"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="doctor-stat-card p-4 stat-card-hover">
                        <div className="d-flex align-items-start justify-content-between">
                            <div>
                                <div className="text-muted text-uppercase small fw-bold mb-2">Tin tức</div>
                                <h2 className="fw-bold mb-1 stat-number">{stats.totalNews}</h2>
                            </div>
                            <div className="doctor-icon-badge bg-warning bg-opacity-10 text-warning stat-icon">
                                <i className="bi bi-newspaper"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="doctor-panel p-4 mb-4 chart-container">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h4 className="doctor-section-title mb-0">Biểu đồ lịch hẹn</h4>
                            <button 
                                onClick={handleManualRefresh}
                                className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2"
                                disabled={refreshing}
                            >
                                <i className={`bi ${refreshing ? 'bi-arrow-clockwise bi-spin' : 'bi-arrow-clockwise'}`}></i>
                                {refreshing ? 'Đang cập nhật...' : 'Làm mới dữ liệu'}
                            </button>
                        </div>
                        <div className="d-grid gap-3">
                            <div className="doctor-chart-card p-3 chart-hover">
                                <div className="fw-bold text-muted small text-uppercase mb-3">Theo tháng trong năm</div>
                                <div style={{ height: '300px' }}>
                                    <Line data={chartData} options={chartOptions} />
                                </div>
                            </div>
                            <div className="doctor-chart-card p-3 chart-hover">
                                <div className="fw-bold text-muted small text-uppercase mb-3">Theo ngày trong tháng có lịch gần nhất</div>
                                <div style={{ height: '260px' }}>
                                    <Line data={dailyChartData} options={chartOptions} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="doctor-panel p-4 mb-4 activities-container">
                        <h4 className="doctor-section-title mb-3">Hoạt động gần đây</h4>
                        <div className="d-grid gap-3">
                            <div className="doctor-highlight-card p-3 activities-list">
                                {loading ? (
                                    <div className="text-center py-3">
                                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                                    </div>
                                ) : (
                                    <div className="small activities-scroll" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                        {stats.recentActivities.length > 0 ? (
                                            stats.recentActivities.map((activity, index) => (
                                                <div key={index} className="mb-3 pb-3 border-bottom activity-item">
                                                    <div className="d-flex justify-content-between align-items-start">
                                                        <div className="flex-grow-1">
                                                            <div className="fw-bold text-primary">{activity.type}</div>
                                                            <div className="text-muted">{activity.description}</div>
                                                            <div className="text-muted small">{activity.time}</div>
                                                        </div>
                                                        <div className="ms-2">
                                                            <span className="badge bg-light text-dark">Mới</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-muted text-center py-3">Chưa có hoạt động nào</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
