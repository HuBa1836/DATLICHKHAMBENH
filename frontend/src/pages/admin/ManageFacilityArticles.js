import React, { useState, useEffect } from 'react';
import FacilityArticleService from '../../services/FacilityArticleService';
import Swal from 'sweetalert2';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import '../../styles/admin-animations.css';

const ManageFacilityArticles = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [currentArticle, setCurrentArticle] = useState({
        id: null,
        title: '',
        summary: '',
        content: '',
        imageUrl: '',
        isActive: true
    });

    useEffect(() => {
        fetchArticles();
    }, []);

    const fetchArticles = async () => {
        try {
            const data = await FacilityArticleService.getAllFacilityArticles();
            setArticles(data);
        } catch (error) {
            console.error('Error fetching facility articles:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setCurrentArticle(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleEditorChange = (field, data) => {
        setCurrentArticle(prev => ({
            ...prev,
            [field]: data
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentArticle.id) {
                await FacilityArticleService.updateFacilityArticle(currentArticle.id, currentArticle);
                Swal.fire('Thành công!', 'Cập nhật bài viết thành công', 'success');
            } else {
                await FacilityArticleService.createFacilityArticle(currentArticle);
                Swal.fire('Thành công!', 'Tạo bài viết thành công', 'success');
            }
            setIsFormOpen(false);
            resetForm();
            fetchArticles();
        } catch (error) {
            console.error('Error saving facility article:', error);
            Swal.fire('Lỗi!', 'Không thể lưu bài viết', 'error');
        }
    };

    const handleEdit = (article) => {
        setCurrentArticle(article);
        setIsFormOpen(true);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa?',
            text: 'Bạn có chắc chắn muốn xóa bài viết này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy'
        });
        
        if (result.isConfirmed) {
            try {
                await FacilityArticleService.deleteFacilityArticle(id);
                Swal.fire('Đã xóa!', 'Bài viết đã được xóa', 'success');
                fetchArticles();
            } catch (error) {
                console.error('Error deleting facility article:', error);
                Swal.fire('Lỗi!', 'Không thể xóa bài viết', 'error');
            }
        }
    };

    const resetForm = () => {
        setCurrentArticle({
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
                    <i className="bi-building"></i> Cơ sở vật chất
                </h2>
                <button 
                    className="btn btn-primary shadow-sm"
                    onClick={() => setIsFormOpen(true)}
                >
                    <i className="bi bi-plus-circle me-2"></i> Thêm bài viết
                </button>
            </div>
            
            {articles.length === 0 ? (
                <div className="card shadow-sm">
                    <div className="card-body text-center py-4">
                        <p className="text-muted mb-3">Chưa có bài viết nào về cơ sở vật chất.</p>
                        <button 
                            className="btn btn-primary"
                            onClick={() => setIsFormOpen(true)}
                        >
                            Thêm bài viết đầu tiên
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
                                            <th className="text-center text-uppercase text-muted fw-bold">Trạng thái</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Ngày tạo</th>
                                            <th className="text-center text-uppercase text-muted fw-bold">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {articles.map((article) => (
                                            <tr key={article.id}>
                                                <td>
                                                    <strong>{article.title}</strong>
                                                </td>
                                                <td>
                                                    <span className={`badge ${article.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                                        {article.isActive ? 'Hiển thị' : 'Ẩn'}
                                                    </span>
                                                </td>
                                                <td>
                                                    {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                                                </td>
                                                <td className="text-center">
                                                    <div className="d-flex justify-content-center gap-2">
                                                        <button 
                                                            onClick={() => handleEdit(article)} 
                                                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-2 btn-action"
                                                        >
                                                            <i className="bi bi-pencil-square"></i> Sửa
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDelete(article.id)} 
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
                    {currentArticle.id ? 'Cập nhật bài viết Cơ sở vật chất' : 'Thêm bài viết Cơ sở vật chất'}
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
                            value={currentArticle.title}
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
                                checked={currentArticle.isActive}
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
                            value={currentArticle.imageUrl}
                            onChange={handleChange}
                            placeholder="https://..."
                        />
                    </div>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">Tóm tắt *</label>
                        <textarea
                            className="form-control"
                            name="summary"
                            value={currentArticle.summary}
                            onChange={handleChange}
                            rows="3"
                            required
                        />
                    </div>
                    <h5 className="form-section-title mt-4">Nội dung chi tiết</h5>
                    <div className="col-12 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Nội dung *</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentArticle.content || ''}
                            onChange={(event, editor) => handleEditorChange('content', editor.getData())}
                        />
                    </div>
                </div>
                <div className="text-center mt-4 pt-3 border-top">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline-secondary rounded-pill px-5 me-3">Quay lại</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow">
                        {currentArticle.id ? 'Cập nhật' : 'Lưu thay đổi'}
                    </button>
                </div>
            </form>
        </div>
    );

    return isFormOpen ? renderForm() : renderTable();
};

export default ManageFacilityArticles;
