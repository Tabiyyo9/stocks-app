import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';

export const BottomNav: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // Hide BottomNav when user is specifically inside the Input wizard form.
    const isInputPage = location.pathname.includes('/cs/input');

    if (isInputPage) return null;

    const leftItems = [
        { name: 'Beranda', path: '/cs/home', icon: 'home' },
        { name: 'Stok', path: '/cs/stocks', icon: 'inventory_2' }
    ];

    const rightItems = [
        { name: 'Riwayat', path: '/cs/history', icon: 'bar_chart' },
        { name: 'Profil', path: '/cs/profile', icon: 'person' }
    ];

    return (
        <div className="absolute bottom-0 left-0 w-full bg-white border-t border-slate-200 z-50 pb-safe pointer-events-auto">
            <nav className="relative flex justify-between items-center px-4 h-20">
                <div className="flex flex-1 justify-around items-center pr-8">
                    {leftItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                clsx(
                                    "flex flex-col items-center gap-1 transition-colors",
                                    isActive ? "text-primary" : "text-slate-400 hover:text-slate-600"
                                )
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span className={clsx("material-symbols-outlined", isActive && "active-icon")}>{item.icon}</span>
                                    <span className="text-[10px] font-bold uppercase tracking-wide">{item.name}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>

                <div className="absolute left-1/2 -translate-x-1/2 -top-6 flex flex-col items-center">
                    <button
                        onClick={() => navigate('/cs/input')}
                        className="w-16 h-16 bg-primary rounded-full shadow-lg shadow-primary/40 border-4 border-white flex items-center justify-center active:scale-95 transition-transform"
                    >
                        <span className="material-symbols-outlined text-white text-3xl font-bold">add</span>
                    </button>
                    <div className="text-center mt-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Input</span>
                    </div>
                </div>

                <div className="flex flex-1 justify-around items-center pl-8">
                    {rightItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                clsx(
                                    "flex flex-col items-center gap-1 transition-colors",
                                    isActive ? "text-primary" : "text-slate-400 hover:text-slate-600"
                                )
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span className={clsx("material-symbols-outlined", isActive && "active-icon")}>{item.icon}</span>
                                    <span className="text-[10px] font-bold uppercase tracking-wide">{item.name}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>
            </nav>
        </div>
    );
};
