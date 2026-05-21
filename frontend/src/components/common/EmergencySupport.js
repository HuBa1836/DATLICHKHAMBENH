import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
const EmergencySupport = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const navigate = useNavigate();

    const handleCall = () => {
        window.location.href = 'tel:19006767';
    };

    const handleBooking = () => {
        // Navigate to booking page or trigger booking popup
        navigate('/services');
    };

    return (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1050 }}>
            {/* Emergency Button */}
            <button
                className="btn btn-danger rounded-circle shadow-lg emergency-btn"
                style={{ 
                    width: '60px', 
                    height: '60px',
                    fontSize: '1.2rem',
                    transition: 'all 0.3s ease'
                }}
                onClick={() => setIsExpanded(!isExpanded)}
                title="Hỗ trợ khẩn cấp"
            >
                <i className={`bi ${isExpanded ? 'bi-x-lg' : 'bi-telephone-fill'}`}></i>
            </button>

            {/* Expanded Options */}
            <div className={`position-absolute bottom-0 end-0 d-flex flex-column gap-2 ${isExpanded ? 'show' : 'hide'}`}
                 style={{ 
                     marginBottom: '70px',
                     opacity: isExpanded ? 1 : 0,
                     transform: isExpanded ? 'translateY(0)' : 'translateY(20px)',
                     transition: 'all 0.3s ease'
                 }}>
                {/* Emergency Call Button */}
                <div className="text-end">
                    <button
                        className="btn btn-danger rounded-pill px-3 py-2 shadow emergency-option"
                        onClick={handleCall}
                        style={{ 
                            fontSize: '0.9rem',
                            minWidth: '180px',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <i className="bi bi-telephone-fill me-2"></i>
                        1900 6767 (24/7)
                    </button>
                </div>

                {/* Quick Booking Button */}
                <div className="text-end">
                    <button
                        className="btn btn-primary rounded-pill px-3 py-2 shadow emergency-option"
                        onClick={handleBooking}
                        style={{ 
                            fontSize: '0.9rem',
                            minWidth: '180px',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <i className="bi bi-calendar-check me-2"></i>
                        Đặt lịch nhanh
                    </button>
                </div>
            </div>

        </div>
    );
};

export default EmergencySupport;
