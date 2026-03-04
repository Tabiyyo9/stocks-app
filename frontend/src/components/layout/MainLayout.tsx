import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { BottomNav } from './BottomNav';
import { TopHeader } from './TopHeader';
import { Sidebar } from './Sidebar';

export const MainLayout: React.FC = () => {
    const { user, token } = useAuthStore();
    const location = useLocation();

    // Guard: Prevent unauthenticated access
    if (!user || !token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const isAdmin = user.role === 'admin';
    const isInputPage = location.pathname.includes('/cs/input');

    return (
        <div className="flex h-[100dvh] w-full bg-gray-100 overflow-hidden text-gray-800 transition-colors">
            {/* Desktop Sidebar */}
            {!isAdmin && !isInputPage && <Sidebar />}

            {/* Main constraints container (Mobile width forced OR Desktop flexible) */}
            <div className="flex-1 h-full max-w-[480px] md:max-w-none mx-auto bg-gray-50 border-x border-gray-200 flex flex-col relative shadow-2xl md:shadow-none shadow-blue-900/5 transition-all">
                {/* Top Navigation / Header */}
                {!isInputPage && <TopHeader user={user} />}

                {/* Main scrollable view area */}
                <main className="flex-1 overflow-y-auto w-full pb-24 md:pb-6 safe-area-bottom">
                    <div className="p-4 md:p-6 h-full max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>

                {/* Bottom Navigation for CS User (Mobile Specific) */}
                {!isAdmin && (
                    <div className="z-50 transition-all pointer-events-none md:hidden">
                        <BottomNav />
                    </div>
                )}
            </div>
        </div>
    );
};
