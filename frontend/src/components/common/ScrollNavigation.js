import React, { useState, useEffect } from 'react';
const ScrollNavigation = () => {
    const [showTopButton, setShowTopButton] = useState(false);
    const [showBottomButton, setShowBottomButton] = useState(true);

    useEffect(() => {
        const handleScroll = () => {
            const scrollHeight = document.documentElement.scrollHeight;
            const scrollTop = document.documentElement.scrollTop;
            const clientHeight = document.documentElement.clientHeight;
            
            // Show top button if scrolled down more than 300px
            setShowTopButton(scrollTop > 300);
            
            // Show bottom button if not at bottom
            const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50;
            setShowBottomButton(!isAtBottom);
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Check initial state

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const scrollToBottom = () => {
        window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: 'smooth'
        });
    };

    return (
        <div className="position-fixed end-0" style={{ top: '50%', transform: 'translateY(-50%)', zIndex: 1000 }}>
            {/* Scroll to Top Button */}
            <div className={`d-flex justify-content-end mb-2 ${showTopButton ? 'show' : 'hide'}`}
                 style={{ 
                     opacity: showTopButton ? 1 : 0,
                     transform: showTopButton ? 'translateX(0)' : 'translateX(20px)',
                     transition: 'all 0.3s ease'
                 }}>
                <button
                    className="btn btn-primary rounded-circle shadow-lg"
                    style={{ 
                        width: '45px', 
                        height: '45px',
                        fontSize: '1.1rem'
                    }}
                    onClick={scrollToTop}
                    title="Quay lại đầu trang"
                >
                    <i className="bi bi-arrow-up"></i>
                </button>
            </div>

            {/* Scroll to Bottom Button */}
            <div className={`d-flex justify-content-end ${showBottomButton ? 'show' : 'hide'}`}
                 style={{ 
                     opacity: showBottomButton ? 1 : 0,
                     transform: showBottomButton ? 'translateX(0)' : 'translateX(20px)',
                     transition: 'all 0.3s ease'
                 }}>
                <button
                    className="btn btn-secondary rounded-circle shadow-lg"
                    style={{ 
                        width: '45px', 
                        height: '45px',
                        fontSize: '1.1rem'
                    }}
                    onClick={scrollToBottom}
                    title="Đi đến cuối trang"
                >
                    <i className="bi bi-arrow-down"></i>
                </button>
            </div>

        </div>
    );
};

export default ScrollNavigation;
