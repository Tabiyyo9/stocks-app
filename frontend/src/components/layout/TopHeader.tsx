import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import clsx from 'clsx';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const TopHeader: React.FC<{ user: any }> = ({ user }) => {
    const { activePlant, setActivePlant } = useAuthStore();
    const isOnline = useOnlineStatus();
    const [dropdownOpen, setDropdownOpen] = useState(false);

    if (!activePlant && user?.allowedPlants?.length > 0) {
        setActivePlant(user.allowedPlants[0]);
    }

    return (
        <header className="glass-header sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-slate-200">
            {/* Left: Branding & Plant Switcher */}
            <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                    <span className="material-symbols-outlined text-2xl">factory</span>
                </div>
                <div className="flex flex-col">
                    <h1 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] leading-none mb-1">Facility</h1>

                    {user?.allowedPlants && user.allowedPlants.length > 1 ? (
                        <div className="relative">
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center gap-1.5 focus:outline-none group active:scale-95 transition-transform"
                            >
                                <span className="text-base font-bold leading-none text-slate-900 group-hover:text-primary transition-colors">
                                    Plant {activePlant}
                                </span>
                                <ChevronDown className={clsx("w-4 h-4 text-slate-400 transition-transform duration-300", dropdownOpen && "rotate-180")} />
                            </button>

                            {dropdownOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)}></div>
                                    <div className="absolute left-0 mt-3 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 overflow-hidden transform origin-top-left transition-all">
                                        {user.allowedPlants.map((plant: string) => (
                                            <button
                                                key={plant}
                                                onClick={() => {
                                                    setActivePlant(plant);
                                                    setDropdownOpen(false);
                                                }}
                                                className={clsx(
                                                    "w-full text-left px-5 py-3 text-sm transition-colors",
                                                    activePlant === plant ? "bg-primary/10 text-primary font-bold" : "text-slate-600 hover:bg-slate-50 font-medium"
                                                )}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className={clsx("w-1.5 h-1.5 rounded-full transition-all", activePlant === plant ? "bg-primary scale-100" : "bg-transparent scale-0")}></span>
                                                    Pabrik {plant}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <p className="text-base font-bold leading-none text-slate-900">Plant {activePlant || user?.allowedPlants?.[0]}</p>
                    )}
                </div>
            </div>

            {/* Right: Online Badge */}
            <div className="flex items-center">
                {isOnline ? (
                    <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
                        <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Online</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                        <span className="flex h-2 w-2 rounded-full bg-amber-500"></span>
                        <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Offline</span>
                    </div>
                )}
            </div>
        </header>
    );
};
