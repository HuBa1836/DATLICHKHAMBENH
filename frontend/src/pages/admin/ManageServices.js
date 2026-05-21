import React, { useState, useEffect } from 'react';
import api from '../../services/api'; // QUAN TRỌNG: Đổi từ axios sang api
import Swal from 'sweetalert2';
import '../../styles/admin-animations.css';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
const ManageServices = () => {
    const [services, setServices] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [currentService, setCurrentService] = useState({
        id: null,
        name: '',
        icon: 'bi-activity',
        imageUrl: '',
        description: ''
    });
    const API_PATH = '/admin/services';
    useEffect(() => {
        fetchServices();
    }, []);
    const fetchServices = async () => {
        try {
            setLoading(true);
            // Dùng api.get để tự động đính kèm JWT Token
            const res = await api.get(API_PATH);
            setServices(res.data);
        } catch (err) {
            console.error("Lỗi lấy danh sách dịch vụ", err);
            if (err.response?.status === 403) {
                Swal.fire('Lỗi!', 'Bạn không có quyền Admin hoặc phiên làm việc đã hết hạn.', 'error');
            }
        } finally {
            setLoading(false);
        }
    };
    const handleOpenForm = (service = null) => {
        if (service) {
            setCurrentService(service);
        } else {
            setCurrentService({ id: null, name: '', icon: 'bi-activity', imageUrl: '', description: '' });
        }
        setIsFormOpen(true);
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentService({ ...currentService, [name]: value });
    };
    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setCurrentService({ ...currentService, description: data });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post(`${API_PATH}/save`, currentService);
            Swal.fire('Thành công!', 'Dịch vụ đã được cập nhật.', 'success');
            setIsFormOpen(false);
            fetchServices();
        } catch (err) {
            Swal.fire('Lỗi!', 'Không thể lưu dịch vụ. Vui lòng kiểm tra lại.', 'error');
        }
    };
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa dịch vụ?',
            text: "Hành động này không thể hoàn tác!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Đồng ý xóa',
            cancelButtonText: 'Hủy'
        });
        if (result.isConfirmed) {
            try {
                await api.delete(`${API_PATH}/delete/${id}`);
                Swal.fire('Đã xóa!', 'Dịch vụ đã được loại bỏ.', 'success');
                fetchServices();
            } catch (err) {
                Swal.fire('Lỗi!', 'Xóa không thành công.', 'error');
            }
        }
    };
    // --- VIEW: LIST ---
    const renderTable = () => (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0 text-primary">
                    <i className="bi bi-gear-wide-connected me-2"></i>Dịch vụ y tế
                </h2>
                <button onClick={() => handleOpenForm()} className="btn btn-primary shadow-sm px-4 rounded-pill">
                    <i className="bi bi-plus-lg me-2"></i>Thêm dịch vụ
                </button>
            </div>
            <div className="table-container shadow-sm bg-white rounded-4 overflow-hidden table-hover">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th className="text-center text-uppercase text-muted fw-bold ps-4">Tên dịch vụ</th>
                                <th className="text-center text-uppercase text-muted fw-bold">Biểu tượng</th>
                                <th className="text-center text-uppercase text-muted fw-bold" style={{ width: '40%' }}>Mô tả ngắn</th>
                                <th className="text-center text-uppercase text-muted fw-bold">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {services.length > 0 ? services.map(s => (
                                <tr key={s.id}>
                                    <td className="ps-4 fw-bold">{s.name}</td>
                                    <td>
                                        <div className="bg-light rounded-3 d-inline-flex p-2 card-hover">
                                            <i className={`bi ${s.icon || 'bi-activity'} text-primary fs-5`}></i>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="text-muted small text-truncate" style={{ maxWidth: '300px' }}>
                                            {/* Loại bỏ tag HTML để hiển thị text thuần */}
                                            {s.description?.replace(/<[^>]*>?/gm, '') || 'Chưa có mô tả'}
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
                            )) : (
                                <tr>
                                    <td colSpan="4" className="text-center py-5 text-muted">Chưa có dữ liệu dịch vụ.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
    // --- VIEW: FORM ---
    const renderForm = () => (
        <div className="container pb-5">
            <div className="d-flex align-items-center mb-4 gap-3">
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-light rounded-circle shadow-sm">
                    <i className="bi bi-arrow-left"></i>
                </button>
                <h2 className="fw-bold mb-0 text-primary">
                    {currentService.id ? 'Cập nhật dịch vụ' : 'Thêm dịch vụ'}
                </h2>
            </div>
            <form onSubmit={handleSubmit} className="form-container shadow-sm bg-white p-4 rounded-4">
                <div className="row">
                    <h5 className="form-section-title border-bottom pb-2 mb-3 text-primary">Thông tin cơ bản</h5>
                    <div className="col-md-8 mb-3">
                        <label className="form-label fw-bold">Tên dịch vụ</label>
                        <input type="text" name="name" className="form-control" value={currentService.name} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label fw-bold">Biểu tượng (Bootstrap Icon)</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white"><i className={`bi ${currentService.icon}`}></i></span>
                            <input type="text" name="icon" className="form-control" value={currentService.icon} onChange={handleChange} placeholder="bi-activity" />
                        </div>
                    </div>
                </div>
                <div className="row mt-3">
                    <h5 className="form-section-title border-bottom pb-2 mb-3 text-primary">Hình ảnh và nội dung</h5>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">Link Banner Dịch vụ (URL)</label>
                        <input type="text" name="imageUrl" className="form-control" value={currentService.imageUrl} onChange={handleChange} />
                    </div>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">Nội dung bài viết chi tiết</label>
                        <div className="ck-editor-wrapper">
                            <CKEditor
                                editor={ClassicEditor}
                                data={currentService.description}
                                onReady={editor => {
                                    editor.editing.view.change(writer => {
                                        writer.setStyle('height', '300px', editor.editing.view.document.getRoot());
                                    });
                                }}
                                onChange={handleEditorChange}
                                config={{
                                    placeholder: 'Bắt đầu soạn thảo nội dung y tế...',
                                    toolbar: ['heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', 'insertTable', 'undo', 'redo']
                                }}
                            />
                        </div>
                    </div>
                </div>
                <div className="text-center mt-4">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline-secondary rounded-pill px-5 me-3">Quay lại</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow">Lưu thay đổi</button>
                </div>
            </form>
        </div>
    );
    if (loading) {
        return <div className="text-center py-5"><div className="spinner-border text-primary"></div><p className="mt-2">Đang tải dịch vụ...</p></div>;
    }
    return isFormOpen ? renderForm() : renderTable();
};
export default ManageServices;
