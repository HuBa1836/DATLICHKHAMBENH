import React, { useState, useEffect } from 'react';
import AboutContentService from '../../services/AboutContentService';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import Swal from 'sweetalert2';

const ManageAbout = () => {
    const [content, setContent] = useState({
        hospitalName: '',
        establishedYear: '',
        slogan: '',
        introduction: '',
        mission: '',
        vision: '',
        coreValues: {
            value1: { title: '', description: '', icon: 'heart-pulse' },
            value2: { title: '', description: '', icon: 'shield-check' },
            value3: { title: '', description: '', icon: 'hand-thumbs-up' }
        },
        imageUrl: '',
        introductionImage: '',
        missionVisionImage: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const data = await AboutContentService.getAboutContent();
                
                // Đảm bảo coreValues có structure đúng
                if (data.coreValues && typeof data.coreValues === 'string') {
                    try {
                        data.coreValues = JSON.parse(data.coreValues);
                    } catch (e) {
                        data.coreValues = {
                            value1: { title: '', description: '', icon: 'heart-pulse' },
                            value2: { title: '', description: '', icon: 'shield-check' },
                            value3: { title: '', description: '', icon: 'hand-thumbs-up' }
                        };
                    }
                } else if (!data.coreValues) {
                    data.coreValues = {
                        value1: { title: '', description: '', icon: 'heart-pulse' },
                        value2: { title: '', description: '', icon: 'shield-check' },
                        value3: { title: '', description: '', icon: 'hand-thumbs-up' }
                    };
                }
                
                const normalizedData = {
                    hospitalName: data.hospitalName || '',
                    establishedYear: data.establishedYear || '',
                    slogan: data.slogan || '',
                    introduction: data.introduction || '',
                    mission: data.mission || '',
                    vision: data.vision || '',
                    coreValues: data.coreValues || {
                        value1: { title: '', description: '', icon: 'heart-pulse' },
                        value2: { title: '', description: '', icon: 'shield-check' },
                        value3: { title: '', description: '', icon: 'hand-thumbs-up' }
                    },
                    imageUrl: data.imageUrl || '',
                    introductionImage: data.introductionImage || '',
                    missionVisionImage: data.missionVisionImage || ''
                };
                
                setContent(normalizedData);
                setLoading(false);
            } catch (error) {
                console.error('Lỗi khi tải nội dung About:', error);
                setLoading(false);
            }
        };

        fetchContent();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // Xử lý coreValues nested object
        if (name.startsWith('coreValue_')) {
            const [, valueKey, field] = name.split('_');
            setContent(prev => ({
                ...prev,
                coreValues: {
                    ...prev.coreValues,
                    [valueKey]: {
                        ...prev.coreValues[valueKey],
                        [field]: value
                    }
                }
            }));
        } else {
            setContent(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleEditorChange = (field, data) => {
        setContent(prev => ({
            ...prev,
            [field]: data
        }));
    };

    const handleImageUpload = (e, fieldName) => {
        const file = e.target.files[0];
        if (file) {
            
            // Kiểm tra kích thước file (tối đa 5MB)
            if (file.size > 5 * 1024 * 1024) {
                Swal.fire('Lỗi!', 'Kích thước ảnh không được vượt quá 5MB', 'error');
                return;
            }

            // Kiểm tra định dạng file
            if (!file.type.startsWith('image/')) {
                Swal.fire('Lỗi!', 'Vui lòng chọn file ảnh', 'error');
                return;
            }

            // Đọc file và chuyển thành base64
            const reader = new FileReader();
            reader.onload = (event) => {
                const base64Image = event.target.result;
                setContent(prev => ({
                    ...prev,
                    [fieldName]: base64Image
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        const contentToSave = {
            ...content,
            coreValues: JSON.stringify(content.coreValues)
        };

        try {
            await AboutContentService.updateAboutContent(contentToSave);
            Swal.fire('Thành công!', 'Đã lưu nội dung trang Về chúng tôi', 'success');
        } catch (error) {
            console.error('Lỗi khi cập nhật nội dung:', error);
            const message = error.response?.data?.message || 'Cập nhật thất bại. Vui lòng thử lại.';
            Swal.fire('Lỗi!', message, 'error');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
                <p className="mt-2">Đang tải nội dung...</p>
            </div>
        );
    }

    return (
        <div className="container pb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-0 text-primary"><i className="bi-info-circle"></i> Về chúng tôi</h2>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="form-container shadow-sm bg-white p-4 rounded-4">
                <div className="row">
                    <h5 className="form-section-title">Thông tin cơ bản</h5>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Tên bệnh viện</label>
                        <input
                            type="text"
                            name="hospitalName"
                            className="form-control"
                            value={content.hospitalName}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Năm thành lập</label>
                        <input
                            type="text"
                            name="establishedYear"
                            className="form-control"
                            value={content.establishedYear}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">Khẩu hiệu</label>
                        <input
                            type="text"
                            name="slogan"
                            className="form-control"
                            value={content.slogan}
                            onChange={handleChange}
                        />
                    </div>
                    
                    <h5 className="form-section-title mt-4">Nội dung giới thiệu</h5>
                    <div className="col-12 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Lời giới thiệu</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={content.introduction || ''}
                            onChange={(event, editor) => handleEditorChange('introduction', editor.getData())}
                        />
                    </div>
                    <div className="col-12 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Sứ mệnh</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={content.mission || ''}
                            onChange={(event, editor) => handleEditorChange('mission', editor.getData())}
                        />
                    </div>
                    <div className="col-12 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Tầm nhìn</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={content.vision || ''}
                            onChange={(event, editor) => handleEditorChange('vision', editor.getData())}
                        />
                    </div>
                    
                    <h5 className="form-section-title mt-4">Giá trị cốt lõi</h5>
                    <div className="row">
                        <div className="col-md-4 mb-3">
                            <label className="form-label fw-bold">Giá trị 1 - Tiêu đề</label>
                            <input
                                type="text"
                                name="coreValue_value1_title"
                                className="form-control"
                                value={content.coreValues.value1.title}
                                onChange={handleChange}
                            />
                            <label className="form-label fw-bold mt-2">Mô tả</label>
                            <textarea
                                className="form-control"
                                name="coreValue_value1_description"
                                value={content.coreValues.value1.description}
                                onChange={handleChange}
                                rows="3"
                            />
                            <label className="form-label fw-bold mt-2">Icon</label>
                            <select
                                className="form-select"
                                name="coreValue_value1_icon"
                                value={content.coreValues.value1.icon}
                                onChange={handleChange}
                            >
                                <option value="heart-pulse">❤️ Chăm sóc</option>
                                <option value="shield-check">🛡️ An toàn</option>
                                <option value="hand-thumbs-up">👍 Chất lượng</option>
                            </select>
                        </div>
                        <div className="col-md-4 mb-3">
                            <label className="form-label fw-bold">Giá trị 2 - Tiêu đề</label>
                            <input
                                type="text"
                                name="coreValue_value2_title"
                                className="form-control"
                                value={content.coreValues.value2.title}
                                onChange={handleChange}
                            />
                            <label className="form-label fw-bold mt-2">Mô tả</label>
                            <textarea
                                className="form-control"
                                name="coreValue_value2_description"
                                value={content.coreValues.value2.description}
                                onChange={handleChange}
                                rows="3"
                            />
                            <label className="form-label fw-bold mt-2">Icon</label>
                            <select
                                className="form-select"
                                name="coreValue_value2_icon"
                                value={content.coreValues.value2.icon}
                                onChange={handleChange}
                            >
                                <option value="heart-pulse">❤️ Chăm sóc</option>
                                <option value="shield-check">🛡️ An toàn</option>
                                <option value="hand-thumbs-up">👍 Chất lượng</option>
                            </select>
                        </div>
                        <div className="col-md-4 mb-3">
                            <label className="form-label fw-bold">Giá trị 3 - Tiêu đề</label>
                            <input
                                type="text"
                                name="coreValue_value3_title"
                                className="form-control"
                                value={content.coreValues.value3.title}
                                onChange={handleChange}
                            />
                            <label className="form-label fw-bold mt-2">Mô tả</label>
                            <textarea
                                className="form-control"
                                name="coreValue_value3_description"
                                value={content.coreValues.value3.description}
                                onChange={handleChange}
                                rows="3"
                            />
                            <label className="form-label fw-bold mt-2">Icon</label>
                            <select
                                className="form-select"
                                name="coreValue_value3_icon"
                                value={content.coreValues.value3.icon}
                                onChange={handleChange}
                            >
                                <option value="heart-pulse">❤️ Chăm sóc</option>
                                <option value="shield-check">🛡️ An toàn</option>
                                <option value="hand-thumbs-up">👍 Chất lượng</option>
                            </select>
                        </div>
                    </div>
                    
                    <h5 className="form-section-title mt-4">Hình ảnh</h5>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Ảnh giới thiệu</label>
                        <input
                            type="file"
                            accept="image/*"
                            className="form-control"
                            onChange={(e) => handleImageUpload(e, 'introductionImage')}
                        />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Ảnh tầm nhìn & sứ mệnh</label>
                        <input
                            type="file"
                            accept="image/*"
                            className="form-control"
                            onChange={(e) => handleImageUpload(e, 'missionVisionImage')}
                        />
                    </div>
                </div>
                
                <div className="text-center mt-4 pt-3 border-top">
                    <button type="button" onClick={() => window.location.reload()} className="btn btn-outline-secondary rounded-pill px-5 me-3">Hủy</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow" disabled={saving}>
                        {saving ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Đang lưu...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-save me-2"></i>
                                Lưu thay đổi
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ManageAbout;
