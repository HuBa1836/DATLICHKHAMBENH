import React, { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../common/Header';
import Footer from '../common/Footer';
import EmergencySupport from '../common/EmergencySupport';
import ScrollNavigation from '../common/ScrollNavigation';
const PatientLayout = () => {
    const location = useLocation();
    const mainRef = useRef(null);

    useEffect(() => {
        const root = mainRef.current;
        if (!root) return undefined;

        document.documentElement.classList.add('reveal-ready');

        const revealSelectors = [
            'section',
            '.card',
            '.service-card',
            '.doctor-card',
            '.specialty-card',
            '.highlight-card',
            '.profile-card',
            '.profile-section',
            '.table-container',
            '.form-container',
            '.hero-section .shadow-lg',
            '.doctor-carousel-wrap',
            'article',
            '.row > [class*="col-"] > img',
            '.content-detail'
        ].join(', ');

        const markRevealItems = () => {
            const nodes = Array.from(root.querySelectorAll(revealSelectors))
                .filter((node) => !node.closest('.modal') && !node.closest('.dropdown-menu'));

            nodes.forEach((node, index) => {
                if (node.classList.contains('is-visible')) return;
                node.classList.add('reveal');
                if (!node.style.transitionDelay) {
                    node.style.transitionDelay = `${Math.min((index % 6) * 30, 150)}ms`;
                }
                if (observer) observer.observe(node);
            });
        };

        const revealAll = () => {
            root.querySelectorAll('.reveal').forEach((node) => node.classList.add('is-visible'));
        };

        let observer = null;
        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
        }

        markRevealItems();
        if (!observer) revealAll();

        const mutationObserver = new MutationObserver(markRevealItems);
        mutationObserver.observe(root, { childList: true, subtree: true });

        const safetyTimer = window.setTimeout(revealAll, 1400);

        return () => {
            window.clearTimeout(safetyTimer);
            mutationObserver.disconnect();
            if (observer) observer.disconnect();
        };
    }, [location.pathname]);

    return (
        <div className="patient-layout">
            <Header />
            <main ref={mainRef} style={{ minHeight: '70vh' }}>
                <Outlet /> {/* Nơi hiển thị các trang con như Home, Doctors... */}
            </main>
            <Footer />
            <EmergencySupport />
            <ScrollNavigation />
        </div>
    );
};
export default PatientLayout;
