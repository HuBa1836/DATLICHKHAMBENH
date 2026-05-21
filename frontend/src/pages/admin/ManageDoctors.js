import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Swal from 'sweetalert2';
import '../../styles/admin-animations.css';
// 1. Import CKEditor
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
const ManageDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [specialties, setSpecialties] = useState([]);
    const [doctorAccounts, setDoctorAccounts] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [creatingAccount, setCreatingAccount] = useState(false);
    const [showDoctorPassword, setShowDoctorPassword] = useState(false);
    const [filterSpecialty, setFilterSpecialty] = useState("All");
    const [currentDoctor, setCurrentDoctor] = useState({
        id: null, fullName: '', position: '', specialtyId: '',
        userId: '',
        yearsOfExperience: 0, languages: '', imageUrl: '',
        bio: '', expertise: '', workHistory: '',
        qualifications: '', education: ''
    });
    const [newDoctorAccount, setNewDoctorAccount] = useState({
        fullName: '',
        email: '',
        username: '',
        password: ''
    });
    const API_PATH = '/admin/doctors';
    useEffect(() => {
        fetchDoctors();
        fetchSpecialties();
        fetchDoctorAccounts();
    }, []);
    const fetchDoctorAccounts = async () => {
        try {
            const res = await api.get('/admin/doctor-accounts');
            setDoctorAccounts(res.data || []);
        } catch (err) {
            console.error("Lỗi lấy danh sách tài khoản bác sĩ", err);
        }
    };
    const fetchSpecialties = async () => {
        try {
            const res = await api.get('/admin/specialties');
            setSpecialties(res.data || []);
        } catch (err) {
            console.error("Lỗi lấy danh sách chuyên khoa", err);
        }
    };
    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const res = await api.get(API_PATH);
            // CẬP NHẬT: Xử lý trường hợp Backend trả về Page object (có .content) hoặc Array
            const data = res.data.content ? res.data.content : res.data;
            setDoctors(data);
        } catch (err) {
            console.error("Lỗi lấy danh sách bác sĩ", err);
        } finally {
            setLoading(false);
        }
    };
    // CẬP NHẬT: Hàm lấy tên chuyên khoa an toàn hơn
    const getSpecialtyName = (doc) => {
        return doc?.specialty?.name || null;
    };
    const uniqueSpecialties = ["All", ...new Set(doctors.map(getSpecialtyName).filter(s => s))];
    const displayedDoctors = filterSpecialty === "All" 
        ? doctors 
        : doctors.filter(doc => getSpecialtyName(doc) === filterSpecialty);
    const handleOpenForm = (doc = null) => {
        if (doc) {
            setCurrentDoctor({
                ...doc,
                specialtyId: doc?.specialty?.id || '',
                userId: doc?.user?.id || ''
            });
        } else {
            setCurrentDoctor({
                id: null, fullName: '', position: '', specialtyId: '', 
                userId: '',
                yearsOfExperience: 0, languages: '', imageUrl: '', 
                bio: '', expertise: '', workHistory: '', 
                qualifications: '', education: ''
            });
        }
        setNewDoctorAccount({
            fullName: doc?.fullName || '',
            email: '',
            username: '',
            password: ''
        });
        setIsFormOpen(true);
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentDoctor({ ...currentDoctor, [name]: value });
    };
    const handleAccountFormChange = (e) => {
        const { name, value } = e.target;
        setNewDoctorAccount(prev => ({ ...prev, [name]: value }));
    };
    const handleEditorChange = (name, data) => {
        setCurrentDoctor(prev => ({ ...prev, [name]: data }));
    };
    const handleCreateDoctorAccount = async (e) => {
        e.preventDefault();
        try {
            setCreatingAccount(true);
            const response = await api.post('/admin/doctor-accounts', newDoctorAccount);
            const createdAccount = response.data;
            await fetchDoctorAccounts();
            setCurrentDoctor(prev => ({ ...prev, userId: createdAccount.id }));
            setNewDoctorAccount({
                fullName: currentDoctor.fullName || '',
                email: '',
                username: '',
                password: ''
            });
            Swal.fire('Thành công!', 'Đã tạo tài khoản bác sĩ mới.', 'success');
        } catch (err) {
            const message = err.response?.data?.message || 'Không thể tạo tài khoản bác sĩ.';
            Swal.fire('Lỗi!', message, 'error');
        } finally {
            setCreatingAccount(false);
        }
    };
    const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        // Khắc phục lỗi bất đồng bộ: Ép kiểu an toàn, nếu NaN hoặc không có thì trả về null
        const userIdNum = currentDoctor.userId ? parseInt(currentDoctor.userId, 10) : null;
        const specialtyIdNum = currentDoctor.specialtyId ? parseInt(currentDoctor.specialtyId, 10) : null;

        // Xây dựng payload DTO: gửi `specialtyId` và `userId` phẳng để backend map an toàn
        const payload = {
            id: currentDoctor.id,
            fullName: currentDoctor.fullName,
            position: currentDoctor.position,
            yearsOfExperience: parseInt(currentDoctor.yearsOfExperience, 10) || 0,
            languages: currentDoctor.languages,
            imageUrl: currentDoctor.imageUrl,
            bio: currentDoctor.bio,
            expertise: currentDoctor.expertise,
            workHistory: currentDoctor.workHistory,
            qualifications: currentDoctor.qualifications,
            education: currentDoctor.education,
            specialtyId: specialtyIdNum,
            userId: userIdNum
        };

        // Bật log này lên để xem F12 Console xem trước khi SEND thì dữ liệu có bị null không
        console.log('[Admin] Đang gửi payload lưu bác sĩ:', payload);

        // Gọi API lưu xuống bảng doctors
        const res = await api.post(`${API_PATH}/save`, payload);
        
        Swal.fire('Thành công!', 'Đã lưu thông tin hồ sơ bác sĩ.', 'success');
        setIsFormOpen(false);
        
        // Load lại data sau khi lưu thành công
        fetchDoctors();
    } catch (err) {
        console.error("Chi tiết lỗi từ server trả về:", err.response?.data);
        const serverMessage = err.response?.data?.message || 'Dữ liệu không hợp lệ hoặc lỗi kết nối.';
        Swal.fire('Lỗi!', serverMessage, 'error');
    }
};
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Bạn có chắc chắn?',
            text: "Dữ liệu bác sĩ sẽ bị xóa vĩnh viễn!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Vâng, hãy xóa!',
            cancelButtonText: 'Hủy'
        });
        if (result.isConfirmed) {
            try {
                await api.delete(`${API_PATH}/delete/${id}`);
                Swal.fire('Đã xóa!', 'Đã xóa thành công!', 'success');
                fetchDoctors();
            } catch (err) {
                Swal.fire('Lỗi!', 'Xóa không thành công!', 'error');
            }
        }
    };
    const renderTable = () => (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0 text-primary"><i className="bi bi-person-gear me-2"></i>Hồ sơ bác sĩ</h2>
                <div className="d-flex gap-3">
                    <select 
                        className="form-select shadow-sm border-0" 
                        style={{ width: '250px', borderRadius: '10px' }}
                        value={filterSpecialty}
                        onChange={(e) => setFilterSpecialty(e.target.value)}
                    >
                        <option value="All">Tất cả chuyên khoa</option>
                        {uniqueSpecialties.filter(s => s !== "All").map((s, index) => (
                            <option key={index} value={s}>{s}</option>
                        ))}
                    </select>
                    <button onClick={() => handleOpenForm()} className="btn btn-primary shadow-sm px-4">
                        <i className="bi bi-plus-lg me-2"></i>Thêm bác sĩ
                    </button>
                </div>
            </div>
            <div className="table-container shadow-sm bg-white rounded-4 overflow-hidden table-hover">
                <div className="table-responsive">
                    {loading ? (
                        <div className="text-center p-5">
                            <div className="spinner-border spinner-enhanced text-primary" role="status"></div>
                            <p className="mt-2">Đang tải dữ liệu...</p>
                        </div>
                    ) : (
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="text-center text-uppercase text-muted fw-bold">Bác sĩ</th>
                                    <th className="text-center text-uppercase text-muted fw-bold">Chuyên khoa</th>
                                    <th className="text-center text-uppercase text-muted fw-bold">Kinh nghiệm</th>
                                    <th className="text-center text-uppercase text-muted fw-bold">Chức vụ</th>
                                    <th className="text-center text-uppercase text-muted fw-bold">Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayedDoctors.length > 0 ? displayedDoctors.map(doc => (
                                    <tr key={doc.id}>
                                        <td className="ps-4">
                                            <div className="d-flex align-items-center gap-3">
                                                <img src={doc.imageUrl || 'https://picsum.photos/seed/doctor/50/50.jpg'} className="doctor-thumb image-hover" alt="Avatar" style={{width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover'}} />
                                                <div>
                                                    <div className="fw-bold">{doc.fullName}</div>
                                                    <div className="small text-muted">{doc.languages}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge bg-info bg-opacity-10 text-info px-3 py-2 rounded-pill badge-hover">
                                                {getSpecialtyName(doc) || 'Chưa gán'}
                                            </span>
                                        </td>
                                        <td>{doc.yearsOfExperience} năm</td>
                                        <td>{doc.position}</td>
                                        <td className="text-center">
                                            <div className="d-flex justify-content-center gap-2">
                                                <button onClick={() => handleOpenForm(doc)} className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-2 btn-action">
                                                    <i className="bi bi-pencil-square"></i> Sửa
                                                </button>
                                                <button onClick={() => handleDelete(doc.id)} className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 px-2 btn-action">
                                                    <i className="bi bi-trash"></i> Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="text-center p-4 text-muted">Không tìm thấy bác sĩ nào.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
    const renderForm = () => (
        <div className="container pb-5">
            <div className="d-flex align-items-center mb-4 gap-3">
                <button onClick={() => setIsFormOpen(false)} className="btn btn-light rounded-circle shadow-sm">
                    <i className="bi bi-arrow-left"></i>
                </button>
                <h2 className="fw-bold mb-0 text-primary">
                    {currentDoctor.id ? 'Cập nhật hồ sơ bác sĩ' : 'Thêm hồ sơ bác sĩ'}
                </h2>
            </div>
            <form onSubmit={handleSubmit} className="form-container shadow-sm bg-white p-4 rounded-4">
                <div className="row">
                    <h5 className="form-section-title">Thông tin cơ bản</h5>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Họ và Tên</label>
                        <input type="text" name="fullName" className="form-control" value={currentDoctor.fullName} onChange={handleChange} required />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Chức vụ</label>
                        <input type="text" name="position" className="form-control" value={currentDoctor.position} onChange={handleChange} />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label fw-bold">Chuyên khoa</label>
                        <select
                            name="specialtyId"
                            className="form-select"
                            value={currentDoctor.specialtyId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Chọn chuyên khoa --</option>
                            {specialties.map((spec) => (
                                <option key={spec.id} value={spec.id}>
                                    {spec.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label fw-bold">Số năm kinh nghiệm</label>
                        <input type="number" name="yearsOfExperience" className="form-control" value={currentDoctor.yearsOfExperience} onChange={handleChange} />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label fw-bold">Ngôn ngữ</label>
                        <input type="text" name="languages" className="form-control" value={currentDoctor.languages} onChange={handleChange} />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Tài khoản bác sĩ</label>
                        <select
                            name="userId"
                            className="form-select"
                            value={currentDoctor.userId}
                            onChange={handleChange}
                        >
                            <option value="">-- Chưa gán tài khoản --</option>
                            {doctorAccounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                    {account.username} {account.fullName ? `- ${account.fullName}` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-12 mb-4">
                        <div className="border rounded-4 p-3 bg-light">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <div>
                                    <h6 className="fw-bold mb-1">Tạo tài khoản bác sĩ mới</h6>
                                    <p className="text-muted small mb-0">Tạo nhanh tài khoản đăng nhập rồi gán ngay cho hồ sơ bác sĩ này.</p>
                                </div>
                            </div>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Họ và tên tài khoản</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        className="form-control"
                                        value={newDoctorAccount.fullName}
                                        onChange={handleAccountFormChange}
                                        placeholder="Nhập họ tên bác sĩ"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={newDoctorAccount.email}
                                        onChange={handleAccountFormChange}
                                        placeholder="doctor@email.com"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        className="form-control"
                                        value={newDoctorAccount.username}
                                        onChange={handleAccountFormChange}
                                        placeholder="doctor.username"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Mật khẩu</label>
                                    <div className="input-group">
                                        <input
                                            type={showDoctorPassword ? 'text' : 'password'}
                                            name="password"
                                            className="form-control"
                                            value={newDoctorAccount.password}
                                            onChange={handleAccountFormChange}
                                            placeholder="Nhập mật khẩu"
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setShowDoctorPassword(prev => !prev)}
                                            aria-label={showDoctorPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                        >
                                            <i className={`bi ${showDoctorPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                        </button>
                                    </div>
                                </div>
                                <div className="col-12">
                                    <button
                                        type="button"
                                        className="btn btn-outline-primary"
                                        onClick={handleCreateDoctorAccount}
                                        disabled={creatingAccount}
                                    >
                                        {creatingAccount ? 'Đang tạo tài khoản...' : 'Tạo tài khoản bác sĩ'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <h5 className="form-section-title mt-4">Hình ảnh và giới thiệu</h5>
                    <div className="col-12 mb-3">
                        <label className="form-label fw-bold">Link ảnh chân dung (URL)</label>
                        <input type="text" name="imageUrl" className="form-control" value={currentDoctor.imageUrl} onChange={handleChange} />
                    </div>
                    <div className="col-12 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Giới thiệu chung (Bio)</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentDoctor.bio || ''}
                            onChange={(event, editor) => handleEditorChange('bio', editor.getData())}
                        />
                    </div>
                    <h5 className="form-section-title mt-4">Chuyên môn chi tiết</h5>
                    <div className="col-md-6 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Lĩnh vực chuyên sâu</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentDoctor.expertise || ''}
                            onChange={(event, editor) => handleEditorChange('expertise', editor.getData())}
                        />
                    </div>
                    <div className="col-md-6 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Quá trình công tác</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentDoctor.workHistory || ''}
                            onChange={(event, editor) => handleEditorChange('workHistory', editor.getData())}
                        />
                    </div>
                    <div className="col-md-6 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Bằng cấp chuyên môn</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentDoctor.qualifications || ''}
                            onChange={(event, editor) => handleEditorChange('qualifications', editor.getData())}
                        />
                    </div>
                    <div className="col-md-6 mb-3 ck-editor-custom">
                        <label className="form-label fw-bold">Đào tạo nâng cao</label>
                        <CKEditor
                            editor={ClassicEditor}
                            data={currentDoctor.education || ''}
                            onChange={(event, editor) => handleEditorChange('education', editor.getData())}
                        />
                    </div>
                </div>
                <div className="text-center mt-4 pt-3 border-top">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline-secondary rounded-pill px-5 me-3">Quay lại</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 shadow">Lưu thay đổi</button>
                </div>
            </form>
        </div>
    );
    return isFormOpen ? renderForm() : renderTable();
};
export default ManageDoctors;
