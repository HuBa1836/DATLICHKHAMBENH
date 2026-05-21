import React, { useState, useEffect } from 'react';
import api from '../../services/api'; 
import Swal from 'sweetalert2';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import '../../styles/admin-animations.css';
const ManageNews = () => {
    const [newsList, setNewsList] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [currentNews, setCurrentNews] = useState({
        id: null,
        title: '',
        imageUrl: '',
        author: 'Bệnh viện Nam Sài Gòn',
        summary: '',
        content: ''
    });
    const API_PATH = '/admin/news';
    useEffect(() => {
        fetchNews();
    }, []);
    const fetchNews = async () => {
        try {
            setLoading(true);
            const res = await api.get(API_PATH);
            setNewsList(res.data);
        } catch (err) {
            console.error("Lỗi lấy danh sách tin tức", err);
            if (err.response?.status === 403) {
                Swal.fire('Lỗi!', 'Phiên làm việc hết hạn hoặc bạn không có quyền truy cập.', 'error');
            }
        } finally {
            setLoading(false);
        }
    };
    const handleOpenForm = (news = null) => {
        if (news) {
            setCurrentNews(news);
        } else {
            setCurrentNews({
                id: null, title: '', imageUrl: '', 
                author: 'Bệnh viện Nam Sài Gòn', summary: '', content: ''
            });
        }
        setIsFormOpen(true);
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentNews({ ...currentNews, [name]: value });
    };
    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setCurrentNews({ ...currentNews, content: data });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post(`${API_PATH}/save`, currentNews);
            Swal.fire('Thành công!', 'Bài viết đã được xuất bản.', 'success');
            setIsFormOpen(false);
            fetchNews();
        } catch (err) {
            Swal.fire('Lỗi!', 'Không thể lưu bài viết. Vui lòng thử lại.', 'error');
        }
    };
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Xóa bài viết này?',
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
                Swal.fire('Đã xóa!', 'Bài viết đã được loại bỏ.', 'success');
                fetchNews();
            } catch (err) {
                Swal.fire('Lỗi!', 'Xóa không thành công.', 'error');
            }
        }
    };
    // --- GIAO DIỆN DANH SÁCH ---
    const renderTable = () => (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0 text-primary">
                    <i className="bi bi-newspaper me-2"></i>Tin tức và bài viết
                </h2>
                <button onClick={() => handleOpenForm()} className="btn btn-primary shadow-sm px-4 rounded-pill">
                    <i className="bi bi-plus-lg me-2"></i>Thêm tin tức
                </button>
            </div>
            <div className="table-container shadow-sm bg-white rounded-4 overflow-hidden table-hover">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th className="text-center text-uppercase text-muted fw-bold" style={{ width: '45%' }}>Bài viết</th>
                                <th className="text-center text-uppercase text-muted fw-bold" style={{ width: '15%' }}>Ngày đăng</th>
                                <th className="text-center text-uppercase text-muted fw-bold" style={{ width: '20%' }}>Tác giả</th>
                                <th className="text-center text-uppercase text-muted fw-bold" style={{ width: '180px' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {newsList.length > 0 ? (
                                newsList.map(n => (
                                    <tr key={n.id}>
                                        <td className="ps-4">
                                            <div className="d-flex align-items-center gap-3">
                                                <img 
                                                    src={n.imageUrl || 'https://picsum.photos/seed/news/80/50.jpg'} 
                                                    style={{ width: '80px', height: '50px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} 
                                                    alt="Thumb" 
                                                    className="image-hover"
                                                />
                                                <div style={{ minWidth: 0 }}>
                                                    <div className="fw-bold text-dark" style={{ 
                                                        display: '-webkit-box', 
                                                        WebkitLineClamp: 2, 
                                                        WebkitBoxOrient: 'vertical', 
                                                        overflow: 'hidden',
                                                        whiteSpace: 'normal',
                                                        lineHeight: '1.2'
                                                    }}>
                                                        {n.title}
                                                    </div>
                                                    <div className="small text-muted text-truncate" style={{ maxWidth: '300px' }}>{n.summary}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="text-nowrap">{n.createdAt ? new Date(n.createdAt).toLocaleDateString('vi-VN') : '---'}</td>
                                        <td><span className="badge bg-light text-dark border badge-hover">{n.author}</span></td>
                                        <td className="text-center">
                                            <div className="d-flex justify-content-center gap-2">
                                                <button 
                                                    onClick={() => handleOpenForm(n)} 
                                                    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-2 btn-action"
                                                >
                                                    <i className="bi bi-pencil-square"></i> Sửa
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(n.id)} 
                                                    className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 px-2 btn-action"
                                                >
                                                    <i className="bi bi-trash"></i> Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) 
                            ) : (
                                <tr>
                                    <td colSpan="4" className="text-center py-5 text-muted">Chưa có bài viết nào được đăng.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
    // --- GIAO DIỆN FORM ---
    const renderForm = () => (
        <div className="container pb-5">
            <div className="d-flex align-items-center mb-4 gap-3">
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-light rounded-circle shadow-sm">
                    <i className="bi bi-arrow-left"></i>
                </button>
                <h2 className="fw-bold mb-0 text-primary">{currentNews.id ? 'Cập nhật bài viết' : 'Soạn bài viết mới'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="form-container shadow-sm bg-white p-4 rounded-4">
                <div className="row">
                    <h5 className="form-section-title border-bottom pb-2 mb-3 text-primary">Thông tin chung</h5>
                    <div className="col-md-12 mb-3">
                        <label className="form-label fw-bold">Tiêu đề bài viết</label>
                        <input type="text" name="title" className="form-control form-control-lg" value={currentNews.title} onChange={handleChange} placeholder="Nhập tiêu đề tin tức nổi bật..." required />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Link ảnh minh họa (URL)</label>
                        <input type="text" name="imageUrl" className="form-control" value={currentNews.imageUrl} onChange={handleChange} placeholder="Dán link ảnh bìa bài viết" />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Tác giả / Nguồn tin</label>
                        <input type="text" name="author" className="form-control" value={currentNews.author} onChange={handleChange} />
                    </div>
                </div>
                <div className="row mt-3">
                    <h5 className="form-section-title border-bottom pb-2 mb-3 text-primary">Nội dung hiển thị</h5>
                    <div className="col-12 mb-4">
                        <label className="form-label fw-bold">Tóm tắt ngắn (Hiện ở trang danh sách)</label>
                        <textarea name="summary" className="form-control" rows="2" value={currentNews.summary} onChange={handleChange} placeholder="Viết một đoạn ngắn giới thiệu bài viết..."></textarea>
                    </div>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">Nội dung chi tiết bài viết</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentNews.content}
                            onReady={editor => {
                                editor.editing.view.change(writer => {
                                    writer.setStyle('min-height', '400px', editor.editing.view.document.getRoot());
                                });
                            }}
                            onChange={handleEditorChange}
                            config={{
                                placeholder: 'Bắt đầu viết nội dung y tế tại đây...',
                                toolbar: ['heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', 'insertTable', 'undo', 'redo']
                            }}
                        />
                    </div>
                </div>
                <div className="text-center mt-4">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline-secondary rounded-pill px-5 me-3">Quay lại</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow-sm">
                        <i className="bi bi-send me-2"></i>Xuất bản bài viết
                    </button>
                </div>
            </form>
        </div>
    );
    return loading ? (
        <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="mt-2">Đang tải tin tức...</p>
        </div>
    ) : (
        isFormOpen ? renderForm() : renderTable()
    );
};
export default ManageNews;
