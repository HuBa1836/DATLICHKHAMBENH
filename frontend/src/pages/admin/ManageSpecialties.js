import React, { useState, useEffect } from 'react';
import api from '../../services/api'; 
import Swal from 'sweetalert2';
import '../../styles/admin-animations.css';
// 1. Import CKEditor và ClassicEditor
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
const ManageSpecialties = () => {
    const [specialties, setSpecialties] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [currentSpecialty, setCurrentSpecialty] = useState({
        id: null,
        name: '',
        imageUrl: '',
        overview: '',
        services: '',
        technology: '',
        technologyImageUrl: ''
    });
    const API_PATH = '/admin/specialties';
    useEffect(() => {
        fetchSpecialties();
    }, []);
    const fetchSpecialties = async () => {
        try {
            setLoading(true);
            const res = await api.get(API_PATH);
            setSpecialties(res.data);
        } catch (err) {
            console.error("Lỗi lấy danh sách chuyên khoa", err);
            if (err.response?.status === 403) {
                Swal.fire('Lỗi xác thực', 'Bạn không có quyền hoặc phiên đăng nhập hết hạn.', 'error');
            }
        } finally {
            setLoading(false);
        }
    };
    const handleOpenForm = (spec = null) => {
        if (spec) {
            setCurrentSpecialty(spec);
        } else {
            setCurrentSpecialty({
                id: null, name: '', imageUrl: '', overview: '',
                services: '', technology: '', technologyImageUrl: ''
            });
        }
        setIsFormOpen(true);
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentSpecialty({ ...currentSpecialty, [name]: value });
    };
    // 2. Hàm xử lý thay đổi dữ liệu cho các ô CKEditor
    const handleEditorChange = (name, data) => {
        setCurrentSpecialty(prev => ({ ...prev, [name]: data }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post(`${API_PATH}/save`, currentSpecialty);
            Swal.fire('Thành công!', 'Thông tin chuyên khoa đã được lưu.', 'success');
            setIsFormOpen(false);
            fetchSpecialties();
        } catch (err) {
            Swal.fire('Lỗi!', 'Không thể lưu thông tin. Kiểm tra lại quyền Admin.', 'error');
        }
    };
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa?',
            text: "Tất cả dữ liệu liên quan đến chuyên khoa này sẽ bị ảnh hưởng!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Vâng, xóa ngay!',
            cancelButtonText: 'Hủy'
        });
        if (result.isConfirmed) {
            try {
                await api.delete(`${API_PATH}/delete/${id}`);
                Swal.fire('Đã xóa!', 'Chuyên khoa đã được loại bỏ.', 'success');
                fetchSpecialties();
            } catch (err) {
                Swal.fire('Lỗi!', 'Xóa không thành công.', 'error');
            }
        }
    };
    const renderTable = () => (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0 text-primary">
                    <i className="bi bi-hospital me-2"></i>Chuyên khoa
                </h2>
                <button onClick={() => handleOpenForm()} className="btn btn-primary shadow-sm px-4 rounded-pill">
                    <i className="bi bi-plus-lg me-2"></i>Thêm chuyên khoa
                </button>
            </div>
            <div className="table-container shadow-sm bg-white rounded-4 overflow-hidden table-hover">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th className="text-center text-uppercase text-muted fw-bold ps-4">Tên Chuyên khoa</th>
                                <th className="text-center text-uppercase text-muted fw-bold">Mô tả tổng quan</th>
                                <th className="text-center text-uppercase text-muted fw-bold" style={{ width: '200px' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {specialties.length > 0 ? (
                                specialties.map(s => (
                                    <tr key={s.id}>
                                        <td className="ps-4">
                                            <div className="d-flex align-items-center gap-3">
                                                <img 
                                                    src={s.imageUrl || 'https://picsum.photos/seed/specialty/50/50.jpg'} 
                                                    alt="Specialty" 
                                                    style={{ width: '50px', height: '50px', objectFit: 'contain', backgroundColor: '#f8f9fa', borderRadius: '8px' }}
                                                    className="image-hover"
                                                />
                                                <div>
                                                    <div className="fw-bold">{s.name}</div>
                                                    <div className="text-muted small">{s.description ? s.description.substring(0, 100) + '...' : 'Chưa có mô tả'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            {/* Strip HTML tags for preview in table */}
                                            <div className="small text-muted text-truncate" style={{ maxWidth: '400px' }}>
                                                {s.overview?.replace(/<[^>]*>?/gm, '')}
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <div className="d-flex justify-content-center gap-2">
                                                <button onClick={() => handleOpenForm(s)} className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-2 btn-action">
                                                    <i className="bi bi-pencil-square"></i> Sửa
                                                </button>
                                                <button onClick={() => handleDelete(s.id)} className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 px-2 btn-action">
                                                    <i className="bi bi-trash"></i> Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center py-5 text-muted">Chưa có dữ liệu chuyên khoa.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
    const renderForm = () => (
        <div className="container pb-5">
            <div className="d-flex align-items-center mb-4 gap-3">
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-light rounded-circle shadow-sm">
                    <i className="bi bi-arrow-left"></i>
                </button>
                <h2 className="fw-bold mb-0 text-primary">
                    {currentSpecialty.id ? 'Cập nhật chuyên khoa' : 'Thêm chuyên khoa'}
                </h2>
            </div>
            <form onSubmit={handleSubmit} className="form-container shadow-sm bg-white p-4 rounded-4">
                <div className="row mb-4">
                    <h5 className="form-section-title border-bottom pb-2 mb-3 text-primary">
                        <i className="bi bi-info-circle me-2"></i>Thông tin cơ bản
                    </h5>
                    <div className="col-md-8 mb-3">
                        <label className="form-label fw-bold">Tên Chuyên Khoa</label>
                        <input type="text" name="name" className="form-control" value={currentSpecialty.name} onChange={handleChange} placeholder="Ví dụ: Khoa Tai - Mũi - Họng" required />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label fw-bold">Link ảnh đại diện (URL)</label>
                        <input type="text" name="imageUrl" className="form-control" value={currentSpecialty.imageUrl} onChange={handleChange} placeholder="URL ảnh minh họa" />
                    </div>
                </div>
                <div className="row">
                    <h5 className="form-section-title border-bottom pb-2 mb-3 text-primary">
                        <i className="bi bi-journal-text me-2"></i>Nội dung hiển thị
                    </h5>
                    {/* 3. Tích hợp CKEditor cho Overview */}
                    <div className="col-12 mb-4">
                        <label className="form-label fw-bold text-success">Mục 1: Tổng Quan</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentSpecialty.overview || ''}
                            onChange={(event, editor) => handleEditorChange('overview', editor.getData())}
                        />
                    </div>
                    {/* 3. Tích hợp CKEditor cho Services */}
                    <div className="col-md-6 mb-4">
                        <label className="form-label fw-bold text-success">Mục 2: Dịch Vụ</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentSpecialty.services || ''}
                            onChange={(event, editor) => handleEditorChange('services', editor.getData())}
                        />
                    </div>
                    {/* 3. Tích hợp CKEditor cho Technology */}
                    <div className="col-md-6 mb-4">
                        <label className="form-label fw-bold text-success">Mục 3: Kỹ Thuật - Công Nghệ</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentSpecialty.technology || ''}
                            onChange={(event, editor) => handleEditorChange('technology', editor.getData())}
                        />
                        <label className="form-label small fw-bold mt-3">Link ảnh minh họa kỹ thuật (URL)</label>
                        <input type="text" name="technologyImageUrl" className="form-control form-control-sm" value={currentSpecialty.technologyImageUrl} onChange={handleChange} placeholder="URL ảnh máy móc" />
                    </div>
                </div>
                <div className="text-center mt-4 pt-3 border-top">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline-secondary rounded-pill px-5 me-3">Quay lại</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow-sm">
                        <i className="bi bi-save me-2"></i>Lưu thay đổi
                    </button>
                </div>
            </form>
        </div>
    );
    if (loading) {
        return <div className="text-center py-5"><div className="spinner-border text-primary"></div><p className="mt-2">Đang tải dữ liệu...</p></div>;
    }
    return isFormOpen ? renderForm() : renderTable();
};
export default ManageSpecialties;
