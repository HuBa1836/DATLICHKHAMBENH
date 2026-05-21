import React, { useState, useEffect } from 'react';
import TrainingActivityService from '../../services/TrainingActivityService';
import Swal from 'sweetalert2';
import '../../styles/admin-animations.css';

const ManageTrainingActivities = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [currentActivity, setCurrentActivity] = useState({
        id: null,
        title: '',
        summary: '',
        content: '',
        imageUrl: '',
        isActive: true
    });

    useEffect(() => {
        fetchActivities();
    }, []);

    const fetchActivities = async () => {
        try {
            const data = await TrainingActivityService.getAllTrainingActivities();
            setActivities(data);
        } catch (error) {
            console.error('Error fetching training activities:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setCurrentActivity(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentActivity.id) {
                await TrainingActivityService.updateTrainingActivity(currentActivity.id, currentActivity);
                Swal.fire('Thành công!', 'Cập nhật hoạt động đào tạo thành công', 'success');
            } else {
                await TrainingActivityService.createTrainingActivity(currentActivity);
                Swal.fire('Thành công!', 'Tạo hoạt động đào tạo thành công', 'success');
            }
            setIsFormOpen(false);
            resetForm();
            fetchActivities();
        } catch (error) {
            console.error('Error saving training activity:', error);
            Swal.fire('Lỗi!', 'Không thể lưu hoạt động đào tạo', 'error');
        }
    };

    const handleEdit = (activity) => {
        setCurrentActivity(activity);
        setIsFormOpen(true);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa?',
            text: 'Bạn có chắc chắn muốn xóa hoạt động đào tạo này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy'
        });
        
        if (result.isConfirmed) {
            try {
                await TrainingActivityService.deleteTrainingActivity(id);
                Swal.fire('Đã xóa!', 'Hoạt động đào tạo đã được xóa', 'success');
                fetchActivities();
            } catch (error) {
                console.error('Error deleting training activity:', error);
                Swal.fire('Lỗi!', 'Không thể xóa hoạt động đào tạo', 'error');
            }
        }
    };

    const resetForm = () => {
        setCurrentActivity({
            id: null,
            title: '',
            summary: '',
            content: '',
            imageUrl: '',
            isActive: true
        });
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
            </div>
        );
    }

    const renderTable = () => (
        <div className="container pb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0 text-primary">
                    <i className="bi-mortarboard"></i> Hoạt động đào tạo
                </h2>
                <button 
                    className="btn btn-primary shadow-sm"
                    onClick={() => setIsFormOpen(true)}
                >
                    <i className="bi bi-plus-circle me-2"></i> Thêm hoạt động
                </button>
            </div>
            
            {activities.length === 0 ? (
                <div className="card shadow-sm">
                    <div className="card-body text-center py-4">
                        <p className="text-muted mb-3">Chưa có hoạt động đào tạo nào.</p>
                        <button 
                            className="btn btn-primary"
                            onClick={() => setIsFormOpen(true)}
                        >
                            Thêm hoạt động đầu tiên
                        </button>
                    </div>
                </div>
            ) : (
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="table-container shadow-sm bg-white rounded-4 overflow-hidden table-hover">
                            <div className="table-responsive">
                                <table className="table table-hover">
                                    <thead className="table-light">
                                        <tr>
                                            <th className="text-center text-uppercase text-muted fw-bold">Tiêu đề</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Tóm tắt</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Trạng thái</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Ngày tạo</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activities.map((activity) => (
                                            <tr key={activity.id}>
                                                <td>
                                                    <strong>{activity.title}</strong>
                                                </td>
                                                <td>
                                                    <div 
                                                        className="text-muted"
                                                        dangerouslySetInnerHTML={{ 
                                                            __html: activity.summary?.substring(0, 100) + '...' || '' 
                                                        }}
                                                    />
                                                </td>
                                                <td>
                                                    <span className={`badge ${activity.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                                        {activity.isActive ? 'Hiển thị' : 'Ẩn'}
                                                    </span>
                                                </td>
                                                <td>
                                                    {new Date(activity.createdAt).toLocaleDateString('vi-VN')}
                                                </td>
                                                <td className="text-center">
                                                    <div className="d-flex justify-content-center gap-2">
                                                        <button 
                                                            onClick={() => handleEdit(activity)} 
                                                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-2 btn-action"
                                                        >
                                                            <i className="bi bi-pencil-square"></i> Sửa
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDelete(activity.id)} 
                                                            className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 px-2 btn-action"
                                                        >
                                                            <i className="bi bi-trash"></i> Xóa
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const renderForm = () => (
        <div className="container pb-5">
            <div className="d-flex align-items-center mb-4 gap-3">
                <button onClick={() => setIsFormOpen(false)} className="btn btn-light rounded-circle shadow-sm">
                    <i className="bi bi-arrow-left"></i>
                </button>
                <h2 className="fw-bold mb-0 text-primary">
                    {currentActivity.id ? 'Cập nhật hoạt động đào tạo' : 'Thêm hoạt động đào tạo mới'}
                </h2>
            </div>
            <form onSubmit={handleSubmit} className="form-container shadow-sm bg-white p-4 rounded-4">
                <div className="row">
                    <h5 className="form-section-title">Thông tin cơ bản</h5>
                    <div className="col-md-8 mb-3">
                        <label className="form-label fw-bold">Tiêu đề *</label>
                        <input
                            type="text"
                            name="title"
                            className="form-control"
                            value={currentActivity.title}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label fw-bold">Trạng thái</label>
                        <div className="form-check mt-2">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                name="isActive"
                                checked={currentActivity.isActive}
                                onChange={handleChange}
                            />
                            <label className="form-check-label">
                                Hiển thị trên trang web
                            </label>
                        </div>
                    </div>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">URL hình ảnh</label>
                        <input
                            type="url"
                            name="imageUrl"
                            className="form-control"
                            value={currentActivity.imageUrl}
                            onChange={handleChange}
                            placeholder="https://..."
                        />
                    </div>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">Tóm tắt *</label>
                        <textarea
                            className="form-control"
                            name="summary"
                            value={currentActivity.summary}
                            onChange={handleChange}
                            rows="3"
                            required
                        />
                    </div>
                    <h5 className="form-section-title mt-4">Nội dung chi tiết</h5>
                    <div className="col-12 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Nội dung *</label>
                        <textarea
                            className="form-control"
                            name="content"
                            value={currentActivity.content}
                            onChange={handleChange}
                            rows="6"
                            required
                        />
                    </div>
                </div>
                <div className="text-center mt-4 pt-3 border-top">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline-secondary rounded-pill px-5 me-3">Quay lại</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow">
                        {currentActivity.id ? 'Cập nhật' : 'Lưu thay đổi'}
                    </button>
                </div>
            </form>
        </div>
    );

    return isFormOpen ? renderForm() : renderTable();
};

export default ManageTrainingActivities;
