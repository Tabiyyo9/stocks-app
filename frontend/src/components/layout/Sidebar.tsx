import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAuthStore } from '../../store/authStore';

export const Sidebar: React.FC = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();

    const navItems = [
        { name: 'Beranda', path: '/cs/home', icon: 'home' },
        { name: 'Stok', path: '/cs/stocks', icon: 'inventory_2' },
        { name: 'Riwayat', path: '/cs/history', icon: 'bar_chart' },
        { name: 'Profil', path: '/cs/profile', icon: 'person' }
    ];

    return (
        <aside className="w-64 h-full bg-white border-r border-slate-200 flex flex-col justify-between hidden md:flex shrink-0">
            <div>
                {/* Logo & Branding Area */}
                <div className="p-6 border-b border-slate-100 mb-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg text-primary">
                            <span className="material-symbols-outlined text-2xl">local_shipping</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 leading-none">ControlStock</h1>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Sistem Manajemen</p>
                        </div>
                    </div>
                </div>

                {/* Primary Action Button */}
                <div className="px-4 mb-6">
                    <button
                        onClick={() => navigate('/cs/input')}
                        className="w-full bg-primary active:scale-[0.98] transition-transform text-white p-4 rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-primary/20"
                    >
                        <span className="material-symbols-outlined font-bold text-xl">add_circle</span>
                        <span className="font-bold tracking-wide">Input Pemakaian</span>
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex flex-col gap-1 px-4">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                clsx(
                                    "flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-semibold",
                                    isActive
                                        ? "bg-slate-50 text-primary border border-slate-200 shadow-sm"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                )
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span className={clsx("material-symbols-outlined text-xl", isActive && "active-icon")}>{item.icon}</span>
                                    <span>{item.name}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Bottom User Area */}
            <div className="p-4 border-t border-slate-100">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
                            <span className="material-symbols-outlined">person</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-sm text-slate-900">{user?.email?.split('@')[0] || 'Operator'}</span>
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Operator Plant</span>
                        </div>
                    </div>
                    <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors p-2" title="Keluar">
                        <span className="material-symbols-outlined">logout</span>
                    </button>
                </div>
            </div>
        </aside>
    );
};
