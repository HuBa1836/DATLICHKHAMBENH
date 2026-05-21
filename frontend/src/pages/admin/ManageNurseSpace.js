import React, { useState, useEffect } from 'react';
import NurseSpaceService from '../../services/NurseSpaceService';
import Swal from 'sweetalert2';
import '../../styles/admin-animations.css';

const ManageNurseSpace = () => {
    const [nurseSpaces, setNurseSpaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [currentNurseSpace, setCurrentNurseSpace] = useState({
        id: null,
        title: '',
        imageUrl: '',
        isActive: true
    });

    useEffect(() => {
        fetchNurseSpaces();
    }, []);

    const fetchNurseSpaces = async () => {
        try {
            const data = await NurseSpaceService.getAllActiveNurseSpaces();
            setNurseSpaces(data);
        } catch (error) {
            console.error('Error fetching nurse spaces:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setCurrentNurseSpace(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentNurseSpace.id) {
                await NurseSpaceService.updateNurseSpace(currentNurseSpace.id, currentNurseSpace);
                Swal.fire('Thành công!', 'Cập nhật Không gian Điều dưỡng thành công', 'success');
            } else {
                await NurseSpaceService.createNurseSpace(currentNurseSpace);
                Swal.fire('Thành công!', 'Tạo Không gian Điều dưỡng thành công', 'success');
            }
            setIsFormOpen(false);
            resetForm();
            fetchNurseSpaces();
        } catch (error) {
            console.error('Error saving nurse space:', error);
            Swal.fire('Lỗi!', 'Không thể lưu Không gian Điều dưỡng', 'error');
        }
    };

    const handleEdit = (nurseSpace) => {
        setCurrentNurseSpace(nurseSpace);
        setIsFormOpen(true);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa?',
            text: 'Bạn có chắc chắn muốn xóa Không gian Điều dưỡng này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy'
        });
        
        if (result.isConfirmed) {
            try {
                await NurseSpaceService.deleteNurseSpace(id);
                Swal.fire('Đã xóa!', 'Không gian Điều dưỡng đã được xóa', 'success');
                fetchNurseSpaces();
            } catch (error) {
                console.error('Error deleting nurse space:', error);
                Swal.fire('Lỗi!', 'Không thể xóa Không gian Điều dưỡng', 'error');
            }
        }
    };

    const resetForm = () => {
        setCurrentNurseSpace({
            id: null,
            title: '',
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
                    <i className="bi-heart-pulse"></i> Không gian Điều dưỡng
                </h2>
                <button 
                    className="btn btn-primary"
                    onClick={() => setIsFormOpen(true)}
                >
                    <i className="bi bi-plus-lg me-2"></i>
                    Thêm mới
                </button>
            </div>
            
            {nurseSpaces.length === 0 ? (
                <div className="card shadow-sm">
                    <div className="card-body text-center py-4">
                        <p className="text-muted mb-3">Chưa có Không gian Điều dưỡng nào.</p>
                        <button 
                            className="btn btn-primary"
                            onClick={() => setIsFormOpen(true)}
                        >
                            Thêm Không gian Điều dưỡng đầu tiên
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
                                            <th className="text-center text-uppercase text-muted fw-bold">Hình ảnh</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Trạng thái</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Ngày tạo</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {nurseSpaces.map((nurseSpace) => (
                                            <tr key={nurseSpace.id}>
                                                <td className="text-center">
                                                    <strong>{nurseSpace.title}</strong>
                                                </td>
                                                <td className="text-center">
                                                    {nurseSpace.imageUrl ? (
                                                        <img 
                                                            src={nurseSpace.imageUrl} 
                                                            alt={nurseSpace.title}
                                                            style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }}
                                                        />
                                                    ) : (
                                                        <span className="text-muted">Không có ảnh</span>
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    <span className={`badge ${nurseSpace.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                                        {nurseSpace.isActive ? 'Hiển thị' : 'Ẩn'}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    {new Date(nurseSpace.createdAt).toLocaleDateString('vi-VN')}
                                                </td>
                                                <td className="text-center">
                                                    <div className="d-flex justify-content-center gap-2">
                                                        <button 
                                                            onClick={() => handleEdit(nurseSpace)} 
                                                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-2 btn-action"
                                                        >
                                                            <i className="bi bi-pencil-square"></i> Sửa
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDelete(nurseSpace.id)} 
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
                    {currentNurseSpace.id ? 'Cập nhật Không gian Điều dưỡng' : 'Thêm Không gian Điều dưỡng mới'}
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
                            value={currentNurseSpace.title}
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
                                checked={currentNurseSpace.isActive}
                                onChange={handleChange}
                            />
                            <label className="form-check-label">
                                Hiển thị trên trang web
                            </label>
                        </div>
                    </div>
                    <h5 className="form-section-title mt-4">Hình ảnh</h5>
                    <div className="col-md-8 mb-3">
                        <label className="form-label fw-bold">URL hình ảnh *</label>
                        <input
                            type="text"
                            name="imageUrl"
                            className="form-control"
                            value={currentNurseSpace.imageUrl}
                            onChange={handleChange}
                            placeholder="https://example.com/image.jpg"
                            required
                        />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label fw-bold">Xem trước</label>
                        {currentNurseSpace.imageUrl ? (
                            <img 
                                src={currentNurseSpace.imageUrl} 
                                alt="Xem trước"
                                className="img-fluid rounded-3"
                                style={{ height: '100px', objectFit: 'cover' }}
                                onError={(e) => {
                                    e.target.src = 'https://picsum.photos/seed/nurse-space/100/100.jpg';
                                }}
                            />
                        ) : (
                            <div className="border rounded-3 d-flex align-items-center justify-content-center" style={{ height: '100px', backgroundColor: '#f8f9fa' }}>
                                <span className="text-muted">Chưa có ảnh</span>
                            </div>
                        )}
                    </div>
                </div>
                <div className="text-center mt-4 pt-3 border-top">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline-secondary rounded-pill px-5 me-3">Quay lại</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow">
                        {currentNurseSpace.id ? 'Cập nhật' : 'Lưu thay đổi'}
                    </button>
                </div>
            </form>
        </div>
    );

    return isFormOpen ? renderForm() : renderTable();
};

export default ManageNurseSpace;
